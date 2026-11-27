# Exchange Helper

Exchange and camp guides from students who already went, plus summaries of AU travel reports.

## Run locally
Open `index.html` in a browser, or use VS Code's Live Server.

## Summarise travel reports
1. Download travel reports from AU's MoveON database and put them in `reports/<University name>/`.
2. `pip install -r tools/requirements.txt`
3. Set your key: `export ANTHROPIC_API_KEY=...` (PowerShell: `$env:ANTHROPIC_API_KEY="..."`)
4. `python tools/summarise_reports.py --dry-run` to check the PDFs can be read
5. `python tools/summarise_reports.py` - writes `data/reports.js`

The raw PDFs (`reports/`) are in `.gitignore` and never get published. Only the summaries do.

## Edit guides
All guide content is in `data/guides.js`. Lines starting with "TODO" are hidden on the site.
