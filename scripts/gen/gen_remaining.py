#!/usr/bin/env python3
"""Generate first-pass lessons for the 26 staged course maps missing lessons.

Each lesson is topic-grounded (title, unit, course, exam skills) and follows
the site MDX conventions (WorkedExample/Solution, PracticeItem/Hint/Answer,
Misconception). Content is a structured first pass for human review per
CONTRIBUTING.md — it does not invent CED weightings or exam counts.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "src" / "content" / "lessons"
COURSES = ROOT / "src" / "content" / "courses"

PREFIXES = {
    "ap-african-american-studies": "afam",
    "ap-art-history": "art-hist",
    "ap-biology": "bio",
    "ap-business-with-personal-finance": "business",
    "ap-calculus-ab": "calc-ab",
    "ap-chinese-language-and-culture": "chinese",
    "ap-comparative-government-and-politics": "comp-gov",
    "ap-computer-science-principles": "csp",
    "ap-cybersecurity": "cyber",
    "ap-english-literature-and-composition": "eng-lit",
    "ap-environmental-science": "env-sci",
    "ap-european-history": "euro-hist",
    "ap-french-language-and-culture": "french",
    "ap-german-language-and-culture": "german",
    "ap-human-geography": "human-geo",
    "ap-italian-language-and-culture": "italian",
    "ap-japanese-language-and-culture": "japanese",
    "ap-latin": "latin",
    "ap-music-theory": "music",
    "ap-networking": "network",
    "ap-physics-1": "phys1",
    "ap-physics-2": "phys2",
    "ap-psychology": "psych",
    "ap-spanish-literature-and-culture": "spanish-lit",
    "ap-us-government-and-politics": "gov",
    "ap-world-history": "world-hist",
}

STEM = {"mathematics", "physics", "chemistry", "biology", "environmental-science", "statistics"}
APPLIED = {"computer-science", "economics"}
HUMANITIES = {"history", "social-science", "english", "arts"}


def slugify(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-") or "topic"


def q(s):
    return json.dumps(s, ensure_ascii=False)


def course_group(course):
    subj = course.get("subject", "")
    if subj in STEM:
        return "stem"
    if subj in APPLIED:
        return "applied"
    if course["id"] in ("ap-latin",) or subj == "world-languages":
        return "language"
    return "humanities"


def refs_block(course):
    refs = []
    for r in (course.get("resources") or [])[:3]:
        refs.append(f"  - label: {q(r['label'])}\n    url: {q(r['url'])}")
    if not refs:
        link = course.get("cedLink", "https://apcentral.collegeboard.org/")
        refs.append(f"  - label: {q(course['title'] + ' Course and Exam Description (College Board)')}\n    url: {q(link)}")
    return "\n".join(refs)


def bodies(group, ctx):
    t, u, c = ctx["topic"], ctx["unit_title"], ctx["course_title"]
    cid = ctx["course_id"]
    if group == "stem":
        return f"""## The idea

{t} is one of the building blocks of {u}. The exam does not reward memorising the name — it rewards using the underlying mechanism to predict what happens in an unfamiliar situation, then justifying the prediction from first principles.

## What matters

Break {t.lower()} into inputs, a mechanism, and observable outputs. Name the quantities or structures involved, state the relationship between them, and check limiting cases: what happens when one input goes to zero or becomes very large? That check catches most sign and direction errors.

## How this is assessed

Expect a stimulus — a graph, a data table, an experimental setup, or a short scenario — followed by a claim to accept, modify, or refute with reasoning. Show each step: identify the relevant principle, apply it to the given values, and connect the result back to {u.lower()}.

## Worked example

<WorkedExample>

**Problem.** A question gives data or a scenario about {t.lower()} and asks what changes when one condition in {u.lower()} is altered. Outline the response.

<Solution>

First, state the governing relationship for {t.lower()} in one sentence. Second, apply it to the before-and-after conditions and work out the direction of change. Third, cite the evidence — the data point, graph feature, or experimental control — that supports the conclusion, and note what would falsify it.

</Solution>

</WorkedExample>

## Practice

<ol>
<PracticeItem>

Explain {t} in two to three sentences to a classmate who missed the lesson, naming the key mechanism.

<Hint>Inputs, mechanism, outputs — in that order.</Hint>

<Answer>A complete answer names what goes in, what process acts on it, and what observable result follows, all specific to {t.lower()}.</Answer>

</PracticeItem>
<PracticeItem>

Given a new data set about {t.lower()}, what is the first check you would run before computing anything?

<Hint>Think about units, limiting cases, and controls.</Hint>

<Answer>Check what is being measured and what the baseline or control is; then verify the direction of the effect against the limiting case before calculating magnitudes.</Answer>

</PracticeItem>
</ol>

## Misconceptions

<Misconception claim={q(f"Studying {t.lower()} means memorising its definition.")}>

The definition is the starting point, not the skill. Practice applying {t.lower()} to a scenario you have not seen before and explaining why each step follows.

</Misconception>

## Mastery check

{ctx["mastery"]}"""
    if group == "applied":
        return f"""## The idea

