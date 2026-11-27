"""
Downloads all travel report PDFs from AU's MoveON exchange database and
groups them by university, ready for summarise_reports.py.

    reports/
      Keio University/
        Japan - Keio University - all subjects (389234).pdf
        ...
      manifest.csv        <- university, country, subject, report_id, file

How the page works (checked November 2026):
- It opens straight on the full list of exchange opportunities. The filter
  (home programme, country, university) is only used if you press Search,
  so we skip it and take everything.
- More universities load as you scroll, so we scroll to the bottom until
  nothing new appears.
- "Travel report PDF" links have no real URL. Each has a data-id, and the PDF
  comes from a POST to admin-ajax.php (action=fetch_pdf_data). We make that
  request directly.

Setup (once):
    pip install -r tools/requirements.txt
    python -m playwright install chromium

Run:
    python tools/download_reports.py              # everything
    python tools/download_reports.py --country Japan
    python tools/download_reports.py --list-only  # show what was found, download nothing
    python tools/download_reports.py --show       # watch the browser work
    python tools/download_reports.py --debug      # saves page.html + page.png for troubleshooting

Safe to stop and re-run: files that already exist are skipped.
"""

import argparse
import csv
import re
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = "https://au.adv-pub.moveon4.de/exchange-report/"
PDF_ENDPOINT = "https://au.adv-pub.moveon4.de/ap-dashboard/admin-ajax.php"
PUBLISHER_ID = "2"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "reports"
DELAY = 1.0  # seconds between downloads, to be polite to AU's server

# Runs inside the page: finds every "Travel report PDF" link with its report id,
# university, country and subject.
COLLECT_JS = r"""
() => {
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  // The heading for a university or country comes before its blocks, not around them,
  // so walk up from the link and look back through earlier siblings.
  const nearestBefore = (el, sel) => {
    for (; el && el !== document.body; el = el.parentElement) {
      for (let s = el.previousElementSibling; s; s = s.previousElementSibling) {
        if (s.matches(sel)) return clean(s.textContent);
        const inside = s.querySelectorAll(sel);
        if (inside.length) return clean(inside[inside.length - 1].textContent);
      }
    }
    return "";
  };
  const valueOf = (block, label) => {
    for (const row of block.querySelectorAll(".row")) {
      const cells = row.querySelectorAll(":scope > div .university_stats");
      if (cells.length >= 2 && clean(cells[0].textContent) === label) return clean(cells[1].textContent);
    }
    return "";
  };
  return [...document.querySelectorAll("a.modified-pdf-link[data-id]")].map((a) => {
    const block = a.closest("._university_block") || a.closest("._media_js");
    return {
      id: a.dataset.id,
      university: nearestBefore(a, "._univname"),
      country: nearestBefore(a, "._country_name"),
      subject: block ? valueOf(block, "Subject") : "",
    };
  });
}
"""

COUNT_JS = "() => [document.querySelectorAll('a.modified-pdf-link').length, document.body.scrollHeight]"


def safe(name: str) -> str:
    name = re.sub(r"^\[no longer existing\]\s*", "", name, flags=re.I)
    name = re.sub(r'[<>:"/\\|?*\n\r\t]', " ", name)
    return re.sub(r"\s+", " ", name).strip()[:120] or "Unknown"


def skip_filter(page):
    """If the filter (home programme, country, university) pops up, close it
    without searching, so the full list stays."""
    page.keyboard.press("Escape")
    for sel in (".modal.show .close", ".modal.show .modal-close", ".modal.show [data-dismiss=modal]"):
        for btn in page.locator(sel).all():
            try:
                if btn.is_visible():
                    btn.click(timeout=2000)
            except Exception:
                pass
    page.wait_for_timeout(500)


def load_everything(page):
    """More universities load as you scroll. Keep scrolling to the bottom
    until nothing new appears four times in a row."""
    last, unchanged = None, 0
    for _ in range(300):
        page.mouse.wheel(0, 20_000)
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(1500)
        now = page.evaluate(COUNT_JS)
        if now == last:
            unchanged += 1
            if unchanged >= 4:
                return
        else:
            unchanged = 0
            print(f"  {now[0]} report links loaded so far")
        last = now


