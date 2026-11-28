"""
TU Wien (Austria): outgoing students' "Aufenthaltsberichte" (stay reports).

Audited 2026-11-28 (see sources_audit.md):
- Index: /studium/international/studieren-im-ausland/erfahrungsberichte with
  six region pages. Each region page lists links "<University>, <Country>"
  followed by the stay dates "01.01.2024 - 21.05.2024", to PDFs under
  /fileadmin/Assets/dienstleister/international_office/...
- Written by TU Wien students who went OUT (Joint Study programme), so
  home_university = TU Wien. Mostly German, some English.
- robots.txt allows these paths, no crawl delay; we wait 3 s.
- Imprint: "© Copyright – wenn nicht anders vermerkt – bei den Autor_innen bzw.
  bei der TU Wien". No clause on automated access. We keep text locally for
  coding and publish only coded facts + links back.
- The form has a name field; base.scrub() removes "Name: ..." lines.
"""

import hashlib
import re
from datetime import date
from urllib.parse import urljoin

from bs4 import BeautifulSoup

from .base import UNKNOWN, new_record, pdf_pages

SOURCE = "tuwien"
SOURCE_NAME = "TU Wien"
BASE = "https://www.tuwien.at"
INDEX = BASE + "/studium/international/studieren-im-ausland/erfahrungsberichte"
DELAY = 3.0

COUNTRY_DE = {"Kanada": "Canada", "USA": "United States", "Australien": "Australia", "Japan": "Japan",
              "Südkorea": "South Korea", "Korea": "South Korea", "Singapur": "Singapore", "China": "China",
              "Taiwan": "Taiwan", "Mexiko": "Mexico", "Chile": "Chile", "Brasilien": "Brazil",
              "Argentinien": "Argentina", "Thailand": "Thailand", "Neuseeland": "New Zealand",
              "Hongkong": "Hong Kong", "Indien": "India", "Israel": "Israel", "Kolumbien": "Colombia"}


def _season(start):
    """Northern-hemisphere label from the start date: Jan-Jun -> Spring, Jul-Dec -> Autumn."""
    return ("Spring" if start.month <= 6 else "Autumn") + f" {start.year}"


def list_reports(fetcher, partner_filter=None):
    idx = BeautifulSoup(fetcher.get(INDEX), "html.parser")
    regions = sorted({urljoin(BASE, a["href"]) for a in idx.find_all("a", href=True)
                      if re.search(r"/erfahrungsberichte/[\w-]+/?$", a["href"])})
    seen = set()
    for region in regions:
        page = BeautifulSoup(fetcher.get(region), "html.parser")
        for a in page.find_all("a", href=True):
            href = urljoin(BASE, a["href"])
            if not href.lower().endswith(".pdf") or href in seen:
                continue
            label = a.get_text(" ", strip=True)
            if "," not in label:
                continue
            seen.add(href)
            host, _, country = label.rpartition(",")
            host, country = host.strip(), country.strip()
            if partner_filter and not partner_filter(host):
                continue
            tail = a.next_sibling if isinstance(a.next_sibling, str) else ""
            m = re.search(r"(\d\d)\.(\d\d)\.(\d{4})\s*-\s*(\d\d)\.(\d\d)\.(\d{4})", tail)
            semester, months = UNKNOWN, UNKNOWN
            if m:
                d1 = date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
                d2 = date(int(m.group(6)), int(m.group(5)), int(m.group(4)))
                semester = _season(d1)
                months = round((d2 - d1).days / 30.4)
            yield {
                "report_id": "tuwien-" + hashlib.sha1(href.encode()).hexdigest()[:10],
                "source_url": href,
                "listing_url": region,
                "host_university": host,
                "host_country": COUNTRY_DE.get(country, country),
                "semester": semester,
                "months": months,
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
        home_university="TU Wien",
        host_university=item["host_university"],
        host_country=item["host_country"],
        semester=item["semester"],
        year=int(y.group(1)) if y else UNKNOWN,
        report_format="pdf",
        raw_text=text,
        pages=pages,
        extraction_status=status,
        notes=f"stay about {item['months']} months" if item.get("months") not in (None, UNKNOWN) else "",
    )
