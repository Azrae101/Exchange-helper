"""
IT University of Copenhagen (Denmark): outgoing students' travel reports.

Audited 2026-11-28 (see sources_audit.md):
- One listing page with 174 PDF links labelled "<Host> - <Semester> [I/II]",
  under /-/media/ITU-Student/Study-Administration/Study-abroad/Travel-Reports/<year>/
- Written by ITU students who went OUT, so home_university = IT University of
  Copenhagen. English. Danish students, so the closest match to AU students.
- robots.txt allows these paths (only /docadm/, /kommunikation/, /sitecore/
  are blocked), no crawl delay; we wait 3 s. No terms-of-use page found.
  We keep text locally for coding and publish only coded facts + links back.
"""

import hashlib
import re
from urllib.parse import urljoin

from bs4 import BeautifulSoup

from .base import UNKNOWN, new_record, pdf_pages

SOURCE = "itu"
SOURCE_NAME = "IT University of Copenhagen"
BASE = "https://itustudent.itu.dk"
LISTING = BASE + "/Study-Administration/Study-Abroad/Travel-reports"
DELAY = 3.0


def list_reports(fetcher, partner_filter=None):
    soup = BeautifulSoup(fetcher.get(LISTING), "html.parser")
    seen = set()
    for a in soup.find_all("a", href=True):
        href = urljoin(BASE, a["href"])
        if ".pdf" not in href.lower() or "/travel-reports/" not in href.lower() or href in seen:
            continue
        seen.add(href)
        label = a.get_text(" ", strip=True)
        host, _, sem = label.rpartition(" - ")
        host = (host or label).strip()
        if partner_filter and not partner_filter(host):
            continue
        sem = re.sub(r"\s+[IV]+$", "", sem.strip())
        sem = re.sub(r"^fall", "Autumn", sem, flags=re.I)
        yield {"report_id": "itu-" + hashlib.sha1(href.encode()).hexdigest()[:10], "source_url": href,
               "listing_url": LISTING, "host_university": host, "semester": sem.strip().capitalize() or UNKNOWN}


def parse(item, body):
    pages = pdf_pages(body)
    text = "\n".join(pages)
    y = re.search(r"(20\d\d)", item.get("semester", ""))
    return new_record(
        report_id=item["report_id"], source=SOURCE_NAME, source_url=item["source_url"],
        listing_url=item["listing_url"], home_university="IT University of Copenhagen",
        host_university=item["host_university"], semester=item["semester"],
        year=int(y.group(1)) if y else UNKNOWN, study_field="IT (ITU programme)",
        language="en", report_format="pdf", raw_text=text, pages=pages,
        extraction_status="complete" if len(text) > 1500 else ("partial" if len(text) > 300 else "failed"),
    )
