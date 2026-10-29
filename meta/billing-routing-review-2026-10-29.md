# Billing routing review — 2026-10-29

Reviewed the Studio-built Canvas scenario against the saved YAML plan, target field schemas,
target resolution, Secret permissions, branch yields and live local fixture receipts. Both SAP
and Oracle passed before and after closing/reopening the saved Flow, with distinct Basic
credentials. Unsupported configuration stopped at the explicit 422 Check without a fixture call.
Customer instructions now describe Configuration comparisons, one named target per branch,
host-only passwords and the endpoint-origin/path distinction. Preview and direct-Studio versus
deployed admission boundaries remain explicit.

The output-variable popup fix prevents a cleared selection from rendering during modal teardown.
Its regression test models a modal retaining slots after show=false. This changes no Flow runtime,
Worker admission/retry/recovery behavior, mapping contract or public API. Reviewed the Canvas and
Worker profiles affected by the shared Canvas source; other associated guide claims are unchanged.
Reviewed target instructions against the existing http-origin schema and per-alias Secret grants.

Evidence and exact limitations are recorded in the source checkout at
docs/testing/BILLING_CONFIGURATION_ROUTING_2026-10-29.md. The demo is undeployed, uses synthetic
credentials only, and was tested with a temporary loopback-host egress profile. Real SAP/Oracle
services, production TLS/IAM and runtime admission are not qualified by these results.