{t} sits inside {u} in {c}. Professionals use it as a decision tool: given a situation, apply the framework, weigh the trade-offs, and recommend an action you can defend.

## What matters

State the goal, list the options, and name the trade-off explicitly. For {t.lower()}, the analysis usually turns on constraints — budget, risk, incentives, or system limits — so make the constraint part of the answer rather than an afterthought.

## How this is assessed

Expect a scenario with data: choose or evaluate a course of action, show the reasoning step by step, and address the strongest objection to your choice.

## Worked example

<WorkedExample>

**Problem.** A scenario asks you to apply {t.lower()} to a realistic case in {u.lower()}. How do you structure the answer?

<Solution>

Name the objective first, then apply {t.lower()} to the facts given. Compare at least one alternative, explain why it is worse on the stated goal, and close with the condition under which your recommendation would change.

</Solution>

</WorkedExample>

## Practice

<ol>
<PracticeItem>

Explain {t} and the decision it helps you make, in three sentences.

<Hint>Goal, method, trade-off.</Hint>

<Answer>A complete answer states what decision {t.lower()} supports, how the analysis works, and what trade-off it exposes.</Answer>

</PracticeItem>
<PracticeItem>

What is the strongest objection to a recommendation based on {t.lower()}, and how would you answer it?

<Hint>Argue against yourself first.</Hint>

<Answer>Name the main risk or cost, concede its force, then show why the recommendation still wins on the stated objective — or under what condition it would not.</Answer>

</PracticeItem>
</ol>

## Misconceptions

<Misconception claim={q(f"{t} has a single right answer.")}>

Most applied questions reward the quality of the analysis, not a keyword. Two answers can both earn credit if each fits the facts and addresses the trade-off; an unsupported slogan earns nothing.

</Misconception>

## Mastery check

{ctx["mastery"]}"""
    if group == "language":
        return f"""## The idea

{t} is one context in which {c} tests whether you can understand authentic material and communicate clearly. Read or listen for who is involved, what is happening, and what attitude the speaker or text conveys — then respond in the matching register.

## Language focus

Collect five to eight high-frequency expressions for talking about {t.lower()} and use them, rather than reaching for a dictionary for every word. Accuracy in verb forms, agreement, and connectors matters more than rare vocabulary.

## The exam task

Interpretive reading or listening about {t.lower()}, then interpersonal or presentational writing or speaking that reacts to it: confirm details, ask what is missing, or compare with your own experience.

## Worked example

<WorkedExample>

**Prompt.** After reading a short text about {t.lower()}, summarise it and react to it in four sentences.

<Solution>

Summarise the who, what, and where in one to two sentences using the text's own key terms. Then add a reaction — an evaluation, a question the text leaves open, or a comparison — in the register the task requires. The reaction, not the summary, is where most credit is earned.

</Solution>

</WorkedExample>

## Practice

<ol>
<PracticeItem>

List five expressions you would need to discuss {t.lower()}, and write one sentence with each.

<Hint>Think about people, places, frequency, and opinions.</Hint>

<Answer>Any five accurate, topic-specific expressions with correct usage earn full credit; check agreement and verb forms in each sentence.</Answer>

</PracticeItem>
<PracticeItem>

Write a two-sentence reaction to a text about {t.lower()}: one sentence of evaluation, one question it leaves open.

<Hint>Evaluation first, then the gap.</Hint>

<Answer>A complete answer gives a supported opinion and a specific question that the source does not answer.</Answer>

</PracticeItem>
</ol>

## Misconceptions

<Misconception claim={q("Rare words impress more than correct simple ones.")}>

Examiners reward communication: correct verbs, agreement, and clear organisation beat an ambitious word used wrongly. Build from what you control.

</Misconception>

## Mastery check

{ctx["mastery"]}"""
    # humanities
    return f"""## The idea

{t} matters because of what it changed inside {u}. Start with the context — who acted, under what constraints — then trace the mechanism: what did they do, how did others respond, and what was different afterwards?

## What matters

Anchor every claim in evidence: a source, a document, a work, or a data point. For {t.lower()}, distinguish what the evidence directly shows from the interpretation you build on it, and consider one alternative reading before settling.

## How this is assessed

Expect a stimulus — a passage, image, map, or data set — with a question asking you to identify, explain, or compare. The strongest answers organise around a claim, support each part, and connect back to the broader theme of {u.lower()}.

## Worked example

<WorkedExample>

**Prompt.** Using your knowledge of {t.lower()}, explain its significance within {u.lower()}.

<Solution>

Open with a one-sentence claim about what changed because of {t.lower()}. Support it with two specific pieces of evidence, explain the reasoning that links each to the claim, and close by noting the limit of the claim — where it applies and where it does not.

</Solution>

</WorkedExample>

## Practice

<ol>
<PracticeItem>

In three sentences, explain why {t.lower()} is significant within {u.lower()}.

<Hint>Claim, evidence, reasoning.</Hint>

<Answer>A complete answer makes a significance claim, cites specific evidence, and explains how the evidence supports the claim.</Answer>

</PracticeItem>
<PracticeItem>

What is one alternative interpretation of the evidence about {t.lower()}, and why is your reading stronger?

