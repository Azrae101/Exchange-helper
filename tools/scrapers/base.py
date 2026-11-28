"""
Shared plumbing for the external travel-report scrapers.

Each adapter (otago.py, sfu.py, ...) only knows how to LIST a source's reports
and PARSE one report. Everything else lives here:

- polite fetching: robots.txt check, a fixed delay between requests per host,
  retries with exponential backoff on 429/5xx/network errors
- an on-disk cache (tools/.cache/scrapers/<source>/), so a re-run or an
  interrupted run never downloads the same URL twice
- removing personal details before anything is written
- writing one raw JSON record per report, deduplicated by URL and text hash
- a log of every report: scraped, duplicate, skipped or failed

Output (git-ignored, see .gitignore):
    research/external/raw/<source>/<report_id>.json
    research/external/logs/<source>.csv
"""

import csv
import hashlib
import io
import json
import random
import re
import time
import urllib.robotparser
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

import requests

ROOT = Path(__file__).resolve().parent.parent.parent
CACHE = ROOT / "tools" / ".cache" / "scrapers"
EXTERNAL = ROOT / "research" / "external"
RAW = EXTERNAL / "raw"
LOGS = EXTERNAL / "logs"

# A plain, generic client name. No personal contact details (see CLAUDE.md / privacy rules).
USER_AGENT = "Mozilla/5.0 (compatible; ExchangeHelperBot/1.0; student exchange research; non-commercial)"

UNKNOWN = "unknown"

# Every raw record has exactly these keys, in this order.
SCHEMA = [
    "report_id", "source", "source_url", "listing_url", "accessed_at",
    "home_university", "host_university", "host_country", "host_city",
    "semester", "year", "study_field", "overall_rating", "recommend",
    "language", "report_format", "raw_text", "pages", "raw_file_path",
    "text_sha1", "extraction_status", "notes",
]


class Disallowed(Exception):
    """robots.txt does not allow this URL for our user agent."""


class Fetcher:
    """GET with cache, robots.txt, rate limit and retries."""

    def __init__(self, source, delay=3.0, retries=4, offline=False):
        self.source = source
        self.delay = delay
        self.retries = retries
        self.offline = offline  # only use the cache, never the network
        self.cache_dir = CACHE / source
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.session = requests.Session()
        self.session.headers["User-Agent"] = USER_AGENT
        self._robots = {}
        self._last = {}  # host -> time of last request
        self.network_requests = 0

    # -- robots.txt ------------------------------------------------------
    def _robot(self, url):
        p = urlparse(url)
        base = f"{p.scheme}://{p.netloc}"
        if base not in self._robots:
            rp = urllib.robotparser.RobotFileParser()
            try:
                r = self.session.get(base + "/robots.txt", timeout=30)
                self.network_requests += 1
                # 4xx = no robots.txt = everything allowed (the standard rule)
                rp.parse(r.text.splitlines() if r.status_code == 200 else [])
            except requests.RequestException:
                rp.parse([])
            self._robots[base] = rp
            self._last[p.netloc] = time.monotonic()
        return self._robots[base]

    def allowed(self, url):
        return self._robot(url).can_fetch(USER_AGENT, url)

    # -- cache -----------------------------------------------------------
    def cache_path(self, url):
        h = hashlib.sha1(url.encode("utf-8")).hexdigest()[:20]
        ext = Path(urlparse(url).path).suffix.lower()
        return self.cache_dir / (h + (ext if ext in (".pdf", ".docx", ".json", ".html") else ".bin"))

    def get(self, url):
        """Return the body as bytes. Raises Disallowed or requests.HTTPError."""
        path = self.cache_path(url)
        if path.exists():
            return path.read_bytes()
        if self.offline:
            raise FileNotFoundError(f"not cached (offline mode): {url}")
        rp = self._robot(url)
        if not rp.can_fetch(USER_AGENT, url):
            raise Disallowed(url)
        host = urlparse(url).netloc
        delay = max(self.delay, float(rp.crawl_delay(USER_AGENT) or 0))
        for attempt in range(self.retries + 1):
            wait = delay - (time.monotonic() - self._last.get(host, 0))
            if wait > 0:
                time.sleep(wait)
            self._last[host] = time.monotonic()
            try:
                r = self.session.get(url, timeout=60)
                self.network_requests += 1
            except requests.RequestException:
                r = None
            if r is not None and r.status_code == 200:
                path.write_bytes(r.content)
                return r.content
            temporary = r is None or r.status_code == 429 or r.status_code >= 500
            if not temporary or attempt == self.retries:
                if r is None:
                    raise requests.ConnectionError(url)
                r.raise_for_status()
                raise requests.HTTPError(f"HTTP {r.status_code}", response=r)
            retry_after = r.headers.get("Retry-After") if r is not None else None
            backoff = float(retry_after) if retry_after and retry_after.isdigit() else 2 ** (attempt + 1)
            time.sleep(backoff + random.uniform(0, 1))


