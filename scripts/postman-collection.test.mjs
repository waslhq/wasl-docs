import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPostmanCollection } from './generate-postman-collection.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

test('published Postman collection matches the Management API OpenAPI 3.1 spec', async () => {
  const spec = JSON.parse(await readFile(join(root, 'examples/management-v1.openapi.json'), 'utf8'));
  const published = JSON.parse(await readFile(join(root, 'examples/wasl-management-v1.postman_collection.json'), 'utf8'));
  const expected = buildPostmanCollection(spec);

  assert.equal(published.info.schema, 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json');
  assert.equal(published.auth.type, 'bearer');
  assert.deepEqual(published, expected);
});
