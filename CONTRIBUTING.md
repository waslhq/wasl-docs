# Contributing to the documentation

Wasl documentation is authored for platform engineers, developers, operators, and OSS evaluators.
Keep changes factual, task-oriented, and explicit about support boundaries.

## Authoring conventions

- Use sentence-case headings and descriptive link text.
- Prefer one task per page. End every page with a useful next step.
- Use placeholders such as `<tenant-slug>` and `<credential>`; never commit real credentials,
  private hostnames, local filesystem paths, or temporary trackers.
- Mark preview, optional, and development-only behavior in the heading or an admonition.
- Keep commands runnable from the repository root unless a page says otherwise.
- Add new pages to `sidebars.ts`, then run `npm run validate`.

## Scope and provenance

The source of truth for Phase 1 is the parent Wasl repository. When behavior is uncertain, omit the
claim and link to an owner-approved source rather than guessing. The project owner must choose and
add a license before publishing this repository; see `LICENSE`.
