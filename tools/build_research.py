"""
Builds data/reports.js and research/problem-codes.csv from the per-university
files in research/work/*.json (one file per university, written while reading
the travel reports).

    py -3 tools/build_research.py
"""

import csv
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "research" / "work"
OUT_JS = ROOT / "data" / "reports.js"
OUT_CSV = ROOT / "research" / "problem-codes.csv"

SITE_FIELDS = ["name", "country", "report_count", "recommend_yes", "recommend_total",
               "summary", "top_tips", "top_warnings", "courses", "housing"]
CSV_FIELDS = ["report_file", "university", "semester", "stage", "category", "severity", "paraphrase"]


SEASONS = {"spring": 0, "summer": 1, "autumn": 2, "fall": 2, "winter": 3}


def semesters(u):
    """The semesters the reports cover, oldest first (from problems and courses)."""
    found = {}
    for row in u["problems"] + u["courses"]:
        m = re.match(r"(spring|summer|autumn|fall|winter)\s+(\d{4})$", (row.get("semester") or "").strip(), re.I)
        if m:
            found[m.group(0).title()] = (int(m.group(2)), SEASONS[m.group(1).lower()])
    return sorted(found, key=found.get)


def site_problems(u):
    """Coded problems for the site. Reports are numbered 1..n instead of naming the PDF."""
    numbers = {}
    for row in u["problems"]:
        numbers.setdefault(row["report_file"], len(numbers) + 1)
    return [{"report": numbers[r["report_file"]], "stage": r["stage"], "category": r["category"],
             "severity": r["severity"], "text": r["paraphrase"], "semester": r.get("semester")}
            for r in u["problems"]]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    unis = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(WORK.glob("*.json"))]
    unis.sort(key=lambda u: (u["country"], u["name"]))

    site = [{**{k: u[k] for k in SITE_FIELDS}, "semesters": semesters(u), "problems": site_problems(u)} for u in unis]
    data = {"updated": date.today().isoformat(), "universities": site}
    OUT_JS.write_text(
        "// Built by tools/build_research.py from research/work/. Don't edit by hand.\n"
        "const REPORTS = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )

    rows = [{"university": u["name"], **c} for u in unis for c in u["problems"]]
    with open(OUT_CSV, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        w.writeheader()
        for r in rows:
            w.writerow({k: r.get(k, "") for k in CSV_FIELDS})

    reports = sum(u["report_count"] for u in unis)
    print(f"{len(unis)} universities, {reports} reports, {len(rows)} problem mentions")


if __name__ == "__main__":
    main()
