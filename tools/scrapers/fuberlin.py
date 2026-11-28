"""
Freie Universität Berlin (Germany): direct-exchange "Erfahrungsberichte".

Audited 2026-11-28 (see sources_audit.md):
- Index: /studium/international/studium_ausland/direkt/erfahrungsberichte/
  links region pages (.../Programme-und-Ausschreibungen/<region>/index.html),
  which link one page per partner university; each partner page links PDF
  reports labelled with the academic year ("2024/25").
- Written by FU students who went OUT on direct exchange, anonymised and
  published with the authors' consent, so home_university = FU Berlin.
  German or English.
- robots.txt allows these paths, no crawl delay; we wait 3 s.
- Imprint: "Das Webangebot der Freien Universität Berlin unterliegt dem
  geltenden Urheberrecht." No clause on automated access. We keep text
  locally for coding and publish only coded facts + links back.
"""

import hashlib
import re
from urllib.parse import urljoin

from bs4 import BeautifulSoup

from .base import UNKNOWN, new_record, pdf_pages

SOURCE = "fuberlin"
SOURCE_NAME = "Freie Universität Berlin"
BASE = "https://www.fu-berlin.de"
INDEX = BASE + "/studium/international/studium_ausland/direkt/erfahrungsberichte/index.html"
DELAY = 3.0
REGION = re.compile(r"/direkt/Programme-und-Ausschreibungen/[^/]+/index\.html$", re.I)
PARTNER = re.compile(r"/direkt/Programme-und-Ausschreibungen/[^/]+/[^/]+/index\.html$", re.I)


def _main(soup):
    return soup.find("main") or soup.find(id=re.compile("content", re.I)) or soup


def _soup(fetcher, url):
    """Parsed page, or None if it's gone (dead links on the index are common)."""
    try:
        return BeautifulSoup(fetcher.get(url), "html.parser")
    except Exception as e:
        print(f"  [skipped] {url} ({type(e).__name__}: {e})"[:200])
        return None


def list_reports(fetcher, partner_filter=None):
    idx = BeautifulSoup(fetcher.get(INDEX), "html.parser")
    regions = sorted({urljoin(BASE, a["href"]).replace("http://", "https://")
                      for a in _main(idx).find_all("a", href=True) if REGION.search(a["href"])})
    partners = {}
    for region in regions:
        page = _soup(fetcher, region)
        if page is None:
            continue
        for a in _main(page).find_all("a", href=True):
            if PARTNER.search(a["href"]):
                partners.setdefault(urljoin(region, a["href"]).replace("http://", "https://"), (a.get_text(" ", strip=True), region))
    seen = set()
    for url, (name, region) in sorted(partners.items(), key=lambda x: x[1][0]):
        if not name or (partner_filter and not partner_filter(name)):
            continue
        page = _soup(fetcher, url)
        if page is None:
            continue
        for a in _main(page).find_all("a", href=True):
            href = urljoin(url, a["href"])
            if not href.lower().endswith(".pdf") or "erfahrungsbericht" not in href.lower() or href in seen:
                continue
            seen.add(href)
            label = a.get_text(" ", strip=True)
            m = re.search(r"(20\d\d)\s*/\s*(\d\d)", label) or re.search(r"(20\d\d)", label)
            yield {
                "report_id": "fuberlin-" + hashlib.sha1(href.encode()).hexdigest()[:10],
                "source_url": href,
                "listing_url": url,
                "host_university": name,
                "semester": f"Academic year {m.group(1)}/{m.group(2)}" if m and m.lastindex == 2 else (m.group(1) if m else UNKNOWN),
            }


def parse(item, body):
    pages = pdf_pages(body)
    text = "\n".join(pages)
    y = re.search(r"(20\d\d)", item.get("semester", ""))
    status = "complete" if len(text) > 1500 else ("partial" if len(text) > 300 else "failed")
    return new_record(
        report_id=item["report_id"],
        source=SOURCE_NAME,
        source_url=item["source_url"],
        listing_url=item["listing_url"],
        home_university="Freie Universität Berlin",
        host_university=item["host_university"],
        semester=item["semester"],
        year=int(y.group(1)) if y else UNKNOWN,
        report_format="pdf",
        raw_text=text,
        pages=pages,
        extraction_status=status,
    )
