# Sources audit: external exchange reports

Audited 2026-11-28 for every URL in `sources.txt`. Each site got about 10–20 requests, spaced at least 2 seconds apart (10 seconds on Flinders, as its robots.txt asks). No report was stored beyond the audit samples, and the samples stayed outside the repo. Key claims (counts, robots.txt rules, terms quotes) were checked a second time against the saved pages.

This is a technical and terms-of-use reading, not legal advice. Three of these sources are in the EU (Finland, Sweden, Austria). There, the EU database right can protect a structured collection of reports even where single facts are free to reuse. Copying a substantial part of such a database counts against it, even if only aggregates are published.

## Summary

| # | Source | Where the reports live | Scraping technically | Permitted? | Reports | Priority |
|---|---|---|---|---|---|---|
| 1 | Jyväskylä (JYU) | Mobility-Online (service4mobility.com) | Probably easy | **No.** robots.txt is `Disallow: /` | Unknown (≈450 students out per year) | Skip. Ask JYU for an export. |
| 2 | Tampere (TUNI) | Mobility-Online (service4mobility.com) | Probably easy | **No.** Same host, same robots.txt | Unknown | Skip. Ask TUNI for an export. |
| 3 | SLU | slu.se pages filled from a JSON API | Trivial (1 API call) | **No reuse.** Site terms forbid it | 16 | Skip. Link out only. |
| 4 | WU Vienna | exchangereports.wu.ac.at (Django app) | Easy | **Private use only.** Republishing needs permission | 1,254 | **High, after permission** |
| 5 | Flinders | WordPress blog, REST API | Easy | **Personal use only.** Republishing needs permission | 349 outbound posts | Medium-low, after permission |
| 6 | UGA StudyAway | Terra Dotta portal | Easy | Vendor terms forbid scraping | ≈20–30 hand-picked quotes per program | Skip |
| 7–8 | StudyAbroad101 (Abroad101) | Rails site with review sitemap | Very easy | **No.** Terms forbid scraping and building review databases | 44,064 | Skip |

**Bottom line:** no source allows us to republish its content without asking. WU is the only source that clearly earns the effort: structured scores, costs and recent reports on many AU partner universities. Flinders is a distant second.

## Round 2: wider search (2026-11-28)

None of the original eight could be scraped, so we searched further: Nordic, German, Austrian, Swiss, Dutch and Belgian universities, English-speaking universities, and open datasets. A source qualifies only if all of these hold:
- robots.txt allows the report pages for any bot. The scraper checks this itself on every request.
- The pages need no login and set no bot challenge.
- The site's terms don't forbid automated access or reuse.

On the site we publish only coded facts in our own words, plus a link to each report. Report text, names and photos are never published.

### Scraped

| Source | What | Why it qualifies | Reports kept |
|---|---|---|---|
| **Erasmus+ mobility data** (European Commission, via the Mobi-Twin project on Zenodo) | Every Erasmus+ stay, 2014–2023, by sending and receiving institution | Open licence: CC BY 4.0 | 3,680 AU study exchanges (AU appears in the data up to 2022) |
| **University of Bergen** (uib.no exchange-agreement pages) | Reports written in fixed sections by UiB students who went out | robots.txt allows the pages; no terms page; UiB publishes the reports for other students to read | 417 on site universities |
| **IT University of Copenhagen** (Travel reports page) | English PDFs by ITU students who went out | robots.txt allows the PDFs; no terms page | 22 |
| **Freie Universität Berlin** (direct-exchange Erfahrungsberichte) | Anonymised PDFs, published with the authors' consent | robots.txt allows the PDFs; the imprint says only that copyright law applies | 83 |
| **TU Wien** (Aufenthaltsberichte) | Questionnaire-style PDFs | robots.txt allows the PDFs; the imprint gives copyright to the authors, with no clause on automated access | 6 |

The scraper fetches only reports about universities on the site, at one request every 3 seconds.

### Found but not scraped

