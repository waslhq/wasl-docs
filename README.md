# Wasl documentation

This directory is a standalone Docusaurus 3 site for a future open-source Wasl release. It is
intentionally separate from the parent platform repository so the public information architecture,
validation, and release decisions can evolve without copying internal implementation notes.

## Local authoring

Requirements: Node.js 20 or newer and npm. The Docusaurus Mermaid theme currently declares Node 20
as its supported runtime.

```bash
npm install
npm run start
```

Open the local URL printed by Docusaurus. The site uses the standard Docusaurus docs plugin with a
TypeScript config, a generated sidebar, light/dark color modes, and Mermaid diagrams. It does not
ship a hosted search service or an unreviewed local-search dependency; navigation and browser find
remain available while the owner evaluates a maintained search option.

## Validation

Run the focused checks while editing:

```bash
npm run typecheck       # TypeScript config, sidebar, and page checks
npm run lint:markdown   # Markdown style for authored pages
npm run check:links     # Links, anchors, duplicate routes/titles, and sidebar coverage
npm run check:mermaid   # Diagram fences, declarations, balance, and count
npm run build           # Docusaurus production build; broken links throw
```

The full local gate is:

```bash
npm run validate
```

## Dependency audit

The site is a static build: all Docusaurus, Mermaid, React, and validation packages are
`devDependencies`, and the deployable artifact is `build/`. With the current lockfile,
`npm audit --omit=dev` reports **0 vulnerabilities** across the single runtime package. A full
`npm audit` reports **25 build-time findings (19 high, 6 moderate)**:

- `image-size <=2.0.2` (GHSA-w3rx-r6r6-pgpr and GHSA-5p2g-fcmc-qvqq) is reached through
  `@docusaurus/mdx-loader` and can affect a build that parses hostile image metadata.
- `serialize-javascript <=7.0.4` (GHSA-5c6j-r48x-rmvq and GHSA-qj8w-gfj5-8c6v) is reached through
  Docusaurus's `copy-webpack-plugin` and `css-minimizer-webpack-plugin` build path.
- The remaining Docusaurus packages inherit those findings; `sockjs → uuid` and
  `webpack-dev-server` account for the six moderate findings.

No audit finding is in the generated browser/runtime artifact when only `build/` is served. Do not
run force fixes or override Docusaurus transitive dependencies blindly. Re-run both audits when a
compatible Docusaurus release addresses the build chain, and keep untrusted content out of the
build worker until then. The local-search plugin was removed because its dependency path did not
offer a clean compatible remediation; the static docs remain navigable without it.

CI is defined in `.github/workflows/ci.yml` but is not published or connected to a remote repository
by this task.

## Information architecture

- **Getting started** — prerequisites, source/portable install, first governed request, and verification.
- **Concepts** — control/data planes, fleets, tenants/RBAC, revisions, and governance.
- **Gateways** — API, AI, Event, Worker, and MCP user guides.
- **Governance** — AI Systems/routes/evidence and MCP servers/grants/products.
- **Tutorials** — connected HTTP API, AI, MCP, Event, and Worker journeys.
- **Build and integrate** — bundles, Flow(JS), targets, deployment, and OpenAPI import.
- **Policies** — the maintained 24-type catalog plus practical authentication, limits, threat, and AI guides.
- **Publish and consume** — Products, Plans, Apps, entitlements, and Portal onboarding.
- **Plugins and adapters** — marketplace lifecycle, SDK/TCK, and connector maturity boundaries.
- **Security and identity** — threat model, RBAC, providers, credentials, mTLS, secrets, egress, and incidents.
- **Operations** — analytics, traces, logs, fleets, database, clustering, upgrades, and troubleshooting.
- **Reference** — ports, support surfaces, wire paths, environment names, and terminology.

The homepage and [documentation map](docs/reference/documentation-map) route readers by role, task,
and gateway. Each page ends with a useful next step so a reader can move from orientation to action
without a sitemap scavenger hunt.

The docs tree is version-ready but intentionally unversioned. When the owner selects a release, set
an approved value before running:

```bash
OWNER_APPROVED_VERSION="${OWNER_APPROVED_VERSION:?Set an owner-approved release version first}"
npm run version:docs -- "${OWNER_APPROVED_VERSION}"
```

Review the generated `versioned_docs/` and `versioned_sidebars/` trees before publishing.

## Contribution conventions

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before adding a page. Keep copy specific and factual; use
placeholders for credentials and tenant names; label Preview and development-only behavior; add every
new page to `sidebars.ts`; and run `npm run validate` before handing off.

## Public-content safety

Use [`docs/public-content-safety`](docs/public-content-safety) as a release checklist. Never copy
credentials, live keys, private paths, temporary trackers, internal implementation notes, or
unreleased roadmap promises into this site. The parent repository is the factual source for the
current public behavior, but owner review is required before publishing any page. The `LICENSE` file is intentionally a
placeholder: the project owner must select and add the project license before a public release.

## Facts intentionally omitted pending owner decision

- A canonical public documentation hostname and repository organization.
- The project license and contribution CLA/policy.
- Versioned compatibility matrices beyond the current source boundaries.
- Release support windows, SLAs, commercial plans, testimonials, usage metrics, and roadmap dates.
- Production credentials, provider keys, tenant names, private hostnames, and internal deployment
  trackers.

These omissions are deliberate. Add them only when an owner approves the source and public wording.
