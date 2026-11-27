"""Adds ranking fields to every university in data/reports.js.
Derived only from fields already in the file; nothing is invented.

problems_per_report  all coded problems / report_count
paperwork_problems   problems in categories documents, visa, application, host-contact, english-test, preapproval, recognition, transcript
paperwork_per_report paperwork_problems / report_count
social_problems      problems coded "social" (mostly: hard to meet locals)
social_mentions      sentences in the summary and top tips that praise social life (friends, community, events, welcoming...) and contain no complaint word (see NEG)
rent_dkk             median of housing monthly_cost midpoints; "more than 5,000" counts as 5,500 and sets rent_censored
monthly_cost_dkk     same as rent_dkk: the housing entries are the only structured cost data, so this is a rent-based estimate (null if no housing entry has a price)
cost_text            the summary's own sentence about money, shown next to the number because it often states the total monthly cost
"""
import json, re, statistics, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "data/reports.js"
raw = open(SRC, encoding="utf-8").read()
head = raw[:raw.index("const REPORTS")]
data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])

PAPER = {"documents","visa","application","host-contact","english-test","preapproval","recognition","transcript"}
POS = re.compile(r"\b(friends?|friendly|social life|social events?|community|buddy|buddies|welcoming|welcomed|parties|party|nightlife|ESN|clubs?|societies|easy to meet|meet people|include[sd] (?:us|them|me))\b", re.I)
NEG = re.compile(r"\b(hard|harder|difficult|little|limited|few|bubble|barely|rarely|no |not |never|struggl|lonely|shy|reserved|isolat|cliqu)", re.I)
COUNTRY = {"Korea, Republic of": "South Korea", "Korea (Republic)": "South Korea", "TÜRKIYE": "Türkiye"}

def num(s): return float(s.replace(",", "").replace(" ", ""))

def housing_mid(txt):
    t = txt.replace("\u2013", "-")
    m = re.search(r"(\d[\d, ]*)\s*-\s*(\d[\d, ]*)\s*DKK", t)
    if m: return (num(m.group(1)) + num(m.group(2))) / 2, False
    m = re.search(r"around\s+([\d, ]+)\s*DKK", t, re.I)
    if m: return num(m.group(1)), False
    m = re.search(r"(?:more than|over|above)\s+([\d, ]+)\s*DKK", t, re.I)
    if m: return num(m.group(1)) + 500, True
    m = re.search(r"(?:less than|under)\s+([\d, ]+)\s*DKK", t, re.I)
    if m: return num(m.group(1)) - 250, False
    m = re.search(r"([\d, ]{4,})\s*DKK", t)
    if m: return num(m.group(1)), False
    return None, False

def cost_sentence(summary):
    for sent in re.split(r"(?<=\.)\s+", summary):
        if "DKK" in sent: return sent.strip()
    return None

for u in data["universities"]:
    n = max(u["report_count"], 1)
    u["country"] = COUNTRY.get(u["country"], u["country"])
    probs = u["problems"]
    pw = sum(1 for p in probs if p["category"] in PAPER)
    u["problems_per_report"] = round(len(probs) / n, 2)
    u["paperwork_problems"] = pw
    u["paperwork_per_report"] = round(pw / n, 2)
    u["social_problems"] = sum(1 for p in probs if p["category"] == "social")
    sents = [x for t in [u["summary"]] + u["top_tips"] for x in re.split(r"(?<=[.!?])\s+", t)]
    u["social_mentions"] = sum(1 for x in sents if POS.search(x) and not NEG.search(x))
    mids = []; cens = False
    for h in u.get("housing", []):
        v, c = housing_mid(h.get("monthly_cost") or "")
        if v: mids.append(v); cens = cens or c
    u["rent_dkk"] = round(statistics.median(mids)) if mids else None
    u["rent_censored"] = bool(mids) and cens and u["rent_dkk"] >= 5000
    u["monthly_cost_dkk"] = u["rent_dkk"]
    u["cost_text"] = cost_sentence(u["summary"])

head = head.replace("Don't edit by hand.", "Ranking fields added by tools/add_destination_fields.py.")
out = head + "const REPORTS = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n"
open(sys.argv[2] if len(sys.argv) > 2 else SRC, "w", encoding="utf-8").write(out)
us = data["universities"]
print("unis", len(us), "with cost", sum(1 for u in us if u["monthly_cost_dkk"]), "social>0", sum(1 for u in us if u["social_mentions"]))
