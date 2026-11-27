# Exchange Helper

Exchange and camp guides from students who already went, an opportunity finder, and summaries of AU travel reports.

## Run locally
Open `index.html` in a browser, or use VS Code's Live Server.

## Summarise travel reports
1. `pip install -r tools/requirements.txt` and `python -m playwright install chromium`
2. Download all travel reports from AU's MoveON database, grouped by university:
   `python tools/download_reports.py` (or `--country Japan` to start small)
3. Set your key: `export ANTHROPIC_API_KEY=...` (PowerShell: `$env:ANTHROPIC_API_KEY="..."`)
4. `python tools/summarise_reports.py --dry-run` to check the PDFs can be read
5. `python tools/summarise_reports.py` writes `data/reports.js`

The raw PDFs (`reports/`, `travel-reports/`) are in `.gitignore` and never get published. Only the summaries do.

## Opportunity finder
Without an API key:
1. `python tools/fetch_opportunities.py --no-ai --pages 1 --categories exchange-programs internships fellowships` for a quick test.
2. Without `--pages 1`, the script checks 3 newest pages per category.

With an Anthropic API key set in `ANTHROPIC_API_KEY`, normal mode can add fuller AI summaries.
This writes `data/opportunities.js`. Re-run every week or two. Posts it has already read are skipped.

Only short facts in our own words are stored, always with links back to the listing and the official site.

## Edit guides
All guide content is in `data/guides.js`. Lines starting with "TODO" are hidden on the site.

## Pages and links
- `#exchanges` (start page): every university with AU travel reports, grouped by country, with search, a country filter and sorting. Student guides show up as a label on the university they cover.
- `#camps`: camps and summer schools, kept apart from semester exchanges (a guide counts as a camp when its `kind` says camp or summer school).
- `#guide-<id>`: one guide. `#guide-<id>/<stage>` shows one stage, and `#guide-<id>/<stage>/sec-<n>` links straight to a section.
- `#country-<name>` and `#uni-<name>`: a country, and a university page built from its travel reports.
- `#share/<id>/<stage>`: the contribution form, pre-filled for a guide and stage.

Give every guide a `country` in `data/guides.js` so it lands under the right country.

## Keeping information correct
How it works for students is explained on the site at `#about` ("How this wiki is maintained", linked in the footer).
- Every guide section shows where it comes from ("Checked by a student" or "Added from other sources"), when it was last checked or updated, and any confirmations. Sections not checked for 12 months are marked automatically.
- Students can suggest an edit, confirm a section is still right, or flag it as outdated or conflicting. Each one opens a pre-filled email; flag and confirmation emails include a ready-made entry to paste in.
- Flags live in `data/flags.js`. Add a flag while you check it, so students see the warning, then set `status: "resolved"` with a `resolution` note. Keep resolved flags.
- In `data/guides.js`, set `updated` on a guide when you edit it, `checked` on a section you have checked against its source, and add confirmations to the section's `verifiedBy`.
- Travel report pages show how many reports and which semesters they cover, and the date `tools/build_research.py` last built them.

## Plan my exchange
`#plan` is a personal checklist for the eight stages, saved in the browser (localStorage). Tasks live in `data/plan.js`.
Only give a task a `months` timing when a real, dated exchange backs it up (currently the Sophia guide's timeline), and set its `scope` so students see who sets the real deadline. Each stage shows what the travel reports say (the coded problems from `research/work/`), for the chosen university or for all reports. Camps are left out of the plan.
