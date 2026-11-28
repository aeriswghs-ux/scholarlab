# Universal Lesson Architecture

Every major ScholarLab lesson contains, in order:

1. **Identifiers** — course, unit, topic IDs from the curriculum registry
2. **Learning objectives** — observable, CED-aligned where applicable
3. **Prerequisite knowledge** — with links to those lessons
4. **Essential question** — the one question the lesson answers
5. **Intuitive explanation** — the idea before the notation
6. **Visual/graphical representation** — the idea seen, not just read
7. **First-principles reasoning** — why it must be true, derived, not asserted
8. **Formal definitions and theory** — precise statements, notation, KaTeX math
9. **Derivations** — where they build understanding rather than routine
10. **Interactive visualization** — only where it teaches (never decoration)
11. **Worked examples** — narrated reasoning, common dead-ends included
12. **Guided exercises** — scaffolding that fades
13. **Independent practice** — original problems with progressive hints
14. **Common misconceptions** — named, explained, corrected
15. **Real-world applications** — honest about model limitations
16. **Cross-disciplinary connections**
17. **Active-recall questions** — closed-book prompts
18. **Mastery assessment** — what "I can do this" looks like
19. **Verified references** — registry IDs or vetted sources only
20. **Personal notes integration** — Phase 3 hook (`topic` link)

## Learning modes (Phase 5)

The same lesson renders in modes students select directly, without
traveling through content they didn't ask for:

| Mode | Contents |
|---|---|
| Quick Review | Objectives, definitions, recall questions |
| Full Lesson | Everything, in order |
| Visual Exploration | Visualization + intuition + misconceptions |
| Practice | Worked examples → guided → independent |
| Exam Preparation | Weighting-aware practice, timed hints off |
| Advanced Exploration | Extensions, open questions, research links |

## Writing rules

- Explain why before asking students to memorize.
- Treat mistakes as material: worked examples show the wrong turn and the
  recovery.
- Never present a simplified model as a research-grade prediction; state
  assumptions and limits beside every simulation.
- Prefer one precise interactive diagram over three decorative ones.
- CED topic identifiers in frontmatter (`topics:`) must exist in
  `resources/curriculum-registry.json` (`npm test` enforces this).
