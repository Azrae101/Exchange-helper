"""
University of Bergen (Norway): student reports on exchange-agreement pages.

Audited 2026-11-28 (see sources_audit.md):
- Listing: /nb/utvekslingsavtaler ("Viser 1051 utvekslingsavtaler"), one link
  per agreement: "<Host> og <UiB faculty/department> (<agreement type>)".
- Agreement page /nb/utvekslingsavtale/<inst>-<n> has a "Studentrapportar"
  tab (#uib-tabs-student-reports) with every report inline as HTML: a title
  (semester + UiB programme), dates, and seven fixed sections (preparation,
  teaching, course assessment, academic outcome and language, campus and city,
  housing, social life). No ratings, no author names.
- Written by UiB students who went OUT, so home_university = University of
  Bergen. UiB tells students their report is published for other students.
  Norwegian (bokmål/nynorsk), some English.
- robots.txt allows these pages for all bots (only Scrapy gets a crawl delay);
  we wait 3 s. No terms-of-use page found. We keep text locally for coding and
  publish only coded facts + links back.
- The same report can appear on several agreements with one institution;
  duplicates are dropped by text hash.
"""

import hashlib
import re
from datetime import date
from urllib.parse import urljoin

from bs4 import BeautifulSoup

from .base import UNKNOWN, detect_language, new_record

SOURCE = "uib"
SOURCE_NAME = "University of Bergen"
BASE = "https://www.uib.no"
LISTING = BASE + "/nb/utvekslingsavtaler"
DELAY = 3.0
MULTI = True  # one agreement page holds many reports


def host_of(title):
    """'KU Leuven og Det juridiske fakultet (ERASMUS+)' -> 'KU Leuven'."""
    return re.split(r"\s+og\s+", title, maxsplit=1)[0].strip()


def list_reports(fetcher, partner_filter=None):
    soup = BeautifulSoup(fetcher.get(LISTING), "html.parser")
    seen = set()
    for a in soup.find_all("a", href=True):
        if not re.search(r"/utvekslingsavtale/\d", a["href"]):
            continue
        url = urljoin(BASE, a["href"])
        title = a.get_text(" ", strip=True)
        host = host_of(title)
        if url in seen or (partner_filter and not partner_filter(host)):
            continue
        seen.add(url)
        yield {"report_id": "uib-page-" + url.rsplit("/", 1)[-1], "source_url": url, "listing_url": LISTING,
               "host_university": host, "agreement": title}


def _date(s):
    m = re.match(r"(\d\d)\.(\d\d)\.(\d{4})", s or "")
    return date(int(m.group(3)), int(m.group(2)), int(m.group(1))) if m else None


def parse(item, body):
    soup = BeautifulSoup(body, "html.parser")
    country = city = UNKNOWN
    # Header facts ("Land", "By") when present
    for dt in soup.select(".field-label, dt, th"):
        label = dt.get_text(" ", strip=True).rstrip(":").lower()
        val = dt.find_next_sibling()
        if not val:
            continue
        if label in ("land", "country"):
            country = val.get_text(" ", strip=True)
        elif label in ("by", "stad", "city"):
            city = val.get_text(" ", strip=True)
    tab = soup.find(id="uib-tabs-student-reports")
    out = []
    if not tab:
        return out
    for box in tab.select(".ctools-collapsible-content"):
        h2 = box.find("h2")
        title = h2.get_text(" ", strip=True) if h2 else UNKNOWN
        d1 = _date((box.select_one(".date-from") or {}).get_text() if box.select_one(".date-from") else "")
        d2 = _date((box.select_one(".date-to") or {}).get_text() if box.select_one(".date-to") else "")
        sections = []
        for h3 in box.find_all("h3"):
            body_parts = []
            for sib in h3.find_next_siblings():
                if sib.name == "h3":
                    break
                body_parts.append(sib.get_text("\n", strip=True))
            sections.append(f"## {h3.get_text(' ', strip=True)}\n" + "\n".join(body_parts))
        text = "\n\n".join(sections)
        if d1:
            semester = ("Spring" if d1.month <= 6 else "Autumn") + f" {d1.year}"
        else:
            m = re.search(r"(vår|haust|høst)\s*(20\d\d)", title, re.I)
            semester = (("Spring" if m.group(1).lower() == "vår" else "Autumn") + f" {m.group(2)}") if m else UNKNOWN
        y = re.search(r"(20\d\d)", semester)
        programme = re.sub(r"\b(vår|haust|høst)\b\s*20\d\d", "", title, flags=re.I).strip(" -–")
        rid = hashlib.sha1((title + str(d1) + text[:400]).encode("utf-8")).hexdigest()[:10]
        months = round((d2 - d1).days / 30.4) if d1 and d2 else UNKNOWN
        out.append(new_record(
            report_id=f"uib-{rid}",
            source=SOURCE_NAME,
            source_url=f"{item['source_url']}#uib-tabs-student-reports",
            listing_url=item["source_url"],
            home_university="University of Bergen",
            host_university=item["host_university"],
            host_country=country,
            host_city=city,
            semester=semester,
            year=int(y.group(1)) if y else UNKNOWN,
            study_field=programme or UNKNOWN,
            report_format="html",
            # Stop-word detection mistakes Norwegian for Danish; the source is Norwegian unless clearly English.
            language="en" if detect_language(text) == "en" else "no",
            raw_text=text,
            extraction_status="complete" if len(text) > 400 else ("partial" if text else "failed"),
            notes=f"agreement: {item['agreement']}" + (f"; stay about {months} months" if months != UNKNOWN else ""),
        ))
    return out
