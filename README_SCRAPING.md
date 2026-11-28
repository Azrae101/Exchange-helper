# External travel reports and Erasmus+ numbers

How to update the "Students from other universities" and "Erasmus+ numbers" sections on university and country pages. For why each source is in or out, see `sources_audit.md`.

Everything here runs offline on your machine. The site only reads the two files it builds: `data/external.js` and `data/erasmus.js`.

## Setup (once)

```powershell
pip install -r tools/requirements.txt   # requests, beautifulsoup4, pypdf, pandas, pyarrow
```

## 1. Erasmus+ numbers (open data)

```powershell
py -3 tools/erasmus_flows.py --download   # first time: fetches the 53 MB open data file into tools/.cache/erasmus/
py -3 tools/erasmus_flows.py              # rebuilds data/erasmus.js
```

- **Source:** Mobi-Twin Erasmus+ flows (Zenodo record 16737523, CC BY 4.0), based on the European Commission's Erasmus+ data. The site credits both.
- **What it counts:** only "student mobility for studies" with AARHUS UNIVERSITET as sender.
- **Name matching:** host names in the EU data are legal names ("UNIVERSIDAD CARLOS III DE MADRID"). They are matched to site universities through the aliases in `tools/scrapers/hosts.py`. When a university gets a page but no Erasmus+ numbers, add its EU spelling there.
- **When to re-run:** whenever a new version of the dataset comes out. AU disappears from the data after 2022, when the new programme format began.

## 2. Reports from other universities

### Scrape

```powershell
py -3 -m tools.scrapers.run itu uib tuwien fuberlin --list-only   # what would be fetched
py -3 -m tools.scrapers.run itu uib tuwien fuberlin               # fetch, parse, save
py -3 -m tools.scrapers.run sfu                                   # refused, with the reason
py -3 -m tools.scrapers.run --blocked                             # every source we don't scrape, and why
```

- **Scope:** by default it only fetches reports about universities that have a page on the site. Use `--all` for every partner.
- **Resuming:** safe to stop and re-run. Every download is cached in `tools/.cache/scrapers/<source>/`, and finished reports are skipped. `--offline` rebuilds everything from the cache without touching the network, which you need after changing a parser or `scrub()`.
- **Politeness:**
  - robots.txt is checked before every request, and a disallowed URL is skipped and logged.
  - There are 3 seconds between requests per host, or the site's crawl delay if it is longer.
  - Retries back off exponentially on 429, 5xx and network errors.
- **Deduplication:** by URL, and by a hash of the report text. Bergen shows the same report on several agreement pages.

| Adapter | Source | Home university of the writers | Format |
|---|---|---|---|
| `uib.py` | uib.no exchange-agreement pages | University of Bergen | HTML, several reports per page |
| `itu.py` | ITU Travel reports page | IT University of Copenhagen | PDF |
| `fuberlin.py` | FU Berlin direct-exchange reports | Freie Universität Berlin | PDF |
| `tuwien.py` | TU Wien Aufenthaltsberichte | TU Wien | PDF |

`base.py` holds the shared fetching, cache, robots check, scrubbing, storage and logging. `hosts.py` matches host names to site universities. `normalise.py` builds the outputs below.

### Outputs

| Path | In git? | What |
|---|---|---|
| `research/external/raw/<source>/<report_id>.json` | no | One record per report, in the shared raw schema, with the scrubbed text and per-page text for PDFs |
| `research/external/normalised/external_reports.jsonl` | no | All records, plus `site_university`, `season` and `year` |
| `research/external/logs/<source>.csv` | no | Every report: scraped, duplicate, skipped or failed |
| `research/external/quality/scrape_report.md` | yes | Counts, extraction status, languages, years, coverage per university |
| `research/external/quality/failed_urls.csv` | yes | URLs to retry |
| `research/external/coding/*.jsonl` | yes | Coded problems and tips (our own words, no report text) |

Raw fields that can't be read reliably are `"unknown"`. `home_university` is set per adapter, and only because each source states that its reports come from its own outgoing students.

### Personal data

`scrub()` in `base.py` runs before anything is written. It removes:
- email addresses
- phone numbers
- `@handles` and social-profile links
- "By <name>", "Name: …" and pronoun lines
- names written right before an email address

Names elsewhere in free text can't be found reliably. That's one reason raw text stays in git-ignored folders and is never published.

### Code the reports

Coding follows `research/codebook.md`, the same rules as AU's own reports. For each report, write one line in `research/external/coding/<batch>.jsonl`:

```json
{"report_id": "uib-1a2b3c4d5e", "recommend": "yes|no|unknown",
 "problems": [{"stage": "During", "category": "housing", "severity": "costly",
               "paraphrase": "One English sentence in our own words, no names."}],
 "tips": ["Up to two concrete tips, in our own words."]}
```

- Only problems on the host side are coded. Problems with the writer's home university (its grants, its credit rules) are not relevant to AU students.
- The current coding covers reports from 2021 onwards. The 2026-11-28 batches were coded by Claude in six parallel batches, offline, from the local text.

### Build the site file

```powershell
py -3 tools/build_external.py
```

The build checks every coded line against the codebook. Then it writes `data/external.js`: per university, the number of reports per source, problem tags by stage, up to six tips, and a link to every original report.

## Adding a source

1. Audit it first: robots.txt, terms or imprint, login, bot challenge. Add the result to `sources_audit.md`. If it fails, add it to `BLOCKED` in `run.py` with the reason.
2. Copy `itu.py` (a simple PDF list) or `uib.py` (several reports per HTML page). Implement `list_reports(fetcher, partner_filter)` and `parse(item, body)`. Set `SOURCE`, `SOURCE_NAME` and `DELAY`.
3. Register it in `ADAPTERS` in `run.py` and in `SOURCES` in `tools/build_external.py`.
4. Run with `--list-only`, then `--limit 5`, and check the raw records and `scrape_report.md` before a full run.
