import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

function resolveRef(spec, node) {
  if (!node || typeof node !== 'object' || !node.$ref) return node;
  const parts = node.$ref.replace(/^#\//, '').split('/');
  let cur = spec;
  for (const part of parts) cur = cur?.[part];
  return cur || node;
}

function sampleFromSchema(spec, rawSchema, depth = 0) {
  if (!rawSchema || depth > 4) return {};
  const schema = resolveRef(spec, rawSchema);
  if (schema.example !== undefined) return schema.example;
  if (Array.isArray(schema.examples) && schema.examples.length) return schema.examples[0];
  if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0];
  if (schema.default !== undefined) return schema.default;
  const type = Array.isArray(schema.type) ? schema.type.find(t => t !== 'null') : schema.type;
  if (type === 'object' || schema.properties) {
    const out = {};
    const required = new Set(schema.required || []);
    const entries = Object.entries(schema.properties || {});
    for (const [key, prop] of entries) {
      if (required.size === 0 || required.has(key)) {
        out[key] = sampleFromSchema(spec, prop, depth + 1);
      }
    }
    return out;
  }
  if (type === 'array') {
    return schema.items ? [sampleFromSchema(spec, schema.items, depth + 1)] : [];
  }
  if (type === 'boolean') return true;
  if (type === 'integer' || type === 'number') return 1;
  if (schema.format === 'date-time') return '2027-01-01T00:00:00Z';
  return 'string';
}

export function buildPostmanCollection(spec) {
  const folders = new Map();
  for (const tag of spec.tags || []) {
    folders.set(tag.name, { name: tag.name, description: tag.description || '', item: [] });
  }

  for (const [rawPath, pathItem] of Object.entries(spec.paths || {})) {
    const sharedParams = (pathItem.parameters || []).map(p => resolveRef(spec, p));
    for (const method of METHODS) {
      const op = pathItem[method];
      if (!op) continue;
      const tagName = (op.tags && op.tags[0]) || 'General';
      if (!folders.has(tagName)) {
        folders.set(tagName, { name: tagName, description: '', item: [] });
      }
      const allParams = [...sharedParams, ...(op.parameters || []).map(p => resolveRef(spec, p))];
      const postmanPath = rawPath
        .replace(/\{tenant\}/g, '{{tenant}}')
        .replace(/\{([^}]+)\}/g, ':$1');
      const pathSegments = postmanPath.replace(/^\//, '').split('/').filter(Boolean);
      const pathVariables = [];
      const queryParams = [];
      const headers = [{ key: 'Accept', value: 'application/json' }];

      for (const param of allParams) {
        if (param.in === 'path' && param.name !== 'tenant') {
          pathVariables.push({
            key: param.name,
            value: String(param.example ?? param.schema?.default ?? `<${param.name}>`),
            description: param.description || ''
          });
        } else if (param.in === 'query') {
          queryParams.push({
            key: param.name,
            value: String(param.example ?? param.schema?.default ?? ''),
            description: param.description || '',
            disabled: !param.required
          });
        } else if (param.in === 'header') {
          headers.push({
            key: param.name,
            value: String(param.example ?? (param.name.toLowerCase() === 'if-match' ? '"etag-from-read"' : '')),
            description: param.description || '',
            disabled: !param.required
          });
        }
      }

      const urlObj = {
        raw: `{{baseUrl}}${postmanPath}`,
        host: ['{{baseUrl}}'],
        path: pathSegments
      };
      if (queryParams.length) urlObj.query = queryParams;
      if (pathVariables.length) urlObj.variable = pathVariables;

      const request = {
        method: method.toUpperCase(),
        header: headers,
        url: urlObj,
        description: op.description || op.summary || ''
      };

      const reqBody = resolveRef(spec, op.requestBody);
      const jsonMedia = reqBody?.content?.['application/json'];
      if (jsonMedia?.schema) {
        headers.push({ key: 'Content-Type', value: 'application/json' });
        const sample = jsonMedia.example !== undefined
          ? jsonMedia.example
          : sampleFromSchema(spec, jsonMedia.schema);
        request.body = {
          mode: 'raw',
          raw: JSON.stringify(sample, null, 2),
          options: { raw: { language: 'json' } }
        };
      }

      folders.get(tagName).item.push({
        name: op.summary || op.operationId || `${method.toUpperCase()} ${rawPath}`,
        request
      });
    }
  }

  return {
    info: {
      name: `${spec.info?.title || 'Wasl Management API'} (v${spec.info?.version || '1.0.0'})`,
      description: spec.info?.summary || spec.info?.description || '',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    auth: {
      type: 'bearer',
      bearer: [{ key: 'token', value: '{{token}}', type: 'string' }]
    },
    variable: [
      { key: 'baseUrl', value: 'https://studio.example.com/mgmt/v1', type: 'string' },
      { key: 'tenant', value: 'acme', type: 'string' },
      { key: 'token', value: 'wasl_at_replace_me', type: 'string' }
    ],
    item: [...folders.values()].filter(folder => folder.item.length > 0)
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const specPath = join(root, 'examples/management-v1.openapi.json');
  const outPath = join(root, 'examples/wasl-management-v1.postman_collection.json');
  const spec = JSON.parse(await readFile(specPath, 'utf8'));
  const collection = buildPostmanCollection(spec);
  await writeFile(outPath, `${JSON.stringify(collection, null, 2)}\n`);
  const totalOps = collection.item.reduce((sum, folder) => sum + folder.item.length, 0);
  console.log(`Generated Postman collection (${collection.item.length} folders, ${totalOps} requests) at ${outPath}`);
}
