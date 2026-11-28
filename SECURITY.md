# Security Policy

## Local-first architecture

ScholarLab's public site is fully static. The personal learning workspace
(Phases 3+) stores notes, PDFs, highlights, and progress in the student's own
browser storage (IndexedDB). There is no server that holds student data, and
no document is transmitted anywhere by default.

## Reporting a vulnerability

Please report security issues privately via GitHub's
**"Report a vulnerability"** feature (Security tab) rather than opening a
public issue. We aim to acknowledge reports within 5 days.

## Current security posture and known limitations

Implemented:

- Static site: no server-side attack surface in this repository
- Markdown/MDX rendered through Astro's pipeline (raw HTML in lesson content
  is not executed by default)
- External links to third-party sites carry `rel="noopener noreferrer"`
- No third-party analytics, trackers, or advertising
- Content Security Policy planned (see `docs/security.md`)

Planned / not yet implemented (tracked in `ROADMAP.md`):

- Strict Content Security Policy headers once hosting is finalized
- File-type and size validation for the Phase 3 document upload (PDF only,
  configurable size cap)
- Markdown sanitization review for imported student notes
- Dependency scanning (Dependabot) on the GitHub repository

## Hard rules

- Never commit API keys, credentials, or personal student data.
- Never execute code embedded in uploaded PDFs or notes.
- Never transmit a private document to an external service without an
  explicit, per-action user consent.
- Uploaded/imported content is untrusted data: it is parsed and displayed,
  never evaluated.
