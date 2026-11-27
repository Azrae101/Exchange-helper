"""
Counts the coded problems in research/problem-codes.csv for research/problem-analysis.md.

    py -3 tools/analyse_problems.py            # table + numbers as Markdown
    py -3 tools/analyse_problems.py --examples recognition   # all rows for one category

Run tools/build_research.py first so the CSV is up to date.
"""

import argparse
import collections
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV = ROOT / "research" / "problem-codes.csv"
WORK = ROOT / "research" / "work"

NAMES = {
    "choosing": "Choosing a university", "application": "Application process", "documents": "Documents and paperwork",
    "deadlines": "Deadlines and timing", "preapproval": "Course pre-approval", "english-test": "Language test",
    "visa": "Visa and residence permit", "funding": "Grants and funding", "host-contact": "Communication with the host",
    "housing": "Housing", "money": "Cost of living and money", "registration": "Course registration",
    "course-level": "Course content, level and workload", "teaching": "Teaching and exam format",
    "language": "Language barrier", "admin": "Local admin and bureaucracy", "social": "Social life and integration",
    "health": "Health and insurance", "safety": "Safety", "arrival": "Arrival and orientation",
    "location": "Location and transport", "transcript": "Transcript", "recognition": "Credit recognition",
    "grades": "Grade conversion", "exam-timing": "Exams and timing after the stay",
}
STAGE_ORDER = {"Before": 0, "During": 1, "After": 2}


def severity_label(counter):
    """'blocked something' if at least 10% of mentions blocked something,
    else 'costly' if at least a third were costly or blocked, else 'minor'."""
    n = sum(counter.values())
    if counter["blocked"] / n >= 0.10:
        return "blocked something"
    if (counter["costly"] + counter["blocked"]) / n >= 1 / 3:
        return "costly"
    return "minor"


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--examples", help="print all rows for one category code")
    args = ap.parse_args()

    rows = list(csv.DictReader(open(CSV, encoding="utf-8")))
    unis = [json.loads(p.read_text(encoding="utf-8")) for p in WORK.glob("*.json")]
    total_reports = sum(u["report_count"] for u in unis)

    if args.examples:
        for r in rows:
            if r["category"] == args.examples:
                print(f"[{r['severity']}] {r['university']} | {r['report_file']} | {r['paraphrase']}")
        return

    reports_with = collections.defaultdict(set)
    sev = collections.defaultdict(collections.Counter)
    stage_of = {}
    for r in rows:
        reports_with[r["category"]].add(r["report_file"])
        sev[r["category"]][r["severity"]] += 1
        stage_of[r["category"]] = r["stage"]

    order = sorted(reports_with, key=lambda c: -len(reports_with[c]))
    print(f"Reports: {total_reports}. Universities: {len(unis)}. Problem mentions: {len(rows)}.")
    with_any = len({r["report_file"] for r in rows})
    print(f"Reports with at least one problem coded: {with_any} ({with_any / total_reports:.0%})\n")
    print("| Problem category | Stage | Reports mentioning it | % of reports | How severe it seemed | Mentions: minor / costly / blocked |")
    print("|---|---|---|---|---|---|")
    for c in order:
        n = len(reports_with[c])
        s = sev[c]
        print(f"| {NAMES.get(c, c)} | {stage_of[c]} | {n} | {n / total_reports:.0%} | {severity_label(s)} | {s['minor']} / {s['costly']} / {s['blocked']} |")

    print("\nBy stage (reports mentioning at least one problem in that stage):")
    for st in STAGE_ORDER:
        n = len({r["report_file"] for r in rows if r["stage"] == st})
        print(f"- {st}: {n} reports ({n / total_reports:.0%}), {sum(1 for r in rows if r['stage'] == st)} mentions")

    blocked = collections.Counter(r["category"] for r in rows if r["severity"] == "blocked")
    print("\nBlocked something, by category:", ", ".join(f"{NAMES[c]} {n}" for c, n in blocked.most_common()))

    sem = collections.Counter(r.get("semester", "") for r in rows)
    print("\nSemesters in coded rows:", ", ".join(f"{k or 'none'}: {v}" for k, v in sorted(sem.items())))
    rec_yes = sum(u["recommend_yes"] for u in unis)
    rec_tot = sum(u["recommend_total"] for u in unis)
    print(f"Would recommend: {rec_yes} of {rec_tot} reports with a rating or statement ({rec_yes / rec_tot:.0%})")


if __name__ == "__main__":
    main()
