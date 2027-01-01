# WASL documentation

Task-oriented WASL user documentation. Build a complete static site with browser-based Pagefind
search and host it on your own domain. Reading and searching the published site require no
Mintlify account, API key, search server, or WASL backend.

Run documentation commands from this repository. Application build/run commands inside the
pages refer to the separate WASL application repository.

## Build and preview

Use Node.js 22 or newer. Dependencies are pinned in `package-lock.json`.

```bash
npm ci
npm test
npm run test:site
npm run preview -- --port 3333
```

Open http://localhost:3333. `test:site` validates content, builds all public pages and the search
index, and checks the generated routes, anchors, local assets and excluded maintainer files.
For a build without the HTTP integration checks, run `npm run build`.

`npm run dev` builds and starts the same preview. After editing content, rebuild with
`npm run build` and reload the browser; this preview does not watch source files.

The site includes search with matching sections and excerpts, a keyboard shortcut (`Cmd+K` or
`Ctrl+K`), mobile navigation, a table of contents, syntax highlighting, copy buttons, diagrams,
and light/dark themes. Pages remain readable without JavaScript; search and rendered diagrams
require JavaScript. Preview through HTTP rather than opening `index.html` as a local file.

## Maintain Studio screenshots

Public captures live in `images/studio/` and are copied into `dist/images/`. Use native MDX
`figure`, linked `img`, and `figcaption` markup so screenshots remain portable to Mintlify and
independent static hosting. Include meaningful alt text and explain the relevant control, state,
or result in the caption. Prefer task-local screenshots over a separate image gallery.

Capture actual Studio views with synthetic examples or empty configuration forms. Do not publish
credentials, private keys, personal account information, internal SQL/schema details, or actual
customer payloads. Inspect the saved image after capture: check framing, rendered fonts, dialog
animations, and the visible background. Name JPEG captures `.jpg`; do not relabel their bytes.

`meta/screenshots.json` records the capture date, Wasl commit, image digest, public uses, and
fingerprints of relevant UI sources. This maintainer record is excluded from the published site.

```bash
npm run check:screenshots
npm run check:screenshots -- --wasl-root /path/to/wasl
```

Validation checks image bytes, captions, alt text, full-size links and manifest coverage. The source
check flags changes in the watched UI files and shared theme sources; it does not detect every
possible visual change or replace human review. The hosting-artifact workflow runs both source
and screenshot checks against its selected Wasl checkout.

When a capture is flagged, open the affected task in that build, compare the screenshot with the UI
and instructions, and recapture as needed. After visual and public-content review, update its digest,
date, source commit and fingerprints, and record the affected guide review in
`meta/implementation-audit.json`. Do not update fingerprints merely to silence a failure. Run
`npm run test:site` at both root and path-prefix hosting locations before publishing.

The source remains compatible with Mintlify. Its optional preview and link checker are:

```bash
npm run dev:mintlify -- --port 3334
npm run check:links
```

Those commands are not needed to build or host the independent site.

## Hosting the static site

Deploy **only the contents of `dist/`** to your static host. `npm run build` renders MDX to HTML,
then regenerates Pagefind's index from the public article content. Navigation and maintainer
notes are not indexed. Search assets and diagram modules ship with the site and load from your
own host. Rebuild and deploy the whole output after changing documentation; deploying HTML
without its matching `pagefind/` directory leaves search stale or unavailable.

For a documentation domain such as `https://docs.example.com`:

```bash
DOCS_SITE_URL=https://docs.example.com npm run build
```

`DOCS_SITE_URL` is optional; it enables canonical URLs, `sitemap.xml`, and `robots.txt`.
Use an origin with no path. For hosting at a path such as `https://example.com/wasl-docs/`:

```bash
DOCS_SITE_URL=https://example.com DOCS_BASE_PATH=/wasl-docs npm run test:site
npm run preview -- --port 3333
```

Open http://localhost:3333/wasl-docs/. Deploy `dist/` contents at `/wasl-docs/` on the host.
The build rewrites internal page links, logos, scripts and search result URLs for that prefix.
Changing the deployment path requires rebuilding. Leave `DOCS_BASE_PATH` unset for a root site.

Typical static-host configuration:

| Setting | Value |
| --- | --- |
| Project directory | This repository's root |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Publish/output directory | `dist` |
| Runtime server | None |
| Optional build environment | `DOCS_SITE_URL`, `DOCS_BASE_PATH` |

These settings work for static hosts such as Cloudflare Pages or Netlify. For GitHub Pages,
set `DOCS_BASE_PATH` to the repository path when using a project URL; use an empty prefix for
a domain served at its root. An Actions job can run `npm ci`, `npm test`, `npm run test:site`,
and upload `dist/` as the Pages artifact. Configure the hosting destination separately.

