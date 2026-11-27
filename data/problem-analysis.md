# Student problems on exchange: analysis

Source: `research/problem-codes.csv`, 1,497 coded problems from 453 travel reports written by Aarhus University students (90 host universities, semesters 2020 to 2026). Each row is one problem, with the stage it happened in, a category, a severity and a short paraphrase. Nothing in this document comes from outside that file, except the "Gaps" section, which compares it with the Exchange Helper files listed there.

## How to read the numbers

- **Students** means distinct travel reports that mention the problem. One student can mention several problems, so shares do not add up to 100%.
- **Share** is students divided by 453 reports.
- **Severity** is as coded in the CSV: *minor* (everything that is neither costly nor blocked), *costly* (cost the student money or time) and *blocked* (blocked a plan completely, for example a course, a degree route or a credit target). **Serious** means costly or blocked.
- Overall, 177 of 453 students (39%) report at least one serious problem, and 23 (5%) report one that blocked a plan. Of the 1,497 problems, 1,264 are minor, 210 costly and 23 blocked.

## Limits of this data (read before using the findings)

- **Only travel reports.** There are no interviews, surveys or support-ticket data in this analysis. Everything below describes what students chose to write, not what a representative sample would say.
- **Survivor bias.** The reports come from students who completed their exchange, so students who gave up during the paperwork are missing.
- **After-exchange problems are probably undercounted.** Only 21 reports (5%) mention an After problem. Most reports are written before credits are recognised.
- **The coding was done by an AI.** I have no record of a human check or of a measured error rate, so treat exact percentages as estimates.
- **Uneven coverage.** Reports per semester year: 2020 (4), 2021 (45), 2022 (75), 2023 (126), 2024 (97), 2025 (81), 2026 (24). One report has no semester. The data cannot show whether problems are getting better or worse.
- **Source mismatch.** `data/reports.js` counts 461 reports and this CSV has 453. I have not found out why.

## Problems by stage

| Stage | Problems coded | Minor / costly / blocked | Students with a problem here | Students with a serious one | Students blocked |
|---|---:|---:|---:|---:|---:|
| Before | 381 | 300 / 79 / 2 | 291 (64%) | 73 (16%) | 2 |
| During | 1095 | 951 / 124 / 20 | 438 (97%) | 124 (27%) | 20 |
| After | 21 | 13 / 7 / 1 | 21 (5%) | 8 (2%) | 1 |

### Before the exchange

| Problem | Students | Share | Serious (costly or blocked) | Blocked a plan |
|---|---:|---:|---:|---:|
| Paperwork | 88 | 19% | 9 (2%) | 0 |
| Course pre-approval | 86 | 19% | 24 (5%) | 1 |
| No answer from the host | 56 | 12% | 15 (3%) | 0 |
| Clashing dates | 44 | 10% | 7 (2%) | 0 |
| Visa | 34 | 8% | 13 (3%) | 0 |
| Finding grants | 29 | 6% | 5 (1%) | 0 |
| Getting accepted | 25 | 6% | 5 (1%) | 0 |
| Choosing where to go | 14 | 3% | 1 (<1%) | 1 |
| English test | 4 | 1% | 2 (<1%) | 0 |

### During the exchange

| Problem | Students | Share | Serious (costly or blocked) | Blocked a plan |
|---|---:|---:|---:|---:|
| Housing | 195 | 43% | 56 (12%) | 0 |
| Meeting people | 180 | 40% | 1 (<1%) | 0 |
| Getting into courses | 161 | 36% | 37 (8%) | 17 |
| Workload and level | 129 | 28% | 17 (4%) | 1 |
| Arrival and first weeks | 123 | 27% | 2 (<1%) | 0 |
| Teaching style | 109 | 24% | 12 (3%) | 1 |
| Commute and location | 70 | 15% | 1 (<1%) | 0 |
| Language | 32 | 7% | 1 (<1%) | 0 |
| Cost of living | 29 | 6% | 5 (1%) | 0 |
| Local admin | 29 | 6% | 3 (1%) | 0 |
| Health and insurance | 18 | 4% | 8 (2%) | 1 |
| Safety | 18 | 4% | 1 (<1%) | 0 |

