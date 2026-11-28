"""
Builds data/external.js: what students from OTHER universities reported about
universities on the site, from the external scrapers (tools/scrapers/) and
the problem coding in research/external/coding/*.jsonl.

    py -3 -m tools.scrapers.run itu uib tuwien fuberlin   # 1. scrape
    (code the reports -> research/external/coding/<source>.jsonl, see README_SCRAPING.md)
    py -3 tools/build_external.py                          # 2. build the site file

Only coded facts reach the site: problem categories with a one-sentence
paraphrase, short tips in our own words, and a link to each original report.
Report text never leaves research/external/ (git-ignored).

Coding file format, one JSON object per line:
    {"report_id": "uib-1a2b3c4d5e", "recommend": "yes|no|unknown",
     "problems": [{"stage": "Before|During|After", "category": "<codebook code>",
                   "severity": "minor|costly|blocked", "paraphrase": "..."}],
     "tips": ["..."]}
"""

import collections
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NORM = ROOT / "research" / "external" / "normalised" / "external_reports.jsonl"
CODING = ROOT / "research" / "external" / "coding"
OUT = ROOT / "data" / "external.js"
CODES = {"choosing", "application", "documents", "deadlines", "preapproval", "english-test", "visa", "funding",
         "host-contact", "housing", "money", "registration", "course-level", "teaching", "language", "admin",
         "social", "health", "safety", "arrival", "location", "transcript", "recognition", "grades", "exam-timing"}
SEVERITY = {"minor", "costly", "blocked"}
MAX_TIPS = 6

# Reports that are in a source's archive but aren't student exchange reports
EXCLUDE = {
    "fuberlin-1c8f2d80e8": "staff visit report by an FU employee, not a student exchange",
}

# Shown on the site next to every number from that source
SOURCES = {
    "University of Bergen": {"key": "uib", "home_country": "Norway",
                             "url": "https://www.uib.no/nb/utvekslingsavtaler", "language": "Norwegian"},
    "IT University of Copenhagen": {"key": "itu", "home_country": "Denmark",
                                    "url": "https://itustudent.itu.dk/Study-Administration/Study-Abroad/Travel-reports",
                                    "language": "English"},
    "TU Wien": {"key": "tuwien", "home_country": "Austria",
                "url": "https://www.tuwien.at/studium/international/studieren-im-ausland/erfahrungsberichte",
                "language": "German"},
    "Freie Universität Berlin": {"key": "fuberlin", "home_country": "Germany",
                                 "url": "https://www.fu-berlin.de/studium/international/studium_ausland/direkt/erfahrungsberichte/index.html",
                                 "language": "German or English"},
}


def main():
    reports = {}
    for line in NORM.open(encoding="utf-8"):
        r = json.loads(line)
        if r["site_university"] != "unknown":
            reports[r["report_id"]] = r
    coded, problems_seen, bad = {}, 0, []
    for f in sorted(CODING.glob("*.jsonl")):
        for n, line in enumerate(f.open(encoding="utf-8"), 1):
            if not line.strip():
                continue
            c = json.loads(line)
            if c["report_id"] in EXCLUDE:
                continue
            if c["report_id"] not in reports:
                bad.append(f"{f.name}:{n} unknown report_id {c['report_id']}")
                continue
            for p in c.get("problems", []):
                if p.get("category") not in CODES or p.get("severity") not in SEVERITY or p.get("stage") not in ("Before", "During", "After"):
                    bad.append(f"{f.name}:{n} bad problem {p}")
            coded[c["report_id"]] = c
    if bad:
        print("\n".join(bad[:30]))
        sys.exit(f"{len(bad)} problems in the coding files; fix them first")

    unis = collections.defaultdict(lambda: {"report_count": 0, "sources": collections.Counter(), "years": [],
                                            "problems": [], "tips": [], "recommend_yes": 0, "recommend_total": 0,
                                            "reports": []})
    for rid, c in sorted(coded.items()):
        r = reports[rid]
        u = unis[r["site_university"]]
        u["report_count"] += 1
        idx = u["report_count"]
        u["sources"][r["source"]] += 1
        if isinstance(r.get("year"), int):
            u["years"].append(r["year"])
        sem = r["semester"] if r["semester"] != "unknown" else ""
        for p in c.get("problems", []):
            u["problems"].append({"report": idx, "stage": p["stage"], "category": p["category"],
                                  "severity": p["severity"], "text": p["paraphrase"], "semester": sem,
                                  "source": r["source"]})
            problems_seen += 1
        for t in c.get("tips", [])[:2]:
            u["tips"].append({"text": t, "source": r["source"]})
        if c.get("recommend") in ("yes", "no"):
            u["recommend_total"] += 1
            u["recommend_yes"] += c["recommend"] == "yes"
        u["reports"].append({"source": r["source"], "semester": sem, "url": r["source_url"],
                             "language": r.get("language", "unknown")})

    out = {}
    for name, u in sorted(unis.items()):
        ys = sorted(u["years"])
        out[name] = {
            "report_count": u["report_count"],
            "sources": dict(u["sources"].most_common()),
            "years": [ys[0], ys[-1]] if ys else [],
            "recommend_yes": u["recommend_yes"], "recommend_total": u["recommend_total"],
            "problems": u["problems"],
            "tips": u["tips"][:MAX_TIPS],
            "reports": sorted(u["reports"], key=lambda x: x["semester"], reverse=True),
        }
    data = {"updated": date.today().isoformat(), "sources": SOURCES, "universities": out}
    OUT.write_text("// Built by tools/build_external.py from research/external/ (coded facts only). Do not edit by hand.\n"
                   "const EXTERNAL = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"{OUT}: {len(coded)} coded reports, {problems_seen} problems, {len(out)} universities")


if __name__ == "__main__":
    main()
