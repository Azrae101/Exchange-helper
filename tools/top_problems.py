"""Builds data/top-problems.js for the landing page.

Merges two sets of coded travel reports:
- research/problem-codes.csv: AU students' reports (every problem category)
- data/external.js: reports by outgoing students of other universities who went to the
  same places (built by tools/build_external.py; coded for host-side problems only)

Counts DISTINCT reports (students), not mentions. 'Serious' = costly or blocked.
One dot per report on the page: AU reports first, then the other universities' reports.

Comparability rules (the same as rankings.js and app.js):
- HOME_SIDE categories (application, documents, pre-approval, recognition ...) come from AU
  reports only, because the other reports weren't coded for problems at the home university.
- A group is "au" scoped when it is mostly about home-side steps: its percentage is out of
  AU reports and only AU dots can light up. Otherwise it is out of all reports.
- "Would recommend" is AU only: the other reports rarely give a rating.

    py -3 tools/top_problems.py
"""
import collections
import csv
import json
import sys

SRC = sys.argv[1] if len(sys.argv) > 1 else "research/problem-codes.csv"
OUT = sys.argv[2] if len(sys.argv) > 2 else "data/top-problems.js"
REPORTS = sys.argv[3] if len(sys.argv) > 3 else "data/reports.js"
EXTERNAL = sys.argv[4] if len(sys.argv) > 4 else "data/external.js"

HOME_SIDE = {"choosing", "application", "documents", "deadlines", "preapproval", "funding", "recognition", "grades"}
GROUPS = [
    ("housing", "Housing", ["housing"], "all"),
    # 29% of AU students with a serious course problem had it only in pre-approval or recognition (home-side), so AU only
    ("courses", "Getting the courses you planned", ["registration", "preapproval", "course-level", "recognition"], "au"),
    ("admin", "Waiting and paperwork before you leave", ["host-contact", "visa", "documents", "application", "english-test"], "au"),
]


def load_js(path, name):
    t = open(path, encoding="utf-8").read()
    return json.loads(t[t.index("{"):t.rindex("}") + 1])


def serious(r):
    return r["severity"] in ("costly", "blocked")


# ---- rows: AU from the CSV, external from data/external.js
au_rows = list(csv.DictReader(open(SRC, encoding="utf-8")))
for r in au_rows:
    r["scope"] = "au"
unis = load_js(REPORTS, "REPORTS")["universities"]
uni_country = {u["name"]: u["country"] for u in unis}
ext_rows, ext_files = [], set()
try:
    ext = load_js(EXTERNAL, "EXTERNAL")
except FileNotFoundError:
    ext = {"universities": {}, "sources": {}}
for uni, x in ext["universities"].items():
    for i in range(1, x["report_count"] + 1):
        ext_files.add(f"ext:{uni}:{i}")
    for p in x["problems"]:
        if p["category"] in HOME_SIDE:
            continue
        ext_rows.append({"report_file": f"ext:{uni}:{p['report']}", "university": uni, "semester": p.get("semester", ""),
                         "stage": p["stage"], "category": p["category"], "severity": p["severity"],
                         "paraphrase": p["text"], "scope": "ext", "country": uni_country.get(uni, "")})

au_files = sorted({r["report_file"] for r in au_rows})
files = au_files + sorted(ext_files)
idx = {f: i for i, f in enumerate(files)}
rows = au_rows + ext_rows
n_au = len(au_files)


def country_of(r):
    return r.get("country") or r["report_file"].split(" - ")[0]


out = {"reports": len(files), "reports_au": n_au, "reports_ext": len(ext_files),
       "sources": sorted(ext.get("sources", {}).keys()), "groups": []}
# "Serious" covers every stage, including home-side ones, so it is out of AU reports only.
ser_all = sorted({idx[r["report_file"]] for r in au_rows if serious(r)})
blk_all = sorted({idx[r["report_file"]] for r in au_rows if r["severity"] == "blocked"})
out["serious"], out["blocked"], out["serious_base"] = len(ser_all), len(blk_all), n_au
out["serious_idx"], out["blocked_idx"] = ser_all, blk_all
for gid, label, cats, scope in GROUPS:
    rs = [r for r in rows if r["category"] in cats and serious(r) and (scope == "all" or r["scope"] == "au")]
    base = len(files) if scope == "all" else n_au
    s = sorted({idx[r["report_file"]] for r in rs})
    b = sorted({idx[r["report_file"]] for r in rs if r["severity"] == "blocked"})
    ex = next((r for r in rs if r["severity"] == "blocked"), rs[0])
    out["groups"].append({"id": gid, "label": label, "scope": scope, "base": base, "students": len(s),
                          "pct": round(100 * len(s) / base), "blocked": len(b), "idx": s,
                          "example": ex["paraphrase"], "country": country_of(ex)})

# Positives, from data/reports.js (AU reports only): would-recommend rate and the best-rated big universities.
yes, tot = sum(u["recommend_yes"] for u in unis), sum(u["recommend_total"] for u in unis)
fix = {"Korea, Republic of": "South Korea"}
loved = sorted((u for u in unis if u["recommend_total"] >= 10 and u["recommend_yes"] == u["recommend_total"]), key=lambda u: -u["recommend_total"])
out["positives"] = {"recommend_yes": yes, "recommend_total": tot, "recommend_pct": round(100 * yes / tot),
    "universities": len(unis), "countries": len({fix.get(u["country"], u["country"]) for u in unis}),
    "minor_only": n_au - out["serious"], "minor_only_pct": round(100 * (n_au - out["serious"]) / n_au),
    "loved": [{"name": u["name"], "country": fix.get(u["country"], u["country"]), "n": u["recommend_total"]} for u in loved]}
open(OUT, "w", encoding="utf-8").write(
    "// Generated by tools/top_problems.py from research/problem-codes.csv and data/external.js. Don't edit by hand.\n"
    "window.TOP_PROBLEMS = " + json.dumps(out, ensure_ascii=False) + ";\n")
print(f"{len(files)} reports ({n_au} AU, {len(ext_files)} other universities)")
for g in out["groups"]:
    print(g["id"], g["scope"], f"{g['students']}/{g['base']} = {g['pct']}%", "blocked", g["blocked"], "|", g["country"], "|", g["example"])
print("serious (AU)", out["serious"], f"{round(100 * out['serious'] / n_au)}%", "blocked", out["blocked"])
