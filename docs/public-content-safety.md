---
title: Public-content safety checklist
sidebar_position: 99
---

# Public-content safety checklist

Use this checklist before copying an internal note into the public documentation site.

- [ ] No credential, API key, token, password, secret value, or secret-bearing command is present.
- [ ] No private hostname, local filesystem path, temporary tracker, or operator-only identifier is
      present.
- [ ] The behavior is current in the parent repository, not a roadmap promise or implementation
      note.
- [ ] Preview and optional features are labeled; unsupported surfaces are stated plainly.
- [ ] Code examples use placeholders and do not encourage bypassing authentication or egress
      controls.
- [ ] Internal-only endpoints and control ports are described as internal and are not presented as
      public ingress.
- [ ] Links resolve within this site or point to an owner-approved public source.
- [ ] A reviewer can identify the source file and date of the behavior being documented.

The repository owner should re-run this checklist for each release and record any license or
provenance decision in the project contribution guide.
