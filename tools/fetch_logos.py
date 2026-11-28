"""
Finds a logo for every university on the site and saves it to img/logos/,
with data/logos.js (name -> file) and img/logos/CREDITS.md (source + licence).

Where logos come from:
- Wikidata: the university is looked up by name (and the English aliases in
  tools/scrapers/hosts.py). A candidate only counts when its description says
  it's a university/college/school/institute AND its country (P17) matches
  the site's country. Nothing is guessed: no match = keep the initials stamp.
- The image is the item's logo (P154), else its small logo/icon (P8972),
  else its seal (P158), downloaded from Wikimedia Commons. Commons only hosts
  freely licensed or public-domain files; each file's licence is recorded.
- Universities that already have a logo in data/guides.js are left alone.

Run (needs Playwright, see tools/requirements.txt):
    py -3 tools/fetch_logos.py              # fetch missing logos
    py -3 tools/fetch_logos.py --refresh    # look everything up again
    py -3 tools/fetch_logos.py --list       # show matches, download nothing

Universities whose logo is wrong or missing can be fixed in OVERRIDES below
(a Wikidata id, or None to keep the stamp).
"""

import argparse
import json
import re
import sys
import time
from datetime import date
from pathlib import Path
from urllib.parse import quote

import requests

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from tools.scrapers.hosts import ALIASES  # noqa: E402

OUT_DIR = ROOT / "img" / "logos"
OUT_JS = ROOT / "data" / "logos.js"
CREDITS = OUT_DIR / "CREDITS.md"
CACHE = ROOT / "tools" / ".cache" / "logos.json"
UA = "ExchangeHelperBot/1.0 (student exchange wiki; non-commercial)"
API = "https://www.wikidata.org/w/api.php"
COMMONS = "https://commons.wikimedia.org/w/api.php"
DELAY = 1.0
KIND = re.compile(r"universit|college|school|institut|academy|hochschule|polytechnic|politecnico|escuela|école|ecole|"
                  r"universidad|università|universidade|egyetem|panepistimio|akademi|network|consortium", re.I)

# name on the site -> Wikidata id (to force a match) or None (to keep the stamp)
OVERRIDES = {
    "Australian European Network": None,   # a consortium, no logo of its own
    "CA - TASSEP Network": None,           # a network of universities, no single logo
}

S = requests.Session()
S.headers["User-Agent"] = UA


def get(url, **params):
    for attempt in range(4):
        time.sleep(DELAY)
        r = S.get(url, params=params, timeout=60)
        if r.status_code == 429 or r.status_code >= 500:
            time.sleep(float(r.headers.get("Retry-After", 2 ** (attempt + 2))))
            continue
        r.raise_for_status()
        return r
    r.raise_for_status()


def site_destinations():
    """The universities exactly as the site lists them (name, country, has guide logo)."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page()
        page.goto((ROOT / "home.html").as_uri() + "#exchanges")
        page.wait_for_timeout(500)
        rows = page.evaluate("""() => destinations().map(d => ({name: d.name, country: d.country,
            camp: !!d.isCamp, guideLogo: !!(d.guide && d.guide.logo)}))""")
        b.close()
    return rows


_country_ids = {}


def country_id(name):
    if name not in _country_ids:
        r = get(API, action="wbsearchentities", search=name, language="en", type="item", limit=5, format="json").json()
        ids = [x["id"] for x in r.get("search", []) if re.search(r"country|state|territory|island", x.get("description", ""), re.I)]
        extra = {"Greenland": "Q223", "Türkiye": "Q43", "South Korea": "Q884", "Czech Republic": "Q213",
                 "United States": "Q30", "United Kingdom": "Q145", "Taiwan": "Q865"}
        _country_ids[name] = {extra[name]} if name in extra else set(ids[:2])
    return _country_ids[name]


def entity(qid):
    r = get(API, action="wbgetentities", ids=qid, props="claims|labels", languages="en", format="json").json()
    return r["entities"][qid]


def claim_values(ent, prop):
    out = []
    for c in ent.get("claims", {}).get(prop, []):
        v = c.get("mainsnak", {}).get("datavalue", {}).get("value")
        if isinstance(v, dict) and "id" in v:
            out.append(v["id"])
        elif isinstance(v, str):
            out.append(v)
    return out


def find(name, country):
    if name in OVERRIDES:
        return OVERRIDES[name]
    terms = [re.sub(r"\s*\(.*?\)", "", name).strip(), name]
    terms += [a for a in ALIASES.get(name, []) if a != a.upper() and len(a) > 4]
    want = country_id(country)
    for t in dict.fromkeys(terms):
        r = get(API, action="wbsearchentities", search=t, language="en", type="item", limit=6, format="json").json()
        for cand in r.get("search", []):
            if not KIND.search(cand.get("description", "") + " " + cand.get("label", "")):
                continue
            ent = entity(cand["id"])
            if set(claim_values(ent, "P17")) & want:
                return cand["id"]
    return None


def commons_licence(filename):
    r = get(COMMONS, action="query", titles="File:" + filename, prop="imageinfo", iiprop="extmetadata", format="json").json()
    page = next(iter(r["query"]["pages"].values()))
    meta = (page.get("imageinfo") or [{}])[0].get("extmetadata", {})
    lic = meta.get("LicenseShortName", {}).get("value", "unknown")
    return re.sub(r"<[^>]+>", "", lic)


class Icon:
    def __init__(self, name, url):
        self.name, self.url = name, url


def site_icon(website, stem):
    """Fallback: the largest icon the university's own homepage declares (apple-touch-icon,
    or an <link rel=icon> that is SVG or at least 96 px). Respects robots.txt. .ico files are
    skipped because they're too small to look good."""
    if not website:
        return None
    import urllib.robotparser
    from urllib.parse import urljoin, urlparse
    from bs4 import BeautifulSoup
    try:
        base = f"{urlparse(website).scheme}://{urlparse(website).netloc}"
        rp = urllib.robotparser.RobotFileParser()
        rr = S.get(base + "/robots.txt", timeout=30)
        rp.parse(rr.text.splitlines() if rr.status_code == 200 else [])
        if not rp.can_fetch(UA, website):
            return None
        time.sleep(DELAY)
        page = S.get(website, timeout=30)
        if page.status_code != 200:
            return None
        soup = BeautifulSoup(page.text, "html.parser")
        cands = []
        for link_el in soup.find_all("link", href=True):
            rel = " ".join(link_el.get("rel", [])).lower()
            href = urljoin(page.url, link_el["href"])
            if "apple-touch-icon" in rel:
                cands.append((180, href))
            elif "icon" in rel:
                sizes = re.findall(r"(\d+)x\d+", link_el.get("sizes", "") or "")
                size = max(map(int, sizes)) if sizes else (512 if href.lower().endswith(".svg") else 0)
                if size >= 96:
                    cands.append((size, href))
        for _, href in sorted(cands, reverse=True):
            if href.lower().split("?")[0].endswith(".ico") or not rp.can_fetch(UA, href):
                continue
            time.sleep(DELAY)
            img = S.get(href, timeout=30)
            ctype = img.headers.get("content-type", "")
            if img.status_code == 200 and ctype.startswith("image/"):
                ext = ".svg" if "svg" in ctype else ".png" if "png" in ctype else ".jpg" if "jpeg" in ctype else ".webp" if "webp" in ctype else None
                if ext:
                    path = stem.with_suffix(ext)
                    path.write_bytes(img.content)
                    return Icon(path.name, href)
    except requests.RequestException:
        return None
    return None


