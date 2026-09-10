# Documentation design and authoring

The site uses Mintlify's `mint` theme. `docs.json` configures its navigation, blue brand colors,
light/dark backgrounds, and the SVG files under `logo/`. There is no Docusaurus configuration,
custom token stylesheet, or separate React landing page in this repository.

## Reader experience

Lead with the task and expected outcome. Follow with prerequisites, concrete steps, a verification
checkpoint, relevant failures, and a useful next link. Section overviews route readers to tasks;
reference pages provide exact keys, paths, types, and limits. Keep operator, consumer, and runtime
responsibilities distinct. Do not imply that a saved artifact is deployed or a credential is an entitlement.

Use Mintlify's standard Steps, Cards, callouts, tables, and code blocks where they improve scanning.
Use root-absolute extensionless links in Markdown and component attributes. Prefer short tables;
keep wide reference tables horizontally scrollable. Choose a different icon for each page within
a navigation group. Preserve the established branding rather than adding decorative landing-page effects.

## Diagrams and examples

Use top-to-bottom Mermaid for workflows with more than five relationships. Explain the operational
boundary in prose as well as the diagram. Avoid dense labels that require zooming on a laptop.
Code examples must use placeholders or public synthetic data. Distinguish shell variables, public
aliases, resource IDs, and credential secrets. Include the expected result and relevant partial-failure
behavior; do not imply that an example was exercised against a real provider when it was only checked statically.

## Verification

Run `npm test`, `npm run validate`, and `npm run check:links`. Preview representative landing,
tutorial, table-heavy, and API reference pages. Check navigation, theme contrast, code overflow,
component rendering, and narrow-screen usability. Preview labels must remain visible alongside
features whose support differs from the established runtimes.

Actual theme layout and typography are owned by the pinned Mintlify tooling. Changes to hosting,
release versioning, or licensing are separate decisions from editing the content.
