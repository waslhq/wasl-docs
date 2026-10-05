# Contributing to the documentation

Wasl documentation is authored for platform engineers, developers, operators, and OSS evaluators.
Keep changes factual, task-oriented, and explicit about support boundaries.

## Authoring conventions

- The site is Mintlify: every page is an `.mdx` file with `title`, `description`, and `icon`
  frontmatter.
- Use sentence-case headings and descriptive link text.
- Prefer one task per page. End every page with a useful next step.
- Use placeholders such as `<tenant-slug>` and `<credential>`; never commit real credentials,
  private hostnames, local filesystem paths, or temporary trackers.
- Mark preview, optional, and development-only behavior in the heading or an admonition
  (`<Note>`, `<Tip>`, `<Warning>`).
- Keep commands runnable from the repository root unless a page says otherwise.
- Internal links are root-absolute and extensionless (`/build/flow-js`), never relative or `.mdx`.
- Keep diagrams legible at the normal documentation viewport. Use `flowchart TB` for a workflow with
  more than five relationships or verbose labels; reserve `flowchart LR` for short, compact paths.
- Add new pages to the relevant group in `docs.json`, then run
  `npm test`, `npm run validate`, and `npm run check:links`.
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
claim and consult a verified source rather than guessing. The project owner must choose and
add a license before publishing this repository; see `LICENSE`.

## Layout notes

- `introduction.mdx`, `quickstart.mdx`, and `authentication.mdx` are the "Get started" landing
  pages; keep them pointed at the most common journeys.
- Section overviews (`<section>/overview.mdx`) route readers; keep their bullet lists current.
- The **API Reference** tab documents the consumer data-plane wire surfaces. When a gateway's
  public surface changes, update both the gateway guide and its `api-reference/` pages.
- `meta/design.md` and `meta/docs-coverage.md` are maintainer-facing contracts, not served pages.

## Task guide completeness

For each user task, include prerequisites, the Studio path or supported configuration, a complete
example, expected result, deployment/runtime verification, common failures, and cleanup where needed.
Verify option names and result shapes against the current implementation before writing examples.
Do not invent operations or copy outdated examples unchanged. Keep source-file provenance in `meta/`.

Published pages explain customer behavior and decisions. Keep database table layouts, internal class
names, reconciliation mechanics, authoring checklists, release gate histories, and maintainer notes
out of the site. Retain customer-relevant deployment variables, private-port restrictions, upgrade
commands, SDK contracts, and support limits. Use `meta/public-content-safety.md` for author review.