# ---------------------------------------------------------------------------
# Text helpers

def pdf_pages(data):
    """Text of each PDF page (page-level provenance is kept as a list)."""
    from pypdf import PdfReader
    reader = PdfReader(io.BytesIO(data))
    return [(p.extract_text() or "") for p in reader.pages]


def docx_text(data):
    """Plain text of a .docx without extra dependencies."""
    import zipfile
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        xml = z.read("word/document.xml").decode("utf-8", "ignore")
    xml = re.sub(r"</w:p>", "\n", xml)
    return re.sub(r"<[^>]+>", "", xml)


_EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
_PHONE = re.compile(r"\+\d{1,3}[\s-]?\(?\d{1,4}\)?(?:[\s-]?\d{2,4}){2,4}(?!\w)")  # international numbers only: years, prices and times stay
_PHONE_PAIRS = re.compile(r"(?<![\w.,/+-])\d{2} \d{2} \d{2} \d{2}(?![\w,/-]|[.,]\d)")  # Nordic style: 24 21 65 37 (spaces only)
# "Firstname Lastname, <email>" or "Firstname Lastname (<email>)": the name goes too
_NAME_BEFORE_EMAIL = re.compile(r"[A-ZÆØÅÄÖÜ][a-zæøåäöüé'’-]+(?:\s+[A-ZÆØÅÄÖÜ][a-zæøåäöüé'’-]+){1,2}(\s*[,:(–-]?\s*\(?)(?=\[email removed\])")
_URL_HANDLE = re.compile(r"(?:instagram\.com|facebook\.com|linkedin\.com|tiktok\.com)/[\w.\-/]+", re.I)
# @handles: personal ones can't be told apart from club accounts, so all are removed.
# "Dwell@Selegie" (a housing name, no space before @) is left alone.
_AT_HANDLE = re.compile(r"(?<![\w@])@[A-Za-z0-9_.]{3,}")
# Whole lines that only identify the writer
_ID_LINE = re.compile(
    r"^\s*(?:by\s+[A-Z][\w'’-]+(?:\s+[A-Z][\w'’-]+){0,2}\s*$"
    r"|\((?:she|he|they)/(?:her|him|them)\)\s*$"
    r"|(?:student\s*(?:name|id|number)|full name|name|e-?mail|phone|mobile|address)\s*[:\-].*$)",
    re.I | re.M,
)


def scrub(text):
    """Remove personal details: emails, phone numbers, social handles and
    'By <name>' / 'Name: ...' lines. Names inside free text can't be found
    reliably, so raw text is never published; only coded facts are."""
    text = _EMAIL.sub("[email removed]", text)
    text = _URL_HANDLE.sub("[profile removed]", text)
    text = _AT_HANDLE.sub("[handle removed]", text)
    text = _ID_LINE.sub("", text)
    text = _PHONE.sub(lambda m: m.group(0) if len(re.sub(r"\D", "", m.group(0))) < 8 else "[phone removed]", text)
    text = _PHONE_PAIRS.sub("[phone removed]", text)
    text = _NAME_BEFORE_EMAIL.sub(lambda m: "[name removed]" + m.group(1), text)
    return re.sub(r"[ \t]+\n", "\n", re.sub(r"\n{3,}", "\n\n", text)).strip()


_STOP = {
    "en": "the and of to in was is it that for with you on are",
    "de": "und der die das ist nicht ich mit sich auch auf für",
    "da": "og det er at en til på med som jeg ikke har var",
    "sv": "och att det som är på för med jag inte har var",
    "no": "og det er som på for med jeg ikke har var til",
    "nl": "de het een en van is dat niet ik op te zijn",
    "fr": "le la les et des est que une pas pour dans je",
    "es": "el la los y que de en es una por para muy",
    "fi": "ja on se että oli ei mutta kun myös joka",
}
_STOP = {k: set(v.split()) for k, v in _STOP.items()}


def detect_language(text):
    """Cheap stop-word vote. Good enough to tell English reports from others;
    returns 'unknown' when there is too little text to decide."""
    words = re.findall(r"[a-zæøåäöüéèß]+", text.lower())[:3000]
    if len(words) < 40:
        return UNKNOWN
    scores = {k: sum(w in s for w in words) for k, s in _STOP.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] >= 0.05 * len(words) else UNKNOWN


