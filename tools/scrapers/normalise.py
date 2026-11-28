"""
Builds, from research/external/raw/*/*.json and the run logs:

    research/external/normalised/external_reports.jsonl   (git-ignored: contains report text)
    research/external/quality/scrape_report.md            (committed)
    research/external/quality/failed_urls.csv             (committed)

Normalising adds `site_university` (the matching page on the site, or
"unknown") and turns semester labels into a season + year where the source
states them. Nothing is guessed: unclear values stay "unknown".
"""

import collections
import csv
import json
import re
from datetime import date

from .base import EXTERNAL, LOGS, RAW, UNKNOWN
from .hosts import Matcher

NORM = EXTERNAL / "normalised"
QUALITY = EXTERNAL / "quality"


def season(sem, home):
    """'Fall 2022' -> ('Autumn', 2022). Otago 'Semester 1' is Feb-Jun = northern Spring."""
    s = (sem or "").lower()
    y = re.search(r"(20\d\d)", s)
    year = int(y.group(1)) if y else UNKNOWN
    if re.search(r"fall|autumn|herbst|winter semester|ws\b", s):
        return "Autumn", year
    if re.search(r"spring|summer semester|ss\b|sose", s):
        return "Spring", year
    if home == "University of Otago":
        if re.search(r"semester\s*1|\bs1\b|first semester", s):
            return "Spring", year
        if re.search(r"semester\s*2|\bs2\b|second semester", s):
            return "Autumn", year
    if "full year" in s or "academic year" in s:
        return "Full year", year
    return UNKNOWN, year


def normalise():
    NORM.mkdir(parents=True, exist_ok=True)
    QUALITY.mkdir(parents=True, exist_ok=True)
    m = Matcher()
    rows = []
    for p in sorted(RAW.glob("*/*.json")):
        r = json.loads(p.read_text(encoding="utf-8"))
        r["site_university"] = m.match_trailing(r["host_university"]) or UNKNOWN
        r["site_country"] = m.country.get(r["site_university"], UNKNOWN)
        r["season"], y = season(r["semester"], r["home_university"])
        if r.get("year") in (None, UNKNOWN):
            r["year"] = y
        r.pop("pages", None)  # page texts stay in the raw file only
        rows.append(r)
    with (NORM / "external_reports.jsonl").open("w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    # Latest status per URL from the logs
    log = {}
    for lp in sorted(LOGS.glob("*.csv")):
        for row in csv.DictReader(lp.open(encoding="utf-8")):
            log[row["url"]] = row
    failed = [r for r in log.values() if r["status"] == "failed"]
    with (QUALITY / "failed_urls.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["source", "report_id", "url", "detail", "time"])
        w.writeheader()
        for r in failed:
            w.writerow({k: r[k] for k in w.fieldnames})
    status_counts = collections.Counter((r["source"], r["status"]) for r in log.values())

    by_src = collections.defaultdict(list)
    for r in rows:
        by_src[r["source"]].append(r)
    L = [f"# External travel reports: scrape report", "",
         f"Built {date.today().isoformat()} by tools/scrapers/normalise.py. Counts are reports, not problems.", "",
         "| Source | Saved | Complete | Partial | Failed extraction | Matched to a site university | Languages | Years |",
         "|---|---|---|---|---|---|---|---|"]
    for src, rs in sorted(by_src.items()):
        st = collections.Counter(r["extraction_status"] for r in rs)
        langs = ", ".join(f"{k} {v}" for k, v in collections.Counter(r["language"] for r in rs).most_common())
        years = sorted(r["year"] for r in rs if isinstance(r["year"], int))
        span = f"{years[0]}–{years[-1]}" if years else "unknown"
        matched = sum(r["site_university"] != UNKNOWN for r in rs)
        L.append(f"| {src} | {len(rs)} | {st['complete']} | {st['partial']} | {st['failed']} | {matched} | {langs} | {span} |")
    L += ["", "## Run log (latest status per URL)", "", "| Source | Status | Count |", "|---|---|---|"]
    for (src, stt), n in sorted(status_counts.items()):
        L.append(f"| {src} | {stt} | {n} |")
    L += ["", "## Coverage by site university", "", "| University | Country | Reports | Sources |", "|---|---|---|---|"]
    cov = collections.defaultdict(list)
    for r in rows:
        if r["site_university"] != UNKNOWN:
            cov[r["site_university"]].append(r)
    for u, rs in sorted(cov.items(), key=lambda x: (-len(x[1]), x[0])):
        L.append(f"| {u} | {rs[0]['site_country']} | {len(rs)} | {', '.join(sorted({r['source'] for r in rs}))} |")
    L += ["", f"Failed downloads or parses: {len(failed)} (see failed_urls.csv). Duplicates are logged as `duplicate` and not saved."]
    (QUALITY / "scrape_report.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"normalised {len(rows)} reports -> {NORM / 'external_reports.jsonl'}")


if __name__ == "__main__":
    normalise()
