"""
Turns the coded travel-report problems (research/problem-codes.csv) into
data/problem-stats.js, which the front page (landing.html) reads.

Run again whenever problem-codes.csv is updated:
    python tools/problem_stats.py
    python tools/problem_stats.py --csv path/to/problem-codes.csv
"""

import argparse
import json
import re
from datetime import date
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CSV = ROOT / "research" / "problem-codes.csv"
OUT_FILE = ROOT / "data" / "problem-stats.js"

# Stage -> categories in the order they happen during an exchange
JOURNEY = {
    "Before": ["choosing", "application", "english-test", "funding", "documents", "preapproval",
               "deadlines", "host-contact", "visa"],
    "During": ["arrival", "housing", "registration", "location", "course-level", "teaching",
               "language", "money", "admin", "health", "social", "safety"],
    "After": ["exam-timing", "transcript", "grades", "recognition"],
}

LABELS = {
    "choosing": "Choosing where to go", "application": "Getting accepted", "english-test": "English test",
    "funding": "Finding grants", "documents": "Paperwork", "preapproval": "Course pre-approval",
    "deadlines": "Clashing dates", "host-contact": "No answer from the host", "visa": "Visa",
    "arrival": "Arrival and first weeks", "housing": "Housing", "registration": "Getting into courses",
    "location": "Commute and location", "course-level": "Workload and level", "teaching": "Teaching style",
    "language": "Language", "money": "Cost of living", "admin": "Local admin", "health": "Health and insurance",
    "social": "Meeting people", "safety": "Safety", "exam-timing": "Exams after you leave",
    "transcript": "Transcript", "grades": "Grades", "recognition": "Credit recognition",
}

# What kind of solution each problem needs (used for the "what we can do" section)
GROUPS = {
    "info": ["housing", "arrival", "location", "deadlines", "visa", "documents", "english-test", "funding",
             "money", "teaching", "course-level", "choosing", "exam-timing", "admin", "language", "health"],
    "courses": ["registration", "preapproval", "recognition", "transcript", "grades"],
    "contact": ["host-contact", "application"],
    "social": ["social", "safety"],
}

PERIOD_RELATED = re.compile(r"quarantine|health-related|period-specific", re.I)
# Examples shown on the front page also skip period-specific online teaching
NOT_AN_EXAMPLE = re.compile(r"quarantine|health-related|period-specific|online|could not attend", re.I)


def pick_example(rows: pd.DataFrame) -> dict | None:
    """One representative paraphrase: the most severe, period-neutral, readable length."""
    rows = rows[~rows.paraphrase.str.contains(NOT_AN_EXAMPLE)]
    if rows.empty:
        return None
    rank = {"blocked": 0, "costly": 1, "minor": 2}
    rows = rows.assign(r=rows.severity.map(rank), n=rows.paraphrase.str.len())
    rows = rows[(rows.n >= 60) & (rows.n <= 170)] if ((rows.n >= 60) & (rows.n <= 170)).any() else rows
    best = rows.sort_values(["r", "n"]).iloc[0]
    country = str(best.report_file).split(" - ")[0]
    return {"text": best.paraphrase, "country": country, "severity": best.severity}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", default=str(DEFAULT_CSV))
    args = parser.parse_args()

    df = pd.read_csv(args.csv)
    df["serious"] = df.severity.isin(["costly", "blocked"])
    reports = df.report_file.nunique()
    serious_total = int(df.serious.sum())

    years = sorted({int(m) for m in df.semester.dropna().str.extract(r"(\d{4})")[0].dropna()})
    future = [y for y in years if y > date.today().year]
    if future:
        bad = df[df.semester.str.contains("|".join(map(str, future)), na=False)].report_file.unique()
        print(f"Warning: {len(bad)} report(s) have a semester in the future ({future}) – probably misread:")
        for f in bad:
            print("   ", f)
        years = [y for y in years if y <= date.today().year]

    per_report = df.groupby("report_file").agg(serious=("serious", "any"),
                                               blocked=("severity", lambda s: (s == "blocked").any()))
    stats = {
        "generated": date.today().isoformat(),
        "reports": int(reports),
        "problems": int(len(df)),
        "universities": int(df.university.nunique()),
        "years": [years[0], years[-1]] if years else None,
        "reports_serious": int(per_report.serious.sum()),
        "reports_blocked": int(per_report.blocked.sum()),
        "reports_before": int(df[df.stage == "Before"].report_file.nunique()),
        "severity": {k: int(v) for k, v in df.severity.value_counts().items()},
        "period_mentions": int(df.paraphrase.str.contains(PERIOD_RELATED).sum()),
        "stations": {},
        "groups": {},
    }

    for stage, cats in JOURNEY.items():
        stats["stations"][stage] = []
        for cat in cats:
            rows = df[df.category == cat]
            if rows.empty:
                continue
            stats["stations"][stage].append({
                "id": cat,
                "label": LABELS.get(cat, cat),
                "reports": int(rows.report_file.nunique()),
                "pct": round(rows.report_file.nunique() / reports * 100, 1),
                "costly": int((rows.severity == "costly").sum()),
                "blocked": int((rows.severity == "blocked").sum()),
                "example": pick_example(rows),
            })

    for gid, cats in GROUPS.items():
        rows = df[df.category.isin(cats)]
        stats["groups"][gid] = {
            "pct_reports": round(rows.report_file.nunique() / reports * 100),
            "pct_serious": round(rows.serious.sum() / serious_total * 100) if serious_total else 0,
            "blocked": int((rows.severity == "blocked").sum()),
        }

    unknown = set(df.category) - {c for cs in JOURNEY.values() for c in cs}
    if unknown:
        print("Note: categories not shown on the journey line:", ", ".join(sorted(unknown)))

    OUT_FILE.write_text(
        "// Generated by tools/problem_stats.py from research/problem-codes.csv – don't edit by hand.\n"
        "window.PROBLEM_STATS = " + json.dumps(stats, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {OUT_FILE}: {reports} reports, {len(df)} problems.")


if __name__ == "__main__":
    main()
