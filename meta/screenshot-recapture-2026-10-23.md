# Studio screenshot recapture — 2026-10-23

All 25 registered screenshots were freshly captured from signed-in local Studio at application commit `3517d9d45a23f0d70f50b93ce1154d0b15bc9453`. The earlier count of 23 was incomplete; the source-aware audit identified 25. Each image was inspected for current controls, legibility and public content before replacement.

Native Chrome screenshots were cropped only to remove browser chrome (174 top pixels), resized proportionally from 2864 × 1552 to 1432 × 776, and encoded as JPEG. No UI content was fabricated or retouched. Captures use the Default Tenant super administrator, synthetic demo resources or unsaved setup forms. No credentials, private keys or customer payloads are visible. No form was saved, Flow executed, access granted, deployment changed or provider invoked for recapture. Trace examples are retained synthetic events from October 12 displayed in the current UI; metrics are retained synthetic traffic, not new qualification evidence.

Captions now distinguish draft/deployed revisions, sealed Canvas inspection, unsaved test/policy forms, installed candidate versions, missing trace payloads and MCP transport completion versus API rejection.

| Image | Reviewed pages |
|---|---|
| `studio-welcome.jpg` | `getting-started/studio-tour` |
| `bundle-revisions.jpg` | `build/bundles-apis`, `build/deployments` |
| `flow-js-bindings.jpg` | `build/flow-js`, `build/flow-js-adapters` |
| `flow-canvas.jpg` | `build/flow-canvas`, `build/mappings` |
| `flow-test.jpg` | `build/testing-debugging` |
| `plugins-installed.jpg` | `plugins/adapters`, `plugins/marketplace` |
| `jdbc-connection.jpg` | `plugins/jdbc` |
| `policy-api-key.jpg` | `policies/overview`, `security/credentials` |
| `fleet-create.jpg` | `operations/fleets`, `operations/fleet-onboarding` |
| `targets-catalog.jpg` | `build/target-servers` |
| `product-create.jpg` | `publish/products-plans` |
| `product-operation-scope.jpg` | `publish/products-plans` |
| `portal-create.jpg` | `publish/managed-portals`, `publish/portal` |
| `ai-route-create.jpg` | `gateways/ai` |
| `events-workbench.jpg` | `gateways/event` |
| `worker-schedule.jpg` | `operations/worker-schedules`, `gateways/worker` |
| `mcp-expose-apis.jpg` | `gateways/mcp` |
| `api-metrics.jpg` | `operations/analytics` |
| `alert-rule-create.jpg` | `operations/alerts` |
| `trace-visual-timeline.jpg` | `operations/traces` |
| `trace-execution-log.jpg` | `operations/traces` |
| `trace-event-fields.jpg` | `operations/traces` |
| `identity-provider-create.jpg` | `security/identity-providers` |
| `secret-providers.jpg` | `security/secrets` |
| `certificate-create.jpg` | `security/mtls-certificates` |

## Verification

- All 25 replacement images visually inspected at their delivered dimensions; figure captions, alt text and full-size link labels reviewed together.
- Rendered trace guide inspected after the final build: image loads, proportional layout, updated caption and accessible full-size link confirmed. Corrected stale link labels and moved the policy inspector example out of the adapter-specific section.
- `npm test`: 56 passed, zero failures.
- `npm run test:site`: 193 pages validated and built; static-site integration test passed.
- Application `scripts/check-user-docs.sh`: all 193 page fingerprints match, zero implementation drift.
- `node scripts/screenshot-audit.mjs --wasl-root ../wasl`: 25 reviewed images, all UI source fingerprints match.
- `git diff --check`: passed.