def sha1(text):
    return hashlib.sha1(re.sub(r"\s+", " ", text).strip().lower().encode("utf-8")).hexdigest()


# ---------------------------------------------------------------------------
# Records and logging

def new_record(**kw):
    rec = {k: UNKNOWN for k in SCHEMA}
    rec.update({"accessed_at": date.today().isoformat(), "notes": "", "pages": []})
    rec.update({k: v for k, v in kw.items() if v not in (None, "")})
    return rec


class Store:
    """Writes raw records and keeps the dedupe index and the run log."""

    def __init__(self, source):
        self.source = source
        self.dir = RAW / source
        self.dir.mkdir(parents=True, exist_ok=True)
        LOGS.mkdir(parents=True, exist_ok=True)
        self.by_url, self.by_hash = {}, {}
        for p in self.dir.glob("*.json"):
            r = json.loads(p.read_text(encoding="utf-8"))
            self.by_url[r["source_url"]] = r["report_id"]
            if r.get("text_sha1") not in (None, UNKNOWN):
                self.by_hash[r["text_sha1"]] = r["report_id"]
        self.log_rows = []

    def has(self, url):
        return url in self.by_url

    def log(self, status, url, report_id="", detail=""):
        self.log_rows.append({"time": time.strftime("%Y-%m-%d %H:%M:%S"), "source": self.source,
                              "status": status, "report_id": report_id, "url": url, "detail": detail})
        print(f"  [{status}] {report_id or url} {detail}")

    def save(self, rec):
        """Returns 'scraped' or 'duplicate'."""
        if rec["raw_text"] not in (None, UNKNOWN, ""):
            rec["text_sha1"] = sha1(rec["raw_text"])
            dup = self.by_hash.get(rec["text_sha1"])
            if dup and dup != rec["report_id"]:
                self.log("duplicate", rec["source_url"], rec["report_id"], f"same text as {dup}")
                return "duplicate"
            self.by_hash[rec["text_sha1"]] = rec["report_id"]
        rec["raw_file_path"] = (self.dir / f"{rec['report_id']}.json").relative_to(ROOT).as_posix()
        out = {k: rec.get(k, UNKNOWN) for k in SCHEMA}
        (self.dir / f"{rec['report_id']}.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
        self.by_url[rec["source_url"]] = rec["report_id"]
        self.log("scraped", rec["source_url"], rec["report_id"], rec["extraction_status"])
        return "scraped"

    def close(self):
        path = LOGS / f"{self.source}.csv"
        new = not path.exists()
        with path.open("a", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=["time", "source", "status", "report_id", "url", "detail"])
            if new:
                w.writeheader()
            w.writerows(self.log_rows)


def run(adapter, fetcher, store, items, limit=None, list_only=False):
    """Generic loop: fetch -> parse -> scrub -> save, for items from adapter.list_reports()."""
    items = list(items)
    print(f"{adapter.SOURCE}: {len(items)} reports listed")
    done = 0
    for item in items:
        if limit is not None and done >= limit:
            break
        url = item["source_url"]
        if list_only:
            print(f"  {item['report_id']}  {item.get('host_university', '')}  {item.get('semester', '')}  {url}")
            continue
        # Pages holding several reports (MULTI adapters) are re-parsed from the cache each run.
        if not getattr(adapter, "MULTI", False) and store.has(url):
            store.log("skipped", url, item["report_id"], "already scraped")
            continue
        try:
            body = fetcher.get(url)
            parsed = adapter.parse(item, body)
        except Disallowed:
            store.log("skipped", url, item["report_id"], "robots.txt disallows")
            continue
        except Exception as e:  # keep going; the failure is logged and retried next run
            store.log("failed", url, item["report_id"], f"{type(e).__name__}: {e}"[:300])
            continue
        for rec in (parsed if isinstance(parsed, list) else [parsed]):
            rec["raw_text"] = scrub(rec["raw_text"]) if rec["raw_text"] not in (None, UNKNOWN) else UNKNOWN
            rec["pages"] = [scrub(p) for p in rec.get("pages") or []]
            if rec["language"] == UNKNOWN and rec["raw_text"] != UNKNOWN:
                rec["language"] = detect_language(rec["raw_text"])
            store.save(rec)
        done += 1
    store.close()
    print(f"{adapter.SOURCE}: {fetcher.network_requests} network requests")