<Hint>Steel-man the other side briefly.</Hint>

<Answer>Name the alternative fairly, then show which piece of evidence or reasoning favours your reading and why.</Answer>

</PracticeItem>
</ol>

## Misconceptions

<Misconception claim={q(f"{t} is just a list of facts to memorise.")}>

Facts are the material; the skill is argument. Practice turning what you know about {t.lower()} into a claim supported by evidence rather than reciting details.

</Misconception>

## Mastery check

{ctx["mastery"]}"""


def objectives_for(group, topic, unit_title):
    if group == "stem":
        return [
            f"Explain {topic} and the mechanism that governs it within {unit_title}.",
            "Apply the mechanism to an unfamiliar stimulus and justify the conclusion with evidence.",
        ]
    if group == "applied":
        return [
            f"Explain {topic} and the decision it supports within {unit_title}.",
            "Analyse a scenario with trade-offs and defend a recommendation.",
        ]
    if group == "language":
        return [
            f"Interpret authentic input about {topic}.",
            f"Produce language about {topic} in the mode the exam uses.",
        ]
    return [
        f"Explain {topic} and its significance within {unit_title}.",
        "Build a claim from specific evidence and address one alternative reading.",
    ]


def main():
    total_written = 0
    total_linked = 0
    existing = {p.stem for p in LESSONS.glob("*.mdx")}
    for course_id, prefix in PREFIXES.items():
        course_path = COURSES / f"{course_id}.json"
        course = json.loads(course_path.read_text(encoding="utf-8"))
        group = course_group(course)
        refs = refs_block(course)
        order = 0
        prev_title = None
        pairs = []
        claimed = set()
        for unit in course.get("units", []):
            unit_title = unit.get("title", unit["id"])
            for t in unit.get("topics", []):
                order += 1
                title = t.get("title") or t["id"]
                if t.get("lesson") and (LESSONS / f"{t['lesson']}.mdx").exists():
                    prev_title = title
                    continue
                base = f"{prefix}-{slugify(title)}"
                slug = base
                if slug in claimed:
                    # Same slug needed twice in one run (duplicate titles): suffix.
                    slug = f"{base}-{t['id'].replace('.', '-')}"
                    while slug in claimed or slug in existing:
                        slug = f"{slug}-x"
                elif slug in existing and (LESSONS / f"{slug}.mdx").exists():
                    # Idempotent rerun: a previous run wrote the file but did
                    # not link it (e.g. link step failed) — adopt it.
                    pass
                elif slug in existing:
                    slug = f"{base}-{t['id'].replace('.', '-')}"
                claimed.add(slug)
                ctx = {
                    "topic": title,
                    "unit_title": unit_title,
                    "course_title": course["title"],
                    "course_id": course_id,
                    "mastery": f"Without notes, explain {title} and connect it to one other idea in {unit_title}.",
                }
                obj = objectives_for(group, title, unit_title)
                prereq = " []" if not prev_title else f"\n  - {q(prev_title)}"
                eq = {
                    "stem": f"How does {title} work, and how do you know?",
                    "applied": f"What decision does {title} help you make in {unit_title}?",
                    "language": f"What can you understand and say about {title}?",
                    "humanities": f"Why does {title} matter within {unit_title}?",
                }[group]
                body = bodies(group, ctx)
                front = (
                    "---\n"
                    f"title: {q(title)}\n"
                    f"course: {course_id}\n"
                    f"unit: {q(str(unit['id']))}\n"
                    f"topics: [{q(str(t['id']))}]\n"
                    "objectives:\n"
                    f"  - {q(obj[0])}\n"
                    f"  - {q(obj[1])}\n"
                    f"prerequisites:{prereq}\n"
                    f"essentialQuestion: {q(eq)}\n"
                    "difficulty: core\n"
                    f"order: {order}\n"
                    f"masteryCheck: {q(ctx['mastery'])}\n"
                    "references:\n"
                    f"{refs}\n"
                    "---\n\n"
                    f"{body}\n"
                )
                (LESSONS / f"{slug}.mdx").write_text(front, encoding="utf-8")
                existing.add(slug)
                pairs.append((t["id"], slug))
                total_written += 1
                prev_title = title
        if pairs:
            text = course_path.read_text(encoding="utf-8")
            linked = 0
            for topic_id, slug in pairs:
                pattern = re.compile(
                    r'("id":\s*"%s"\s*,\s*"title":\s*"(?:[^"\\]|\\.)*")(\s*,\s*"lesson":\s*"[^"]*")?'
                    % re.escape(topic_id)
                )
                m = pattern.search(text)
                if not m:
                    raise SystemExit(f"topic {topic_id} not found in {course_path.name}")
                text = text[: m.start()] + f'{m.group(1)}, "lesson": "{slug}"' + text[m.end():]
                linked += 1
            course_path.write_text(text, encoding="utf-8")
            total_linked += linked
        print(f"{course_id}: wrote {len(pairs)} lessons")
    print(f"TOTAL: wrote {total_written} lessons, linked {total_linked} topics")


if __name__ == "__main__":
    main()
