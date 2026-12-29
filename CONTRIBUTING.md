# Contributing to the documentation

Wasl documentation is authored for platform engineers, developers, operators, and OSS evaluators.
Keep changes factual, task-oriented, and explicit about support boundaries.

## Authoring conventions

- The site uses Mintlify-compatible MDX: every page is an `.mdx` file with `title`, `description`, and `icon`
  frontmatter.
- Use sentence-case headings and descriptive link text.
- Prefer one task per page. End every page with a useful next step.
- **Write scannable, Apigee-style user guides:**
  - Keep paragraphs to **2–4 sentences** (~60 words max). Break up dense explanations with bullet
    lists, tables, or subheadings.
  - Lead with the **happy path**. Use `<Steps>` / `<Step>` for multi-step procedures.
  - Use `<Tabs>` / `<Tab>` when presenting alternatives (for example, Studio UI vs. Management API,
    or backend/gateway variants) instead of repeating prose.
  - Put edge cases, legacy compatibility notes, and UI micro-behaviors in `<AccordionGroup>` /
    `<Accordion>` sections near the bottom of the page so technical accuracy is preserved without
    interrupting the main task.
  - Add a compact Mermaid diagram (`flowchart LR` for ≤ 5 links, `flowchart TB` for larger graphs)
    for core lifecycles and object models.
- Use placeholders such as `<tenant-slug>` and `<credential>`; never commit real credentials,
  private hostnames, local filesystem paths, or temporary trackers.
- Mark preview, optional, and development-only behavior in the heading or an admonition
  (`<Note>`, `<Tip>`, `<Warning>`).
- Keep commands runnable from the repository root unless a page says otherwise.
- Internal links are root-absolute and extensionless (`/build/flow-js`), never relative or `.mdx`.
- Keep diagrams legible at the normal documentation viewport. Use `flowchart TB` for a workflow with
  more than five relationships or verbose labels; reserve `flowchart LR` for short, compact paths.
- Add new pages to the relevant group in `docs.json`, then run
  `npm test` and `npm run test:site`. Mintlify authors can also run `npm run check:links`.
- Section groups in `docs.json` are collapsible accordions: set `"expanded": true` for the group a
  reader should see first (the active group auto-expands when a reader lands on one of its pages).

## Public audience

This repository is publicly available customer documentation. Describe supported behavior,
setup, verification, troubleshooting, and customer responsibilities. Keep internal cloud
resource inventories, signing-operator procedures, release gate histories, CI workarounds,
test tenant names, and implementation trackers in the parent repository's internal docs.
Do not direct customers to internal runbooks as a prerequisite. Public certificate fingerprints,
expiry dates, customer configuration variables and supported-version limits belong here when
needed to operate Wasl safely.

## Scope and provenance

The source of truth is the parent Wasl repository. When behavior is uncertain, omit the
claim and link to a verified source rather than guessing. The project owner must choose and
add a license before publishing this repository; see `LICENSE`.

## Layout notes

- `introduction.mdx`, `quickstart.mdx`, and `authentication.mdx` are the "Get started" landing
  pages; keep them pointed at the most common journeys.
- Section overviews (`<section>/overview.mdx`) route readers; keep their bullet lists current.
- The **API Reference** tab documents the consumer data-plane wire surfaces. When a gateway's
  public surface changes, update both the gateway guide and its `api-reference/` pages.
- `meta/design.md` and `meta/docs-coverage.md` are maintainer-facing contracts, not served pages.

## Static rendering and search

`npm run build` produces the independently hostable site in `dist/`. `docs.json` is the
public-page allowlist. Do not copy the whole repository to a web root. Maintainer files under
`meta/` must stay outside the site and search index.

Keep root-absolute source links; the renderer adds `DOCS_BASE_PATH` for deployments under a path.
When adding a component, implement it in `scripts/static/site.mjs` and verify its rendered
content. Run `npm run test:site` for both a root build and a prefixed build when changing routing,
assets, or search. Search must include useful article content and exclude navigation chrome.

Render diagrams from locally shipped modules, keep code examples copyable, and test changes
with browser search, section links, keyboard dismissal, and mobile navigation. The hosting
commands and environment variables are documented in `README.md`.

## Policy reference and Flow examples