def slugify(s):
    import unicodedata
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--refresh", action="store_true")
    ap.add_argument("--list", action="store_true")
    a = ap.parse_args()
    cache = {} if a.refresh or not CACHE.exists() else json.loads(CACHE.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rows = [r for r in site_destinations() if not r["guideLogo"]]
    print(f"{len(rows)} universities without a logo")
    for r in rows:
        name = r["name"]
        entry = cache.get(name)
        done = entry and (entry.get("file") or entry.get("tried_site") or not entry.get("qid"))
        if done and not a.refresh:
            continue
        if not entry or a.refresh:
            qid = find(name, r["country"])
            entry = {"qid": qid, "file": None, "commons": None, "licence": None}
            if qid:
                ent = entity(qid)
                for prop in ("P154", "P8972", "P158"):
                    files = claim_values(ent, prop)
                    if files:
                        entry.update(commons=files[0], kind={"P154": "logo", "P8972": "icon", "P158": "seal"}[prop])
                        break
                sites = claim_values(ent, "P856")
                entry["website"] = sites[0] if sites else None
        print(f"  {name} ({r['country']}): {entry['qid'] or 'no match'} {entry.get('commons') or ''}")
        if not a.list:
            fname = f"{slugify(name)}.png"
            if entry["commons"]:
                url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + quote(entry["commons"]) + "?width=256"
                img = get(url)
                if img.headers.get("content-type", "").startswith("image/"):
                    (OUT_DIR / fname).write_bytes(img.content)
                    entry["file"] = f"img/logos/{fname}"
                    entry["licence"] = commons_licence(entry["commons"])
            if not entry["file"] and entry["qid"]:
                if "website" not in entry:
                    sites = claim_values(entity(entry["qid"]), "P856")
                    entry["website"] = sites[0] if sites else None
                entry["tried_site"] = True
                got = site_icon(entry.get("website"), OUT_DIR / slugify(name))
                if got:
                    entry.update(file=f"img/logos/{got.name}", kind="website icon", licence="university's own icon", icon_url=got.url)
                    print(f"    website icon: {got.url}")
        cache[name] = entry
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=1), encoding="utf-8")
    if a.list:
        return

    logos = {n: e["file"] for n, e in sorted(cache.items()) if e.get("file")}
    OUT_JS.write_text("// Built by tools/fetch_logos.py from Wikidata / Wikimedia Commons. Do not edit by hand.\n"
                      "// University name (as on the site) -> logo file. Missing names show the initials stamp.\n"
                      "const LOGOS = " + json.dumps(logos, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    lines = ["# Logo credits", "",
             f"Built {date.today().isoformat()} by `tools/fetch_logos.py`. Logos are trademarks of their universities and are "
             "used only to identify them. Most files come from Wikimedia Commons (the licence column is Commons' own label); "
             "where Commons has none, the icon the university's own homepage declares is used.", "",
             "| University | File | Source | Type | Licence |", "|---|---|---|---|---|"]
    for n, e in sorted(cache.items()):
        if e.get("file") and e.get("kind") == "website icon":
            lines.append(f"| {n} | `{Path(e['file']).name}` | [university website]({e['icon_url']}) | website icon | {e['licence']} |")
        elif e.get("file"):
            src = "https://commons.wikimedia.org/wiki/File:" + quote(e["commons"].replace(" ", "_"))
            lines.append(f"| {n} | `{Path(e['file']).name}` | [{e['commons']}]({src}) | {e.get('kind', 'logo')} | {e['licence']} |")
    missing = [n for n, e in sorted(cache.items()) if not e.get("file")]
    lines += ["", f"No free logo found ({len(missing)}), so the site shows initials: " + ", ".join(missing) + "."]
    CREDITS.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(logos)} logos -> {OUT_JS}; {len(missing)} without")


if __name__ == "__main__":
    main()