| Source | Reason |
|---|---|
| Otago (NZ) | Cloudflare challenges automated clients, even with an honest bot user agent. We don't work around bot protection. Ask copyright@otago.ac.nz. |
| Simon Fraser (Canada) | robots.txt has `Disallow: /content/dam` for all bots, which covers every report. (The first audit missed this; the scraper's own robots check caught it.) |
| Lund | The report endpoint returns students' names, emails and IDs, and serves unpublished reports to any ID. Ask Lund for an export. |
| TUM | Imprint: reuse in other publications only "mit unserer Einwilligung" (with our consent). |
| Heidelberg | Copyright page requires consent for storing or processing content in databases. |
| Helsinki blog | robots.txt is `Disallow: /` for generic bots. |
| UiO | `reiserapporter.json` is disallowed in robots.txt. |
| KTH, DTU, CBS, Leiden, TU Delft, UBC, Alberta, HKUST central, HKBU | Login only. |
| VU Amsterdam | robots.txt is `Disallow: /`. |
| Utrecht | "Verify you are human" challenge. |
| HKUST Business | robots.txt disallows the listing path. |

### Allowed but not built yet (next candidates)

| Source | Notes |
|---|---|
| Uppsala, Chalmers, Aalto (TECH), LMU, RWTH, Göttingen | All run on MoveON adv-pub, the same platform as AU's own report database, and robots.txt allows the report endpoint. They need a Playwright-driven adapter like `tools/download_reports.py`. LMU's link labels contain surnames, which must be dropped. Göttingen's footer says "Alle Rechte vorbehalten" (all rights reserved). |
| Münster | One compiled PDF per partner (many reports each). Partners outside Europe only. |
| University of Gothenburg | Only the latest year is kept online (49 PDFs), so it needs a yearly run. |
| WUR Goes Abroad | Students' names are in the post URLs; terms not checked. |
| Uni Hamburg WiSo | File names give the city, not the university, so matching would be unreliable. |
| NTNU | robots.txt allows it, but the server answered 503 to our user agent. Recheck later. |
| ESN Survey | CC BY-NC, but only Europe-wide PDF tables, nothing per university. |

## Field coverage

| Field | JYU / TUNI | SLU | WU | Flinders | UGA | Abroad101 |
|---|---|---|---|---|---|---|
| Home university stated | Yes (outgoing students, from the portal link) | Yes (SLU students) | Yes (WU students) | Yes (category and intro text) | Yes (UGA students) | Yes, per review, nearly all US |
| Host university | not checked | Yes | Yes (structured) | Usually (intro text) | From program name | Yes |
| Country | not checked | Yes | Yes (structured) | Usually | From program name | Yes (breadcrumb) |
| City | not checked | Title only | Free text only | Sometimes | No | Yes (breadcrumb) |
| Semester | not checked | Yes ("Autumn 2021") | Yes ("WS 2025") | Usually ("S2 2024") | Yes ("Spring 2018") | Yes ("Jan–Jun 2020") |
| Study field | not checked | Yes (SLU programme) | WU programme code and level | Sometimes | No | No |
| Ratings | not checked | No | 1–5 for accommodation, academic life and everyday life, plus an average | No | No | Overall plus 8 sub-ratings |
| Recommend | not checked | No | No | No | No | "Would go again" |
| Courses | not checked | Yes (free text) | Often named in the academic-life text | No | No | No |
| Costs | not checked | No | Monthly living and rent costs, travel cost, grant type | No | No | Weekly spending |
| Problems / challenges | not checked | "Biggest challenge" question | Free text per section | "Challenges" question | No (only positive quotes) | "Would improve" text |
| Language | Finnish and English | English | English (German possible) | English | English | English |
| Format | HTML (not opened) | HTML | HTML | HTML and JSON (REST API) | HTML | HTML |
| Personal data on page | not checked | Full name, photo, email | Photos; name and contact details behind a login | Names, photos | Full names | First name plus last initial, home university |

None of the sources serves PDFs or images of reports, so no PDF text extraction is needed.

---

## 1. University of Jyväskylä

- **Type:** a university information page that links out to a Mobility-Online portal. It is not an archive.
- **Listing page:** https://www.jyu.fi/en/for-students/…/student-exchange-reports-and-blogs. It points students to "the Travel Reports tab in the student Mobility-Online portal": `https://www.service4mobility.com/europe/MobilitySearchServlet?sprache=en&identifier=JYVASKY01`.
- **Authors:** the portal link filters on `kz_bew_art=OUT` with JYU as the home institution, so the reports are by JYU's own students going out.
- **robots.txt:**
  - jyu.fi allows the information page.
  - **service4mobility.com/robots.txt is `User-agent: * / Disallow: /`.** The page also says `copyright="SOP Hilmbauer & Mauberger GmbH & CoKG"`.
- **Not checked:** report fields, counts and whether a login is needed. We stopped once robots.txt showed the host bans all bots.
- **Recommendation:** skip scraping. Email JYU international services to ask for permission or an export.

## 2. Tampere University

- **Type:** a Next.js student guide page. Its `__NEXT_DATA__` holds only guide content, and its backend (content-webapi.tuni.fi) serves guide text, not reports.
- **Where the reports live:** "The reports are available in Mobility-Online database": `https://www.service4mobility.com/europe/PortalServlet?identifier=TAMPERE17&…`. That is the same host as JYU, so the same robots.txt ban applies.
- **Authors and language:** "Tampere University students' exchange reports". "Some of the reports are in Finnish and some in English."
- **robots.txt:** opiskelijanopas.tuni.fi has none (404).
- **Recommendation:** skip scraping. Ask Tampere for an export.

## 3. SLU (Swedish University of Agricultural Sciences)

- **Type:** curated testimonial pages in the EPiServer CMS. The listing loads in the browser from `https://www.slu.se/api/search?q=&contextContentId=287599&take=20&skip=0&language=en&sortOrder=PublishedDescending`, which returns `"totalMatching":16`. sitemap.xml lists the same 16 pages.
- **Report pages:** `/travel-reports/<student-name>-<host>-<country>/`, served as plain HTML.
  - A Facts box gives host university, country, SLU programme and exchange period.
  - The free-text questions cover courses, student life, the biggest challenge and advice.
- **Personal data:** full name, photo and email address on every page. The student's name is also in the URL.
- **robots.txt:** disallows `/sok/`, `/en/search/` and `/EPiServer/`, but not `/api/`.
- **Terms** (https://www.slu.se/en/about-slu/about-slus-websites/): "Visitors to the SLU website do not have the right to freely download and reuse text or images from the website."
- **Recommendation:** skip. With only 16 reports from 2021–22, it is not worth asking. Link out to the listing page instead.

## 4. WU Vienna Exchange Reports

- **Type:** a database-backed web app (Django). The authors are WU's own outgoing students.
- **Index pages and IDs:**
  - `/en/pub/reports` says "1254 reports found" (25 per page, about 51 pages).
  - `/en/pub/universities` says "203 universities found".
  - Report pages are at `/en/pub/reports/<id>`, with sequential IDs from about 106 to 1518 and some gaps. `1262` in sources.txt is one report.
  - University pages are at `/en/pub/university/<id>`. Aarhus University is 62 (13 reports).
- **Navigation:** pagination and filters are POST forms that need a CSRF token. Each report links to the previous and next report. There is no sitemap, RSS feed, API or export.
- **Format:** server-rendered HTML, with all report content public.
  - Fields: host university, country, WU programme and level, semester, months abroad, three 1–5 scores and their average, monthly living and rent costs, travel and preparation costs, whether costs are cheaper or dearer than Austria, grant type, and free text per section.
  - Contact details are behind a login. Photos are public.
- **Coverage:** almost all reports are from WS 2025 and SoSe 2026. It looks like a rolling window, so building history means running the scraper regularly.
- **robots.txt:** 404 on exchangereports.wu.ac.at. www.wu.ac.at disallows only `/typo3/` and `?type=9818`. No bot blocking was seen.
- **Terms:** the WU imprint covers "www.wu.ac.at and all sub-sites". Copies are permitted "exclusively for private purposes, and if the content remains unaltered and WU is duly referenced". Linking is allowed. Contact: copyright@wu.ac.at.
- **Crawl delay:** 1 request every 4 seconds (about 1.5 hours for a full run).
- **Recommendation:** high priority, but **ask copyright@wu.ac.at for permission first**. Be specific: we would scrape for analysis and publish only coded problem categories, average scores and costs per university, with a link back to WU. Until they answer, link each matching AU partner to its `/en/pub/university/<id>` page.

## 5. Flinders University: Global Experience blog

- **Type:** a WordPress blog run by Flinders' Global Experience office.
- **API:** the REST API is open: `/student-exchange-experiences/wp-json/wp/v2/posts` (X-WP-Total 561).
- **Scope:** `/tag/travel/` in sources.txt is the wrong filter. It covers only 79 posts and mixes in incoming students.
  - Use categories 4 and 5 (Outbound Student Blogs and Outbound Returned Student Interviews). Together they give **349** posts by Flinders students who went abroad.
  - Tags name some hosts, but they are free-text and inconsistent.
- **Content:** Q&A write-ups posted by a staff account. The intro usually states host, country and semester ("a Flinders student undertaking a semester exchange at [host] during S2 2025").
  - Most posts have a "challenges" question.
  - No ratings, no recommend flag and no courses.
  - Many posts are New Colombo Plan trips to Asia, so overlap with AU partners is limited.
- **robots.txt:** `Crawl-delay: 10`, everything allowed. An RSS feed and Yoast sitemaps exist.
- **Terms** (flinders.edu.au/copyright-disclaimer): "You may use this material in unaltered form for your personal, non-commercial use … All other rights are reserved."
- **Recommendation:** medium-low. About 4 API calls fetch everything. Before publishing anything taken from it, ask Flinders.

## 6. UGA StudyAway (Terra Dotta)

- **Type:** a Terra Dotta portal. Review pages are server-rendered HTML at `index.cfm?FuseAction=Programs.AllReviews&Program_ID=<id>`, and no login is needed.
- **Programs:** `Programs.ListAll` lists 374 programs, 77 of them exchanges. `12747` in sources.txt is a faculty-led group trip, not an exchange. There is no Aarhus program.
- **Content:** "The following program review responses have been selected for publication by UGA StudyAway". Each entry is a term, often the student's full name, and a 1–3 sentence quote. There are no ratings, courses or problems.
- **robots.txt:** blocks only four named bots.
- **Terms:** Terra Dotta's terms forbid "spidering, 'screen scraping,' 'database scraping'". It is unclear whether they cover UGA's hosted portal.
- **Recommendation:** skip. The quotes are hand-picked and positive, so there are no problems to code. It is also not in the planned adapter list.

## 7–8. StudyAbroad101 (Abroad101)

- **The listed URLs:** `/reviews/new` is the form for writing a review, not a listing. `/rankings/2012` is an old awards page (with STA Travel).
- **Where the reviews are:** `/programs/<slug>/reviews/<id>`, server-rendered. `sitemap.xml` points to `reviews.xml`, which lists 44,064 reviews across 3,796 programs. Cloudflare sits in front, but there was no challenge.
- **robots.txt:** allows `/programs/*/reviews/*` and `/rankings/`, and has no crawl-delay.
- **Terms of Use** prohibit:
  - "Use any robot, spider, site search/retrieval application, or other automated device … to access, retrieve, scrape, or index any portion of the Site"
  - "Access, retrieve or index any portion of the Site for purposes of constructing or populating any chart, collection, or searchable database of reviews"
- **Ownership:** Abroad101 claims the compilation and the "aggregate user review ratings".
- **Data fit:** almost all reviewers are US students. About 17% of reviews are direct exchanges, and the rest are provider programs (IES, CIEE, DIS…). There are 7 reviews of Aarhus. Reviews have no study field or courses.
- **Recommendation:** skip. Contact Abroad101 only if a data licence becomes worth pursuing.
