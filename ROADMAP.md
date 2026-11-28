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
- [x] AP Biology (registry and 60-topic course map; lessons next)
- [x] AP Calculus AB (registry and 82-topic course map; lessons next)
- [x] AP Psychology (registry and 35-topic course map; lessons next)
- [x] AP U.S. Government and Politics (registry and 58-topic course map; lessons next)
- [x] AP Environmental Science (registry and 99-topic course map; lessons next)
- [x] AP Physics 1: Algebra-Based (registry and 44-topic course map; lessons next)
- [x] AP Physics 2: Algebra-Based (registry and 46-topic course map; lessons next)
- [x] AP Computer Science Principles (registry and 35-topic course map; lessons next)
- [x] AP World History: Modern (registry and 71-topic course map; lessons next)
- [x] AP Human Geography (registry and 68-topic course map; lessons next)
- [x] AP European History (registry and 88-topic course map; lessons next)
- [x] AP Comparative Government and Politics (registry and 43-topic course map; lessons next)
- [x] AP English Literature and Composition (registry and 39-topic course map; lessons next)
- [x] AP African American Studies (registry and 74-topic course map; lessons next)
- [x] AP Art History (registry and 37-topic course map; lessons next)
- [x] AP Music Theory (registry and 54-topic course map; lessons next)
- [x] AP 2-D Art and Design (registry and 15-topic course map; lessons next)
- [x] AP 3-D Art and Design (registry and 15-topic course map; lessons next)
- [x] AP Drawing (registry and 15-topic course map; lessons next)
- [x] AP Seminar (registry and 17-topic course map; lessons next)
- [x] AP Research (registry and 18-topic course map; lessons next)
- [x] AP Chinese Language and Culture (registry and 28-topic course map; lessons next)
- [x] AP French Language and Culture (registry and 28-topic course map; lessons next)
- [x] AP German Language and Culture (registry and 28-topic course map; lessons next)
- [x] AP Italian Language and Culture (registry and 28-topic course map; lessons next)
- [x] AP Japanese Language and Culture (registry and 28-topic course map; lessons next)
- [x] AP Latin (registry and 28-topic course map; lessons next)
- [x] AP Spanish Language and Culture (registry and 28-topic course map; lessons next)
- [x] AP Spanish Literature and Culture (registry and 40-topic course map; lessons next)
- [x] AP Business with Personal Finance (registry and 31-topic course map; lessons next)
- [x] AP Cybersecurity (registry and 24-topic course map; lessons next)
- [x] AP Networking (registry and 22-topic course map; lessons next)
- [x] SEO foundation: canonical URLs, Open Graph and Twitter metadata, JSON-LD
      (Organization, WebSite, Course, LearningResource, BreadcrumbList),
      generated robots.txt, sitemap priorities, and keyword-rich course/lesson pages
- [ ] SAT prep
- [ ] Lessons for the thirty-two staged course maps above
      (registry already supports adding courses without core changes)

## Phase 7 — Research academy

- [ ] Research workspace: projects, literature-review notebooks, citation
      organizer (optional Crossref/OpenAlex metadata lookup), annotated
      bibliographies, paper-reading templates
