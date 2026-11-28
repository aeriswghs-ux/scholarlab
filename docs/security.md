# Security notes

Current posture and the path to a stricter one; complements `SECURITY.md`.

## Content rendering

- Lessons are authored MDX in this repository and rendered by Astro's
  pipeline. Raw HTML is not executed from lesson bodies.
- KaTeX renders math server-side at build time (rehype-katex), so math is
  static markup — no script injection surface from `$...$` content.
- The Phase 3 workspace will import *student-authored* Markdown. That path
  must sanitize (DOMPurify or equivalent) and must disable raw HTML —
  imported notes are untrusted data.

## Headers on GitHub Pages

GitHub Pages serves a global `Content-Security-Policy` via
`_headers`-style configuration only on some hosts; on plain Pages we rely on
meta tags. The planned CSP for the static site:

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'
  (KaTeX inline styles); img-src 'self' data:; connect-src 'self'
font-src 'self' (self-hosted KaTeX fonts)
```

Action items before v1.0: self-host all fonts, add meta CSP, verify in CI.

## Dependency review

- `npm audit` in CI.
- Pin majors in `package.json`; let lockfile pin exact versions.
- Avoid new runtime dependencies without maintainer sign-off (see
  CONTRIBUTING.md).
