# Exchange Helper

Exchange and camp guides from students who already went, summaries of 453 Aarhus University (AU) travel reports, a ranking of destinations, a personal exchange plan, and an opportunity finder.

The site is static HTML, CSS and JavaScript. There is no build step, no server and no framework. AI is only used offline, by the Python scripts in `tools/`, to read travel reports and opportunity listings. No API key ever reaches the browser.

It's a prototype for Business Development Lab. Guides are written by students, not universities.

## Run locally
Open `index.html` in a browser. Everything works from `file://`.
For live reload, use VS Code's Live Server, or run `python -m http.server` in the project folder and open http://localhost:8000.

## Pages
| File | What it is |
|------|------------|
| `index.html` | Landing page. One dot per student: how many would recommend their exchange, and which problems (housing, courses, paperwork) spoiled it. Reads `data/top-problems.js`. |
| `destinations.html` | Where to go. Ranks universities or countries by overall fit, popularity, rating, social life, paperwork or rent. Reads `data/reports.js` and `rankings.js`. |
| `home.html` | The wiki. A single page app in `app.js`. The route is in the URL hash (see below). |

### Wiki routes (`home.html#…`)
- `#exchanges` (default, "Reviews"): every university with AU travel reports, with search and a country filter. Rank by A-Z, Overall best, Most popular, Highest rated, Best social life, Easiest paperwork or Cheapest, and show universities or countries. The rankings are the same as on Where to go; places with fewer than 3 reports are ranked separately below. Student guides show up as a label on the university they cover.
- `#camps`: camps and summer schools, kept apart from semester exchanges. Student camp guides first, then open listings from the opportunity finder with a camps / schools filter. A guide counts as a camp when its `kind` mentions camp or summer school.
- `#guide-<id>`: one guide. `#guide-<id>/<stage>` shows one stage, and `#guide-<id>/<stage>/sec-<n>` links straight to a section.
- `#country-<name>` and `#uni-<name>`: a country, and a university page built from its travel reports.
- `#plan`: Plan my exchange, a checklist for the eight stages.
- `#matcher`: Course matcher, which host courses students took and what they counted as at home.
- `#reports`: which host courses got recognised as what.
- `#finder`: Opportunity finder, filtered by interests, level and funding.
- `#share` and `#share/<id>/<stage>`: the contribution form, optionally pre-filled for a guide and stage.
- `#about`: how the wiki is maintained. `#coming-soon`: planned AI features and a scripted demo.

## Project structure
```
index.html, destinations.html, home.html   pages (index and destinations carry their own inline CSS and JS)
app.js                                      the wiki: router and every #route
rankings.js                                 ranking metrics shared by Where to go and Reviews
style.css                                   styles for home.html; design tokens at the top
data/                                       everything the site shows (plain JS files, loaded with <script>)
img/                                        logo, favicon and university logos (img/logos/)
logo/                                       copy of the logo files for handing out
tools/                                      Python scripts that build the data files
research/                                   coding of the travel reports (codebook, CSV, per-university JSON)
DESIGN_TOKENS.md, DESIGN_REVIEW.md          design system notes
```
`reports/`, `travel-reports/` and `tools/.cache/` hold raw PDFs and caches. They're in `.gitignore` and never get published.

## How the data files work
Every file in `data/` is a JavaScript file that defines one global constant. The pages load them with `<script>` tags, which is why the site works without a server. Generated files say so on their first line: don't edit those by hand, re-run the script.

| File | Global | Edited by | Used by |
|------|--------|-----------|---------|
| `guides.js` | `GUIDES`, `EXCHANGE_STAGES` | hand | wiki |
| `plan.js` | `PLAN_TASKS`, `PLAN_TIMING_SOURCE` | hand | `#plan` |
| `flags.js` | `FLAGS` | hand | wiki (warnings on sections) |
| `reports.js` | `REPORTS` | `tools/build_research.py` + `tools/add_destination_fields.py` | wiki, destinations |
| `opportunities.js` | `OPPORTUNITIES` | `tools/fetch_opportunities.py` | `#finder`, `#camps`, country pages |
| `top-problems.js` | `window.TOP_PROBLEMS` | `tools/top_problems.py` | landing page |
| `problem-stats.js` | | `tools/problem_stats.py` | nothing at the moment |

## Edit and add content

### Guides
All guide content is in `data/guides.js`. The comment at the top of the file explains every field. In short:
- Give every guide an `id`, a `code` (shown as a stamp if the logo is missing), a `country` and a `kind` (`"Semester exchange"`, `"Winter camp"`, `"Summer school"`, …).
- Set `logo` to a file in `img/logos/`.
- Sections have a `title` and a `type`: `timeline`, `text`, `steps`, `list` or `checklist`. The site sorts sections into the eight stages from their titles.
- Lines starting with "TODO" are hidden on the site.
- Set `updated` on a guide when you edit it, `checked` on a section you have checked against its source, and add confirmations to the section's `verifiedBy`.

