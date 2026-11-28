#!/usr/bin/env python3
"""Generate first-pass lessons for the two SAT prep course maps.

Each lesson is topic-grounded (focus, key move, worked mini-example) and
follows the site MDX conventions (WorkedExample/Solution,
PracticeItem/Hint/Answer, Misconception). Content is a structured first pass
for human review per CONTRIBUTING.md — it records no question counts, score
weights, or other unverified exam claims.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LESSONS = ROOT / "src" / "content" / "lessons"
COURSES = ROOT / "src" / "content" / "courses"

PREFIXES = {
    "sat-math": "sat-math",
    "sat-reading-writing": "sat-rw",
}

UNIT_TITLES = {
    ("sat-math", "1"): "Algebra",
    ("sat-math", "2"): "Advanced Math",
    ("sat-math", "3"): "Problem Solving and Data Analysis",
    ("sat-math", "4"): "Geometry and Trigonometry",
    ("sat-math", "5"): "Test-Day Math Strategy",
    ("sat-reading-writing", "1"): "Information and Ideas",
    ("sat-reading-writing", "2"): "Craft and Structure",
    ("sat-reading-writing", "3"): "Expression of Ideas",
    ("sat-reading-writing", "4"): "Standard English Conventions",
    ("sat-reading-writing", "5"): "Test-Day Reading Strategy",
}


def group_for(course_id, unit_id):
    if unit_id == "5":
        return "strategy"
    if course_id == "sat-math":
        return "math"
    if unit_id == "4":
        return "writing"
    return "reading"


# (course, unit, topic_id, title, focus, key move, worked problem, worked solution)
TOPICS = [
    # ---- SAT Math: Algebra ----
    ("sat-math", "1", "1.1", "Linear Equations in One Variable",
     "Every one-variable linear equation is a balance: whatever you do to one side, you do to the other, until x stands alone.",
     "Distribute first, collect x-terms on one side and constants on the other, then divide by the coefficient.",
     "Solve 3(x - 4) + 2x = 5x - 12 + 7 for x.",
     "Distribute: 3x - 12 + 2x = 5x - 5, so 5x - 12 = 5x - 5. Subtracting 5x from both sides leaves -12 = -5, which is false — so this equation has no solution. The key move (collecting x-terms first) exposes that immediately instead of after five lines of arithmetic."),
    ("sat-math", "1", "1.2", "Linear Equations in Two Variables",
     "A two-variable linear equation describes every point on a line; a solution is an (x, y) pair that makes the equation true.",
     "Substitute the given pair, or solve for y to read slope and intercept straight off.",
     "If 2x + 3y = 12, what is the value of y when x = 3?",
     "Substitute x = 3: 2(3) + 3y = 12, so 6 + 3y = 12 and 3y = 6, giving y = 2. Checking: 2(3) + 3(2) = 12. Substitution turns a two-variable equation into a one-variable one in a single step."),
    ("sat-math", "1", "1.3", "Slope and Intercept in Context",
     "In y = mx + b, m is the rate of change in the story's units and b is the starting value when x = 0.",
     "Name the units of m before computing anything — most errors come from mixing up what each variable counts.",
     "A rental charges a $40 fee plus $0.25 per mile, modeled by C = 0.25m + 40. What do 0.25 and 40 mean?",
     "When m = 0 miles, C = 40, so 40 is the flat fee in dollars. Each extra mile adds 0.25, so 0.25 is dollars per mile. Naming units first (dollars, dollars-per-mile) makes the interpretation mechanical rather than guesswork."),
    ("sat-math", "1", "1.4", "Linear Inequalities",
     "Inequalities solve exactly like equations except for one moment: multiplying or dividing by a negative number flips the sign.",
     "Solve normally, then flip the inequality only if you multiplied or divided by a negative.",
     "Solve -2x + 5 > 11.",
     "Subtract 5: -2x > 6. Divide by -2 — and flip: x < -3. Check with x = -4: -2(-4) + 5 = 13 > 11. Forgetting the flip is the single most-tested inequality error."),
    ("sat-math", "1", "1.5", "Systems of Linear Equations",
     "A system asks for the point where two stories agree — the (x, y) pair that satisfies both equations at once.",
     "Choose elimination when coefficients line up and substitution when one variable is already isolated.",
     "Solve: x + y = 10 and 2x - y = 5.",
     "The y-coefficients are +1 and -1, so add the equations: 3x = 15, x = 5. Then 5 + y = 10 gives y = 5. Elimination was free here because the coefficients were already opposites — spotting that saves the substitution work."),
    ("sat-math", "1", "1.6", "Linear Functions and Function Notation",
     "f(x) is just y with a name tag: f(3) means the output when the input is 3.",
     "Replace x with the input everywhere it appears, then simplify — treat f like a labeled machine.",
     "If f(x) = -2x + 7, what is f(-3)?",
     "Substitute -3 for x: f(-3) = -2(-3) + 7 = 6 + 7 = 13. The parentheses matter: -2(-3) is positive 6, and dropping that sign is the classic slip."),
    ("sat-math", "1", "1.7", "Building Linear Models from Word Problems",
     "Word problems hide a rate and a starting value in plain language; the job is to translate before computing.",
     "Write down 'what changes per unit' (= m) and 'what it starts at' (= b) before writing the equation.",
     "A plant is 12 cm tall and grows 3 cm per week. Write h as a function of w weeks.",
     "Per-unit change: 3 cm per week, so m = 3. Starting value: 12 cm at w = 0, so b = 12. Model: h = 3w + 12. Writing m and b in words first makes the equation write itself."),
    # ---- SAT Math: Advanced Math ----
    ("sat-math", "2", "2.1", "Equivalent Expressions",
     "Two expressions are equivalent when they agree for every input — combining like terms and distributing never changes the value.",
     "Expand the expression (or the answer choices) until both sides wear the same form, then compare coefficients.",
     "Which expression is equivalent to 2(x + 5) - 3(x - 1)?",
     "Expand: 2x + 10 - 3x + 3 = -x + 13. Note the sign: -3 times -1 is +3. Any choice reading -x + 7 or 5x + 13 came from a sign slip during distribution."),
    ("sat-math", "2", "2.2", "Exponents and Radicals",
     "Exponent rules are bookkeeping for repeated multiplication: same base means add exponents when multiplying, subtract when dividing.",
     "Rewrite roots as fractional exponents first so every rule applies uniformly.",
     "Simplify (x^4 / x^7) written with a positive exponent.",
     "Subtract exponents: x^(4-7) = x^(-3) = 1/x^3. A negative exponent means 'in the denominator', not 'negative number' — x^(-3) is positive whenever x is positive."),
    ("sat-math", "2", "2.3", "Quadratics: Factoring and Expanding",
     "Factoring reverses distribution: (x + a)(x + b) expands to x^2 + (a+b)x + ab, and the SAT tests both directions.",
     "Look for the pair of numbers that multiplies to the constant and adds to the middle coefficient.",
     "Factor x^2 + 7x + 12.",
     "Need two numbers with product 12 and sum 7: 3 and 4. So x^2 + 7x + 12 = (x + 3)(x + 4). Verify by expanding: x^2 + 4x + 3x + 12. The check takes five seconds and catches swapped signs."),
    ("sat-math", "2", "2.4", "Solving Quadratic Equations",
     "A quadratic set to zero factors into two linear claims; each factor gives one solution.",
     "Move everything to one side, factor if the numbers are friendly, otherwise use the quadratic formula.",
     "Solve x^2 - 5x + 6 = 0.",
     "Factor: (x - 2)(x - 3) = 0, so x = 2 or x = 3. Each factor set to zero is its own tiny equation. If the constant had been prime, the quadratic formula would do the same job."),
    ("sat-math", "2", "2.5", "Parabolas: Vertex, Intercepts, and Symmetry",
     "The vertex is the turning point, the axis of symmetry runs through it, and the y-intercept is the point where x = 0.",
     "Complete the square or use -b/2a to find the vertex; symmetry halves the work on every other point.",
     "For y = x^2 - 4x + 3, find the vertex.",
     "Here a = 1, b = -4, so the axis is x = -(-4)/2 = 2. Then y = 4 - 8 + 3 = -1, so the vertex is (2, -1). Since the parabola opens upward, that vertex is the minimum value of the function."),
    ("sat-math", "2", "2.6", "Isolating a Variable in Nonlinear Equations",
     "Isolating means unwrapping: undo each operation in reverse order, and square-root steps produce two branches.",
     "Get the target's container alone first, then undo the outermost operation; check both roots at the end.",
     "Solve for x: 2x^2 + 8 = 26.",
     "Subtract 8: 2x^2 = 18. Divide by 2: x^2 = 9. Take roots: x = 3 or x = -3. The ± is not optional — dropping the negative root loses half the solution set."),
    ("sat-math", "2", "2.7", "Evaluating Functions from Tables and Graphs",
     "Tables and graphs are the same function wearing different clothes: input in, output out.",
     "Read the input row or x-coordinate, cross to the output, and confirm direction — f(x) = a asks 'which input gives a?'",
     "A table shows f(1) = 4, f(2) = 7, f(3) = 10. What is x if f(x) = 7?",
     "Scan the output column for 7 and read across: x = 2. The trap version asks the reverse — given x, find f(x) — so always check which direction the question runs before answering."),
    # ---- SAT Math: Problem Solving and Data Analysis ----
    ("sat-math", "3", "3.1", "Ratios, Rates, and Proportions",
     "A ratio compares quantities with compatible units; a proportion sets two ratios equal and cross-multiplication solves it.",
     "Write the units into the ratio (miles/hour, dollars/pound) so the setup checks itself.",
     "A car travels 180 miles on 6 gallons. How far will it go on 10 gallons at the same rate?",
     "Rate: 180/6 = 30 miles per gallon. At 10 gallons: 30 × 10 = 300 miles. Writing 'miles per gallon' explicitly is what tells you to divide 180 by 6 rather than 6 by 180."),
    ("sat-math", "3", "3.2", "Percent: Increase, Decrease, and Change",
     "Percent change always divides by the original value, never the new one — the base is the starting point.",
     "Translate 'p% more than x' to x(1 + p/100) and 'p% less' to x(1 − p/100).",
     "A $80 jacket is marked down 25%, then the sale price is taxed at 8%. What is the final price?",
     "After discount: 80 × 0.75 = $60. After tax: 60 × 1.08 = $64.80. Each stage multiplies the running total — adding -25% and +8% into a single -17% is the trap."),
    ("sat-math", "3", "3.3", "Center of Data: Mean, Median, and Mode",
     "The mean uses every value and moves with outliers; the median only cares about position and resists them.",
     "For medians, sort first; for means with a missing value, multiply the mean by the count to get the total.",
     "Five scores average 80. A sixth score of 95 is added. What is the new mean?",
     "Total of five: 5 × 80 = 400. Add 95: 495. New mean: 495/6 = 82.5. Converting the mean back to a total is the move that unlocks every 'missing value' question."),
    ("sat-math", "3", "3.4", "Spread and Shape: Range and Outliers",
     "Range is max minus min, and a single far-off value stretches the range and drags the mean but barely touches the median.",
     "Ask which statistic the outlier actually affects before recomputing anything.",
     "Data: 4, 6, 7, 8, 75. How do the mean and median compare?",
     "Median (position 3 of sorted data): 7. Mean: 100/5 = 20. The outlier 75 triples the mean while the median sits unmoved at 7 — which is exactly why the question pairs them."),
    ("sat-math", "3", "3.5", "Two-Variable Data and Scatterplots",
     "A scatterplot shows association, not causation; the line of best fit summarizes the trend's direction and rate.",
     "Read the slope of the trend line as 'change in y per one unit of x' and distrust any claim that jumps to causes.",
     "A scatterplot of study hours versus test score slopes upward. Which conclusion is supported?",
     "'Students who studied more tended to score higher' is supported; 'studying more causes higher scores' is not — association alone never proves cause. The SAT rewards exactly this restraint."),
    ("sat-math", "3", "3.6", "Linear Versus Exponential Growth",
     "Linear growth adds the same amount each step; exponential growth multiplies by the same factor — and multiplication wins eventually.",
     "Check first differences (linear?) versus ratios (exponential?) before choosing the model.",
     "A population is 100, then 200, then 400 over three years. Linear or exponential, and what comes next?",
     "Ratios: 200/100 = 2, 400/200 = 2 — constant ratio, so exponential with factor 2. Next: 800. Constant differences would have meant linear; here the differences (100, 200) keep doubling."),
    ("sat-math", "3", "3.7", "Probability",
     "Probability is favorable outcomes over total equally likely outcomes — and 'at least one' usually means one minus 'none'.",
     "For 'and' multiply along branches; for 'or' add, subtracting the overlap.",
     "A bag holds 3 red and 2 blue marbles. Two are drawn without replacement. What is P(both red)?",
     "First draw: 3/5 red. Second draw: 2/4 red remain. Multiply: (3/5)(2/4) = 6/20 = 3/10. The denominator shrinks on the second draw because there is no replacement — the classic setup error."),
    ("sat-math", "3", "3.8", "Samples, Populations, and Experiments",
     "A random sample supports a conclusion about the population it came from — and only that population; random assignment is what lets an experiment claim cause.",
     "Underline who was sampled before believing any generalization, and look for random assignment before accepting causation.",
     "A survey of visitors to one gym finds 70% prefer morning workouts. Can this generalize to all adults?",
     "No — gym visitors are not a random sample of all adults, so the conclusion overreaches its sample. The fix is naming the actual population: visitors to that gym."),
    # ---- SAT Math: Geometry and Trigonometry ----
    ("sat-math", "4", "4.1", "Area and Perimeter",
     "Area measures covering, perimeter measures bordering — and composite figures split into rectangles, triangles, and circles.",
     "Cut the strange shape into familiar ones, compute each piece, and add (or subtract the hole).",
     "An L-shaped room is a 10-by-8 rectangle with a 4-by-3 rectangle removed from one corner. What is its area?",
     "Full rectangle: 80. Removed corner: 12. Area: 80 − 12 = 68. Subtraction handles 'missing piece' shapes; addition handles 'built-up' ones."),
    ("sat-math", "4", "4.2", "Volume and Surface Area",
     "Volume is base area times height for prisms and cylinders; pyramids and cones take one-third of that.",
     "Write the formula with the numbers substituted before touching the calculator — most errors are formula errors, not arithmetic.",
     "A cylinder has radius 3 and height 10. What is its volume?",
     "V = πr²h = π(9)(10) = 90π. Writing the substitution line first is what catches radius-versus-diameter slips before they cost a point."),
    ("sat-math", "4", "4.3", "Lines, Angles, and Triangles",
     "Parallel lines cut by a transversal make matching angles equal; a triangle's angles always sum to 180°.",
     "Mark every angle you can deduce on the diagram — the unknown is usually one subtraction away.",
     "Two parallel lines are cut by a transversal making a 65° angle. What is the measure of the corresponding angle on the other line?",
     "Corresponding angles formed by parallel lines are equal: 65°. The diagram work is the whole question — vertical angles and supplements fill in everything else for free."),
    ("sat-math", "4", "4.4", "Right Triangles and the Pythagorean Theorem",
     "In a right triangle, the legs squared add to the hypotenuse squared — and 3-4-5 and 5-12-13 triples appear constantly.",
     "Label the hypotenuse first, then check for a memorized triple before computing.",
     "A right triangle has legs 5 and 12. What is the hypotenuse?",
     "5² + 12² = 25 + 144 = 169 = 13², so the hypotenuse is 13. Recognizing 5-12-13 skips the arithmetic — and the SAT plants triples precisely to reward that recognition."),
    ("sat-math", "4", "4.5", "Right-Triangle Trigonometry",
     "SOHCAHTOA assigns each ratio to a pair of sides relative to the marked angle — sine is opposite over hypotenuse, cosine adjacent over hypotenuse, tangent opposite over adjacent.",
     "Write which sides you know and which you want; the pair that appears picks the ratio.",
     "In a right triangle, the side opposite a 30° angle is 4 and the hypotenuse is 8. Verify with sine.",
     "sin(30°) = opposite/hypotenuse = 4/8 = 0.5, and sin(30°) = 1/2. Matching the ratio to the known-wanted pair is the entire decision; the rest is arithmetic."),
    ("sat-math", "4", "4.6", "Circles: Equations, Arcs, and Sectors",
     "A circle's equation (x − h)² + (y − k)² = r² names its center and radius; an arc and a sector are the fraction of the circumference and area that the central angle cuts.",
     "Convert the angle to a fraction of 360° first, then multiply by 2πr or πr².",
     "A sector has radius 6 and central angle 90°. What is its area?",
     "Fraction: 90/360 = 1/4. Area: (1/4)π(36) = 9π. The fraction-first habit works identically for arc length — only the full-measure constant changes."),
    ("sat-math", "4", "4.7", "Congruence, Similarity, and Coordinate Geometry",
     "Congruent figures match exactly; similar figures match in shape with all lengths scaled by one factor — including on the coordinate plane.",
     "Find the scale factor from one pair of corresponding sides, then apply it to everything else.",
     "Triangle ABC is similar to triangle DEF. AB = 4, DE = 10, and BC = 6. What is EF?",
     "Scale factor: 10/4 = 2.5. Then EF = 6 × 2.5 = 15. One confirmed pair of corresponding sides unlocks every other length in the figure."),
    # ---- SAT Math: Test-Day Strategy ----
    ("sat-math", "5", "5.1", "The Bluebook Calculator and Desmos",
     "The built-in Desmos graphing calculator is allowed on the entire Math section — it graphs, solves systems, and computes regressions in seconds.",
     "For any equation you can graph, graph it and read the intersection instead of solving by hand.",
     "How would you solve x² = 2x + 3 fastest on test day?",
     "Graph y = x² and y = 2x + 3 in Desmos and read the intersections: x = -1 and x = 3. Two graphs replace a full factoring job — practice this before test day so it is automatic."),
    ("sat-math", "5", "5.2", "Student-Produced Responses",
     "Grid-ins have no choices to eliminate, but they accept any equivalent form — fractions, decimals, and mixed forms all score if they fit.",
     "Never round unless asked; enter the exact value and skip the answer-checking step that multiple choice gives you.",
     "A grid-in answer is 7/3. How should you enter it?",
     "Enter 7/3 or 2.333 (filling the available spaces) — but not a rounded 2.33 if the exact decimal does not terminate. Exact forms are always safe; rounded ones gamble."),
    ("sat-math", "5", "5.3", "Pacing the Two Math Modules",
     "Each module is fixed-length with its own difficulty mix, and every question counts the same regardless of difficulty.",
     "Bank the quick wins first within a module, flag and return to the slow ones, and never leave a question blank.",
     "You have 35 minutes for 22 questions in a module. What pace keeps you safe?",
     "About 90 seconds per question on average — but spend 30 seconds on the easy ones to bank time for the hard ones. Flag-and-return beats stall-and-stare because all questions pay the same."),
    ("sat-math", "5", "5.4", "Plugging In and Working Backwards",
     "When the answers are numbers, testing them turns algebra into arithmetic; when variables appear in choices, picking a number tests all four at once.",
     "Start with a middle choice when working backwards, and pick easy numbers (not 0 or 1) when plugging in.",
     "A question asks for the number that satisfies a messy equation, with choices 4, 7, 10, 13. Where do you start?",
     "Test 7 or 10 first: if the result is too big, eliminate upward; too small, eliminate downward — each test can kill two choices. Starting in the middle halves the search."),
    # ---- SAT Reading & Writing: Information and Ideas ----
    ("sat-reading-writing", "1", "1.1", "Central Ideas and Details",
     "The central idea is the claim the whole passage exists to support; details are evidence, and the right answer stays at the passage's level of generality.",
     "Cross out any choice that is true but too narrow (one detail) or true but too broad (beyond the passage).",
     "A passage describes three bee species' dances, then concludes all three encode distance. What is the central idea?",
     "'Bee dances across species communicate distance information' — it covers all three examples at the passage's own level. A choice about only one species is true but too narrow; a choice about all animal communication is too broad."),
    ("sat-reading-writing", "1", "1.2", "Making Inferences",
     "An inference is the claim the evidence forces, not suggests — the correct answer must be entailed by the text, never merely plausible.",
     "Demand textual proof for your inference; if you cannot point to the lines, it is a guess, not an inference.",
     "A passage notes a town's library fines fell to zero after it replaced fines with donation jars — while donations tripled. What can be inferred?",
     "Only that removing fines coincided with higher donations — not why patrons behaved that way. Any choice naming motives (guilt, generosity) goes beyond the evidence; the entailed claim stays with the observed change."),
    ("sat-reading-writing", "1", "1.3", "Command of Evidence: Textual",
     "These questions hand you the claim and ask which quotation proves it — match the claim's exact wording to the lines, not the topic.",
     "Paraphrase the claim first, then find the quotation that says that paraphrase, word for word in meaning.",
     "Claim: the author's grandmother welcomed unexpected guests. Which quotation best supports it?",
     "The lines describing her 'setting an extra plate before the knock finished' prove the claim; a line about her cooking skill is on-topic but proves nothing about guests. Topic-match is the designed distractor."),
    ("sat-reading-writing", "1", "1.4", "Command of Evidence: Quantitative",
     "The table or graph is part of the argument: the right answer is the choice the data actually shows, not the passage's overall vibe.",
     "Read the axes, units, and labels before the choices — then eliminate anything the numbers contradict.",
     "A bar chart shows City A recycling 40% of waste and City B 25%. Which claim does the data support?",
     "'City A recycles a larger share of its waste than City B' — it restates the numbers and nothing more. Any choice about why the rates differ adds a cause the chart never measured."),
    ("sat-reading-writing", "1", "1.5", "Evaluating Claims and Support",
     "A claim is only as strong as its support: relevant, specific evidence strengthens; vague or off-topic material weakens.",
     "Ask of each option 'does this speak to this claim?' — relevance first, strength second.",
     "Claim: school gardens improve science scores. Which finding would best support it?",
     "A controlled comparison showing garden-program schools gaining more than similar schools without gardens. Testimonials from enthusiastic students are irrelevant to scores — relevance filters before strength."),
    # ---- SAT Reading & Writing: Craft and Structure ----
    ("sat-reading-writing", "2", "2.1", "Words in Context",
     "The blank's meaning is defined by the sentence around it — nearby clues (contrast words, examples, restatements) pick the word, not first association.",
     "Predict your own word for the blank before looking at the choices, then match.",
     "The review called the novel '___: thorough in research but exhausting to finish.' Which word fits: 'comprehensive', 'tedious', 'uneven', or 'concise'?",
     "The colon defines the word as 'thorough but exhausting'. 'Comprehensive' captures both halves; 'tedious' captures only the second. Predicting 'thorough-but-dense' before reading choices blocks the half-right trap."),
    ("sat-reading-writing", "2", "2.2", "Text Structure and Overall Purpose",
     "Structure questions ask what the passage is doing (posing a problem, presenting a finding, qualifying a claim); purpose asks why it exists.",
     "Summarize each paragraph's job in three words; the answer matches that skeleton, not any single detail.",
     "A passage opens with a paradox about shrinking glaciers feeding growing lakes, then explains the mechanism. What is its structure?",
     "'Present a puzzling observation, then resolve it' — the skeleton of the whole passage. A choice about glacier physics generally misses the paradox-then-explanation shape."),
    ("sat-reading-writing", "2", "2.3", "Cross-Text Connections",
     "Two-text questions compare positions: agreement, disagreement, or one text qualifying the other — never merge them into one view.",
     "Label each text's stance separately (Text 1 says X; Text 2 says Y) before comparing.",
     "Text 1 argues urban trees cool streets; Text 2 argues their roots damage sidewalks. How would Text 2's author respond to Text 1?",
     "By conceding the cooling benefit but adding a cost — a qualification, not a contradiction. Labeling stances first ('pro-cooling' vs 'pro-cooling-but-costly') makes the relationship visible."),
    ("sat-reading-writing", "2", "2.4", "Point of View and Perspective",
     "Perspective questions track who believes what — the narrator, a cited researcher, and a critic can each hold different views in one passage.",
     "Tag every claim with its owner as you read; the answer must match the right owner's view.",
     "A passage's author describes a study favorably, then quotes a skeptic. Which view is the skeptic's?",
     "Only the quoted criticism — not the author's praise surrounding it. Ownership tags ('author: pro', 'skeptic: con') prevent answering with the wrong person's opinion."),
    ("sat-reading-writing", "2", "2.5", "Function of a Sentence or Detail",
     "Function asks what work a sentence does in the argument — introduces, illustrates, concedes, counters — not what it says.",
     "Cover the sentence and ask what the passage loses; that loss is its function.",
     "A passage about sleep ends with one sentence about naps improving memory. What is that sentence's function?",
     "It extends the argument to a new case — an application, not a summary. The cover test reveals it: without the sentence, the passage never applies its claim to naps."),
    # ---- SAT Reading & Writing: Expression of Ideas ----
    ("sat-reading-writing", "3", "3.1", "Transitions Between Ideas",
     "Transitions signal relationships: continuation (moreover), contrast (however), cause (therefore), sequence (subsequently).",
     "Name the relationship between the two ideas first; the transition must match that relationship in meaning, not just sound smooth.",
     "Rain was forecast all week; ___, the match drew a record crowd. Which transition fits: 'therefore', 'however', or 'moreover'?",
     "The second clause defies the expectation set by the first — a contrast — so 'however'. 'Therefore' would claim the crowd came because of the rain, reversing the logic."),
    ("sat-reading-writing", "3", "3.2", "Rhetorical Synthesis: Meeting a Stated Goal",
     "Synthesis gives you bulleted notes plus a goal ('emphasize a similarity'); only the choice that uses the notes to hit the goal scores.",
     "Underline the goal, then eliminate any choice that ignores it — even if every fact in it is true.",
     "Notes compare two bridges' spans and materials. Goal: emphasize a difference. Which choice scores?",
     "The one contrasting a steel span with a stone span — it uses the notes to hit 'difference'. A choice listing both spans' lengths with no contrast is factually perfect and completely wrong."),
    ("sat-reading-writing", "3", "3.3", "Effective Introductions and Conclusions",
     "Introductions frame what follows, conclusions land it — both must match the passage's actual content and direction.",
     "Check the choice against the passage's first and last moves, not against what would make a nice generic opener.",
     "A passage surveys failed Mars missions before pivoting to a new approach. Which introduction fits?",
     "One that names past failures as the setup for trying something new. A grand statement about human curiosity could open any essay — it fits this one only if the passage earns it."),
    ("sat-reading-writing", "3", "3.4", "Concision and Precision in Revision",
     "Shorter wins only when nothing is lost: cut redundancy and wordiness, but keep every distinction the sentence needs.",
     "Prefer the choice that says the same thing in fewer words — and reject any 'concise' option that drops meaning.",
     "'The reason the experiment failed was because of contamination.' What is the best revision?",
     "'The experiment failed because of contamination' — or even 'Contamination ruined the experiment.' 'The reason... was because' says one thing twice; cutting the doubling loses nothing."),
    # ---- SAT Reading & Writing: Standard English Conventions ----
    ("sat-reading-writing", "4", "4.1", "Sentence Boundaries: Fragments and Run-Ons",
     "Every sentence needs an independent clause; joining two with just a comma is a comma splice, and joining with nothing is a fused sentence.",
     "Find the verbs and their subjects; if you have two independent clauses, you need a period, semicolon, or comma-plus-FANBOYS.",
     "Which fix repairs 'The storm passed, the roads stayed closed'?",
     "Any of: period ('The storm passed. The roads stayed closed.'), semicolon, or comma-plus-'but'. The error is two independent clauses joined by a comma alone — a textbook comma splice."),
    ("sat-reading-writing", "4", "4.2", "Commas, Colons, and Dashes",
     "Commas separate and set off; colons and single dashes introduce or frame — a colon must follow a complete thought.",
     "Test colons by covering what follows: what comes before must stand alone as a sentence.",
     "Which is correct: 'She packed one thing: her notebook' or 'She packed: her notebook'?",
     "The first — 'She packed one thing' is a complete thought, so the colon is legal. In the second, the colon splits a verb from its object, which no punctuation may do."),
    ("sat-reading-writing", "4", "4.3", "Verb Tense and Form",
     "Tense must match the timeline the sentence sets; participles (-ing/-ed) cannot serve as main verbs without a helper.",
     "Circle the time markers (yesterday, since 2010, by then) and make every verb agree with them.",
     "'By the time the results were published, the team ___ the data for months.' (analyzed / had analyzed)?",
     "'Had analyzed' — the past perfect marks action completed before another past moment. Two pasts in one sentence need the earlier one flagged with 'had'."),
    ("sat-reading-writing", "4", "4.4", "Subject-Verb Agreement",
     "The verb agrees with its subject, not with the nearest noun — prepositional phrases and parentheticals between them are decoys.",
     "Cross out prepositional phrases to expose the true subject, then match singular with singular.",
     "'The box of chocolates ___ on the table.' (was / were)?",
     "'Was' — the subject is 'box' (singular); 'of chocolates' is a prepositional decoy. Crossing out the phrase leaves 'The box ___ on the table,' and the answer is obvious."),
    ("sat-reading-writing", "4", "4.5", "Pronoun Clarity and Agreement",
     "Every pronoun needs one clear, matching antecedent — 'it', 'they', and 'this' with no clear referent are the classic traps.",
     "Replace each pronoun with its noun; if you cannot name exactly one, the pronoun is the error.",
     "'When the committee met the advisors, they were optimistic.' What is wrong?",
     "'They' could be the committee or the advisors — ambiguous antecedent. The fix names the noun: 'the advisors were optimistic' (or 'the committee was'). If you cannot point to one noun, rewrite."),
    ("sat-reading-writing", "4", "4.6", "Modifier Placement",
     "A modifier describes the nearest sensible noun — a misplaced 'which', 'having', or opening phrase attaches to the wrong thing.",
     "Put your finger on the modifier, then on the noun it touches; if they do not belong together, move or rewrite.",
     "'Walking to school, the rain soaked my bag.' What is wrong?",
     "The opening phrase needs a walker, but the nearest noun is 'the rain' — a dangling modifier. Fix: 'Walking to school, I let the rain soak my bag.' The doer must sit next to its phrase."),
    ("sat-reading-writing", "4", "4.7", "Parallel Structure",
     "Items in a list or comparison must wear the same grammatical form — all nouns, all infinitives, all -ing phrases.",
     "List the items vertically and compare their first words; the odd one out breaks parallelism.",
     "'She likes hiking, to swim, and biking.' Which word breaks the pattern?",
     "'To swim' — the other two are -ing forms. Fix: 'She likes hiking, swimming, and biking.' Vertical listing makes the mismatch visible in one glance."),
    ("sat-reading-writing", "4", "4.8", "Apostrophes and Possessives",
     "Apostrophes show possession (the dog's bone) or contraction (it's = it is) — never plurals; possessive pronouns (its, their) take no apostrophe.",
     "Expand every 's word: if it cannot mean 'is/has' or possession, the apostrophe does not belong.",
     "Which is correct: 'The team lost its captain' or 'The team lost it's captain'?",
     "The first — 'its' is the possessive pronoun (no apostrophe, like 'his' or 'their'). 'It's' always expands to 'it is': 'lost it is captain' is nonsense, so the apostrophe cannot stand."),
    # ---- SAT Reading & Writing: Test-Day Strategy ----
    ("sat-reading-writing", "5", "5.1", "Pacing the Two Reading Modules",
     "Twenty-seven questions in 32 minutes per module means just over a minute each — and every question carries the same single point.",
     "Read the question stem first, then the passage with a mission; bail on a 90-second stalemate and return later.",
     "You have spent two minutes on one vocabulary question. What should you do?",
     "Pick your best guess, flag it, and move on — two minutes for one point starves three other questions. Flag-and-return converts a stuck minute into three fresh attempts."),
    ("sat-reading-writing", "5", "5.2", "Process of Elimination",
     "Four choices, one point: each wrong answer you can prove wrong raises a guess from 25% to 33%, 50%, or certain.",
     "Eliminate for concrete reasons — half-right, out of scope, or contradicts the text — never for vibes.",
     "You have eliminated two choices on a purpose question but are stuck between two. What now?",
     "Compare the survivors against the passage's actual structure, not each other — the one that matches a detail instead of the whole loses. Even a coin flip after two eliminations scores 50%."),
    ("sat-reading-writing", "5", "5.3", "Bluebook Tools: Annotation and Answer Masking",
     "Bluebook lets you highlight, annotate, eliminate choices, and flag questions for review — free accuracy if you use them.",
     "Mask an answer the moment you disprove it, and flag every guess so review time goes where it pays.",
     "How should you use the answer-masking tool during a module?",
     "Cross out each choice the instant you find its flaw — a masked choice cannot lure you back on a second look. Unmask only if new evidence revives it; otherwise your first disproof stands."),
]


def slugify(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-") or "topic"


def q(s):
    return json.dumps(s, ensure_ascii=False)


OBJECTIVES = {
    "math": [
        "Solve {t} problems in SAT form without losing points to setup errors.",
        "Choose the fastest valid method — algebra, calculator, or testing answers — for each question.",
    ],
    "reading": [
        "Answer {t} questions using only what the text proves.",
        "Eliminate distractors that are true but off-task.",
    ],
    "writing": [
        "Apply the {t} rule to SAT-style sentences.",
        "Distinguish the tested error from grammatical-but-untested variation.",
    ],
    "strategy": [
        "Apply {t} under timed conditions.",
        "Convert the technique into points on test day.",
    ],
}

ESSENTIAL = {
    "math": "How do you solve {t} quickly and exactly under SAT conditions?",
    "reading": "What does the text actually prove about {t}?",
    "writing": "Which choice satisfies the {t} rule — and why do the others fail?",
    "strategy": "How does {t} turn into points on test day?",
}

MISCONCEPTIONS = {
    "math": ("{t} is just about memorizing formulas.",
              "Formulas are the vocabulary; the skill is choosing the method. On the SAT, recognizing which tool a question rewards — algebra, graphing, or testing answers — matters more than any single formula."),
    "reading": ("The choice that sounds most like the passage must be right.",
                 "Reworded details are the SAT's favorite trap. The right answer matches the passage's logic, not its vocabulary — always check what the choice claims, not how familiar it sounds."),
    "writing": ("The choice that sounds best to your ear is correct.",
                 "Your ear was trained on conversation, not edited prose. The rule decides: test each choice against the grammar principle, and let the smooth-but-ungrammatical option lose."),
    "strategy": ("Strategy can substitute for content knowledge.",
                 "Strategy multiplies what you know — it cannot replace it. Pacing, elimination, and calculator fluency turn knowledge into points; they do not create knowledge."),
}

ASSESSED = {
    "math": "Expect one question per screen — multiple choice or student-produced response — with the calculator available throughout. Most {t} questions take 60–90 seconds when the method is chosen first and computed second.",
    "reading": "Expect a short passage (25–150 words) with exactly one question, answered from the text alone. {t} questions reward evidence over memory: the answer is always provable from the lines on screen.",
    "writing": "Expect a short passage with an underlined portion or a blank, plus four choices that differ by punctuation, verb form, or wording. {t} questions test one rule at a time — find the rule, apply it, ignore everything else.",
    "strategy": "Expect this technique to pay off across all 54 Reading and Writing or 44 Math questions. {t} is tested indirectly: it shows up in your pacing, your accuracy, and your remaining time — not in any single question.",
}

HINTS = {
    "math": "Choose the method first — algebra, graph, or test answers — then compute.",
    "reading": "Point to the exact lines that prove your answer.",
    "writing": "Name the rule before comparing choices.",
    "strategy": "Rehearse this until it is automatic, not clever.",
}


def body_for(group, topic, unit_title, course_title, focus, move, problem, solution):
    assessed = ASSESSED[group].replace("{t}", topic)
    miscon_claim, miscon_text = MISCONCEPTIONS[group]
    miscon_claim = miscon_claim.replace("{t}", topic)
    hint = HINTS[group]
    return f"""## The idea

