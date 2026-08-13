---
title: Documentation versioning
sidebar_position: 5
---

# Documentation versioning

The repository starts with one current documentation set. Its directory layout is intentionally
compatible with Docusaurus versioning, but no release number is asserted yet.

When the project owner chooses a supported release, set that approved value explicitly and freeze
the current set with:

```bash
OWNER_APPROVED_VERSION="${OWNER_APPROVED_VERSION:?Set an owner-approved release version first}"
npm run version:docs -- "${OWNER_APPROVED_VERSION}"
```

The command intentionally does not choose or imply a release number. Do not replace the guard with
a provisional value until the owner has approved the support window, license, and compatibility
source.

Docusaurus will create a `versioned_docs` tree whose directory name starts with `version-` followed
by the exact owner-approved value supplied through `OWNER_APPROVED_VERSION`. Never substitute a
placeholder or an unapproved number. Review every copied page, update compatibility and Preview
boundaries for that release, and keep the unversioned `docs/` tree as the next development set. Do
not version a release until its support window, license, and public compatibility source have been
approved.

## Versioning rules

- Version behavior and compatibility, not private implementation details.
- Keep ports and terminology stable where possible; call out changes in the version note.
- Never copy credentials, local paths, temporary trackers, or unreleased roadmap claims into a
  versioned tree.
- Run `npm run validate` after generating or editing a version.

## Next step

Read [supported surfaces](surfaces) before freezing a version and [public-content safety](../public-content-safety)
before publishing it.
