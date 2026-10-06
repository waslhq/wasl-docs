# HTTP lifecycle walkthrough — 2026-10-06

Maintainer evidence only. This file is excluded from public navigation and search. No credential
values are retained here or in the example fixtures.

## Scope

Reviewed Wasl source commit `8c5102906d36ea5c91a7ec3c18c0b872f040fb8d` and exercised its local
development setup through Studio browser controls and requests to the API Gateway. This is not
qualification of a released binary, a fresh installation, external adapter/backend connectivity,
production ingress, or all runtime types. Studio was served on 9090; the synthetic route ran on
the local API Gateway in the Default Tenant/default fleet. The unrelated service on 5173 was not
used as Wasl Studio.

The synthetic bundle was `docs-http-lifecycle-20261006`, with base path
`/docs-lifecycle-20261006` and GET operation `/orders/{id}`. Its Product selected only that
operation/fleet. The App explicitly selected the Default Plan with a quota of 100 requests per
day. API-key authentication stayed enabled throughout. No downstream calls or writes were made.

## Observed results

| Check | Result | Correlation evidence |
|---|---|---|
| Direct Studio Flow test | 200; `status: accepted`, `source: flow`, `id: null`. Direct mode does not extract the route parameter. | Browser result |
| Authenticated deployed revision 1 | 200; `id: "123"`, `status: accepted`, `source: flow` | `9a3b62464cd54af8` |
| Missing-key gateway request | 401; `UNAUTHORIZED`, API key required | `fec1fe4fba3a4575` |
| Studio API policies + Flow, Draft revision 2 | Deliberate 503; `Simulated dependency outage`. Studio labels the HTTP error Execution failed. | `4be24686-2e57-4cd9-a650-251c7362dc13` |
| Missing-key Studio test of revision 2 | 401 before the controlled Flow response | Browser result |
| Gateway while revision 2 remained Draft | Revision 1 still returned 200 | `b0292ef81ef2480b` |
| Revision 2 deployment preflight | All nine readiness checks passed | Browser readiness dialog |
| Gateway after deploying revision 2 | 503; recovery-exercise body and correlation ID | `cb999e71fee848ab` |
| Trace inspection | Six events; API-key policy succeeded, Flow completed, response event recorded HTTP 503 and the exact synthetic body | `cb999e71fee848ab` |
| Rollback from revision 2 to revision 1 | Automatic preflight passed; fresh authenticated request returned baseline 200 | `e73d5f56347347b8` |
| Missing-key request after rollback | 401; authentication remained enforced | `b5b646ddd8544db5` |
| Undeployment | Fresh request returned 404, no deployed API at the test path | `3e1c06c5bbc14188` |

The initial authorized request returned 500 because the already-running gateway JVM could not load
a class from its development build (`FlowAdmission$Lease`). The current engine JAR contained that
class. Restarting the local gateway with its existing configuration restored the baseline 200;
no source or authentication change was needed. This environment repair is separate from the
deliberate Flow-level 503 exercise.

## Cleanup

The temporary App credential was revoked in Studio and its local temporary file removed. The
bundle was undeployed and the fresh 404 verified. Sealed revisions, deployment history, the
synthetic App, and its narrowly scoped Product/subscription remain for evidence; no permanent
record deletion was performed. The revived local gateway remains running with its normal
configuration. Diagnostic requests stopped after the exercise; no global tracing configuration
was changed.

## Documentation changes and repeatability

Corrected bundle creation when skipping the optional backend, base-path handling, credential
ordering, explicit Default Plan limits, direct versus API-aware test expectations, automatic
deployment readiness, the fleet-specific rollback action, and cleanup expectations. Added the
controlled-failure/recovery exercise to the HTTP guide and linked it from the quickstart and
integration lifecycle.

`scripts/http-lifecycle.test.mjs` executes the actual published scripts with bounded fixtures. It
checks routed versus direct expectations, encoded target path segments and upstream status, and
the controlled 503's correlation evidence without dependency calls. Those fixtures complement
this live walkthrough; they do not themselves exercise GraalJS, policy evaluation, or deployment.

Public docs checks include unit tests, MDX/navigation/link validation, 188-page static-site
integration checks, and implementation fingerprints. Future walkthroughs must obtain new live
correlation evidence rather than reusing the IDs above as proof of current serving behavior.
