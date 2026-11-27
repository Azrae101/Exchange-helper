"""
Collects recent opportunities (exchange programmes, summer schools, camps,
internships, fellowships) from opportunitiescorners.com and has Claude turn
each post into short, structured facts for the Opportunity finder page.

We store only facts in our own words + links back to the post and the
official programme site. Full articles are never copied.

Setup (once):
    pip install -r tools/requirements.txt
    set your key:  $env:ANTHROPIC_API_KEY="..."   (Mac/Linux: export ANTHROPIC_API_KEY=...)

Run:
    python tools/fetch_opportunities.py                       # 3 newest pages of each category
    python tools/fetch_opportunities.py --pages 1             # quick test
    python tools/fetch_opportunities.py --categories exchange-programs internships
    python tools/fetch_opportunities.py --list-only           # no AI, just shows what it would read

Re-running only reads posts it hasn't seen before (cached in tools/.cache/opportunities/).
"""

import argparse
import hashlib
import json
import re
import time
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

BASE = "https://opportunitiescorners.com"
DEFAULT_CATEGORIES = ["exchange-programs", "internships", "fellowships"]
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "tools" / ".cache" / "opportunities"
OUT_FILE = ROOT / "data" / "opportunities.js"

MODEL = "claude-haiku-5-5"
DELAY = 1.5   # seconds between requests - be polite
HEADERS = {"User-Agent": "Exchange Helper student project (Aarhus University) - reads public listings, links back"}

FIELDS = [
    "AI & computer science", "data science & statistics", "psychology & cognitive science",
    "neuroscience", "biology & life sciences", "medicine & health", "physics", "chemistry",
    "engineering", "mathematics", "environment & sustainability", "business & economics",
    "entrepreneurship", "law", "politics & policy", "social sciences", "humanities",
    "languages & culture", "education", "arts & design", "leadership & youth",
]
SKIP_DOMAINS = ("opportunitiescorners.com", "facebook.com", "instagram.com", "twitter.com", "x.com",
                "linkedin.com", "youtube.com", "t.me", "whatsapp.com", "m.me", "wa.me", "pinterest.")

PROMPT = f"""You read a blog post announcing an opportunity for students (exchange programme,
summer school, camp, internship, fellowship or similar). Extract facts as JSON.
Rules:
- Only use what the post says. Unknown -> null (or empty list).
- Write in your own words. Never copy sentences.
- "fields": pick 1-4 from exactly this list: {json.dumps(FIELDS)}
- "official_url": choose from the LINKS list the one most likely to be the official
  programme or application page. If none fits, null.
- Dates as YYYY-MM-DD when a full date is given, otherwise null.

Return ONLY this JSON:
{{
  "name": "programme name without '(Fully Funded)' etc.",
  "organiser": "university or organisation, or null",
  "country": "country, or 'Online', or null",
  "type": "summer school | winter school | camp | exchange | internship | fellowship | conference | other",
  "fields": [],
  "levels": ["bachelor", "master", "phd", "any"],
  "funding": "fully funded | partially funded | self-funded | unknown",
  "covers": ["e.g. flights", "accommodation", "stipend"],
  "programme_dates": "short text, or null",
  "deadline": "YYYY-MM-DD or null",
  "eligibility": "one short sentence, or null",
  "summary": "two sentences: what it is and who it suits",
  "official_url": "url or null"
}}"""


def get(url: str) -> str:
    r = requests.get(url, headers=HEADERS, timeout=30)
    r.raise_for_status()
    time.sleep(DELAY)
    return r.text