def fetch_pdf(page, report_id: str) -> bytes | None:
    """Same request the page makes when you click 'Travel report PDF'."""
    resp = page.context.request.post(
        PDF_ENDPOINT,
        form={"action": "fetch_pdf_data", "fileId": report_id, "publisherId": PUBLISHER_ID},
        timeout=60_000,
    )
    body = resp.body()
    start = body.find(b"%PDF", 0, 1024)   # the server puts a few blank lines before the PDF
    return body[start:] if resp.ok and start >= 0 else None


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # university names in any script on Windows
    parser = argparse.ArgumentParser()
    parser.add_argument("--country", help="only this country, e.g. Japan")
    parser.add_argument("--show", action="store_true", help="show the browser window")
    parser.add_argument("--debug", action="store_true", help="save page.html and page.png for troubleshooting")
    parser.add_argument("--list-only", action="store_true", help="show what was found, download nothing")
    args = parser.parse_args()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=not args.show)
        page = browser.new_page(viewport={"width": 1400, "height": 1000})
        print(f"Opening {URL}")
        page.goto(URL, wait_until="networkidle", timeout=60_000)
        page.wait_for_timeout(2000)
        skip_filter(page)

        print("Scrolling until every university has loaded...")
        load_everything(page)

        found = page.evaluate(COLLECT_JS)
        if args.debug or not found:
            (ROOT / "tools" / "page.html").write_text(page.content(), encoding="utf-8")
            page.screenshot(path=str(ROOT / "tools" / "page.png"), full_page=True)
            print("Saved tools/page.html and tools/page.png for troubleshooting.")
        if not found:
            raise SystemExit("No travel report links found. The page layout may have changed. See tools/page.html.")

        # Drop duplicates, apply the country filter
        seen, reports = set(), []
        for r in found:
            if r["id"] in seen:
                continue
            seen.add(r["id"])
            if args.country and args.country.lower() not in (r["country"] + " " + r["subject"]).lower():
                continue
            reports.append(r)

        unis = sorted({r["university"] for r in reports})
        countries = sorted({r["country"] for r in reports})
        print(f"\nFound {len(reports)} travel reports from {len(unis)} universities in {len(countries)} countries.\n")

        if args.list_only:
            for uni in unis:
                n = sum(1 for r in reports if r["university"] == uni)
                print(f"  {n:3}  {uni}")
            browser.close()
            return

        OUT.mkdir(exist_ok=True)
        manifest_rows = []
        for i, r in enumerate(reports, 1):
            uni = safe(r["university"] or (r["subject"].split(" - ")[1] if " - " in r["subject"] else ""))
            folder = OUT / uni
            folder.mkdir(exist_ok=True)
            file = folder / f"{safe(r['subject']) or 'report'} ({r['id']}).pdf"

            if file.exists():
                status = "skipped (already downloaded)"
            else:
                try:
                    pdf = fetch_pdf(page, r["id"])
                    if pdf:
                        file.write_bytes(pdf)
                        status = "downloaded"
                    else:
                        status = "not a PDF, skipped"
                        file = None
                    time.sleep(DELAY)
                except Exception as e:
                    status = f"failed: {e}"
                    file = None
            print(f"[{i}/{len(reports)}] {uni}: {status}")

            manifest_rows.append({
                "university": uni,
                "country": r["country"],
                "subject": r["subject"],
                "report_id": r["id"],
                "file": str(file.relative_to(OUT)) if file else "",
            })

        with open(OUT / "manifest.csv", "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=["university", "country", "subject", "report_id", "file"])
            writer.writeheader()
            writer.writerows(manifest_rows)

        browser.close()
    print(f"\nDone. PDFs are in {OUT}, one folder per university. Next: python tools/summarise_reports.py")


if __name__ == "__main__":
    main()
