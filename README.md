# ScholarLab

A free, open-source academic learning and research platform for high school
students. ScholarLab combines structured course content aligned to official
curricula, interactive visualizations built on first-principles reasoning, and
a private, local-first personal workspace — with no accounts, no ads, and no
tracking.

**Status:** Phase 1–2 foundation plus systematic lesson coverage. See `ROADMAP.md`.

## What works today

- **Course catalog and navigation** for 45 courses: AP Calculus BC, AP
  Calculus AB, AP Precalculus, AP Microeconomics, AP Macroeconomics, AP
  Computer Science A, AP Computer Science Principles, AP Physics C: Mechanics,
  AP Physics C: E&M, AP Physics 1, AP Physics 2, AP Chemistry, AP Biology, AP
  Environmental Science, AP Psychology, AP U.S. Government and Politics, AP
  Comparative Government and Politics, AP Statistics, AP United States
  History, AP World History: Modern, AP European History, AP Human Geography,
  AP English Literature and Composition, AP African American Studies, AP Art
  History, AP Music Theory, AP 2-D Art and Design, AP 3-D Art and Design, AP
  Drawing, AP Seminar, AP Research, AP Chinese Language and Culture, AP French
  Language and Culture, AP German Language and Culture, AP Italian Language
  and Culture, AP Japanese Language and Culture, AP Latin, AP Spanish Language
  and Culture, AP Spanish Literature and Culture, AP Business with Personal
  Finance, AP Cybersecurity, AP Networking, AP English Language and
  Composition, Aerospace Engineering, and PCIS / Independent Research.
- **SEO foundation** — canonical URLs, Open Graph/Twitter cards, JSON-LD for
  courses and lessons, a generated `robots.txt`, and a keyword-rich sitemap.
- **645 free lessons** covering every assessed CED topic in the supported
  courses. Twenty-six staged course maps list their full CED topic structure
  with lessons still to come, so their topics show as planned: AP Biology,
  AP Calculus AB, AP Psychology, AP U.S. Government and Politics, AP
  Environmental Science, AP Physics 1, AP Physics 2, AP Computer Science
  Principles, AP World History: Modern, AP Human Geography, AP European
  History, AP Comparative Government and Politics, AP English Literature and
  Composition, AP African American Studies, AP Art History, AP Music Theory,
  the six world-language courses (Chinese, French, German, Italian, Japanese,
  Latin), AP Spanish Literature and Culture, and the three AP Career
  Kickstart courses (Business with Personal Finance, Cybersecurity,
  Networking).
- **A personal course list** — visitors hide the courses they are not taking.
  The choice lives in that browser's localStorage only: no account, no server,
  and a separate list per browser profile.
- **Machine-readable curriculum registry** (`resources/curriculum-registry.json`)
  tracking official College Board CED versions, effective years, retrieval
  dates, and verification status — including both the legacy and revised
  (Fall 2026) AP Statistics frameworks.
- **Educational resource registry** (`resources/source-registry.json`) mapping
  reputable external resources to courses with license and verification data.
- **One complete sample lesson per course**, following the universal lesson
  architecture (objectives, intuition, first-principles reasoning, interactive
  visualization, worked examples, practice, misconceptions, references).
- **Interactive laboratory** — 9 reusable simulation components with stated
  assumptions, units, and limitations.
- **Local full-text search** (Fuse.js) over all public content.
- Light/dark themes, responsive layout, keyboard-navigable UI, KaTeX math.

## Quick start

```bash
npm install
npm run dev        # local dev server
npm run build      # static build to dist/
npm test           # validate registries against schemas
```

## Live site and deployments

- Production: https://kimi-school-starter.vercel.app/
- Source: https://github.com/aeriswghs-ux/scholarlab

Pushes to `main` deploy automatically to Vercel production, and pull requests
get preview URLs. `npm run build` emits a fully static `dist/`; to also host it
on GitHub Pages, set the `ENABLE_PAGES` repository variable to `true` and choose
"GitHub Actions" as the Pages source.

## Architecture

- **Astro 5** static site with **React islands** for interactive components
- **Tailwind CSS 4** with a near-monochrome, editorial design system
- **MDX + remark-math/rehype-katex** for lessons with LaTeX
- **Zod**-validated content collections (`src/content/`) and registries
- **Fuse.js** client-side search — no backend, no paid API
- **Local-first by design:** the full public site is static; the personal
  workspace (Phases 3+) stores all private data in the student's browser
  (IndexedDB). Nothing private ever leaves the device without explicit consent.

## Repository layout

```
curriculum/            per-course outlines (mirrors the registry)
resources/             curriculum-registry.json, source-registry.json
src/content/           courses (data) and lessons (MDX, Zod-validated)
src/components/        Astro + React components, simulations/
src/pages/             routes (catalog, courses, lessons, lab, search, …)
src/layouts/           base layout, theme script, SEO
tests/                 registry/schema validation (Vitest)
docs/                  design and architecture notes
.github/               issue/PR templates, CI workflow
```

## Contributing

ScholarLab is a genuine open-source project; see `CONTRIBUTING.md` for lesson,
question, visualization, and curriculum-update templates. Educational content
requires human review before publication. All original content is CC BY 4.0
(`CONTENT_LICENSE.md`); code is MIT.

## Privacy

No accounts are required. No analytics or tracking are included. Any future
optional cloud features require explicit opt-in. See `SECURITY.md`.

## Trademark notice

AP® and Advanced Placement® are registered trademarks of the College Board,
which was not involved in the production of, and does not endorse, this
material. Official curriculum documents are linked, not reproduced.
