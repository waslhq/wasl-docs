# Wasl docs design system

Status: locked for the standalone documentation site. This is a maintainer-facing contract for
the visual system; content authors should change the prose and information architecture only when
the documentation brief changes.

## Product intent

Wasl docs are a read-and-apply tool for platform engineers, developers, operators, security
reviewers, and OSS evaluators. The interface is documentation-first: readers should be able to
scan the index, keep the docs side rail in view, copy a safe command, and find the next verification
step without navigating a marketing funnel.

The tone is technical, restrained, and explicit about boundaries. The visual language is modern
minimal and austere: strong hierarchy, short rules, durable surfaces, and a small number of
meaningful accents. We do not use invented metrics, testimonials, release promises, fake browser
chrome, ambient orbs, pulsing status dots, gradient text, broad background gradients, or scroll
reveal effects.

## Studied brand DNA

The Wasl teaser reference was studied for its routed-node mark geometry, navy/blue/teal anchors,
Poppins display hierarchy, and Inter reading rhythm. The documentation site adopts those anchors
as semantic tokens while intentionally removing teaser-only waitlist and launch language.

| Reference signal | Documentation treatment |
| --- | --- |
| Routed-node Wasl mark | The navbar mark, favicon, and social card use the same four routed paths, node, and terminal. |
| Deep navy `#070b13` / `#0a111c` | Dark paper and raised surfaces (`--brand-navy-deep`, `--brand-navy`). |
| Blue `#3b82f6` / `#60a5fa` | Primary link, focus, active-sidebar, and code affordance tokens. |
| Teal `#14b8a6` / `#2dd4bf` | Secondary status and success signal; never a blanket page tint. |
| Poppins 600/700 | Headings, navigation title, table headings, and index labels. |
| Inter 400/500/600 | Body, labels, admonitions, and explanatory copy. |
| System monospace | Code, commands, port values, and protocol fields. |

Brand hex values are converted to named OKLCH tokens in `src/css/tokens.css`. Components consume
semantic tokens (`--color-accent`, `--color-secondary`, `--color-rule`, and so on) rather than
repeating raw values.

## Color and contrast

The light theme uses a near-white paper with deep navy ink; the dark theme uses the exact deep navy
anchors as its paper surfaces. Blue is the primary signal and teal is reserved for success or
secondary status. Danger has its own semantic token so an incident state is never confused with
brand teal.

All interactive states have a visible focus ring from `--color-focus`. Links use the stronger blue
semantic token in light mode and the readable `#60a5fa`-derived token in dark mode. Rules and code
surfaces are semantic so the same contrast relationship holds when the theme changes.

## Typography and delivery

`--font-display` is Poppins and `--font-body` is Inter, with explicit system fallbacks. The site
declares preconnects and a Google Fonts stylesheet in `docusaurus.config.ts` for static builds.
This is a documented network dependency: an offline deployment will use the declared system stack,
not an undisclosed font substitution. Code always uses `--font-code` and never inherits the display
face.

Headings are never italic and use a compact line height with modest negative tracking. Body copy
stays between readable measure limits (`ch`-based where useful). Uppercase labels are short and
used for navigation context, not decoration.

## Layout and responsive behavior

The homepage is Index-First: a compact statement of the platform followed by task rows, gateway
rows, and governance links. Documentation pages retain Docusaurus' N3 navigation pattern: navbar,
collapsible left side rail, content column, and a right table of contents at wide widths.

Spacing follows a 4pt rhythm (`--space-2xs` through `--space-3xl`). Rules separate sections instead
of card piles. The content measure is intentionally narrower than the full viewport so long commands,
tables, and Mermaid explanations remain scannable.

Responsive checkpoints are 320, 375, 414, 768, and 1280 pixels. The homepage switches from two
columns to one at 60rem and collapses index/gateway rows at 40rem. Touch targets use at least
2.75rem where practical. Tables scroll horizontally rather than forcing tiny type.

## Component contract

- **Navbar and footer:** use the routed-node mark, `Wasl` casing, a single bottom rule, and semantic
  paper surfaces. No gradient wordmark or animated indicator.
- **Links and buttons:** blue is the action signal; hover changes color, not layout. Focus rings
  remain visible in both themes.
- **Side rail and TOC:** active entries use blue-soft surface plus ink text; rules establish the
  rail without heavy shadows.
- **Admonitions:** a rule and semantic leading stripe communicate info, success, warning, or danger.
  Teal is reserved for success; warnings stay blue/amber-neutral rather than becoming brand green.
- **Code blocks:** Prism's maintained GitHub/One Dark themes provide syntax highlighting. The
  surrounding frame uses the semantic rule, code surface, monospace family, and low shadow only.
- **Tables:** use ink headings, rule borders, tabular numerals, and horizontal overflow on narrow
  screens. Never encode meaning by color alone.
- **Mermaid:** diagrams use the Docusaurus Mermaid theme and are always introduced and followed by
  accessible prose that names the decision or boundary being shown.
- **Homepage index:** task and gateway navigation is semantic `ul`/`li` content, not decorative divs.

## Motion and interaction

Motion is motion-cut. Short color, border, and opacity transitions are acceptable for hover/focus;
no component moves to reveal itself and no status dot pulses. The reduced-motion media query removes
transitions and restores native scroll behavior.

## Asset contract

`static/img/wasl-mark.svg` and `static/img/favicon.svg` are the teaser-derived routed-node mark with
the original geometry. `static/img/wasl-social-card.png` is a local 1200×630 raster composed from
that mark and the same navy/blue/teal anchors, with documentation language only. Social crawlers
receive PNG rather than SVG.

## Review checklist

Before a visual change is accepted, confirm:

1. The change uses a named token and works in both themes.
2. The first screen at 1280×800 keeps the docs purpose and primary routes visible.
3. Widths 320–414 do not introduce horizontal page overflow or inaccessible controls.
4. Focus, link, table, code, admonition, and Mermaid treatments still read as one system.
5. No teaser-only launch language, broad gradients, ambient effects, fake chrome, or invented proof
   has entered the documentation UI.
6. `npm run validate` and the static asset dimension/secret scans pass.
