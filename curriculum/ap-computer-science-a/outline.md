# AP Computer Science A — Course Outline

> The single source of truth for this course's official identifiers, versions,
> and verification status is
> [`resources/curriculum-registry.json`](../../resources/curriculum-registry.json)
> (entry `"ap-computer-science-a"`). This directory holds course-specific content that does
> not belong in the registry: lesson plans, unit notes, and school-syllabus
> customization files.

- Registry entry: `resources/curriculum-registry.json` → `"ap-computer-science-a"`
- Lessons: `src/content/lessons/` (filter by `course: ap-computer-science-a`)
- Course metadata: `src/content/courses/ap-computer-science-a.json`

## Coverage

| Unit | Title | Exam weight | Topics | Lessons |
| --- | --- | --- | --- | --- |
| 1 | Using Objects and Methods | 15–25% | 1.1–1.15 | 15 |
| 2 | Selection and Iteration | 25–35% | 2.1–2.12 | 12 |
| 3 | Class Creation | 10–18% | 3.1–3.9 | 9 |
| 4 | Data Collections | 30–40% | 4.1–4.17 | 17 |

Total: 53 of 53 assessed topics have a lesson. Unit titles, topic numbers and
titles, MCQ weightings, and exam structure were transcribed from the CED
effective Fall 2025 PDF (registry `verificationStatus: verified`). The
framework replaced the retired ten-unit course: inheritance (old Unit 9) is
removed, while text files, data sets, and recursion are now assessed.

## Version note

The Fall 2025 CED is the framework for the 2026–27 school year. Students using
pre-2025 prep books will see ten units, `char` primitives, and inheritance
questions — none of which appear in this course map. Check the exam year before
using third-party material.

## Thread running through every lesson

1. Read the code as a state machine: what values exist at each line?
2. Name the type of every value before predicting output.
3. For loops, count iterations from the header rather than guessing.
4. For objects, ask whether the reference was reassigned or the object mutated.
5. For collections, decide whether the size changes during traversal.

## Exam shape

- 3 hours, digital in Bluebook.
- Section I: 42 multiple-choice questions, 90 minutes, 55% of the score, four answer choices.
- Section II: 4 free-response questions, 90 minutes, 45% — Methods and Control
  Structures (7 points), Class Design (7), Data Analysis with `ArrayList` (5), 2D Array (6).
- Java Quick Reference is provided in both sections.