def list_posts(category: str, pages: int) -> list[dict]:
    posts = []
    for n in range(1, pages + 1):
        url = f"{BASE}/category/{category}/" + (f"page/{n}/" if n > 1 else "")
        try:
            soup = BeautifulSoup(get(url), "html.parser")
        except requests.HTTPError as e:
            print(f"  stop at page {n}: {e}")
            break
        found = 0
        for a in soup.select("h3 a[href]"):
            href = a["href"].split("#")[0]
            if not href.startswith(BASE) or "/category/" in href or href.rstrip("/") == BASE:
                continue
            # date: nearest <time datetime>, else a "Month D, YYYY" in the surrounding block
            posted, block = None, a
            for _ in range(4):
                block = block.parent
                if block is None:
                    break
                t = block.find("time")
                if t and t.get("datetime"):
                    posted = t["datetime"][:10]
                    break
                m = re.search(r"[A-Z][a-z]+ \d{1,2}, \d{4}", block.get_text(" "))
                if m:
                    posted = m.group(0)
                    break
            posts.append({"title": a.get_text(strip=True), "source_url": href, "posted": posted, "category": category})
            found += 1
        print(f"  {category} page {n}: {found} posts")
        if not found:
            break
    return posts


def post_text_and_links(html: str) -> tuple[str, list[str]]:
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "nav", "aside", "footer", "header", "form", "iframe"]):
        tag.decompose()
    body = (soup.select_one(".td-post-content") or soup.select_one(".tdb_single_content")
            or soup.select_one(".entry-content") or soup.find("article") or soup.body or soup)
    text = re.sub(r"\n{3,}", "\n\n", body.get_text("\n", strip=True))
    links = []
    for a in body.select("a[href]"):
        href = a["href"]
        host = urlparse(href).netloc.lower()
        if href.startswith("http") and host and not any(d in host for d in SKIP_DOMAINS) and href not in links:
            links.append(href)
    return text[:30_000], links[:20]


def ask_json(client, text: str, links: list[str]) -> dict:
    msg = client.messages.create(
        model=MODEL, max_tokens=1200, system=PROMPT,
        messages=[{"role": "user", "content": f"POST:\n{text}\n\nLINKS:\n" + "\n".join(links)}],
    )
    raw = "".join(b.text for b in msg.content if b.type == "text").strip()
    raw = re.sub(r"^```(json)?|```$", "", raw, flags=re.M).strip()
    return json.loads(raw)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--categories", nargs="+", default=DEFAULT_CATEGORIES)
    parser.add_argument("--pages", type=int, default=3, help="listing pages per category (newest first)")
    parser.add_argument("--list-only", action="store_true", help="only list posts, no AI calls")
    args = parser.parse_args()

    print("Listing posts…")
    posts, seen = [], set()
    for cat in args.categories:
        for p in list_posts(cat, args.pages):
            if p["source_url"] not in seen:
                seen.add(p["source_url"])
                posts.append(p)
    print(f"{len(posts)} unique posts.\n")
    if args.list_only:
        for p in posts:
            print(f"- {p['posted'] or '?':>18}  {p['title']}")
        return

    import anthropic
    client = anthropic.Anthropic()
    CACHE.mkdir(parents=True, exist_ok=True)

    items = []
    for i, p in enumerate(posts, 1):
        cache = CACHE / (hashlib.sha1(p["source_url"].encode()).hexdigest()[:16] + ".json")
        if cache.exists():
            data = json.loads(cache.read_text(encoding="utf-8"))
            status = "cached"
        else:
            try:
                text, links = post_text_and_links(get(p["source_url"]))
                data = ask_json(client, text, links)
                if data.get("official_url") not in links:
                    data["official_url"] = None   # never trust a link the AI made up
                data["fields"] = [f for f in data.get("fields", []) if f in FIELDS]
                cache.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
                status = "read"
            except Exception as e:
                print(f"[{i}/{len(posts)}] ! {p['title'][:60]}: {e}")
                continue
        items.append({**p, **data})
        print(f"[{i}/{len(posts)}] {status}: {p['title'][:70]}")

    OUT_FILE.write_text(
        "// Generated by tools/fetch_opportunities.py - don't edit by hand.\n"
        "const OPPORTUNITIES = " + json.dumps(
            {"updated": date.today().isoformat(), "fields": FIELDS, "items": items},
            ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"\nWrote {OUT_FILE} with {len(items)} opportunities.")


if __name__ == "__main__":
    main()
