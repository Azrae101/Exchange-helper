"""
Downloads all travel report PDFs from AU's MoveON exchange database and
groups them by university, ready for summarise_reports.py.

    reports/
      Keio University/
        Japan - Keio University - all subjects (1).pdf
        ...
      manifest.csv        <- university, country, subject, url, file

The page builds its list with JavaScript, so this script drives a real
(headless) browser with Playwright.

Setup (once):
    pip install -r tools/requirements.txt
    python -m playwright install chromium

Run:
    python tools/download_reports.py              # everything
    python tools/download_reports.py --country Japan
    python tools/download_reports.py --show       # watch the browser work
    python tools/download_reports.py --debug      # saves page.html + page.png if nothing is found

Safe to stop and re-run: files that already exist are skipped.
"""

import argparse
import csv
import re
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = "https://au.adv-pub.moveon4.de/exchange-report/"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "reports"
DELAY = 1.0  # seconds between downloads – be polite to AU's server

# Runs inside the page: finds every "Travel report PDF" link and works out
# which university and subject it belongs to by walking up the page structure.
COLLECT_JS = r"""
() => {
  const textOf = (el) => (el.innerText || "").trim();
  const links = [...document.querySelectorAll("a")]
    .filter(a => /travel report/i.test(a.textContent) && a.href);
  return links.map(a => {
    let subject = "", university = "", el = a;
    while (el && el !== document.body) {
      const t = textOf(el);
      if (!subject && /Subject/.test(t)) {
        const m = t.match(/Subject\s*\n?\s*([^\n]+)/);
        if (m) subject = m[1].trim();
      }
      if (/University website/.test(t)) {
        university = t.split("\n").map(s => s.trim()).find(Boolean) || "";
        break;
      }
      el = el.parentElement;
    }
    return { href: a.href, subject, university };
  });
}
"""


def safe(name: str) -> str:
    name = re.sub(r"^\[no longer existing\]\s*", "", name, flags=re.I)
    name = re.sub(r'[<>:"/\\|?*\n\r\t]', " ", name)
    return re.sub(r"\s+", " ", name).strip()[:120] or "Unknown"


def expand_everything(page):
    """Click every 'Show More' until none are left."""
    for _ in range(200):
        buttons = page.get_by_text(re.compile(r"^\s*Show More\s*$", re.I))
        visible = [b for b in buttons.all() if b.is_visible()]
        if not visible:
            return
        for b in visible:
            try:
                b.click(timeout=3000)
                page.wait_for_timeout(400)
            except Exception:
                pass
        page.wait_for_load_state("networkidle")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--country", help="only universities whose subject starts with this country")
    parser.add_argument("--show", action="store_true", help="show the browser window")
    parser.add_argument("--debug", action="store_true", help="save page.html and page.png for troubleshooting")
    args = parser.parse_args()

    OUT.mkdir(exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=not args.show)
        page = browser.new_page(viewport={"width": 1400, "height": 1000})
        print("Opening MoveON…")
        page.goto(URL, wait_until="networkidle", timeout=60_000)
        page.wait_for_timeout(2000)

        print("Expanding all 'Show More' sections…")
        expand_everything(page)

        found = page.evaluate(COLLECT_JS)
        if args.debug or not found:
            (ROOT / "tools" / "page.html").write_text(page.content(), encoding="utf-8")
            page.screenshot(path=str(ROOT / "tools" / "page.png"), full_page=True)
            print("Saved tools/page.html and tools/page.png for troubleshooting.")
        if not found:
            raise SystemExit("No travel report links found. The page layout may have changed – see tools/page.html.")

        # Drop duplicates, apply the country filter
        seen, reports = set(), []
        for r in found:
            if r["href"] in seen:
                continue
            seen.add(r["href"])
            if args.country and not r["subject"].lower().startswith(args.country.lower()):
                continue
            reports.append(r)
        print(f"Found {len(reports)} travel reports.\n")

        manifest_rows, counters = [], {}
        for i, r in enumerate(reports, 1):
            fallback = r["subject"].split(" - ")[1] if " - " in r["subject"] else "Unknown"
            uni = safe(r["university"] or fallback)
            subject = safe(r["subject"]) or "report"
            counters[(uni, subject)] = counters.get((uni, subject), 0) + 1
            folder = OUT / uni
            folder.mkdir(exist_ok=True)
            file = folder / f"{subject} ({counters[(uni, subject)]}).pdf"

            if file.exists():
                status = "skipped (already downloaded)"
            else:
                try:
                    resp = page.context.request.get(r["href"], timeout=60_000)
                    body = resp.body()
                    if resp.ok and body[:4] == b"%PDF":
                        file.write_bytes(body)
                        status = "downloaded"
                    else:
                        status = f"not a PDF (HTTP {resp.status}) – skipped"
                        file = None
                    time.sleep(DELAY)
                except Exception as e:
                    status = f"failed: {e}"
                    file = None
            print(f"[{i}/{len(reports)}] {uni}: {status}")

            manifest_rows.append({
                "university": uni,
                "country": r["subject"].split(" - ")[0] if " - " in r["subject"] else "",
                "subject": r["subject"],
                "url": r["href"],
                "file": str(file.relative_to(OUT)) if file else "",
            })

        with open(OUT / "manifest.csv", "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=["university", "country", "subject", "url", "file"])
            writer.writeheader()
            writer.writerows(manifest_rows)

        browser.close()
    print(f"\nDone. PDFs are in {OUT}/, one folder per university. Next: python tools/summarise_reports.py")


if __name__ == "__main__":
    main()
