"""
Runs the external travel-report scrapers, then builds the normalised file and
the quality report.

    py -3 -m tools.scrapers.run otago                 # reports for universities on the site
    py -3 -m tools.scrapers.run sfu otago --list-only # show what would be fetched
    py -3 -m tools.scrapers.run sfu --limit 5         # quick test
    py -3 -m tools.scrapers.run otago --all           # every partner, not only site universities
    py -3 -m tools.scrapers.run --normalise           # only rebuild the normalised + quality files
    py -3 -m tools.scrapers.run --blocked             # list sources we decided not to scrape, and why

Safe to stop and re-run: downloads are cached and finished reports are skipped.
"""

import argparse
import sys

from . import fuberlin, itu, tuwien, uib
from .base import Fetcher, Store, run
from .hosts import Matcher
from .normalise import normalise

ADAPTERS = {m.SOURCE: m for m in (itu, uib, tuwien, fuberlin)}

# Audited 2026-11-28; details in sources_audit.md. Do not add adapters for these
# without written permission from the site owner.
BLOCKED = {
    "jyu": "Reports are on Mobility-Online (service4mobility.com), whose robots.txt is 'Disallow: /'.",
    "tampere": "Reports are on Mobility-Online (service4mobility.com), whose robots.txt is 'Disallow: /'.",
    "slu": "Site terms: visitors 'do not have the right to freely download and reuse text'. Only 16 reports.",
    "wu": "WU imprint allows copies 'exclusively for private purposes'. Ask copyright@wu.ac.at first.",
    "flinders": "Copyright notice allows 'personal, non-commercial use' only. Ask Flinders first.",
    "uga": "Terra Dotta terms forbid screen scraping; content is hand-picked positive quotes.",
    "studyabroad101": "Terms of Use forbid robots and building 'any … searchable database of reviews'.",
    "otago": "Cloudflare challenges automated clients (403 with an honest bot user agent). Ask copyright@otago.ac.nz.",
    "sfu": "robots.txt has 'Disallow: /content/dam' for all bots, which covers every report PDF.",
    "tum": "Imprint: reuse in other publications 'nur mit unserer Einwilligung'. Ask TUM first.",
    "lund": "Report endpoint returns students' names, emails and IDs (and unpublished reports). Ask Lund for an export.",
    "helsinki": "Exchange-story blog robots.txt: 'User-agent: * Disallow: /'.",
    "uio": "reiserapporter.json is disallowed for all bots in robots.txt.",
    "heidelberg": "Copyright page requires consent for storing or processing content in databases.",
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sources", nargs="*", help=f"one or more of: {', '.join(ADAPTERS)}")
    ap.add_argument("--all", action="store_true", help="scrape every partner, not only universities on the site")
    ap.add_argument("--limit", type=int, help="stop after N new reports per source")
    ap.add_argument("--list-only", action="store_true", help="list reports, download nothing but the listing pages")
    ap.add_argument("--offline", action="store_true", help="use cached downloads only")
    ap.add_argument("--normalise", action="store_true", help="only rebuild normalised + quality files")
    ap.add_argument("--blocked", action="store_true", help="show sources we don't scrape and why")
    a = ap.parse_args()

    if a.blocked:
        for k, v in BLOCKED.items():
            print(f"{k:15} {v}")
        return
    for s in a.sources:
        if s in BLOCKED:
            sys.exit(f"{s} is not scraped: {BLOCKED[s]}")
        if s not in ADAPTERS:
            sys.exit(f"unknown source {s!r}; choose from {', '.join(ADAPTERS)}")

    matcher = Matcher()
    keep = None if a.all else (lambda name: matcher.match_trailing(name) is not None)
    for s in a.sources:
        mod = ADAPTERS[s]
        fetcher = Fetcher(s, delay=mod.DELAY, offline=a.offline)
        store = Store(s)
        run(mod, fetcher, store, mod.list_reports(fetcher, keep), limit=a.limit, list_only=a.list_only)
    if not a.list_only:
        normalise()


if __name__ == "__main__":
    main()