### After the exchange

| Problem | Students | Share | Serious (costly or blocked) | Blocked a plan |
|---|---:|---:|---:|---:|
| Exams after you leave | 9 | 2% | 1 (<1%) | 0 |
| Credit recognition | 9 | 2% | 5 (1%) | 1 |
| Transcript | 2 | <1% | 2 (<1%) | 0 |
| Grades | 1 | <1% | 0 (<1%) | 0 |

## The ten most common problems

Ranked by the number of students who mention them. The last column is a real paraphrase from the CSV, taken from a blocked or costly row where one exists.

| # | Problem | Stage | Students | Serious | Blocked | Example |
|---|---|---|---:|---:|---:|---|
| 1 | Housing | During | 195 (43%) | 56 | 0 | The UniLodge lease could not be broken, so rent was paid for 1.5 months after moving out. (Australia) |
| 2 | Meeting people | During | 180 (40%) | 1 | 0 | With nearly all teaching online, it was very hard to get to know local or other exchange students. (Italy) |
| 3 | Getting into courses | During | 161 (36%) | 37 | 17 | On arrival Deakin said some previously approved units could not be taken after all, so new units had to be chosen. (Australia) |
| 4 | Workload and level | During | 129 (28%) | 17 | 1 | Exams were so hard and heavy that taking them all in one session was not feasible, and the student ended up with only 25 ECTS. (Italy) |
| 5 | Arrival and first weeks | During | 123 (27%) | 2 | 0 | Had to spend 10 days in hotel quarantine in Bergen on arrival, with only online introductions. (Norway) |
| 6 | Teaching style | During | 109 (24%) | 12 | 1 | During that period there was no physical teaching, and the whole semester was followed online from Denmark. (China) |
| 7 | Paperwork | Before | 88 (19%) | 9 | 0 | The same information had to be typed into several forms in different systems, and preparation was time-consuming and inefficient. (Belgium) |
| 8 | Course pre-approval | Before | 86 (19%) | 24 | 1 | Courses were hard to get approved because of their lower level, so only 20 ECTS were taken instead of 30. (Czech Republic) |
| 9 | Commute and location | During | 70 (15%) | 1 | 0 | Unreliable buses made the commute to campus take 45-70 minutes. (Italy) |
| 10 | No answer from the host | Before | 56 (12%) | 15 | 0 | KU Leuven was slow and the acceptance letter came so late that housing deposit and first rent were paid before the place was confirmed. (Belgium) |

**Frequency is not the same as harm.** Meeting people (180 students) and arrival (123) are among the most mentioned but almost never costly (1 and 2 serious). Ranked by serious problems instead, the order changes:

| Problem | Stage | Students with a serious problem | Blocked | All mentions |
|---|---|---:|---:|---:|
| Housing | During | 56 (12%) | 0 | 195 (43%) |
| Getting into courses | During | 37 (8%) | 17 | 161 (36%) |
| Course pre-approval | Before | 24 (5%) | 1 | 86 (19%) |
| Workload and level | During | 17 (4%) | 1 | 129 (28%) |
| No answer from the host | Before | 15 (3%) | 0 | 56 (12%) |
| Visa | Before | 13 (3%) | 0 | 34 (8%) |

Two findings stand out. **Housing** is the most common serious problem (56 students), though it never blocked a plan. **Getting into courses** is the main way a plan gets blocked: 17 of the 23 blocked students had a course registration problem, and with pre-approval, workload and recognition the course-related problems account for 20 of the 23 blocked students.

## Gaps in current Exchange Helper features

This compares the problems above with the files I could see: `home.html` (navigation), `data/plan.js` (the Plan my exchange tasks), `data/flags.js`, the earlier landing page's feature list (which marked features as live, AI or next), and the new `destinations.html`. **I did not have `app.js`, `data/guides.js` or `data/opportunities.js`**, so I could not check what the guides, the course matcher or Find opportunities actually contain. Treat "no feature seen" as "not found in the files I had", not as "does not exist".