{focus}

## The key move

{move}

## Why it matters on the SAT

{course_title} tests {topic.lower()} inside {unit_title.lower()} — short, single-question screens where the method you pick matters as much as the math or reading behind it. Students who name the move before computing finish faster and dodge the designed trap.

## How this is assessed

{assessed}

## Worked example

<WorkedExample>

**Problem.** {problem}

<Solution>

{solution}

</Solution>

</WorkedExample>

## Practice

<ol>
<PracticeItem>

A digital SAT question tests {topic}. Outline your first two moves before doing any arithmetic or rereading.

<Hint>{hint}</Hint>

<Answer>A complete answer names the method (which rule, ratio, or elimination to apply) and the check (units, evidence lines, or substitution) — planning before computing is the skill being drilled.</Answer>

</PracticeItem>
<PracticeItem>

What is the most likely trap in a {topic.lower()} question, and how do you dodge it?

<Hint>Think about what a rushed student would grab first.</Hint>

<Answer>Name the trap (sign flip, half-right choice, nearest-noun decoy, or overgeneralization) and the habit that defeats it: the key move above, applied before looking at the choices.</Answer>

</PracticeItem>
</ol>

## Misconceptions

<Misconception claim={q(miscon_claim)}>

{miscon_text}

</Misconception>

## Mastery check