For Nginx at a domain root, copy `dist/` contents into its document root and serve real files:

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;
    include /etc/nginx/mime.types;

    location / {
        try_files $uri $uri/index.html =404;
    }
    error_page 404 /404.html;
}
```

Ensure the server serves `.js` and `.mjs` as JavaScript, and `.wasm` as `application/wasm`.
Serve extensionless routes from their directory's `index.html`; do not replace missing paths
with the home page. Add HTTPS through your normal ingress or hosting provider. For a subpath,
place the output under that prefix and adjust the error-page path accordingly.

After deployment, load a deep URL directly, search for **Loki** and **Kafka**, follow a matching
section, and confirm there are no failed `/pagefind/` or diagram-module requests. If search fails,
check that the entire output was deployed at the built prefix and clear stale HTML/search caches.
Deploy each build atomically where supported. The preview server binds loopback and is for local
verification; use your static host or web server for production.

## The public site

Every push to `main` runs **Publish documentation** (`.github/workflows/publish.yml`), which tests, builds and publishes
the site to https://docs.waslhq.com with GitHub Pages. To go back, revert the change on `main`. The domain is set under
**Settings → Pages**; its DNS record is a `CNAME` from `docs` to `waslhq.github.io`.

## Prepare a checked hosting artifact

Run **Build hosting artifact** from GitHub Actions once this workflow is on the default branch.
Select the Wasl source commit/tag/branch, the optional site origin, and optional path prefix.
The workflow checks public documentation against that exact Wasl checkout, runs the example
fixtures, builds the site, verifies all public routes/assets, and uploads the complete `dist/`
contents as `wasl-docs-site-<run-id>`. It does not publish to a hosting provider.

For a private Wasl source repository, configure `WASL_SOURCE_READ_TOKEN` with read access to
`waslhq/wasl`; the default repository token might not have access across repositories. A missing
checkout or stale implementation review fails the build. See
[GitHub artifact download instructions](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/downloading-workflow-artifacts).
Artifacts expire after 14 days; retain the validated output with your release records.

Deploy the extracted contents at the exact origin/path used for the build. Include `pagefind/`
and diagram modules, and check a deep URL, search result, downloadable example, and missing URL
after publishing. Keep the prior complete build for rollback. Rebuild whenever the origin or path
changes. Live connector qualification remains a separate check in the Wasl source repository.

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
- `meta/`: maintainer provenance and design notes; never copied into the static site.
- `scripts/static/`: the MDX renderer, site assets, builder and local preview server.

`docs.json` owns page navigation and branding. Every public page must appear in its navigation.
The build publishes those pages, `logo/`, `examples/`, and generated site assets only. Add
root-absolute, extensionless links. New MDX components need a matching renderer implementation;
unknown components fail the build instead of hiding content. See [CONTRIBUTING.md](CONTRIBUTING.md).

The site describes the current development tree and marks feature-specific Preview boundaries.
It does not declare a supported release. The repository's existing license placeholder is tracked
separately in `LICENSE`. Maintainer references: [coverage](meta/docs-coverage.md),
[source review](meta/source-review.md), and [design notes](meta/design.md).


## Keep guides aligned with Wasl

Run `npm run check:implementation -- --wasl-root /path/to/wasl` against the source checkout
whose behavior you are documenting. It reports changed implementation sources and affected pages.
`npm run check:coverage` verifies every public page has current review evidence, without claiming
to have checked source drift. See `CONTRIBUTING.md` and `meta/implementation-audit.md` for the
explicit review/acknowledgement workflow. Maintainer evidence stays outside `dist/` and search.

## Focused references and example downloads

Navigation follows development, testing, deployment, publishing, and operations tasks. Existing page URLs remain valid. Policy pages are generated with `npm run generate:policies`; sample bundle/project ZIPs are generated with `npm run generate:examples`. The site publishes the approved downloads under `examples/downloads/`.

Search runs locally in the reader's browser and provides Section/Surface filters plus selected legacy-term aliases. Every page links its current development baseline to version guidance; release-specific archives must correspond to real supported releases.

## Live example qualification

The Wasl source repository includes `scripts/qualification/docs-examples.sh`. Point `WASL_DOCS_ROOT`
at this checkout and run it from Wasl with Java 25, Maven, Python 3, ripgrep, and Docker Compose.
It executes the exact downloadable examples through Wasl's FlowEngine and the real JDBC, Kafka,
and Redis plugins, using disposable backends. It covers pooled and unpooled GraalJS execution,
invalid inputs, persisted results/events, and backend outages. The Wasl-side README documents the
isolated ports, cleanup, evidence, and optional GitHub Actions workflow.

This qualifies the flow scripts and connector operations. Studio import, deployed API auth/routing,
publication, and production TLS remain separate checks. Fixture tests alone do not prove live
backend behavior. Scripts with early returns use an immediately invoked function so they remain
valid when context pooling is disabled.