| Problem | Students (serious) | What I found | Gap |
|---|---:|---|---|
| Getting into courses | 161 (37) | `plan.js` has "find courses", "pre-approval" and "check against the new course list". The earlier landing page listed a course plan check as in progress (AI). | Nothing on what happens at registration: opening dates, first-come-first-served, cancelled courses, backup courses on arrival. This is the biggest cause of blocked plans. |
| Housing | 195 (56) | Two tasks in `plan.js` (find out whether the host offers housing, get it confirmed). Rent is ranked on the new Where to go page. | No checklist for lease terms, deposits, condition or exit costs, which are what the serious cases describe. Where to go ranks rent only. |
| Meeting people | 180 (1) | Earlier landing page listed "find other students going to the same university" as planned. | Not available in the files I saw. |
| Workload and level, teaching style | 129 and 109 | None found. | Nothing sets expectations about exam format, workload or level before students choose courses. |
| Arrival and first weeks | 123 (2) | One task about arriving before orientation. | No arrival stage in the plan. |
| Commute and location | 70 (1) | None found. | Not covered. |
| No answer from the host | 56 (15) | A task to ask in writing about language proof. Waiting times and follow-up email templates were listed as planned. | Not available in the files I saw. |
| Clashing dates | 44 (7) | Timeline warnings were listed as planned. `plan.js` timings come from one exchange (Sophia University, April 2026). | No clash detection, and timings are based on a single example. |
| After exchange | 21 students | A "Coming home" stage in `plan.js`. | Little evidence behind it: only 21 reports describe After problems. |
| Data quality | n/a | `flags.js` records outdated and conflicting information, with 2 open flags at the time of reading. | Works for guides and reports, but nothing yet connects a flag to the problem categories above. |

## Five possible improvements

Each one is a suggestion tied to a finding. None has been tested with students.

1. **Course registration safety net.** Add to Plan my exchange a "registration" step with backup courses and a check of whether the host uses first-come-first-served registration. Evidence: 161 students, 37 serious, 17 blocked; plus 24 serious pre-approval problems. This targets the largest cause of blocked plans.
2. **Housing checklist per destination.** Questions to ask before signing (lease length, exit costs, deposit, condition), filled in from what students reported. Evidence: housing is the most common serious problem (56 students, 12%). Example from the CSV: "The UniLodge lease could not be broken, so rent was paid for 1.5 months after moving out."
3. **Arrival and first-weeks stage.** Orientation dates, introduction activities and a buddy or meet-up option, linked to "find other students going to the same place". Evidence: 123 students mention arrival and 180 mention trouble meeting people. These rarely cost money, so this is about experience, not damage.
4. **Date-clash warnings and host follow-up templates.** Warn when the host term starts soon after Aarhus exams, and give a ready-made follow-up email when the host is silent. Evidence: 44 students on clashing dates and 56 on no answer from the host (15 serious).
5. **Collect the missing After-exchange evidence.** Ask returning students for a short follow-up when credits are recognised. Evidence: only 21 reports describe After problems, so we cannot yet say how common transcript or recognition problems are. The aim is to fill a data gap, not to build a feature.

## Eight questions for future student interviews

These are open and neutral so they do not suggest an answer. They are meant to test the findings above, which come from written reports only.

1. Walk me through your exchange from the day you decided to go until your credits were recognised. Where did you feel least sure what to do next?
2. Tell me about a moment when something did not go as planned. What did you do, and who did you ask?
3. How did you choose your courses, and what happened when you tried to register for them at the host?
4. How did you find your accommodation, and what did you know about it before you signed or arrived?
5. What did you wish you had known two months before you left? And one week before?
6. Think about your first two weeks. What helped you settle in, and what made it harder?
7. Which sources did you actually use to prepare (friends, the international office, guides, social media), and how much did you trust each one?
8. If you came home and something about your credits or transcript was still unresolved, what would you have wanted from a website like this?

## Reproducing the numbers

Every count above comes from `research/problem-codes.csv`. The landing page figures come from `tools/top_problems.py` and `data/problem-stats.js`, which agree with this file (1,497 problems, 453 reports, 177 serious, 23 blocked).
