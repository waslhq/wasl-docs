---
title: OpenAPI import
sidebar_position: 6
---

# OpenAPI import

OpenAPI import creates a starting bundle from a versioned OpenAPI 3.x document. Treat the result as
generated source to review: import does not know your fleet target, entitlement policy, or production
security boundary.

## What import can create

- API operations from `paths` and methods;
- request/response schemas and a bundled spec resource;
- a bundle target from supported Wasl extensions or a stub target for follow-up configuration;
- direct-proxy or mock behavior when the import mode and examples support it;
- per-operation policy references when the document carries supported extensions.

## Studio workflow

1. Open **Bundles → Import OpenAPI**.
2. Upload or paste an owner-approved OpenAPI YAML/JSON document. Do not upload secrets or private
   internal descriptions that are not intended for the tenant's developers.
3. Select direct-proxy, mock, or Flow-backed import behavior where offered.
4. Review generated operations, path parameters, body schemas, target names, and response examples.
5. Add target server bindings and authentication policies.
6. Save as a bundle, test in Studio, and create a revision.

## Validation boundaries

Import should reject malformed documents and unsupported OpenAPI constructs with a structured error.
Even a successful import can require manual review for:

- duplicate/ambiguous paths;
- missing `basePath` or server URL needed by Portal spec generation;
- unsupported security schemes or vendor extensions;
- target placeholders that have no fleet binding;
- schemas that are too permissive or too large for the runtime limits.

## Minimal safe spec

```yaml
openapi: 3.0.3
info:
  title: Example orders API
  version: 1.0.0
servers:
  - url: https://api.example.invalid
paths:
  /orders/{id}:
    get:
      operationId: getOrder
      parameters:
        - name: id
          in: path
          required: true
          schema: {type: string}
      responses:
        '200':
          description: Example response
          content:
            application/json:
              schema:
                type: object
                required: [id, status]
                properties:
                  id: {type: string}
                  status: {type: string}
```

The `.invalid` host is an intentional placeholder. Replace it only with an approved target server
through Studio/fleet configuration.

## Failure modes

| Error | Meaning | Action |
| --- | --- | --- |
| Invalid document | YAML/JSON or OpenAPI shape is malformed | Validate locally with an OpenAPI-aware tool and re-import. |
| Operation missing | Path/method unsupported or filtered | Check import mode and document `paths`. |
| Target stub | No supported server/extension resolved | Create a target server and bundle target manually. |
| Portal spec incomplete | Bundle metadata lacks required base path | Add the supported base path metadata before publishing. |
| Validation rejects valid traffic | Imported schema stricter than client payload | Fix the contract or intentionally choose warn/log mode; do not disable blindly. |

## Security boundary

OpenAPI descriptions are user-supplied configuration. Import does not grant access, publish a
Product, or bypass policy stages. Review examples for secrets and private URLs before sharing the
bundle.

## Next step

Read [bundles and APIs](bundles-apis), then [validation and threat protection](../policies/validation-threat).