### Plan tasks
Tasks live in `data/plan.js`. Only give a task a `months` timing when a real, dated exchange backs it up (currently the Sophia guide's timeline), and set its `scope` so students see who sets the real deadline. Camps are left out of the plan.

### Flags
Flags live in `data/flags.js`. Add a flag while you check it, so students see the warning, then set `status: "resolved"` with a `resolution` note. Keep resolved flags.

### Travel report summaries
1. `pip install -r tools/requirements.txt` and `python -m playwright install chromium`
2. Download all travel reports from AU's MoveON database, grouped by university:
   `python tools/download_reports.py` (or `--country Japan` to start small)
3. Set your key: `export ANTHROPIC_API_KEY=...` (PowerShell: `$env:ANTHROPIC_API_KEY="..."`)
4. `python tools/summarise_reports.py --dry-run` to check the PDFs can be read
5. `python tools/summarise_reports.py` writes the per-university files
6. `python tools/build_research.py`, then `python tools/add_destination_fields.py`, rebuild `data/reports.js`
7. `python tools/top_problems.py` rebuilds the landing page numbers

### Opportunities
Without an API key:
1. `python tools/fetch_opportunities.py --no-ai --pages 1 --categories exchange-programs internships fellowships` for a quick test.
2. Without `--pages 1`, the script checks the 3 newest pages per category.

With `ANTHROPIC_API_KEY` set, normal mode adds fuller AI summaries. It writes `data/opportunities.js`. Re-run every week or two. Posts it has already read are skipped.
Only short facts in our own words are stored, always with links back to the listing and the official site.

## How students contribute
How it works for students is explained on the site at `#about` ("How this wiki is maintained", linked in the footer).
- Every guide section shows where it comes from ("Checked by a student" or "Added from other sources"), when it was last checked, and any confirmations. Sections not checked for 12 months are marked automatically.
- Students can write a guide (`#share`), suggest an edit, confirm a section is still right, or flag it as outdated or conflicting. Each one opens a pre-filled email to `SHARE_EMAIL` (top of `app.js`). Flag and confirmation emails include a ready-made entry to paste into `data/flags.js` or `data/guides.js`.
- Nothing on the "Write a guide" form is required; students can send as little as one line. Only a completely blank form is stopped.
- Every guide must be approved by the maintainer before it goes on the site. The email subject says "waiting for approval", and the body says whether the student ticked the box allowing publication. If they didn't, ask them before publishing.
- The maintainer pastes approved content in by hand. Nothing is published automatically.
- Travel report pages show how many reports and which semesters they cover, and the date the data was last built.

## What's saved in the browser
Only in the student's own browser, never sent anywhere:
- `localStorage`: the plan (`exchange-plan`), ticked guide checklists (`checks-<id>`), chosen home university, stage and level, finder profile, and flags this browser has sent (`my-flags`).
- `sessionStorage`: the search and filters on `#exchanges` (`hub-filters`).
If storage is blocked (private mode), every page still works, it just doesn't remember anything.

## Design
Navy ink, teal "stamp" accent and a gold focus colour, with Bricolage Grotesque for headings and Atkinson Hyperlegible for body text. Light and dark mode follow the system setting. Tokens are at the top of `style.css`; `index.html` and `destinations.html` repeat the ones they use in their inline styles. See `DESIGN_TOKENS.md`.
The logo is a staircase of dots (students) with one teal dot setting off. `img/favicon.svg` puts the same mark on a navy tile so it reads on light and dark browser tabs; `favicon-32.png` and `favicon-180.png` (Apple touch icon) are rendered from it.

## Current limitations
- Contributions are by email and pasted in by hand. There's no backend, login or moderation queue.
- Travel report coding was done by AI. Treat percentages as estimates; reports only come from students who completed their exchange.
- Opportunity listings are classified by AI from short posts, and many have no deadline, organiser or summary. Some internships and fellowships are typed as "camp", so they show up on `#camps`.
- Only two student guides so far (Sophia University and the USTC winter camp).
- `index.html` and `destinations.html` don't load `style.css`, so their shared tokens are copied, not shared.
- `data/problem-stats.js` is generated but not used by any page.

## Planned AI features
Both are described on `#coming-soon`. Neither exists yet, and nothing on the live site calls an AI.
- **Ask Exchange Helper**: an assistant that answers exchange questions and points to the right travel reports, guides and stages. The page has a scripted demo with pre-written answers.
- **AI Wiki Editor**: a tool for maintainers that sorts new information into the right university and stage, spots sections that may be out of date or conflict with the travel reports, and speeds up reviewing suggestions and flags. A person would still decide every change.
