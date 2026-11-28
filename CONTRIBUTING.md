# Contributing to ScholarLab

Thank you for helping build a free, open learning platform. This document is
the single source of truth for how to contribute.

## Ground rules

1. **Never fabricate sources.** Every curriculum claim must trace to an
   official document listed in `resources/curriculum-registry.json`; every
   external resource must exist and be listed in `resources/source-registry.json`
   with its license and a verification date. If you cannot verify it, do not
   add it — open an issue instead.
2. **Do not reproduce restricted AP materials.** Write original questions and
   explanations. Link to official documents; never paste CED text wholesale.
3. **Human review precedes publication.** All educational content is reviewed
   by a maintainer before merge. Mathematical and scientific claims need a
   second pair of eyes.
4. **Personal data never enters the repository.** No student names, grades,
   schedules, mentor correspondence, or uploaded documents. See `SECURITY.md`.
5. **Accessibility is a requirement, not an enhancement.** Keyboard
   navigation, contrast, reduced-motion support, and textual alternatives for
   every visualization.

## Contribution templates

Use the GitHub issue templates in `.github/ISSUE_TEMPLATE/`:

| Template | Use it for |
|---|---|
| `new-course.yml` | Proposing a new course (e.g., AP Biology) |
| `new-lesson.yml` | A lesson for an existing course |
| `practice-question.yml` | Original practice items |
| `visualization.yml` | Interactive simulations |
| `source-correction.yml` | Fixing a wrong link, date, or claim |
| `accessibility.yml` | A11y improvements |
| `curriculum-update.yml` | CED version changes (new effective year) |
| `scientific-correction.yml` | Math/science errors |

## Lesson format

Lessons live in `src/content/lessons/` as MDX. Follow the universal lesson
architecture defined in `docs/lesson-architecture.md`: objectives,
prerequisites, essential question, intuitive explanation, first-principles
reasoning, formal definitions, interactive visualization (where useful),
worked examples, guided and independent practice, misconceptions,
applications, recall questions, and verified references.

Course metadata lives in `src/content/courses/*.json` and must stay
consistent with `resources/curriculum-registry.json` (the registry is the
source of truth for official identifiers; run `npm test` to check).

## Development workflow

```bash
npm install
npm run dev     # http://localhost:4321
npm test        # registry + schema validation
npm run build   # must pass before PR
```

- Keep dependencies minimal; justify new ones in the PR description.
- Every simulation must state its objective, parameters, units, assumptions,
  equations, expected behavior, limitations, and a reset control.
- Write original text. CC-BY and public-domain sources may be quoted briefly
  with attribution; all-rights-reserved content is linked, not copied.

## Code of conduct

Participation is covered by the [Contributor Covenant](CODE_OF_CONDUCT.md).
