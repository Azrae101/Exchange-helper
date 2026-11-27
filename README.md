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
1. Set your API key as above
2. `python tools/fetch_opportunities.py --pages 1` for a quick test, then without `--pages 1` for the 3 newest pages per category
3. This writes `data/opportunities.js`. Re-run every week or two. Posts it has already read are skipped.

Only short facts in our own words are stored, always with links back to the listing and the official site.

## Edit guides
All guide content is in `data/guides.js`. Lines starting with "TODO" are hidden on the site.
