# WASL documentation

Task-oriented WASL documentation built with Mintlify. This is a standalone repository: run the
following commands from its root. Application build/run commands in the site refer to the WASL
application repository instead.

## Preview and validate

Use Node.js 22 or newer. Dependencies are pinned in `package-lock.json`.

```bash
npm ci
npm test
npm run validate
npm run check:links
npm run dev -- --port 3333
```

Open http://localhost:3333. The local validator checks navigation coverage, required frontmatter,
unique icons within a navigation group, Markdown/component links, anchors, assets, JSON examples,
and long horizontal diagrams. MDX compilation catches syntax errors across every page. Mintlify's
link checker and a browser preview complement those checks; neither proves live runtime behavior.

## Content structure

- `getting-started/`: role-based paths, installation, Studio orientation, first request, runtime quickstarts.
- `concepts/` and `tutorials/`: platform concepts and complete API, AI, MCP, and Event/Worker journeys.
- `build/`: bundles, FlowJS, mappings, integration utilities, targets, tests, and deployments.
- `policies/`: stage model, current 26-type catalog, authoring/release lifecycle, and focused guides.
- `publish/`: Products, Plans, subscriptions, consumer onboarding, and managed Portals.
- `gateways/` and `api-reference/`: runtime operation and consumer wire contracts, including A2A Preview.
- `governance/`: AI providers, AI Systems, AI/MCP governance.
- `plugins/` and `security/`: integration development, tenant identity, credentials, secrets, and egress.
- `operations/`: production, recovery, fleets, traces, usage, AI investigation, log sink configuration, and troubleshooting.
- `reference/`: ports, configuration, support boundaries, terminology, and documentation map.
- `meta/`: maintainer provenance and authoring/design notes, not served as documentation pages.

`docs.json` owns navigation and branding. Add every MDX page to its relevant group and use
root-absolute, extensionless links. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Hosting and release

For this standalone repository, configure the Mintlify project to use the repository root. If the
content is embedded in a larger checkout, use that checkout's docs subdirectory instead. Hosted
publication and domain settings are managed separately from content authoring.

The site describes the current development tree and marks feature-specific Preview boundaries.
It does not declare a supported release. Resolve the existing license placeholder with the project
owner before public publication. See [coverage](meta/docs-coverage.md), [source review](meta/source-review.md),
and [design notes](meta/design.md).