Without notes, teach {topic} to a classmate in two minutes: the key move, one worked step, and the trap to avoid."""


def refs_block(course):
    refs = []
    for r in (course.get("resources") or [])[:3]:
        refs.append(f"  - label: {q(r['label'])}\n    url: {q(r['url'])}")
    return "\n".join(refs)


def main():
    total_written = 0
    total_linked = 0
    existing = {p.stem for p in LESSONS.glob("*.mdx")}
    by_course = {}
    for (course_id, unit_id, tid, title, focus, move, problem, solution) in TOPICS:
        by_course.setdefault(course_id, []).append(
            (unit_id, tid, title, focus, move, problem, solution))
    for course_id, prefix in PREFIXES.items():
        course_path = COURSES / f"{course_id}.json"
        course = json.loads(course_path.read_text(encoding="utf-8"))
        refs = refs_block(course)
        order = 0
        prev_title = None
        pairs = []
        claimed = set()
        for (unit_id, tid, title, focus, move, problem, solution) in by_course[course_id]:
            order += 1
            unit_title = UNIT_TITLES[(course_id, unit_id)]
            group = group_for(course_id, unit_id)
            base = f"{prefix}-{slugify(title)}"
            slug = base
            if slug in claimed:
                slug = f"{base}-{tid.replace('.', '-')}"
                while slug in claimed or slug in existing:
                    slug = f"{slug}-x"
            elif slug in existing and (LESSONS / f"{slug}.mdx").exists():
                pass
            elif slug in existing:
                slug = f"{base}-{tid.replace('.', '-')}"
            claimed.add(slug)
            obj = [o.replace("{t}", title) for o in OBJECTIVES[group]]
            prereq = " []" if not prev_title else f"\n  - {q(prev_title)}"
            eq = ESSENTIAL[group].replace("{t}", title)
            mastery = f"Without notes, teach {title} to a classmate in two minutes: the key move, one worked step, and the trap to avoid."
            b = body_for(group, title, unit_title, course["title"], focus, move, problem, solution)
            front = (
                "---\n"
                f"title: {q(title)}\n"
                f"course: {course_id}\n"
                f"unit: {q(str(unit_id))}\n"
                f"topics: [{q(str(tid))}]\n"
                "objectives:\n"
                f"  - {q(obj[0])}\n"
                f"  - {q(obj[1])}\n"
                f"prerequisites:{prereq}\n"
                f"essentialQuestion: {q(eq)}\n"
                "difficulty: core\n"
                f"order: {order}\n"
                f"masteryCheck: {q(mastery)}\n"
                "references:\n"
                f"{refs}\n"
                "---\n\n"
                f"{b}\n"
            )
            (LESSONS / f"{slug}.mdx").write_text(front, encoding="utf-8")
            existing.add(slug)
            pairs.append((tid, slug))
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