`scripts/generate-policy-reference.mjs` renders all policy field tables and templates from
`meta/policy-catalog.snapshot.json`. When the product catalog changes, review the snapshot against
the installed catalog, update it, and run `npm run generate:policies`. Keep interpretation and
configuration caveats in the generator so regeneration preserves them. The snapshot is not published.

`scripts/flow-examples.test.mjs` extracts the actual JavaScript blocks from the adapter guides.
Its fixtures verify syntax, helper parameters, result envelopes, validation, cache degradation, and
required-operation failures. They do not qualify live driver connectivity or backend permissions.
Retest through the intended fleet before declaring runtime compatibility.

## Review against the implementation

`meta/implementation-audit.json` maps every navigation page to reviewed Wasl source paths. The
source fingerprints include directory contents, so new and removed implementation files trigger
review as well as edits. Reviewed page digests also make undocumented content changes visible.
These records are maintenance evidence, not served pages or a runtime support guarantee.

For a product change or a public-doc correction:

1. Run `npm run check:implementation -- --wasl-root /path/to/wasl` (or set `WASL_SOURCE_ROOT`).
2. Review the reported source changes against actual handlers, UI, configuration fields, and tests.
   Update the affected guides, navigation, examples, support labels, and related endpoint pages.
   Check retired features for retained runtime compatibility before removing their documentation.
3. If the policy catalog changed, update `meta/policy-catalog.snapshot.json` from the current
   runtime catalog, review its defaults against implementation, and run `npm run generate:policies`.
4. After semantic review, explicitly record it with
   `npm run check:implementation -- --record-review --profile canvas --reason "Describe the reviewed change" --wasl-root /path/to/wasl`.
   Use the relevant profile from the manifest. Repeat `--profile` for a change spanning several
   reviewed profiles so their page digests and fingerprints are recorded atomically; `--all` is
   for a complete section audit.
5. Run `npm test`, `npm run check:implementation -- --wasl-root /path/to/wasl`, and
   `npm run test:site`. Verify the changed journeys in a browser. Use a prefixed build when routing
   or search changed. Add every new public page to the manifest with its source profiles before
   recording the review.

Do not acknowledge fingerprints simply to silence a failure. If source is unavailable,
`npm run check:coverage` checks only public-page review coverage; report the missing implementation
verification. CI performs that coverage check and static-site checks without requiring a private
source checkout. Product changes must also run `scripts/check-user-docs.sh` in the Wasl repository.
Hash checks identify watched drift; human review and appropriate deployed qualification remain
necessary to establish that prose and examples are correct.

## Task and reference quality

A task guide follows **goal → prerequisites/permissions → steps → expected result → verification → troubleshooting → cleanup → next step**. State whether it is a tutorial, task guide, conceptual explanation, or lookup reference. Use the actual Studio labels; retain existing URLs when regrouping navigation.

A policy reference must include reviewed behavior, defaults versus runtime enforcement, allowed stages, dependencies/state scope, field tables, a complete starting definition, specific positive/negative/degraded cases, and troubleshooting. `generate:policies` generates both the consolidated reference and focused policy pages from the snapshot and reviewed catalog; change the generator's interpretation and verification cases when behavior changes.

Run `npm run generate:examples` after changing published example scripts or packaging inputs. The example generator creates canonical YAML bundle assets and deterministic ZIP downloads, with separate project setup templates and fixtures. `npm test` checks archived bundle alignment and executes normal/invalid/empty/outage fixture paths. Those checks simulate connectors; live qualification still requires the intended runtime, plugin, driver/backend, TLS, and permissions.

Before publishing a product release, confirm its build/version, supported surfaces, Preview limits, migration instructions, and live tutorial results. Preserve a release-specific documentation archive only for an actual published release; do not relabel development-tree docs as stable. Update the public documentation release notes and baseline metadata when the set changes. The development baseline is shown on every page.

Review navigation/search with a reader's actual terms, including legacy names. Keep search aliases narrow; never rewrite technical IDs or policy field names. Browser QA covers topic filters, keyboard dismissal/focus, breadcrumbs, section links, downloads, and mobile navigation. The feedback link opens a user-authored GitHub issue; the site does not collect payloads or automatically transmit diagnostic data.

## Public authoring checklist

Keep author review notes in `meta/public-content-safety.md`, outside navigation and search.
The pending-checkout work is preserved in commit `8c1d828`; when reconciling it, retain current
runtime contracts and verify added guides against the implementation.
