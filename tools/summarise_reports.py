"""
Reads AU travel reports (PDFs) and turns them into data/reports.js for the Exchange Helper site.

The AI does the reading once, offline. The website stays static (GitHub Pages),
and no API key ever ends up in the browser.

Folder layout: one subfolder per university, PDFs inside:
    reports/
      Sophia University/
        report1.pdf
        report2.pdf
      Keio University/
        ...

Usage:
    pip install -r tools/requirements.txt
    export ANTHROPIC_API_KEY=...        (Windows PowerShell: $env:ANTHROPIC_API_KEY="...")
    python tools/summarise_reports.py               # all universities
    python tools/summarise_reports.py --dry-run     # only checks the PDFs can be read
"""

import argparse
import json
import re
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
REPORTS_DIR = ROOT / "reports"
CACHE_DIR = ROOT / "tools" / ".cache"      # one JSON per report, so re-runs are free
OUT_FILE = ROOT / "data" / "reports.js"

MODEL = "claude-haiku-5-5"   # cheap and fast for bulk reading; swap for claude-sonnet-5-5 if quality is lacking
MAX_CHARS = 60_000           # truncate very long reports

EXTRACT_PROMPT = """You read travel reports written by Aarhus University students after an exchange.
Extract facts into JSON. Rules:
- Only use what the report says. If something isn't mentioned, use null or an empty list.
- Never include names, email addresses, phone numbers or other personal details of anyone.
- Write everything in English, in your own words (no long quotes).
- Keep each tip or warning to one short sentence.

Return ONLY this JSON, no other text:
{
  "semester": "e.g. Spring 2024, or null",
  "home_programme": "the student's study programme at AU, or null",
  "courses": [
    {"host_course": "...", "ects": number or null, "recognised_as": "what it counted as at AU, or null", "note": "short, or null"}
  ],
  "housing": {"type": "dorm / shared house / apartment / null", "monthly_cost": "with currency, or null", "tip": "short, or null"},
  "monthly_living_cost": "with currency, or null",
  "application_tips": ["..."],
  "warnings": ["things that went wrong or surprised them"],
  "highlights": ["..."],
  "would_recommend": true, false or null
}"""

SYNTH_PROMPT = """Below are structured summaries of several student travel reports about the same university.
Write a JSON object with:
- "summary": 2-3 sentences on what students consistently say (your own words, no names).
- "top_tips": the 5 most useful, non-overlapping tips for a future student.
- "top_warnings": up to 5 recurring problems to watch out for.
Return ONLY the JSON."""


def pdf_text(path: Path) -> str:
    reader = PdfReader(str(path))
    text = "\n".join((page.extract_text() or "") for page in reader.pages)
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def ask_json(client, system: str, content: str) -> dict:
    msg = client.messages.create(
        model=MODEL,
        max_tokens=2000,
        system=system,
        messages=[{"role": "user", "content": content}],
    )
    raw = "".join(b.text for b in msg.content if b.type == "text")
    raw = re.sub(r"^```(json)?|```$", "", raw.strip(), flags=re.M).strip()
    return json.loads(raw)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="only read the PDFs, no API calls")
    args = parser.parse_args()

    if not REPORTS_DIR.exists():
        raise SystemExit(f"Put your PDFs in {REPORTS_DIR}/<University name>/ first.")

    client = None
    if not args.dry_run:
        import anthropic
        client = anthropic.Anthropic()   # reads ANTHROPIC_API_KEY from the environment
    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    universities = []
    for uni_dir in sorted(p for p in REPORTS_DIR.iterdir() if p.is_dir()):
        pdfs = sorted(uni_dir.glob("*.pdf"))
        if not pdfs:
            continue
        print(f"\n{uni_dir.name}: {len(pdfs)} reports")
        extracted = []
        for pdf in pdfs:
            text = pdf_text(pdf)
            if len(text) < 200:
                print(f"  ! {pdf.name}: almost no text (scanned PDF?) - skipped")
                continue
            if args.dry_run:
                print(f"  ok {pdf.name}: {len(text):,} characters")
                continue
            cache = CACHE_DIR / f"{uni_dir.name}__{pdf.stem}.json"
            if cache.exists():
                data = json.loads(cache.read_text(encoding="utf-8"))
            else:
                try:
                    data = ask_json(client, EXTRACT_PROMPT, text[:MAX_CHARS])
                except (json.JSONDecodeError, KeyError) as e:
                    print(f"  ! {pdf.name}: could not parse the answer ({e}) - skipped")
                    continue
                cache.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
            data["source_file"] = pdf.name
            extracted.append(data)
            print(f"  read {pdf.name}")

        if args.dry_run or not extracted:
            continue

        synth = ask_json(client, SYNTH_PROMPT, json.dumps(extracted, ensure_ascii=False)[:MAX_CHARS])
        recommend = [r.get("would_recommend") for r in extracted if r.get("would_recommend") is not None]
        universities.append({
            "name": uni_dir.name,
            "report_count": len(extracted),
            "recommend_yes": sum(1 for r in recommend if r),
            "recommend_total": len(recommend),
            "summary": synth.get("summary", ""),
            "top_tips": synth.get("top_tips", []),
            "top_warnings": synth.get("top_warnings", []),
            "courses": [
                {**c, "semester": r.get("semester"), "home_programme": r.get("home_programme")}
                for r in extracted for c in (r.get("courses") or []) if c.get("host_course")
            ],
            "housing": [r["housing"] for r in extracted if r.get("housing") and any(r["housing"].values())],
        })

    if args.dry_run:
        print("\nDry run done. Remove --dry-run to summarise.")
        return

    OUT_FILE.write_text(
        "// Generated by tools/summarise_reports.py - don't edit by hand.\n"
        "const REPORTS = " + json.dumps({"universities": universities}, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    print(f"\nWrote {OUT_FILE} with {len(universities)} universities.")


if __name__ == "__main__":
    main()
