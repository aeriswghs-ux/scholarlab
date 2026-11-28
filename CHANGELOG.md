# Changelog

All notable changes to ScholarLab are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] — 2026-11-28

### Added

- Phase 1–2 foundation: repository scaffold with governance files (README,
  CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, LICENSE (MIT),
  CONTENT_LICENSE (CC BY 4.0), SOURCES, ROADMAP).
- Machine-readable curriculum registry covering 9 courses with CED versions,
  effective years, retrieval dates, and verification status — including dual
  AP Statistics framework versions (legacy Fall 2020 / revised Fall 2026) and
  Fall 2026 exam-format updates for AP Calculus (May 2027) and AP Physics C
  (May 2027).
- Educational resource registry (30+ external sources) with course mappings,
  resource types, licenses, and verification dates.
- Astro static site: dashboard, course catalog, course/unit/topic navigation,
  MDX lesson rendering with KaTeX, local search (Fuse.js), light/dark
  themes, sitemap/robots/OG metadata.
- One complete sample lesson per course (9 total), each with an interactive
  visualization component stating objective, parameters, units, assumptions,
  equations, expected behavior, limitations, and reset.
- GitHub issue/PR templates and CI workflow (test + build + Pages deploy).

### Known limitations

- AP Physics C: E&M, AP Chemistry, AP US History, and AP English Language
  unit weightings and some exam counts are marked `pending` in the registry
  pending direct transcription from the official CED PDFs.
- Practice engine, flashcards, and personal workspace are Phase 3–5 work.
