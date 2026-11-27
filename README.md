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
- `#guides`: all destinations (student guides and travel-report universities), grouped by country, with search and filters.
- `#guide-<id>`: one guide. `#guide-<id>/<stage>` shows one stage, and `#guide-<id>/<stage>/sec-<n>` links straight to a section.
- `#country-<name>` and `#uni-<name>`: a country, and a university page built from its travel reports.
- `#share/<id>/<stage>`: the contribution form, pre-filled for a guide and stage.

Give every guide a `country` in `data/guides.js` so it lands under the right country.
