"""
Builds data/erasmus.js: how many Aarhus University students went to each host
university on Erasmus+ study exchanges, from open EU data.

Source: "Mobility of Erasmus+ students in Europe: Geolocated individual and
aggregate mobility flows from 2014 to 2023" (Mobi-Twin project, Zenodo record
16737523, CC BY 4.0), built on the European Commission's Erasmus+ mobility
data (DG EAC). Credit both when showing the numbers.

Setup (once, about 53 MB, saved in the git-ignored tools/.cache/):
    pip install -r tools/requirements.txt
    py -3 tools/erasmus_flows.py --download

Run:
    py -3 tools/erasmus_flows.py

Only student mobility *for studies* is counted (traineeships are left out),
with "AARHUS UNIVERSITET" as the sending organisation. Host names in the EU
data are legal names, so they are matched to site universities through the
explicit aliases in tools/scrapers/hosts.py. Nothing is fuzzy-matched.
"""

import argparse
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from tools.scrapers.hosts import Matcher  # noqa: E402

PARQUET = ROOT / "tools" / ".cache" / "erasmus" / "individual.parquet"
URL = "https://zenodo.org/api/records/16737523/files/Erasmus_2014-2023_individual.parquet/content"
OUT = ROOT / "data" / "erasmus.js"
SENDER = "AARHUS UNIVERSITET"
STUDIES = "Student mobility for studies"

# EU country labels in the data -> country names used on the site
COUNTRY = {"EL": "Greece", "TR": "Türkiye", "CZ": "Czech Republic", "UK": "United Kingdom"}


def site_country(label):
    code, _, name = label.partition(" - ")
    return COUNTRY.get(code, name)


def pretty(name):
    """'UNIVERSITAET HAMBURG' -> 'Universitaet Hamburg'. Mixed-case names are kept as they are."""
    if name.upper() != name:
        return name.strip()
    small = {"of", "de", "di", "da", "do", "der", "the", "and", "in", "v", "i", "na", "la", "des", "du", "zu", "am"}
    words = name.strip().split()
    def cap(w):
        return "-".join(p.capitalize() for p in w.split("-"))
    return " ".join(w.lower() if i and w.lower() in small else cap(w) for i, w in enumerate(words))


def download():
    import requests
    PARQUET.parent.mkdir(parents=True, exist_ok=True)
    with requests.get(URL, stream=True, timeout=120,
                      headers={"User-Agent": "Mozilla/5.0 (compatible; ExchangeHelperBot/1.0)"}) as r:
        r.raise_for_status()
        with PARQUET.open("wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
    print(f"saved {PARQUET}")


def build():
    import pandas as pd
    cols = ["Sending Organization", "Receiving Organization", "Receiving Country", "Activity (mob)",
            "Field of Education", "Education Level", "Mobility Duration", "Actual Participants", "year"]
    df = pd.read_parquet(PARQUET, columns=cols)
    df = df[df["Activity (mob)"].str.startswith(STUDIES, na=False)]
    au = df[df["Sending Organization"].str.upper().str.strip() == SENDER].copy()
    years = sorted(int(y) for y in au["year"].dropna().unique())
    m = Matcher()
    au["site"] = au["Receiving Organization"].map(lambda n: m.match(n))
    df["site"] = df["Receiving Organization"].map(lambda n: m.match(n))

    def summary(rows):
        n = int(rows["Actual Participants"].sum())
        # median stay, weighting each row by its participant count
        dur = rows.loc[rows.index.repeat(rows["Actual Participants"].clip(lower=1).astype(int)), "Mobility Duration"]
        fields = (rows.groupby("Field of Education")["Actual Participants"].sum()
                  .sort_values(ascending=False).head(3))
        lvl = rows.groupby(rows["Education Level"].str.extract(r"ISCED-(\d)")[0])["Actual Participants"].sum()
        by_year = rows.groupby("year")["Actual Participants"].sum()
        return {
            "au_students": n,
            "median_days": int(dur.median()) if len(dur) else None,
            "top_fields": [f for f in fields.index if isinstance(f, str)],
            "bachelor": int(lvl.get("6", 0)), "master": int(lvl.get("7", 0)),
            "by_year": {str(int(y)): int(c) for y, c in by_year.items()},
        }

    universities = {}
    for site, rows in au[au["site"].notna()].groupby("site"):
        s = summary(rows)
        s["erasmus_names"] = sorted(rows["Receiving Organization"].unique().tolist())
        s["all_students"] = int(df.loc[df["site"] == site, "Actual Participants"].sum())
        universities[site] = s

    countries = {}
    au["country"] = au["Receiving Country"].map(site_country)
    for c, rows in au.groupby("country"):
        hosts = rows.groupby("Receiving Organization")["Actual Participants"].sum().sort_values(ascending=False)
        countries[c] = {
            "au_students": int(hosts.sum()),
            "hosts": len(hosts),
            "top": [{"name": pretty(h), "site": m.match(h), "students": int(n)} for h, n in hosts.head(8).items()],
        }

    data = {
        "updated": date.today().isoformat(),
        "years": [years[0], years[-1]] if years else [],
        "note": ("Erasmus+ study exchanges only. The EU data lists AU as sender up to 2022; "
                 "later exchanges under the new programme format are not in this dataset yet."),
        "source": {
            "name": "Mobi-Twin Erasmus+ mobility flows 2014–2023, based on European Commission (DG EAC) Erasmus+ data",
            "url": "https://zenodo.org/records/16737523",
            "licence": "CC BY 4.0",
        },
        "total_au_students": int(au["Actual Participants"].sum()),
        "universities": universities,
        "countries": countries,
    }
    OUT.write_text("// Built by tools/erasmus_flows.py from open Erasmus+ data (CC BY 4.0). Do not edit by hand.\n"
                   "const ERASMUS = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    print(f"{OUT}: {data['total_au_students']} AU study exchanges {data['years']}, "
          f"{len(universities)} site universities matched, {len(countries)} countries")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--download", action="store_true", help="download the open data file first")
    a = ap.parse_args()
    if a.download or not PARQUET.exists():
        download()
    build()
