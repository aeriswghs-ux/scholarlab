# Roadmap

Phases follow the project specification. Completed items are marked.

## Phase 1 — Research and architecture ✅ (2026-11-28)

- [x] Verify current CED versions for all supported courses (incl. revised
      AP Statistics framework effective Fall 2026 and Fall 2026 exam updates
      for AP Calculus and AP Physics C effective May 2027)
- [x] Machine-readable curriculum registry with version metadata,
      retrieval dates, and per-field verification status
- [x] Educational resource registry with licenses and verification dates
- [x] Technical architecture: Astro + React islands + Tailwind + KaTeX +
      Zod + Fuse.js; local-first; no backend or paid API
- [x] Licensing (MIT for code, CC BY 4.0 for content) and contribution rules

## Phase 2 — Functional website ✅ (2026-11-28)

- [x] Course catalog and dashboard
- [x] Unit/topic navigation per course
- [x] Lesson rendering (MDX + KaTeX)
- [x] Public search (local, Fuse.js)
- [x] Responsive design, light/dark themes, keyboard navigation
- [x] GitHub Actions → GitHub Pages deployment (workflow included; enable on
      your fork)

## Phase 3 — Personal learning workspace (next)

- [x] IndexedDB storage layer (Dexie) with export/import/backup
- [x] PDF upload + PDF.js reader (lazy-loaded)
- [x] Markdown notes with LaTeX, tagging, curriculum-topic links
- [x] Highlights, page-linked annotations, side-by-side PDF + notes
- [x] Local document search and workspace settings

## Phase 4 — Initial educational content

- [x] One complete sample lesson per course (9 lessons)
- [x] Complete AP English Language and Composition (11 of 11 topics)
- [x] Complete Aerospace Engineering (16 of 16 topics, provisional curriculum)
- [x] Complete AP Statistics (26 of 26 topics)
- [x] Complete AP Physics C: Electricity and Magnetism (25 of 25 topics)
- [x] Complete AP Physics C: Mechanics (41 of 41 topics)
- [x] Complete AP Calculus BC (105 of 105 topics)
- [x] Complete AP Chemistry (83 of 83 topics)
- [x] Complete AP United States History (34 of 34 topics)
- [x] Complete PCIS and Independent Research (16 of 16 topics, provisional curriculum)
- [x] Complete AP Precalculus (44 of 44 assessed topics; CED Unit 4 is not exam-assessed)
- [x] Systematic coverage of all curriculum topics

## Phase 5 — Interactive learning

- [x] 9 reusable simulation components (one per sample lesson)
- [x] Practice engine with progressive hints and rubrics
- [x] Flashcards + spaced repetition (documented algorithm)
- [x] Mistake journal with error classification
- [x] Mastery tracking with transparent scoring

## Phase 6 — Curriculum expansion

- [x] AP Precalculus (registry, course map, and 44 lessons)
- [x] AP Microeconomics (registry, course map, and 36 lessons)
- [x] AP Macroeconomics (registry, course map, and 42 lessons)
- [x] AP Computer Science A (registry, course map, and 53 lessons against the
      Fall 2025 four-unit CED)
- [x] AP Biology (registry, course map, and 60 lessons — first pass, human review ongoing)
- [x] AP Calculus AB (registry, course map, and 82 lessons — first pass, human review ongoing)
- [x] AP Psychology (registry, course map, and 35 lessons — first pass, human review ongoing)
- [x] AP U.S. Government and Politics (registry, course map, and 58 lessons — first pass, human review ongoing)
- [x] AP Environmental Science (registry, course map, and 99 lessons — first pass, human review ongoing)
- [x] AP Physics 1: Algebra-Based (registry, course map, and 44 lessons — first pass, human review ongoing)
- [x] AP Physics 2: Algebra-Based (registry, course map, and 46 lessons — first pass, human review ongoing)
- [x] AP Computer Science Principles (registry, course map, and 35 lessons — first pass, human review ongoing)
- [x] AP World History: Modern (registry, course map, and 71 lessons — first pass, human review ongoing)
- [x] AP Human Geography (registry, course map, and 68 lessons — first pass, human review ongoing)
- [x] AP European History (registry, course map, and 88 lessons — first pass, human review ongoing)
- [x] AP Comparative Government and Politics (registry, course map, and 43 lessons — first pass, human review ongoing)
- [x] AP English Literature and Composition (registry, course map, and 39 lessons — first pass, human review ongoing)
- [x] AP African American Studies (registry, course map, and 74 lessons — first pass, human review ongoing)
- [x] AP Art History (registry, course map, and 37 lessons — first pass, human review ongoing)
- [x] AP Music Theory (registry, course map, and 54 lessons — first pass, human review ongoing)
- [x] AP 2-D Art and Design (registry, course map, and 15 lessons)
- [x] AP 3-D Art and Design (registry, course map, and 15 lessons)
- [x] AP Drawing (registry, course map, and 15 lessons)
- [x] AP Seminar (registry, course map, and 17 lessons)
- [x] AP Research (registry, course map, and 18 lessons)
- [x] AP Chinese Language and Culture (registry, course map, and 28 lessons — first pass, human review ongoing)
- [x] AP French Language and Culture (registry, course map, and 28 lessons — first pass, human review ongoing)
- [x] AP German Language and Culture (registry, course map, and 28 lessons — first pass, human review ongoing)
- [x] AP Italian Language and Culture (registry, course map, and 28 lessons — first pass, human review ongoing)
- [x] AP Japanese Language and Culture (registry, course map, and 28 lessons — first pass, human review ongoing)
- [x] AP Latin (registry, course map, and 28 lessons — first pass, human review ongoing)
- [x] AP Spanish Language and Culture (registry, course map, and 28 lessons)
- [x] AP Spanish Literature and Culture (registry, course map, and 40 lessons — first pass, human review ongoing)
- [x] AP Business with Personal Finance (registry, course map, and 31 lessons — first pass, human review ongoing)
- [x] AP Cybersecurity (registry, course map, and 24 lessons — first pass, human review ongoing)
- [x] AP Networking (registry, course map, and 22 lessons — first pass, human review ongoing)
- [x] SEO foundation: canonical URLs, Open Graph and Twitter metadata, JSON-LD
      (Organization, WebSite, Course, LearningResource, BreadcrumbList),
      generated robots.txt, sitemap priorities, and keyword-rich course/lesson pages
- [x] SAT prep (new "SAT prep" site section: SAT Math, 33 lessons; SAT Reading and Writing, 25 lessons — first pass, human review ongoing)
- [x] First-pass lessons for all staged course maps above (all 1,916 curriculum
      topics now have a linked lesson; generated lessons require human review
      before publication per CONTRIBUTING.md)

## Phase 7 — Research academy

- [ ] Research workspace: projects, literature-review notebooks, citation
      organizer (optional Crossref/OpenAlex metadata lookup), annotated
      bibliographies, paper-reading templates
