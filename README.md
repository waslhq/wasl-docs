# Wasl developer docs

Public developer documentation for Wasl, built with [Mintlify](https://mintlify.com) (the same
framework Resend's docs use). Content lives in MDX files; navigation, theme, and branding are
configured in [`docs.json`](./docs.json).

## Preview locally

```bash
cd wasl-docs
npx mintlify@latest dev
```

Opens a live preview at http://localhost:3000 with hot reload. Run it on a different port with
`npx mintlify@latest dev --port 3333` to avoid clashing with another dev server.

## Check for broken links

```bash
node scripts/validate-docs.mjs      # navigation, frontmatter, root-absolute internal links
npx mintlify@latest broken-links
```

## Structure

```
wasl-docs/
├── docs.json                 # navigation (Documentation + API Reference tabs), theme, branding
├── introduction.mdx          # Start here
├── quickstart.mdx            # ~10-minute governed request
├── authentication.mdx        # App keys, OAuth, JWT, mTLS
├── getting-started/          # prerequisites, install, first request, verify
├── concepts/                 # platform model, fleets & tenancy, governance
├── tutorials/                # HTTP API, AI, MCP served/external, Event → Worker
├── build/                    # bundles, Flow(JS), targets, OpenAPI import, deployments
├── policies/                 # model, 24-key catalog, auth, limits, threat, AI
├── publish/                  # Products/Plans, entitlements, Portal
├── gateways/                 # API, AI, Event, Worker, MCP guides
├── governance/               # AI + MCP governance
├── plugins/                  # architecture, marketplace, Adapter SDK/TCK, adapters
├── security/                 # threat model, RBAC, providers, credentials, mTLS, secrets, egress
├── operations/               # production, analytics, traces, logs, fleets, database, clustering
├── reference/                # ports, surfaces, wire surfaces, env vars, terminology, versioning
├── api-reference/            # per-endpoint HTTP reference for the five gateways
└── logo/                     # wordmark + favicon
```

## Adding a page

1. Create an `.mdx` file with `title` / `description` / `icon` frontmatter.
2. Add its path (without `.mdx`) to the relevant group in `docs.json`.
3. Use root-absolute internal links (e.g. `/build/flow-js`), no file extensions.
4. Run `npx mintlify@latest broken-links` before handing off.

## Validation

```bash
npx mintlify@latest dev           # live preview; catches MDX/component errors
npx mintlify@latest broken-links  # internal link check across all pages
```

## Deploying

Connect the repository in the Mintlify dashboard (root directory `wasl-docs`) for hosted docs at
your domain, or self-host the generated site. The MDX is portable to other MDX-based frameworks.

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for authoring conventions, and `meta/docs-coverage.md` for
the maintainer-facing coverage matrix.
