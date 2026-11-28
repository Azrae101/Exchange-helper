// ---- Settings: replace with your own links ----
const FEEDBACK_URL = "https://forms.gle/REPLACE_ME";   // Google Form for feedback
const SHARE_EMAIL = "clar.holst@gmail.com";    // where shared guides go

const app = document.getElementById("app");
document.getElementById("feedback-link").href = FEEDBACK_URL;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const HOME_UNIVERSITY_KEY = "exchange-home-university";
const STAGE_KEY = "exchange-stage";
const LEVEL_KEY = "exchange-level";
const COURSES_STAGE = "Courses and pre-approval";
const LEVEL_LABELS = { general: "General", home: "Home university", destination: "Destination" };

function loadChoice(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function saveChoice(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function homeUniversityOptions() {
  const reports = reportUnis().map((u) => u.name).filter(Boolean);
  return ["Aarhus University", ...[...new Set(reports)].sort((a, b) => a.localeCompare(b)), "Other"];
}
function inferStage(sec) {
  if (sec.stage) return sec.stage;
  const title = (sec.title || "").toLowerCase();
  if (/visa|insurance|moving|travel|arrival|before the camp|bring to registration|apps to download/.test(title)) return "Visa, insurance and moving";
  if (/housing|stay|dorm|room/.test(title)) return "Housing";
  if (/home|leave|leave japan|coming|transcript|recognition/.test(title)) return "Coming home";
  if (/course|pre-approval|academic/.test(title)) return "Courses and pre-approval";
  if (/money|grant|fund|budget|scholarship|tax/.test(title)) return "Money";
  if (/host application|sophia application|documents|english/.test(title)) return "Apply to host university";
  if (/au|home university|application|timeline/.test(title)) return "Apply at home university";
  return "Decide";
}

// ---------- Small helpers ----------
const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const plural = (n, word, many = word + "s") => `${n} ${n === 1 ? word : many}`;
const stageBySlug = (s) => EXCHANGE_STAGES.find((x) => slug(x) === s);
const reportUnis = () => (typeof REPORTS !== "undefined" && REPORTS.universities) || [];
const reportHref = (r) => `#uni-${slug(r.name)}`;
// Other universities' outgoing students (data/external.js) and open Erasmus+ numbers (data/erasmus.js)
const externalFor = (name) => (typeof EXTERNAL !== "undefined" && EXTERNAL.universities && EXTERNAL.universities[name]) || null;
const erasmusFor = (name) => (typeof ERASMUS !== "undefined" && ERASMUS.universities && ERASMUS.universities[name]) || null;
const erasmusCountry = (c) => (typeof ERASMUS !== "undefined" && ERASMUS.countries && ERASMUS.countries[c]) || null;

// ---------- Travel reports: AU students + other universities, merged ----------
// Other universities' reports count for host-side problems only. HOME_SIDE categories (application,
// pre-approval, credit recognition ...) and "would recommend" stay AU-only: see rankings.js.
const HOME_SIDE = (typeof RANKINGS !== "undefined" && RANKINGS.HOME_SIDE) || new Set();
const extCount = (r) => { const x = externalFor(r.name); return x ? x.report_count : 0; };
const allCount = (r) => r.report_count + extCount(r);
const allReports = (unis) => unis.reduce((n, u) => n + allCount(u), 0);
const auReports = (unis) => unis.reduce((n, u) => n + u.report_count, 0);
// AU problems plus other universities' host-side problems. Report keys get an "x" so they never clash.
function mergedProblems(r) {
  const x = externalFor(r.name);
  const ext = x ? x.problems.filter((p) => !HOME_SIDE.has(p.category)).map((p) => ({ ...p, report: "x" + p.report })) : [];
  return (r.problems || []).concat(ext);
}
// How many reports a category's count is out of: AU reports only for home-side problems, all reports otherwise
const categoryBase = (unis, cat) => HOME_SIDE.has(cat) ? auReports(unis) : allReports(unis);
// "14 travel reports (9 from AU students, 5 from other universities)"
function reportsLabel(r) {
  const e = extCount(r);
  return e ? `${plural(allCount(r), "travel report")} (${r.report_count} from AU students, ${e} from other universities)`
    : `${plural(r.report_count, "travel report")} from AU students`;
}
const normName = (s) => String(s || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, " ").trim();

function crumbs(trail, current) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>
    ${trail.map(([href, text]) => `<li><a href="${href}">${esc(text)}</a></li>`).join("")}
    <li aria-current="page">${esc(current)}</li></ol></nav>`;
}
function scrollToAnchor(id) {
  const el = id && document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ block: "start" });
  el.classList.add("flash");
  return true;
}
function notFound(what) {
  app.innerHTML = `<h1>${esc(what)} not found</h1><p><a href="#exchanges">See all exchanges</a></p>`;
}

// ---------- Information quality: dates, verification and flags ----------
const STALE_MONTHS = 12;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const today = () => new Date().toISOString().slice(0, 10);
function fmtDate(s) {
  if (!s) return "";
  // DD.MM.YYYY, leaving out the parts a date doesn't have: "2025-10" -> "10.2025", "2025" -> "2025"
  const [y, m, d] = String(s).split("-").map(Number);
  return [d, m].filter(Boolean).map((n) => String(n).padStart(2, "0")).concat(y).join(".");
}
function monthsSince(s) {
  const [y, m, d] = String(s).split("-").map(Number);
  return (Date.now() - new Date(y, (m || 1) - 1, d || 1)) / (30.44 * 864e5);
}
const FLAG_TYPES = {
  outdated: "May be outdated",
  conflict: "Conflicts with another source",
  wrong: "Looks wrong",
  source: "Source missing",
};
const allFlags = () => (typeof FLAGS !== "undefined" ? FLAGS : []);
const openFlags = (pred) => allFlags().filter((f) => f.status !== "resolved" && pred(f));
const guideSectionFlags = (g, sec) => openFlags((f) => f.guide === g.id && f.section === sec.title);
const uniFlags = (name) => openFlags((f) => f.university === name);
function destinationFlags(d) {
  return openFlags((f) => (d.guide && f.guide === d.guide.id) || (d.report && f.university === d.report.name));
}
// Flags this browser has sent but a maintainer hasn't added to data/flags.js yet
const MY_FLAGS_KEY = "my-flags";
function myFlags() { try { return JSON.parse(localStorage.getItem(MY_FLAGS_KEY)) || []; } catch { return []; } }
function saveMyFlag(f) { try { localStorage.setItem(MY_FLAGS_KEY, JSON.stringify([...myFlags(), f])); } catch {} }
const sameTarget = (a, b) => a.guide === b.guide && a.section === b.section && a.university === b.university && a.part === b.part;

function flagHref(f) {
  if (f.university) return `#uni-${slug(f.university)}/${f.part || "summary"}`;
  const g = GUIDES.find((x) => x.id === f.guide);
  const i = g ? g.sections.findIndex((s) => s.title === f.section) : -1;
  return i < 0 ? `#guide-${f.guide}` : `#guide-${f.guide}/${slug(inferStage(g.sections[i]))}/sec-${i}`;
}
function flagNotes(flags) {
  return flags.map((f) => `<div class="flag-note" role="note">
    <strong>Flagged: ${esc(FLAG_TYPES[f.type] || "Needs checking")}</strong> <span class="hint">reported ${esc(fmtDate(f.reported))}</span>
    <p>${esc(f.note)}</p>
    <p class="hint">A maintainer is checking this. <a href="#about/flags">How flags are handled</a></p></div>`).join("");
}
// target: { guide, section } or { university, part }; href: link back to the flagged place
function flagForm(key, target, href, label) {
  const mine = myFlags().filter((f) => sameTarget(f, target));
  return `<details class="flag-form">
    <summary>Flag outdated or conflicting information</summary>
    <form data-target="${esc(JSON.stringify(target))}" data-href="${esc(href)}" data-label="${esc(label)}">
      <fieldset><legend>What's the problem?</legend>
        ${Object.entries(FLAG_TYPES).map(([value, text], i) =>
          `<label class="inline"><input type="radio" name="flag-type-${key}" value="${value}" ${i ? "" : "checked"}> ${esc(text)}</label>`).join("")}
      </fieldset>
      <label for="flag-note-${key}">What should the next student know? <span class="hint">Add a link to a newer or official source if you have one</span></label>
      <textarea id="flag-note-${key}"></textarea>
      <button type="submit">Send flag</button>
      <p class="hint flag-status" aria-live="polite"></p>
    </form>
  </details>
  ${mine.length ? `<p class="hint my-flag">You flagged this on ${esc(fmtDate(mine[mine.length - 1].reported))}. Only you see this until a maintainer has checked it.</p>` : ""}`;
}
// One handler for every flag form on any page
app.addEventListener("submit", (event) => {
  const form = event.target.closest(".flag-form form");
  if (!form) return;
  event.preventDefault();
  const status = form.querySelector(".flag-status");
  const note = form.querySelector("textarea").value.trim();
  if (!note) { status.textContent = "Describe what's outdated or conflicting first."; form.querySelector("textarea").focus(); return; }
  const target = JSON.parse(form.dataset.target);
  const type = form.querySelector("input[type=radio]:checked").value;
  const entry = { id: `${today()}-${slug(target.section || target.university)}`, ...target, type, reported: today(), status: "open", note };
  saveMyFlag(entry);
  const body = [`Problem: ${FLAG_TYPES[type]}`, `Where: ${form.dataset.label}`, `Link: ${location.href.split("#")[0]}${form.dataset.href}`, "",
    note, "", "-- For the maintainer: paste this into data/flags.js while you check it --", JSON.stringify(entry, null, 2) + ","].join("\n");
  location.href = `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent("Exchange Helper flag: " + form.dataset.label)}&body=${encodeURIComponent(body)}`;
  status.textContent = "Thanks. Your email app should open with the flag filled in. Send it, and a maintainer will check it.";
});

function confirmHref(g, sec, permalink) {
  const subject = `Exchange Helper confirmation: ${g.name}, ${sec.title}`;
  const body = `I've been through this too, and this section is still right.\n\nGuide: ${g.name}\nSection: ${sec.title}\n`
    + `Link: ${location.href.split("#")[0]}${permalink}\nMy programme and semester abroad: \nAnything to add or correct: \n\n`
    + `-- For the maintainer: add this to the section's verifiedBy in data/guides.js --\n{ by: "<programme, semester>", date: "${today()}" }\n`;
  return `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
// Verification status of a guide section, from the guide data
function sectionStatus(g, sec) {
  const checked = sec.checked || g.updated || "";
  return { checked, stale: !!checked && monthsSince(checked) > STALE_MONTHS, confirmations: sec.verifiedBy || [] };
}

// ---------- Destinations: student guides + travel reports, grouped by country ----------
function guideCountry(g) {
  return g.country || String(g.city || "").split("\n")[0].split(",").pop().trim() || "Other";
}
function initials(name) {
  const caps = name.split(/\s+/).filter((w) => /^[A-ZÀ-Ý]/.test(w)).map((w) => w[0]).join("");
  return (caps || name).slice(0, 4).toUpperCase();
}
function placeOf(d) {
  if (!d.city) return d.country;
  return d.city.includes(d.country) ? d.city : `${d.city}, ${d.country}`;
}

const isCampGuide = (g) => !!g && /camp|summer school/i.test(g.kind || "");

// Every university with travel reports, plus guide-only places. Camps are kept apart from semester exchanges.
let destinationCache;
function destinations() {
  if (destinationCache) return destinationCache;
  const reports = reportUnis();
  const list = reports.map((r) => ({ id: slug(r.name), name: r.name, country: r.country || "Other", city: "",
    type: "Semester exchange", report: r, href: reportHref(r), isCamp: false }));
  GUIDES.forEach((g) => {
    const match = !isCampGuide(g) && list.find((d) => normName(d.name) === normName(g.name));
    if (match) { Object.assign(match, { guide: g, city: String(g.city || "").split("\n")[0] }); return; }
    list.push({ id: g.id, name: g.name, country: guideCountry(g), city: String(g.city || "").split("\n")[0],
      type: g.kind || "Semester exchange", guide: g, href: `#guide-${g.id}`, isCamp: isCampGuide(g) });
  });
  list.sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));
  return (destinationCache = list);
}
const exchanges = () => destinations().filter((d) => !d.isCamp);
const camps = () => destinations().filter((d) => d.isCamp);
const firstSentence = (s) => {
  const first = String(s || "").split(/(?<=[.!?])\s/)[0];
  return first.length > 200 ? first.slice(0, 197).replace(/\s+\S*$/, "") + "…" : first;
};
function semesterRange(r) {
  const s = (r && r.semesters) || [];
  return !s.length ? "" : s.length === 1 ? s[0] : `${s[0]} - ${s[s.length - 1]}`;
}

// Card for a university: travel reports first, a student guide is a bonus
// opts.rank: place in a ranked list; opts.value: the ranked value as a tag.
// Ignores a non-object second argument, so .map(destinationCard) keeps working.
function destinationCard(d, opts) {
  const { rank, value } = opts && typeof opts === "object" ? opts : {};
  const r = d.report;
  const flags = destinationFlags(d).length;
  const tags = [
    value || "",
    r ? `<span class="tag" title="${esc(reportsLabel(r))}">${plural(allCount(r), "travel report")}</span>` : `<span class="tag">No travel reports yet</span>`,
    r && r.recommend_total ? `<span class="tag ${r.recommend_yes / r.recommend_total >= 0.8 ? "tag-strong" : ""}">${r.recommend_yes} of ${r.recommend_total} recommend</span>` : "",
    r && semesterRange(r) ? `<span class="tag">${esc(semesterRange(r))}</span>` : "",
    d.guide ? `<span class="tag tag-strong">Student guide</span>` : "",
    flags ? `<span class="tag tag-urgent">${plural(flags, "open flag")}</span>` : "",
  ].join("");
  return `<li><a href="${d.href}">
    ${rank ? `<span class="rank-no" aria-label="Rank ${rank}">${rank}</span>` : ""}
    ${d.guide ? badge(d.guide) : uniBadge(d.name)}
    <div><h3>${esc(d.name)}</h3>
      <p>${esc(placeOf(d))}${d.isCamp ? `<br>${esc(d.type)}` : ""}</p>
      <p class="card-summary">${esc(firstSentence(r ? r.summary : d.guide.summary))}</p>
      <p class="card-tags">${tags}</p></div></a></li>`;
}

function opportunitiesFor(country) {
  const items = (typeof OPPORTUNITIES !== "undefined" && OPPORTUNITIES.items) || [];
  const re = new RegExp(`\\b${country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  return items.filter((it) => re.test([it.country, it.title, it.name, it.summary].filter(Boolean).join(" ")));
}
const oppLink = (it) => `<li>${link(it.official_url || it.source_url, it.name || it.title)}${
  it.deadline ? ` <span class="hint">deadline ${esc(it.deadline)}</span>` : ""}</li>`;

// ---------- Search across guides and travel reports ----------
function flatten(v) {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.map(flatten).join(" ");
  if (typeof v === "object") return Object.entries(v).filter(([k]) => k !== "url").map(([, x]) => flatten(x)).join(" ");
  return "";
}

let indexCache;
function searchIndex() {
  if (indexCache) return indexCache;
  const out = [];
  destinations().forEach((d) => {
    const base = { country: d.country, type: d.type, isCamp: d.isCamp };
    if (d.guide) {
      const g = d.guide;
      g.sections.forEach((sec, i) => {
        const stage = inferStage(sec);
        out.push({ ...base, title: sec.title, where: `${g.name} · ${stage}`,
          text: flatten([sec.intro, sec.items, sec.outro]), href: `#guide-${g.id}/${slug(stage)}/sec-${i}` });
      });
      (g.courses || []).forEach((c) => out.push({ ...base, title: c.host, where: `${g.name} · Course taken`,
        text: flatten([c.code, c.home]), href: `#guide-${g.id}/${slug(COURSES_STAGE)}/courses` }));
    }
    if (d.report) {
      const r = d.report, href = reportHref(r);
      out.push({ ...base, title: `What students said about ${r.name}`, where: `${plural(allCount(r), "travel report")} · ${d.country}`,
        text: flatten([r.summary, r.top_tips, r.top_warnings]), href });
      if (r.housing.length) out.push({ ...base, title: `Housing at ${r.name}`, where: `Travel reports · ${d.country}`,
        text: flatten(r.housing), href: href + "/housing" });
      r.courses.forEach((c) => out.push({ ...base, title: c.host_course,
        where: `${r.name} · recognised as ${c.recognised_as || "not stated"}`,
        text: flatten([c.note, c.home_programme, c.semester, c.recognised_as]), href: href + "/courses" }));
    }
  });
  return (indexCache = out);
}
const searchTerms = (q) => q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
function scoreEntry(e, terms) {
  const title = (e.title + " " + e.where).toLowerCase(), text = (e.text + " " + e.country).toLowerCase();
  let score = 0;
  for (const t of terms) {
    if (title.includes(t)) score += 3;
    else if (text.includes(t)) score += 1;
    else return 0;
  }
  return score;
}
function highlight(s, terms) {
  if (!terms.length) return esc(s);
  const re = new RegExp("(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
  return String(s).split(re).map((part, i) => i % 2 ? `<mark>${esc(part)}</mark>` : esc(part)).join("");
}
function snippet(text, terms) {
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of terms) { at = lower.indexOf(t); if (at >= 0) break; }
  if (at < 0) return esc(text.slice(0, 160)) + (text.length > 160 ? "…" : "");
  const start = Math.max(0, at - 60), end = Math.min(text.length, at + 140);
  return (start ? "…" : "") + highlight(text.slice(start, end), terms) + (end < text.length ? "…" : "");
}

// ---------- Router ----------
let previousHash = "";
function route() {
  const hash = location.hash.slice(1) || "exchanges";
  const [head, ...rest] = hash.split("/");
  const section = head.startsWith("guide-") && isCampGuide(GUIDES.find((g) => g.id === head.slice(6))) ? "camps"
    : /^(guide|stage|country|uni)-/.test(head) || head === "guides" || head === "reports" ? "exchanges" : head;
  // Nav links point at home.html#<section>, so compare the hash part only
  document.querySelectorAll(".top nav a").forEach((a) => {
    const on = !a.classList.contains("open") && a.hash === "#" + section;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });

  window.scrollTo(0, 0);
  if (head.startsWith("stage-")) renderStagePage(decodeURIComponent(head.slice(6)));
  else if (head.startsWith("guide-")) renderGuide(head.slice(6), rest[0], rest[1]);
  else if (head.startsWith("country-")) renderCountry(head.slice(8));
  else if (head.startsWith("uni-")) renderUni(head.slice(4), rest[0]);
  else if (head === "finder") renderFinder();
  else if (head === "reports") renderReports();
  else if (head === "matcher") renderMatcher();
  else if (head === "share") renderShare(rest[0], rest[1]);
  else if (head === "about") renderAbout(rest[0]);
  else if (head === "plan") renderPlan(rest[0]);
  else if (head === "camps") renderCamps();
  else if (head === "coming-soon") renderSoon();
  else renderGuides();
  previousHash = hash;
}
window.addEventListener("hashchange", route);

// ---------- Exchanges (start page): travel reports first ----------
const HUB_KEY = "hub-filters";
// The Reviews page ranks with the same metrics as Where to go (rankings.js), plus plain A-Z
const HUB_SORTS = { az: "A-Z", ...Object.fromEntries(Object.entries(RANKINGS.METRICS).map(([k, m]) => [k, m.label])) };
const HUB_VIEWS = { unis: "Universities", countries: "Countries" };
const SORTS = {
  country: "Country (A-Z)",
  reports: "Most travel reports",
  recommend: "Most recommended",
};
// ---------- Rankings on the Reviews page ----------
// Priors (the averages small samples are pulled toward) always come from every university,
// so a country filter doesn't change a university's score.
let rankPriorCache;
function rankPriors() {
  if (rankPriorCache) return rankPriorCache;
  const unis = reportUnis().map(RANKINGS.uniRow);
  return (rankPriorCache = { unis: RANKINGS.priors(unis), countries: RANKINGS.priors(RANKINGS.countryRows(unis)) });
}
const rankValue = (metric, row) => `<span class="tag tag-rank">${RANKINGS.METRICS[metric].value(row)}</span>`;

// One country with its university cards. before/after go around the country name in the heading.
function countryGroup(country, cards, before = "", after = "") {
  return `<section class="country-group">
    <h2>${before}<a href="#country-${slug(country)}">${esc(country)}</a>
      <span class="hint">${plural(cards.length, "university", "universities")}</span>${after}</h2>
    <ul class="guide-list">${cards.join("")}</ul></section>`;
}

// Universities ranked by one metric, in up to three groups:
// enough reports to rank (3+), fewer reports (ranked among themselves), and places the metric can't score.
function rankUniCards(ds, metric) {
  const rows = ds.filter((d) => d.report).map((d) => Object.assign(RANKINGS.uniRow(d.report), { d }));
  const { ranked, unranked } = RANKINGS.rank(rows, metric, rankPriors().unis);
  const none = [...unranked.map((r) => r.d), ...ds.filter((d) => !d.report)];
  return { ranked, none };
}
function rankedUnis(ds, metric) {
  const { ranked, none } = rankUniCards(ds, metric);
  const big = ranked.filter((r) => r.n >= RANKINGS.MIN), small = ranked.filter((r) => r.n < RANKINGS.MIN);
  const list = (rows, from = 1) => `<ol class="guide-list ranked">${rows.map((r, i) =>
    destinationCard(r.d, { rank: from + i, value: rankValue(metric, r) })).join("")}</ol>`;
  return (big.length ? list(big) : "")
    + (small.length ? `<h2 class="results-heading">Fewer than ${RANKINGS.MIN} travel reports</h2>
        <p class="hint">Ranked separately, because one or two students can make a place look better or worse than it is.</p>${list(small)}` : "")
    + (none.length ? `<h2 class="results-heading">Not ranked</h2>
        <p class="hint">${metric === "cheap" ? "No rent reported, or no travel reports yet." : "No travel reports yet."}</p>
        <ul class="guide-list">${none.map((d) => destinationCard(d)).join("")}</ul>` : "");
}
function rankedCountries(ds, metric) {
  const byCountry = {};
  ds.forEach((d) => (byCountry[d.country] ||= []).push(d));
  const uniRows = ds.filter((d) => d.report).map((d) => RANKINGS.uniRow(d.report));
  // Countries the metric can't score (no rent, or only guide-only places) fall into "rest"
  const { ranked } = RANKINGS.rank(RANKINGS.countryRows(uniRows), metric, rankPriors().countries);
  const rankedNames = ranked.map((r) => r.name);
  const rest = Object.keys(byCountry).filter((c) => !rankedNames.includes(c)).sort((a, b) => a.localeCompare(b));
  const group = (c, before, row) => {
    const { ranked: rs, none } = rankUniCards(byCountry[c], metric);
    const cards = [...rs.map((r) => destinationCard(r.d, { value: rankValue(metric, r) })), ...none.map((d) => destinationCard(d))];
    return countryGroup(c, cards, before, row ? rankValue(metric, row) : "");
  };
  const big = ranked.filter((r) => r.n >= RANKINGS.MIN), small = ranked.filter((r) => r.n < RANKINGS.MIN);
  return big.map((r, i) => group(r.name, `<span class="rank-no">${i + 1}</span>`, r)).join("")
    + (small.length ? `<h2 class="results-heading">Fewer than ${RANKINGS.MIN} travel reports</h2>
        <p class="hint">Ranked separately, because one or two students can make a country look better or worse than it is.</p>` : "")
    + small.map((r, i) => group(r.name, `<span class="rank-no">${i + 1}</span>`, r)).join("")
    + (rest.length ? `<h2 class="results-heading">Not ranked</h2><p class="hint">${
        metric === "cheap" ? "No rent reported, or no travel reports yet." : "No travel reports yet."}</p>` : "")
    + rest.map((c) => group(c, "")).join("");
}

function renderGuides() {
  const all = exchanges();
  const reports = reportUnis();
  const totalReports = allReports(reports), auTotal = auReports(reports);
  const countries = [...new Set(all.map((d) => d.country))].sort((a, b) => a.localeCompare(b));
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(HUB_KEY)) || {}; } catch {}
  // Older saved choices from the previous sort menu
  const legacy = { country: ["az", "countries"], reports: ["popular", "unis"], recommend: ["rated", "unis"] }[saved.sort];
  let sort = legacy ? legacy[0] : HUB_SORTS[saved.sort] ? saved.sort : "az";
  let view = legacy ? legacy[1] : HUB_VIEWS[saved.view] ? saved.view : "countries";

  app.innerHTML = `
    <div class="hero dark-banner">
      <h1>What students said about their exchange</h1>
      <p class="lede">${totalReports} travel reports about ${reports.length} universities: ${auTotal} from AU students${totalReports > auTotal
        ? ` and ${totalReports - auTotal} from students at other universities who went to the same places` : ""}. Summarised:
        what went well, what went wrong, housing, costs and which courses got recognised.
        Search by university, country or topic.</p>
      <p class="hint"><sup>*</sup> Some reports cover earlier exchanges, so temporary conditions and arrangements in those years may skew results.</p>
    </div>
    <div class="filter-bar" role="search">
      <div class="filter-search">
        <label for="hub-q">Search travel reports</label>
        <input type="search" id="hub-q" value="${esc(saved.q || "")}" autocomplete="off"
          placeholder="Try “visa”, “housing”, “Japan” or “statistics”">
      </div>
      <div><label for="hub-country">Country</label>
        <select id="hub-country"><option value="">All countries</option>
          ${countries.map((c) => `<option ${saved.country === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
        </select></div>
    </div>
    <div class="rank-bar">
      <div class="rank-row"><span id="rank-label">Rank by</span>
        <div class="seg" role="group" aria-labelledby="rank-label" id="hub-sort">
          ${Object.entries(HUB_SORTS).map(([k, t]) => `<button type="button" data-key="${k}" aria-pressed="${k === sort}">${esc(t)}</button>`).join("")}
        </div></div>
      <div class="rank-row"><span id="view-label">Show</span>
        <div class="seg" role="group" aria-labelledby="view-label" id="hub-view">
          ${Object.entries(HUB_VIEWS).map(([k, t]) => `<button type="button" data-key="${k}" aria-pressed="${k === view}">${esc(t)}</button>`).join("")}
        </div></div>
      <p class="hint" id="hub-why" aria-live="polite"></p>
    </div>
    <p class="hint hub-links"><a href="#reports">Which host courses got recognised as what?</a> ·
      <a href="#camps">Looking for camps and summer schools?</a> ·
      <a href="#about">Where this comes from</a></p>
    <p class="soon-strip"><span class="tag tag-urgent">Coming soon</span>
      <span>Ask Exchange Helper and an AI Wiki Editor are planned, not available yet. <a href="#coming-soon">Read more and try the demo</a></span></p>
    <p id="hub-status" class="hint" aria-live="polite"></p>
    <div id="hub-results"></div>
    <p class="contribute-cta">Back from an exchange? <a href="#share">Share what you learned</a>. It takes about ten minutes.</p>`;

  const q = document.getElementById("hub-q");
  const countrySel = document.getElementById("hub-country");
  const update = () => {
    const f = { q: q.value, country: countrySel.value, sort, view };
    try { sessionStorage.setItem(HUB_KEY, JSON.stringify(f)); } catch {}
    document.getElementById("hub-why").textContent = sort === "az"
      ? (view === "countries" ? "Countries and universities in alphabetical order." : "Universities in alphabetical order.")
      : RANKINGS.METRICS[sort].why;
    const inFilter = (x) => !x.isCamp && (!f.country || x.country === f.country);
    const shown = all.filter(inFilter);
    const terms = searchTerms(f.q);
    const out = document.getElementById("hub-results");
    const status = document.getElementById("hub-status");

    if (!terms.length) {
      const byCountry = [...new Set(shown.map((d) => d.country))];
      status.textContent = `${plural(shown.length, "university", "universities")} in ${plural(byCountry.length, "country", "countries")}`;
      
      // Pinned guides section
      const sophia = destinations().find((d) => d.guide && d.guide.id === "sophia");
      let pinnedSection = "";
      if (sophia) {
        pinnedSection = `<section class="country-group"><h2>Selected extensive guides</h2><ul class="guide-list">${destinationCard(sophia)}</ul></section>`;
      }
      
      if (!shown.length) out.innerHTML = pinnedSection + `<p class="empty">No universities match these filters.</p>`;
      else if (sort === "az") {
        const byName = [...shown].sort((a, b) => a.name.localeCompare(b.name));
        out.innerHTML = pinnedSection + (view === "unis"
          ? `<ul class="guide-list">${byName.map((d) => destinationCard(d)).join("")}</ul>`
          : byCountry.map((c) => countryGroup(c, shown.filter((d) => d.country === c).map((d) => destinationCard(d)))).join(""));
      } else {
        out.innerHTML = pinnedSection + (view === "unis" ? rankedUnis(shown, sort) : rankedCountries(shown, sort));
      }
      fixMissingLogos();
      return;
    }

    const destHits = shown.filter((d) => terms.every((t) => [d.name, d.country, d.city].join(" ").toLowerCase().includes(t)));
    const hits = searchIndex().filter(inFilter)
      .map((e) => ({ e, score: scoreEntry(e, terms) })).filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    const total = destHits.length + hits.length;
    status.textContent = total ? `${plural(total, "result")} for “${f.q.trim()}”` : "";
    out.innerHTML = !total
      ? `<p class="empty">Nothing found for “${esc(f.q.trim())}”. Try a broader word, or clear the country filter.</p>`
      : (destHits.length ? `<h2 class="results-heading">Universities</h2><ul class="guide-list">${destHits.map(destinationCard).join("")}</ul>` : "")
        + (hits.length ? `<h2 class="results-heading">In travel reports and guides</h2>
          <ol class="results">${hits.slice(0, 50).map(({ e }) => `
            <li><a href="${e.href}">${highlight(e.title, terms)}</a>
              <span class="hint">${esc(e.where)}</span>
              <p>${snippet(e.text, terms)}</p></li>`).join("")}</ol>
          ${hits.length > 50 ? `<p class="hint">Showing the 50 best matches. Add a word to narrow the search.</p>` : ""}` : "");
    fixMissingLogos();
  };
  q.addEventListener("input", update);
  countrySel.addEventListener("change", update);
  const pick = (id, set) => document.querySelectorAll(`#${id} button`).forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(`#${id} button`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    set(b.dataset.key);
    update();
  }));
  pick("hub-sort", (k) => { sort = k; });
  pick("hub-view", (k) => { view = k; });
  update();
}

// ---------- Camps and summer schools: kept apart from semester exchanges ----------
const isSchool = (type) => /school/i.test(type || "");

// A camp guide gets a bigger card than a university: the key facts are the point
function campGuideCard(d) {
  const g = d.guide;
  const flags = destinationFlags(d).length;
  const facts = (g.facts || []).slice(0, 4).map((f) => (Array.isArray(f) ? f : [f.label, f.value]));
  return `<li><a class="camp-card" href="${d.href}">
    <div class="camp-card-head">${badge(g)}
      <div><p class="eyebrow">${esc(g.kind || "Camp")}</p><h3>${esc(g.name)}</h3><p class="hint">${esc(placeOf(d))}</p></div>
    </div>
    <p class="camp-summary">${esc(g.summary || "")}</p>
    ${facts.length ? `<dl class="camp-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
    <p class="camp-foot"><span class="tag tag-strong">Student guide</span>
      ${flags ? `<span class="tag tag-urgent">${plural(flags, "open flag")}</span>` : ""}
      <span class="go">Read the guide <span aria-hidden="true">→</span></span></p>
  </a></li>`;
}

function renderCamps() {
  const guides = camps();
  const items = ((typeof OPPORTUNITIES !== "undefined" && OPPORTUNITIES.items) || [])
    .filter((it) => /camp|summer school|winter school/i.test(it.type || ""))
    .map((it) => ({ it, why: [], days: daysUntil(it.deadline) }))
    .filter((x) => x.days === null || x.days >= 0)
    .sort((a, b) => (a.days ?? 9999) - (b.days ?? 9999));
  const nSchools = items.filter((x) => isSchool(x.it.type)).length;
  const next = items.find((x) => x.days !== null);
  const filters = nSchools && nSchools < items.length ? `
    <div class="seg" role="group" aria-label="Show">
      <button type="button" data-kind="all" aria-pressed="true">All <span>${items.length}</span></button>
      <button type="button" data-kind="camp" aria-pressed="false">Camps <span>${items.length - nSchools}</span></button>
      <button type="button" data-kind="school" aria-pressed="false">Summer and winter schools <span>${nSchools}</span></button>
    </div>` : "";

  app.innerHTML = `
    <div class="hero dark-banner camps-hero">
      <p class="eyebrow">Short programmes abroad</p>
      <h1>Camps and summer schools</h1>
      <p class="lede">A few days to a few weeks abroad, kept apart from semester exchanges.</p>
      <ul class="camp-points">
        <li><b>Days to weeks</b><span>Much shorter than a semester</span></li>
        <li><b>Own application</b><span>Separate from your exchange application</span></li>
        <li><b>Often own funding</b><span>Check what the listing covers</span></li>
        <li><b>Usually no credits</b><span>Ask your programme if you need ECTS</span></li>
      </ul>
    </div>

    <section class="block">
      <div class="block-head"><h2>From students who went</h2>
        <p class="hint">What the camp was like, written by AU students afterwards.</p></div>
      ${guides.length ? `<ul class="camp-guides">${guides.map(campGuideCard).join("")}</ul>`
        : `<p class="empty">No camp guides yet.</p>`}
    </section>

    <section class="block">
      <div class="block-head"><h2>Open to apply</h2>
        <p class="hint">${plural(items.length, "listing")} from the opportunity finder, soonest deadline first${
          next ? `. Next deadline ${esc(fmtDate(next.it.deadline))}` : ""}. Always check the official site before applying.</p></div>
      ${filters}
      ${items.length ? `<ol class="opps">${items.map(oppCard).join("")}</ol>` : `<p class="empty">No open listings right now.</p>`}
      <p class="more"><a href="#finder">Search all opportunities <span aria-hidden="true">→</span></a></p>
    </section>

    <aside class="cta-card">
      <div><h2>Been on a camp or summer school?</h2>
        <p>Write a guide so the next student knows what to expect.</p></div>
      <a class="btn" href="#share">Write a guide</a>
    </aside>`;

  app.querySelectorAll(".seg button").forEach((b) => b.addEventListener("click", () => {
    app.querySelectorAll(".seg button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    app.querySelectorAll(".opps .opp").forEach((li) => {
      li.hidden = b.dataset.kind !== "all" && (b.dataset.kind === "school") !== isSchool(li.dataset.type);
    });
  }));
  fixMissingLogos();
}

// ---------- Country page ----------
function renderCountry(countrySlug) {
  const ds = destinations().filter((d) => slug(d.country) === countrySlug);
  if (!ds.length) return notFound("Country");
  const country = ds[0].country;
  const ex = ds.filter((d) => !d.isCamp), cp = ds.filter((d) => d.isCamp);
  const opps = opportunitiesFor(country);
  const reports = ex.reduce((n, d) => n + (d.report ? allCount(d.report) : 0), 0);
  const extN = ex.reduce((n, d) => n + (d.report ? extCount(d.report) : 0), 0);
  app.innerHTML = `
    ${crumbs([["#exchanges", "Exchanges"]], country)}
    <h1>${esc(country)}</h1>
    <p class="lede">${plural(reports, "travel report")} about ${plural(ex.length, "university", "universities")}${extN ? `: ${reports - extN} from AU students, ${extN} from students at other universities` : " from AU students"}.</p>
    ${ex.length ? `<section class="country-group"><h2>Semester exchanges</h2><ul class="guide-list">${ex.map(destinationCard).join("")}</ul></section>` : ""}
    ${cp.length ? `<section class="country-group"><h2>Camps and summer schools</h2><ul class="guide-list">${cp.map(destinationCard).join("")}</ul></section>` : ""}
    ${erasmusCountryBlock(country)}
    ${opps.length ? `<aside class="related"><h2>Opportunities mentioning ${esc(country)}</h2>
      <ul>${opps.slice(0, 6).map(oppLink).join("")}</ul>
      <p class="hint"><a href="#finder">See all opportunities</a></p></aside>` : ""}
    <p class="contribute-cta">Been on exchange in ${esc(country)}? <a href="#share">Share what you learned</a>.</p>`;
  fixMissingLogos();
}

function erasmusCountryBlock(country) {
  const ec = erasmusCountry(country);
  if (!ec) return "";
  const [y0, y1] = ERASMUS.years;
  const page = (name) => { const d = destinations().find((x) => x.report && x.report.name === name); return d ? d.href : null; };
  return `<section class="country-group" id="erasmus"><h2>Where AU students went on Erasmus+</h2>
    <p>${ec.au_students} AU study exchanges to ${plural(ec.hosts, "university", "universities")} in ${esc(country)}, ${y0} to ${y1}. The most common:</p>
    <ol class="erasmus-top">${ec.top.map((t) => {
      const href = t.site && page(t.site);
      return `<li>${href ? `<a href="${href}">${esc(t.site)}</a>` : esc(t.name)} <span class="hint">${plural(t.students, "student")}</span></li>`;
    }).join("")}</ol>
    <p class="hint">Source: ${link(ERASMUS.source.url, "open Erasmus+ mobility data")} (European Commission, via the Mobi-Twin project), ${esc(ERASMUS.source.licence)}. ${esc(ERASMUS.note)}</p>
  </section>`;
}

// ---------- University page from travel reports ----------
function renderUni(uniSlug, anchor) {
  const r = reportUnis().find((u) => slug(u.name) === uniSlug);
  if (!r) return notFound("University");
  const d = destinations().find((x) => x.report === r);
  const others = destinations().filter((x) => x.country === d.country && x !== d);
  const opps = opportunitiesFor(d.country);
  const sem = r.semesters || [];
  const flags = uniFlags(r.name);
  const partFlags = (part) => flagNotes(flags.filter((f) => (f.part || "summary") === part));
  const ext = externalFor(r.name), era = erasmusFor(r.name);

  app.innerHTML = `
    ${crumbs([["#exchanges", "Exchanges"], [`#country-${slug(d.country)}`, d.country]], r.name)}
    <article class="guide">
      <div class="guide-head">
        ${d.guide ? badge(d.guide, true) : uniBadge(r.name, true)}
        <div><h1>${esc(r.name)}</h1><p class="lede">${esc(d.country)}<br>${esc(reportsLabel(r))}</p></div>
      </div>
      <div class="callout source-box">
        <p><strong>Source:</strong> an AI summary of ${plural(r.report_count, "travel report")} AU students filed in
          <a href="${MOVEON_URL}" target="_blank" rel="noopener">AU's MoveON database</a>${sem.length ? `, covering ${esc(sem[0])}${sem.length > 1 ? ` to ${esc(sem[sem.length - 1])}` : ""}` : ""}.
          ${REPORTS.updated ? `Summarised ${esc(fmtDate(REPORTS.updated))}.` : ""}</p>
        <p><span class="tag tag-added">Not checked by a student</span> Summaries can be wrong or out of date, so check the original reports before you decide.
          <a href="#about">How this wiki is maintained</a></p>
        <p class="hint"><sup>*</sup> Some reports cover earlier exchanges, so temporary conditions and arrangements in those years may skew results.</p>
        ${d.guide ? `<p>A student has also written a guide: <a href="#guide-${d.guide.id}">read the ${esc(d.guide.name)} guide</a>.</p>` : ""}
      </div>
      ${reportFacts(r)}
      <nav class="toc" aria-label="On this page"><p class="hint">On this page</p><ol>
        <li><a href="${reportHref(r)}/summary">What students said</a></li>
        ${r.top_tips.length ? `<li><a href="${reportHref(r)}/tips">Tips</a></li>` : ""}
        ${r.top_warnings.length ? `<li><a href="${reportHref(r)}/warnings">Watch out</a></li>` : ""}
        ${mergedProblems(r).length ? `<li><a href="${reportHref(r)}/stages">What went wrong, by stage</a></li>` : ""}
        ${r.housing.length ? `<li><a href="${reportHref(r)}/housing">Housing</a></li>` : ""}
        ${r.courses.length ? `<li><a href="${reportHref(r)}/courses">Courses</a></li>` : ""}
        ${ext ? `<li><a href="${reportHref(r)}/others">Students from other universities</a></li>` : ""}
        ${era ? `<li><a href="${reportHref(r)}/erasmus">Erasmus+ numbers</a></li>` : ""}
      </ol></nav>
      <section id="summary"><h2>What students said</h2>${partFlags("summary")}<p>${esc(r.summary)}</p></section>
      ${r.top_tips.length ? `<section id="tips"><h2>Tips</h2>${partFlags("tips")}<ul>${r.top_tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
      ${r.top_warnings.length ? `<section id="warnings"><h2>Watch out</h2>${partFlags("warnings")}<ul>${r.top_warnings.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
      ${mergedProblems(r).length ? `<section id="stages"><h2>What went wrong, by stage</h2>
        <p class="hint">Problems students described in their reports, sorted by the stage of an exchange.
          <a href="#plan/dest-${esc(d.id)}">Plan my exchange to ${esc(r.name)}</a></p>
        <dl class="stage-problems">${EXCHANGE_STAGES.map((s) => {
          const cats = stageProblems([r], s);
          return cats.length ? `<div><dt>${esc(s)}</dt><dd>${cats.map((c) =>
            `<span class="tag ${c.serious ? "tag-urgent" : ""}" title="${esc(c.examples.map((e) => e.text).join("\n"))}">${esc(c.label)}: ${c.count} of ${c.base}${c.auOnly && ext ? "*" : ""}</span>`).join(" ")}</dd></div>` : "";
        }).join("")}</dl>
        ${ext ? `<p class="hint">Counts include the ${plural(ext.report_count, "report")} by students from other universities.
          <sup>*</sup> Out of AU reports only: other universities' reports weren't coded for problems at the student's home university.</p>` : ""}</section>` : ""}
      ${r.housing.length ? `<section id="housing"><h2>Housing</h2>${partFlags("housing")}${housingTable(r.housing)}</section>` : ""}
      ${r.courses.length ? `<section id="courses"><h2>Courses taken</h2>${partFlags("courses")}${courseTable(r.courses)}
        <p class="hint"><a href="#matcher">Match host courses against your own electives</a>.</p></section>` : ""}
      ${ext ? othersSection(r.name, ext) : ""}
      ${era ? erasmusSection(era) : ""}
      <section class="report-flag"><h2>Something here outdated or conflicting?</h2>
        <p class="hint">Tell us what changed, ideally with a link. Say which part (summary, tips, housing or courses) it's about.</p>
        ${flagForm("u", { university: r.name, part: "summary" }, reportHref(r), `${r.name}, travel report summary`)}</section>
      <aside class="related"><h2>Related</h2><ul>
        ${others.length ? `<li>Also in ${esc(d.country)}: ${others.map((o) => `<a href="${o.href}">${esc(o.name)}</a>`).join(", ")}</li>` : ""}
        <li><a href="#country-${slug(d.country)}">Everything about ${esc(d.country)}</a></li>
        ${opps.length ? `<li>Opportunities mentioning ${esc(d.country)}: <ul>${opps.slice(0, 3).map(oppLink).join("")}</ul></li>` : ""}
        <li><a href="#plan/dest-${esc(d.id)}">Plan my exchange to ${esc(r.name)}</a></li>
        <li><a href="#reports">Search courses across all travel reports</a></li>
      </ul></aside>
      <p class="contribute-cta">Studied here? <a href="#share/${esc(d.id)}">${d.guide ? "Add to the guide" : "Write the first guide"}</a>.</p>
    </article>`;
  fixMissingLogos();
  scrollToAnchor(anchor);
}

// Reports by outgoing students of other universities, coded with AU's problem categories.
// Only our own paraphrases and links are shown; the reports themselves stay on the source sites.
function othersSection(name, x) {
  const sources = Object.entries(x.sources).map(([s, n]) => {
    const meta = (EXTERNAL.sources || {})[s] || {};
    return `${meta.url ? link(meta.url, s) : esc(s)} (${n})`;
  }).join(", ");
  const years = x.years.length ? (x.years[0] === x.years[1] ? `${x.years[0]}` : `${x.years[0]} to ${x.years[1]}`) : "";
  return `<section id="others"><h2>Students from other universities</h2>
    <p>${plural(x.report_count, "report")} by students from other universities who went here on exchange: ${sources}${years ? `, ${esc(years)}` : ""}.
      We sorted the problems they describe into the same categories as AU's reports, in our own words, and they're counted in
      <a href="${reportHref({ name })}/stages">What went wrong, by stage</a> above.</p>
    <p class="hint"><span class="tag tag-added">Not checked by a student</span> Their situation differs from yours (other home rules, credits and grants), so read the originals before you rely on it.</p>
    ${x.tips.length ? `<h3>Their tips</h3><ul>${x.tips.map((t) => `<li>${esc(t.text)} <span class="hint">(${esc(t.source)})</span></li>`).join("")}</ul>` : ""}
    <details><summary>Read the original reports (${x.reports.length})</summary>
      <ul>${x.reports.map((rep) => `<li>${link(rep.url, `${rep.source}${rep.semester ? `, ${rep.semester}` : ""}`)}${rep.language && rep.language !== "en" && rep.language !== "unknown" ? ` <span class="hint">(${esc(rep.language)})</span>` : ""}</li>`).join("")}</ul>
    </details></section>`;
}

function erasmusSection(e) {
  const [y0, y1] = ERASMUS.years;
  const months = e.median_days ? Math.max(1, Math.round(e.median_days / 30.4)) : null;
  return `<section id="erasmus"><h2>Erasmus+ numbers</h2>
    <dl class="facts">
      <div><dt>AU students, ${y0} to ${y1}</dt><dd>${e.au_students}</dd></div>
      <div><dt>Typical AU stay</dt><dd>${months ? plural(months, "month") : "Not stated"}</dd></div>
      <div><dt>Bachelor / master</dt><dd>${e.bachelor} / ${e.master}</dd></div>
      <div><dt>Erasmus+ students from all of Europe</dt><dd>${e.all_students.toLocaleString("en")}</dd></div>
    </dl>
    ${e.top_fields.length ? `<p>AU students who went here mostly studied ${esc(e.top_fields.join(", ").toLowerCase())}.</p>` : ""}
    <p class="hint">Source: ${link(ERASMUS.source.url, "open Erasmus+ mobility data")} (European Commission, via the Mobi-Twin project), ${esc(ERASMUS.source.licence)}.
      ${esc(ERASMUS.note)}</p></section>`;
}

// ---------- Stage wiki: one stage across all guides ----------
function sourceLabel(sec) {
  return sec.added
    ? `<span class="source-label source-label-added">Added from other sources</span>`
    : `<span class="source-label source-label-checked">Checked by a student</span>`;
}

function renderAggregatedSection(g, sec, index) {
  const rendered = renderSection(g, sec, index, { anchor: false, actions: false });
  return `${rendered}
    <p class="hint"><a href="#guide-${esc(g.id)}/${slug(inferStage(sec))}/sec-${index}">Open this in the ${esc(g.name)} guide</a></p>
    ${sourceLabel(sec)}`;
}

function renderStagePage(stageName) {
  let stage = EXCHANGE_STAGES.includes(stageName) ? stageName : "Decide";
  let level = loadChoice(LEVEL_KEY, "general");
  if (!["general", "home", "destination"].includes(level)) level = "general";
  const homeUniversity = loadChoice(HOME_UNIVERSITY_KEY, "Aarhus University");

  const groups = GUIDES.map((g) => ({
    guide: g,
    sections: g.sections
      .map((sec, index) => ({ sec, index }))
      .filter(({ sec }) => inferStage(sec) === stage && (sec.level || "general") === level),
  })).filter((group) => group.sections.length);

  const groupHtml = groups.length
    ? groups.map(({ guide, sections }) => `
      <section class="destination-group">
        <h2><a href="#guide-${esc(guide.id)}">${esc(guide.name)}</a></h2>
        ${sections.map(({ sec, index }) => renderAggregatedSection(guide, sec, index)).join("")}
      </section>`).join("")
    : `<p class="empty">No verified ${esc(level)} information has been added for this stage. Use the official university sources and confirm details with your international office.</p>`;

  app.innerHTML = `
    <div class="hero">
      <h1>${esc(stage)}</h1>
      <p class="lede">Information for this stage, grouped by destination.</p>
    </div>
    <div class="wiki-controls guide-controls">
      <label for="stage-home-university">Home university
        <select id="stage-home-university">
          ${homeUniversityOptions().map((name) =>
            `<option value="${esc(name)}" ${name === homeUniversity ? "selected" : ""}>${esc(name)}</option>`).join("")}
        </select>
      </label>
      <fieldset class="level-filter">
        <legend>Information level</legend>
        ${["general", "home", "destination"].map((value) =>
          `<label class="inline"><input type="radio" name="stage-level" value="${value}" ${level === value ? "checked" : ""}> ${value === "home" ? "Home university and country" : value === "destination" ? "Destination" : "General"}</label>`).join("")}
      </fieldset>
    </div>
    <nav class="stage-nav" aria-label="Exchange stages">
      ${EXCHANGE_STAGES.map((name) =>
        `<button type="button" class="stage-button ${stage === name ? "active" : ""}" data-stage="${esc(name)}">${esc(name)}</button>`).join("")}
    </nav>
    <div class="stage-content">${groupHtml}</div>`;

  document.getElementById("stage-home-university").addEventListener("change", (event) => {
    saveChoice(HOME_UNIVERSITY_KEY, event.target.value);
  });
  app.querySelectorAll("input[name='stage-level']").forEach((radio) => radio.addEventListener("change", () => {
    saveChoice(LEVEL_KEY, radio.value);
    renderStagePage(stage);
  }));
  app.querySelectorAll(".stage-button").forEach((button) => button.addEventListener("click", () => {
    saveChoice(STAGE_KEY, button.dataset.stage);
    location.hash = "stage-" + encodeURIComponent(button.dataset.stage);
  }));
}

// ---------- University badge: logo if the file exists, otherwise a stamp ----------
function badge(g, big = false) {
  const stamp = `<span class="stamp${big ? " big" : ""}">${esc(g.code)}</span>`;
  if (!g.logo) return stamp;
  return `<span class="logo-badge${big ? " big" : ""}" data-stamp="${esc(stamp)}">
    <img src="${esc(g.logo)}" alt="${esc(g.name)} logo"></span>`;
}
// Universities without a guide: logo from data/logos.js (tools/fetch_logos.py), otherwise the initials stamp
function uniBadge(name, big = false) {
  const logo = typeof LOGOS !== "undefined" ? LOGOS[name] : null;
  return badge({ name, code: initials(name), logo }, big);
}
function fixMissingLogos() {
  app.querySelectorAll(".logo-badge img").forEach((img) => {
    const swap = () => { img.parentElement.outerHTML = img.parentElement.dataset.stamp; };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener("error", swap);
  });
}

// ---------- One guide ----------
// { text, url } links the whole text; { text, url, label } adds a short link after the text.
const link = (url, t) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const item = (it) => typeof it === "string" ? esc(it)
  : it.label ? `${esc(it.text)} ${link(it.url, it.label)}` : link(it.url, it.text);

function loadChecks(id) { try { return JSON.parse(localStorage.getItem("checks-" + id)) || {}; } catch { return {}; } }
function saveChecks(id, v) { try { localStorage.setItem("checks-" + id, JSON.stringify(v)); } catch {} }

function suggestEditHref(g, sec, permalink) {
  const subject = `Exchange Helper correction: ${g.name}, ${sec.title}`;
  const body = `Guide: ${g.name}\nSection: ${sec.title}\nLink: ${location.href.split("#")[0]}${permalink}\n\n`
    + `What should change, and how do you know? (A link to an official source helps.)\n\n`;
  return `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// opts: anchor (give the section an id), actions (link + suggest edit), showStage (stage tag)
function renderSection(g, sec, si, opts = {}) {
  const { anchor = true, actions = true, showStage = false } = opts;
  const checks = loadChecks(g.id);
  let body;
  if (sec.type === "timeline") body = `<ol class="timeline">${sec.items.map((it) => `
      <li><span class="when">${esc(it.date)}</span>
        <div><p>${esc(it.text)}</p>${it.note ? `<p class="note">${esc(it.note)}</p>` : ""}</div></li>`).join("")}</ol>`;
  else if (sec.type === "text") body = sec.items.map((it) => `<p>${item(it)}</p>`).join("");
  else if (sec.type === "steps") body = `<ol>${sec.items.map((it) => `<li>${item(it)}</li>`).join("")}</ol>`;
  else if (sec.type === "checklist") body = `<ul class="checklist">${sec.items.map((it, i) => {
      const key = si + "-" + i;
      return `<li><label><input type="checkbox" data-key="${key}" ${checks[key] ? "checked" : ""}> <span>${item(it)}</span></label></li>`;
    }).join("")}</ul>`;
  else body = `<ul>${sec.items.map((it) => `<li>${item(it)}</li>`).join("")}</ul>`;
  const intro = sec.intro ? `<p class="${sec.added ? "hint" : ""}">${esc(sec.intro)}</p>` : "";
  const outro = sec.outro ? `<p>${esc(sec.outro)}</p>` : "";

  const stage = inferStage(sec);
  const permalink = `#guide-${g.id}/${slug(stage)}/sec-${si}`;
  const { checked, stale, confirmations } = sectionStatus(g, sec);
  const confirmedBy = confirmations.map((c) => `${c.by} (${fmtDate(c.date)})`).join(", ");
  const tags = [
    showStage ? `<a class="tag" href="#guide-${esc(g.id)}/${slug(stage)}">${esc(stage)}</a>` : "",
    sec.level ? `<span class="tag">${esc(LEVEL_LABELS[sec.level] || sec.level)}</span>` : "",
    sec.added
      ? `<span class="tag tag-added">Added from other sources${confirmations.length ? "" : " · not yet confirmed by a student"}</span>`
      : `<span class="tag tag-strong">Checked by a student</span>`,
    confirmations.length ? `<span class="tag tag-strong" title="${esc(confirmedBy)}">Confirmed by ${plural(confirmations.length, sec.added ? "student" : "more student")}</span>` : "",
    checked ? `<span class="tag ${stale ? "tag-urgent" : ""}">${sec.checked ? "Checked" : "Updated"} ${esc(fmtDate(checked))}${stale ? " · over a year ago" : ""}</span>` : "",
  ].join("");
  const flags = guideSectionFlags(g, sec);
  const actionHtml = actions ? `<p class="section-actions">
    <a href="${esc(permalink)}">Link to this section</a>
    <a href="${esc(suggestEditHref(g, sec, permalink))}">Suggest an edit</a>
    <a href="${esc(confirmHref(g, sec, permalink))}">Confirm it's still right</a></p>
    ${flagForm("s" + si, { guide: g.id, section: sec.title }, permalink, `${g.name}, ${sec.title}`)}` : "";
  return `<section ${anchor ? `id="sec-${si}"` : ""} class="${sec.added ? "added" : ""} ${flags.length ? "flagged" : ""}">
    ${tags ? `<p class="section-tags">${tags}</p>` : ""}
    <h2>${esc(sec.title)}</h2>${flagNotes(flags)}${intro}${body}${outro}${actionHtml}</section>`;
}

function renderGuide(id, stageSlug, anchor) {
  const g = GUIDES.find((x) => x.id === id);
  if (!g) return notFound("Guide");
  const d = destinations().find((x) => x.guide === g);

  // A guide is a standalone page. Its stage links filter this guide's own sections;
  // the stage wiki (#stage-...) is a separate view across all guides.
  const view = stageBySlug(stageSlug) || null;   // null = whole guide
  const numbered = g.sections.map((sec, index) => ({ sec, index, stage: inferStage(sec) }));
  const hasCourses = !!(g.courses && g.courses.length);
  const count = (s) => numbered.filter((x) => x.stage === s).length + (s === COURSES_STAGE && hasCourses ? 1 : 0);
  const stageHref = (s) => `#guide-${g.id}/${slug(s)}`;

  const coursesHtml = !hasCourses ? "" : `
    <section id="courses">${view ? "" : `<p class="section-tags"><a class="tag" href="${stageHref(COURSES_STAGE)}">${COURSES_STAGE}</a></p>`}
      <h2>Courses and how they transfer</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Code</th><th>Course</th><th>Credits</th><th>ECTS</th><th>Counts as at home</th></tr></thead>
        <tbody>${g.courses.map((c) => `
          <tr><td>${esc(c.code)}</td><td>${esc(c.host)}</td>
          <td>${c.credits ?? "?"}</td><td>${c.credits ? c.credits * 2 : "?"}</td>
          <td>${esc(c.home)}</td></tr>`).join("")}</tbody>
      </table></div>
      ${g.coursesNote ? `<p class="hint">${item(g.coursesNote)}</p>` : ""}
      <p class="hint"><a href="#matcher">Match host courses against your own electives</a>.</p>
    </section>`;

  let content, pager = "";
  if (!view) {
    // Whole guide: the author's order, with the course table where coursesAfter puts it
    const parts = numbered.map((x) => renderSection(g, x.sec, x.index, { showStage: true }));
    if (hasCourses) parts.splice(Math.min(g.coursesAfter ?? parts.length, parts.length), 0, coursesHtml);
    content = parts.join("");
  } else {
    const inStage = numbered.filter((x) => x.stage === view);
    const withCourses = view === COURSES_STAGE && hasCourses;
    const pos = EXCHANGE_STAGES.indexOf(view);
    const toc = inStage.length + (withCourses ? 1 : 0) > 2 ? `
      <nav class="toc" aria-label="In this stage"><p class="hint">In this stage</p><ol>
        ${inStage.map((x) => `<li><a href="${stageHref(view)}/sec-${x.index}">${esc(x.sec.title)}</a></li>`).join("")}
        ${withCourses ? `<li><a href="${stageHref(view)}/courses">Courses and how they transfer</a></li>` : ""}
      </ol></nav>` : "";
    content = `<p class="stage-kicker">Stage ${pos + 1} of ${EXCHANGE_STAGES.length}: <strong>${esc(view)}</strong></p>`
      + (count(view)
        ? toc + inStage.map((x) => renderSection(g, x.sec, x.index)).join("") + (withCourses ? coursesHtml : "")
        : `<div class="empty"><p>This guide has nothing on this stage yet. Check the host university's official instructions and your international office.</p>
            <p><a href="#share/${esc(g.id)}/${slug(view)}">Know something about this stage? Add it to the guide</a>.</p></div>`);
    const prev = EXCHANGE_STAGES.slice(0, pos).reverse().find(count);
    const next = EXCHANGE_STAGES.slice(pos + 1).find(count);
    pager = `<nav class="stage-pager" aria-label="Previous and next stage">
      ${prev ? `<a class="prev" href="${stageHref(prev)}"><span class="hint">← Previous stage</span>${esc(prev)}</a>` : "<span></span>"}
      ${next ? `<a class="next" href="${stageHref(next)}"><span class="hint">Next stage →</span>${esc(next)}</a>` : `<a class="next" href="#guide-${g.id}"><span class="hint">Done?</span>Back to the whole guide</a>`}
    </nav>`;
  }

  const stageNav = `<nav class="stage-nav" id="guide-stages" aria-label="Stages in this guide">
    <a class="stage-link ${!view ? "active" : ""}" href="#guide-${g.id}" ${!view ? 'aria-current="page"' : ""}>
      <span>Whole guide</span><span class="count">${plural(g.sections.length + (hasCourses ? 1 : 0), "section")}</span></a>
    ${EXCHANGE_STAGES.map((s) => {
      const n = count(s);
      return `<a class="stage-link ${view === s ? "active" : ""} ${n ? "" : "is-empty"}" href="${stageHref(s)}" ${view === s ? 'aria-current="page"' : ""}>
        <span>${esc(s)}</span><span class="count">${n ? plural(n, "section") : "Nothing yet"}</span></a>`;
    }).join("")}
  </nav>`;

  const own = g.sections.filter((s) => !s.added).length;
  const stale = g.sections.filter((s) => sectionStatus(g, s).stale).length;
  const flagCount = openFlags((f) => f.guide === g.id).length;
  const qualityLine = `<p class="quality-line">
    ${g.updated ? `<span>Last updated ${esc(fmtDate(g.updated))}</span>` : ""}
    <span>${own} of ${g.sections.length} sections from the author's own exchange</span>
    ${stale ? `<span class="warn">${plural(stale, "section")} last checked over a year ago</span>` : ""}
    ${flagCount ? `<a class="warn" href="#about/flags">${plural(flagCount, "open flag")}</a>` : ""}
    <a href="#about">How this wiki is maintained</a></p>`;

  const others = destinations().filter((x) => x.country === d.country && x !== d);
  const opps = opportunitiesFor(d.country);
  const related = `<aside class="related"><h2>Related</h2><ul>
    ${d.report ? `<li><a href="${reportHref(d.report)}">${plural(d.report.report_count, "AU travel report")} about ${esc(g.name)}, summarised</a></li>` : ""}
    ${others.length ? `<li>Also in ${esc(d.country)}: ${others.map((o) => `<a href="${o.href}">${esc(o.name)}</a>`).join(", ")}</li>` : ""}
    <li><a href="#country-${slug(d.country)}">Everything about ${esc(d.country)}</a></li>
    ${opps.length ? `<li>Opportunities mentioning ${esc(d.country)}: <ul>${opps.slice(0, 3).map(oppLink).join("")}</ul></li>` : ""}
    ${hasCourses ? `<li><a href="#matcher">Match host courses against your own electives</a></li>` : ""}
    ${d.isCamp ? `<li><a href="#camps">Other camps and summer schools</a></li>` : `<li><a href="#plan/dest-${esc(d.id)}">Plan my exchange to ${esc(g.name)}</a></li>`}
    <li><a href="#share/${esc(g.id)}">Went here too? Add to this guide</a></li>
  </ul></aside>`;

  app.innerHTML = `
    ${crumbs(d.isCamp ? [["#camps", "Camps"]] : [["#exchanges", "Exchanges"], [`#country-${slug(d.country)}`, d.country]], g.name)}
    <article class="guide">
      <div class="guide-head">
        ${badge(g, true)}
        <div><h1>${esc(g.name)}</h1><p class="lede">${esc(g.kind || "Exchange")}<br>${esc(g.city)}</p></div>
      </div>
      <p class="byline">Written by ${esc(g.author)}</p>
      ${qualityLine}
      <p>${esc(g.summary)}</p>
      ${g.facts && g.facts.length ? `<dl class="facts">${g.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      ${stageNav}
      <div class="stage-content">${content}</div>
      ${pager}
      ${related}
      <p class="feedback"><a href="${FEEDBACK_URL}" target="_blank" rel="noopener">Was this guide useful? Tell us in 1 minute.</a></p>
    </article>`;

  fixMissingLogos();
  app.querySelectorAll(".checklist input").forEach((box) => box.addEventListener("change", () => {
    const v = loadChecks(g.id); v[box.dataset.key] = box.checked; saveChecks(g.id, v);
  }));
  // On phones the stage links scroll sideways: bring the current one into view
  const stages = document.getElementById("guide-stages");
  const active = stages.querySelector(".active");
  if (active && stages.scrollWidth > stages.clientWidth) stages.scrollLeft = active.offsetLeft - stages.offsetLeft - 16;
  // Switching stage inside the same guide keeps the stage links in view instead of jumping to the top
  if (!scrollToAnchor(anchor) && previousHash.split("/")[0] === "guide-" + g.id) {
    document.getElementById("guide-stages").scrollIntoView({ block: "start" });
  }
}

// ---------- Plan my exchange ----------
const PLAN_KEY = "exchange-plan";
const SCOPE_LABELS = {
  home: "Set by your home university",
  host: "Varies by university",
  destination: "Varies by country",
};
const SHORT_MONTHS = MONTHS.map((m) => m.slice(0, 3));
function loadPlan() {
  try { return { done: {}, custom: [], ...JSON.parse(localStorage.getItem(PLAN_KEY)) }; } catch { return { done: {}, custom: [] }; }
}
function savePlan(p) { try { localStorage.setItem(PLAN_KEY, JSON.stringify(p)); } catch {} }

// ---- What the travel reports say, per stage ----
// Problem categories from research/codebook.md, placed in the stage of the plan they belong to
const CATEGORY_INFO = {
  choosing: ["Choosing a university", "Decide"],
  application: ["Application process", "Apply at home university"],
  deadlines: ["Deadlines and timing", "Apply at home university"],
  documents: ["Documents and paperwork", "Apply to host university"],
  "host-contact": ["Slow answers from the host", "Apply to host university"],
  "english-test": ["Language test", "Apply to host university"],
  preapproval: ["Course pre-approval", "Courses and pre-approval"],
  registration: ["Course registration", "Courses and pre-approval"],
  "course-level": ["Course level and workload", "Courses and pre-approval"],
  teaching: ["Teaching and exam format", "Courses and pre-approval"],
  funding: ["Grants and funding", "Money"],
  money: ["Cost of living", "Money"],
  visa: ["Visa and residence permit", "Visa, insurance and moving"],
  admin: ["Local admin and bureaucracy", "Visa, insurance and moving"],
  health: ["Health and insurance", "Visa, insurance and moving"],
  arrival: ["Arrival and orientation", "Visa, insurance and moving"],
  language: ["Language barrier", "Visa, insurance and moving"],
  location: ["Location and transport", "Visa, insurance and moving"],
  safety: ["Safety", "Visa, insurance and moving"],
  social: ["Social life", "Visa, insurance and moving"],
  housing: ["Housing", "Housing"],
  transcript: ["Transcript", "Coming home"],
  recognition: ["Credit recognition", "Coming home"],
  grades: ["Grade conversion", "Coming home"],
  "exam-timing": ["Exams after the stay", "Coming home"],
};
const LIVING_THERE = ["language", "location", "safety", "social"];
const SEVERITY_RANK = { blocked: 2, costly: 1, minor: 0 };
// Which problems the reports mention in one stage: how many reports per category, worst cases first
function stageProblems(unis, stage) {
  const byCat = {};
  unis.forEach((r) => mergedProblems(r).forEach((p) => {
    const info = CATEGORY_INFO[p.category];
    if (!info || info[1] !== stage) return;
    const c = byCat[p.category] ||= { category: p.category, label: info[0], reports: new Set(), serious: 0, examples: [] };
    c.reports.add(r.name + "#" + p.report);
    if (p.severity !== "minor") c.serious++;
    c.examples.push({ ...p, uni: r.name });
  }));
  return Object.values(byCat)
    .map((c) => ({ ...c, count: c.reports.size, base: categoryBase(unis, c.category), auOnly: HOME_SIDE.has(c.category),
      examples: c.examples.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]) }))
    .sort((a, b) => b.count - a.count || b.serious - a.serious);
}
function reportInsight(dest, stage) {
  const r = dest && dest.report;
  const unis = r ? [r] : reportUnis();
  const total = allReports(unis);
  if (!total) return "";
  const all = stageProblems(unis, stage);
  // The moving stage also holds problems from living there; show those under their own heading
  const living = (c) => LIVING_THERE.includes(c.category);
  const cats = stage === "Visa, insurance and moving"
    ? [...all.filter((c) => !living(c)).slice(0, 3), ...all.filter(living).slice(0, 3)]
    : all.slice(0, r ? 4 : 3);
  const groups = stage === "Visa, insurance and moving"
    ? [["Moving there", cats.filter((c) => !living(c))], ["Once you're there", cats.filter(living)]]
    : [["", cats]];
  const extra = !r ? "" :
    stage === "Decide" ? `<p>${esc(r.summary)}</p>${r.recommend_total ? `<p class="hint">${r.recommend_yes} of ${r.recommend_total} would recommend it.</p>` : ""}`
    : stage === "Housing" && r.housing.length ? `<ul class="insight-housing">${r.housing.slice(0, 3).map((h) =>
        `<li>${esc([h.type, h.monthly_cost].filter(Boolean).join(", "))}${h.tip ? `<br><span class="hint">${esc(h.tip)}</span>` : ""}</li>`).join("")}</ul>
        ${r.housing.length > 3 ? `<p class="hint"><a href="${reportHref(r)}/housing">All ${r.housing.length} housing reports</a></p>` : ""}`
    : stage === COURSES_STAGE && r.courses.length ? `<p><a href="${reportHref(r)}/courses">${plural(r.courses.length, "course")} students took, and what they counted as</a></p>`
    : "";
  return `<div class="report-insight">
    <p class="insight-head"><strong>${r ? `What ${plural(total, "travel report")} about ${esc(r.name)} say` : `Across all ${total} travel reports`}</strong>
      ${r ? `<a href="${reportHref(r)}">Read the summary</a>` : ""}</p>
    ${extra}
    ${!cats.length ? `<p class="hint">No problems reported at this stage${r ? ` in the ${plural(total, "report")}` : ""}.</p>`
      : groups.map(([heading, list]) => list.length ? `${heading ? `<p class="insight-sub">${heading}</p>` : ""}<ul class="insight-list">${list.map((c) => `<li>
        <strong>${esc(c.label)}</strong>: ${r ? `${c.count} of ${c.base} reports` : `${c.count} of ${c.base} reports (${Math.round((c.count / c.base) * 100)}%)`}${c.auOnly && c.base !== total ? " <span class=\"hint\">(AU reports)</span>" : ""}
        ${c.serious ? `<span class="tag tag-urgent">${c.serious} costly or blocking</span>` : ""}
        <br><span class="hint">“${esc(c.examples[0].text)}”${r ? "" : ` (${esc(c.examples[0].uni)})`}</span></li>`).join("")}</ul>` : "").join("")}
  </div>`;
}

// All tasks for this plan: the general list and the student's own tasks
function planTasks(plan, dest) {
  const start = plan.year && plan.month !== undefined && plan.month !== "" ? new Date(+plan.year, +plan.month, 1) : null;
  const dueOf = (months) => start && months !== undefined ? new Date(start.getFullYear(), start.getMonth() - months, 1) : null;
  const tasks = (typeof PLAN_TASKS !== "undefined" ? PLAN_TASKS : []).map((t) => ({
    ...t, due: dueOf(t.months), source: "plan",
    link: t.link === "{guide}" ? (dest ? dest.href : "#exchanges") : t.link,
  }));
  (plan.custom || []).forEach((c) => tasks.push({
    ...c, source: "custom", due: c.due ? new Date(c.due + "T00:00") : null,
  }));
  return tasks;
}
const fmtMonth = (d) => `${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
function dueState(t, done) {
  if (done || !t.due) return "";
  const months = (t.due - new Date(new Date().getFullYear(), new Date().getMonth(), 1)) / (30.44 * 864e5);
  return months < 0 ? "overdue" : months < 3 ? "soon" : "";
}

function renderPlan(arg) {
  const plan = loadPlan();
  if (arg && arg.startsWith("dest-")) { plan.destination = arg.slice(5); savePlan(plan); }
  const all = exchanges();   // camps don't follow the semester stages
  const dest = all.find((d) => d.id === plan.destination) || null;
  const tasks = planTasks(plan, dest);
  const countries = [...new Set(all.map((d) => d.country))];
  const isDone = (t) => !!plan.done[t.id];
  const doneCount = tasks.filter(isDone).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const hasStart = tasks.some((t) => t.due && t.source === "plan");
  const thisYear = new Date().getFullYear();

  // Up next: overdue and dated tasks first, then the first open task of each stage without a date
  const open = tasks.filter((t) => !isDone(t));
  const dated = open.filter((t) => t.due).sort((a, b) => a.due - b.due);
  const undated = EXCHANGE_STAGES.map((s) => open.find((t) => t.stage === s && !t.due)).filter(Boolean);
  const upNext = [...dated, ...undated].slice(0, 5);

  const taskTags = (t) => [
    t.source === "custom" ? `<span class="tag">Your task</span>` : "",
    SCOPE_LABELS[t.scope] ? `<span class="tag tag-added">${esc(SCOPE_LABELS[t.scope])}</span>` : "",
  ].join("");
  const timing = (t) => {
    if (t.source === "custom") return t.due ? `Your date: ${esc(fmtDate(t.dueText))}` : "";
    if (t.months !== undefined) {
      const rel = t.months >= 0 ? `about ${plural(t.months, "month")} before the semester starts` : `about ${plural(-t.months, "month")} after it starts`;
      return `${t.due ? `<strong>Around ${fmtMonth(t.due)}</strong> · ` : ""}Example timing: ${rel}`;
    }
    return t.when ? `No fixed date: ${esc(t.when.charAt(0).toLowerCase() + t.when.slice(1))}` : "";
  };
  const taskItem = (t) => {
    const state = dueState(t, isDone(t));
    return `<li class="plan-task ${state}">
      <label><input type="checkbox" data-task="${esc(t.id)}" ${isDone(t) ? "checked" : ""}>
        <span>${esc(t.text)}${t.url ? ` ${link(t.url, "Link")}` : ""}</span></label>
      <div class="plan-meta">
        ${state === "overdue" ? `<span class="tag tag-urgent">${t.source === "custom" ? "Overdue" : "Past the suggested date"}</span>`
          : state === "soon" ? `<span class="tag tag-strong">Coming up</span>` : ""}
        ${taskTags(t)}
        <span class="hint">${timing(t)}${isDone(t) ? ` · done ${esc(fmtDate(plan.done[t.id]))}` : ""}</span>
      </div>
      ${t.note ? `<p class="hint plan-note">${esc(t.note)}</p>` : ""}
      ${t.link || t.source === "custom" ? `<p class="plan-links">
        ${t.link ? `<a href="${esc(t.link)}">More on this</a>` : ""}
        ${t.source === "custom" ? `<button type="button" class="link-button" data-remove="${esc(t.id)}">Remove</button>` : ""}</p>` : ""}
    </li>`;
  };

  app.innerHTML = `
    <h1>Plan my exchange</h1>
    <p class="lede">A checklist for the eight stages of an exchange. Tick tasks off as you go.
      Your plan is saved in this browser only, so it stays private and won't follow you to another device.</p>

    <fieldset class="profile plan-setup"><legend>Your exchange</legend>
      <div class="two-col">
        <div><label for="plan-dest">University <span class="hint">optional</span></label>
          <select id="plan-dest"><option value="">Not decided yet</option>
            ${countries.map((c) => `<optgroup label="${esc(c)}">${all.filter((d) => d.country === c).map((d) =>
              `<option value="${esc(d.id)}" ${dest === d ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</optgroup>`).join("")}
          </select></div>
        <div><span class="label">Semester starts <span class="hint">for suggested dates</span></span>
          <div class="plan-start">
            <label class="visually-hidden" for="plan-month">Month</label>
            <select id="plan-month"><option value="">Month</option>
              ${MONTHS.map((m, i) => `<option value="${i}" ${String(plan.month) === String(i) ? "selected" : ""}>${m}</option>`).join("")}</select>
            <label class="visually-hidden" for="plan-year">Year</label>
            <select id="plan-year"><option value="">Year</option>
              ${[0, 1, 2, 3].map((n) => thisYear - 1 + n).map((y) => `<option ${String(plan.year) === String(y) ? "selected" : ""}>${y}</option>`).join("")}</select>
          </div></div>
      </div>
      <p class="hint">${dest && dest.report
        ? `Each stage shows what ${plural(allCount(dest.report), "travel report")} about ${esc(dest.name)} say${semesterRange(dest.report) ? ` (${esc(semesterRange(dest.report))})` : ""}.`
        : dest ? `There are no travel reports about ${esc(dest.name)} yet, so each stage shows what all AU travel reports say.`
        : `Each stage shows what AU travel reports say. Choose a university to see its own reports.`}
        ${dest && dest.guide ? ` A student has also written <a href="#guide-${dest.guide.id}">a guide for ${esc(dest.name)}</a>.` : ""}</p>
    </fieldset>

    <div class="callout plan-timing">
      <p><strong>About the dates.</strong> Suggested dates come from a real exchange:
        <a href="${esc(PLAN_TIMING_SOURCE.href)}">${esc(PLAN_TIMING_SOURCE.label)}</a>. They show the order and rough lead time, not your deadlines.
        Tasks without a reliable date say “no fixed date”.</p>
      <p>Labels show who sets the real deadline:
        <span class="tag tag-added">${SCOPE_LABELS.home}</span> <span class="tag tag-added">${SCOPE_LABELS.host}</span> <span class="tag tag-added">${SCOPE_LABELS.destination}</span>.
        Always check those with your international office, the host university or the embassy.</p>
    </div>

    <section class="plan-progress" aria-label="Progress">
      <p><strong>${doneCount} of ${tasks.length} tasks done</strong> <span class="hint">${pct}%</span></p>
      <div class="bar"><span style="width:${pct}%"></span></div>
      <nav class="stage-nav plan-stages" aria-label="Stages">
        ${EXCHANGE_STAGES.map((s) => {
          const st = tasks.filter((t) => t.stage === s);
          const d = st.filter(isDone).length;
          return `<a class="stage-link ${st.length && d === st.length ? "active" : ""}" href="#plan/${slug(s)}">
            <span>${esc(s)}</span><span class="count">${d} of ${st.length} done</span></a>`;
        }).join("")}
      </nav>
    </section>

    <section class="up-next"><h2>Up next</h2>
      ${!hasStart ? `<p class="hint">Choose when your semester starts to see suggested dates.</p>` : ""}
      ${upNext.length ? `<ol class="plan-list">${upNext.map(taskItem).join("")}</ol>` : `<p class="empty">Everything is done. Have a great exchange!</p>`}
    </section>

    ${EXCHANGE_STAGES.map((s, i) => {
      const st = tasks.filter((t) => t.stage === s);
      st.sort((a, b) => (a.due ? 0 : 1) - (b.due ? 0 : 1) || (a.due && b.due ? a.due - b.due : 0));   // dated first, by date
      const stageLink = dest && dest.guide ? `<a href="#guide-${dest.guide.id}/${slug(s)}">${esc(s)} in the ${esc(dest.name)} guide</a>` : "";
      return `<section class="plan-stage" id="${slug(s)}">
        <h2><span class="hint">Stage ${i + 1}</span> ${esc(s)}</h2>
        ${reportInsight(dest, s)}
        <ol class="plan-list">${st.map(taskItem).join("")}</ol>
        ${stageLink ? `<p class="hint">Also see: ${stageLink}</p>` : ""}
      </section>`;
    }).join("")}

    <section class="plan-add"><h2>Add your own task</h2>
      <form id="plan-add-form" class="profile">
        <label for="plan-add-text">Task</label><input type="text" id="plan-add-text" placeholder="e.g. Ask my coordinator about the learning agreement">
        <div class="two-col">
          <div><label for="plan-add-stage">Stage</label><select id="plan-add-stage">
            ${EXCHANGE_STAGES.map((s) => `<option>${esc(s)}</option>`).join("")}</select></div>
          <div><label for="plan-add-due">Deadline <span class="hint">optional</span></label><input type="date" id="plan-add-due"></div>
        </div>
        <button type="submit">Add task</button>
        <p id="plan-add-status" class="hint" aria-live="polite"></p>
      </form>
    </section>

    <p class="plan-reset"><button type="button" id="plan-reset" class="secondary">Start over</button>
      <span class="hint">Clears ticked tasks, your own tasks and your choices.</span></p>`;

  const update = (change) => { const p = loadPlan(); change(p); savePlan(p); renderPlan(); };
  document.getElementById("plan-dest").addEventListener("change", (e) => update((p) => { p.destination = e.target.value; }));
  document.getElementById("plan-month").addEventListener("change", (e) => update((p) => { p.month = e.target.value; }));
  document.getElementById("plan-year").addEventListener("change", (e) => update((p) => { p.year = e.target.value; }));
  app.querySelectorAll("input[data-task]").forEach((box) => box.addEventListener("change", () => {
    const y = window.scrollY;
    update((p) => { if (box.checked) p.done[box.dataset.task] = today(); else delete p.done[box.dataset.task]; });
    window.scrollTo(0, y);
  }));
  app.querySelectorAll("[data-remove]").forEach((btn) => btn.addEventListener("click", () => {
    const y = window.scrollY;
    update((p) => { p.custom = p.custom.filter((c) => c.id !== btn.dataset.remove); delete p.done[btn.dataset.remove]; });
    window.scrollTo(0, y);
  }));
  document.getElementById("plan-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = val("plan-add-text");
    if (!text) { document.getElementById("plan-add-status").textContent = "Write the task first."; return; }
    const due = val("plan-add-due");
    const y = window.scrollY;
    update((p) => { p.custom = [...(p.custom || []), { id: "c-" + Date.now(), text, stage: val("plan-add-stage"), due, dueText: due }]; });
    window.scrollTo(0, y);
  });
  document.getElementById("plan-reset").addEventListener("click", () => {
    if (!confirm("Start over? This clears your whole plan in this browser.")) return;
    try { localStorage.removeItem(PLAN_KEY); } catch {}
    renderPlan();
  });
  if (arg && !arg.startsWith("dest-")) scrollToAnchor(arg);
}

// ---------- Coming soon: planned AI features (nothing here uses AI) ----------
// How many reports mention each problem category, across all universities
function categoryCounts() {
  const counts = {};
  const unis = reportUnis();
  unis.forEach((r) => mergedProblems(r).forEach((p) => {
    (counts[p.category] ||= new Set()).add(r.name + "#" + p.report);
  }));
  return Object.entries(counts).map(([category, s]) => ({ category, label: (CATEGORY_INFO[category] || [category])[0], count: s.size,
    base: categoryBase(unis, category) }))
    .sort((a, b) => b.count - a.count);
}

// The demo chat: every answer is written here in advance, filled in with numbers from data/reports.js
function chatAnswers() {
  const unis = reportUnis();
  const total = allReports(unis);
  const pct = (c) => Math.round((c.count / (c.base || total)) * 100);
  const cat = (c) => categoryCounts().find((x) => x.category === c) || { count: 0, base: total };
  const top = categoryCounts().slice(0, 3);
  const loved = unis.filter((u) => u.report_count >= 5 && u.recommend_total)
    .sort((a, b) => b.recommend_yes / b.recommend_total - a.recommend_yes / a.recommend_total || b.report_count - a.report_count).slice(0, 5);
  const courses = unis.reduce((n, u) => n + u.courses.length, 0);
  return {
    start: {
      q: "How early should I start?",
      a: `<p>Earlier than you think. In the one exchange we have exact dates for, the application at home went in
          <strong>about 17 months</strong> before the semester started, and the host application about 6 months before.</p>
          <p>Your own deadlines are set by your home university and the host, so check them there.</p>
          <p><a href="#plan">Open Plan my exchange</a> to see every step with suggested dates.</p>`,
      next: ["problems", "courses", "reliable"],
    },
    problems: {
      q: "What goes wrong most often?",
      a: `<p>Across all ${total} travel reports (AU students and students from other universities), the problems mentioned most are:</p>
          <ul>${top.map((c) => `<li><strong>${esc(c.label)}</strong>: ${c.count} of ${c.base} reports (${pct(c)}%)</li>`).join("")}</ul>
          <p>Each university page shows what went wrong there, stage by stage.</p>`,
      next: ["housing", "visa", "recommend"],
    },
    recommend: {
      q: "Which universities do students recommend most?",
      a: `<p>Among universities with at least 5 travel reports, these have the highest share of students who would recommend them:</p>
          <ul>${loved.map((u) => `<li><a href="${reportHref(u)}">${esc(u.name)}</a> (${esc(u.country)}): ${u.recommend_yes} of ${u.recommend_total}</li>`).join("")}</ul>
          <p>A high score doesn't mean it fits you. Read what students said about courses and costs too.</p>`,
      next: ["problems", "courses", "start"],
    },
    housing: {
      q: "How do I find housing?",
      a: `<p>Housing problems come up in <strong>${cat("housing").count} of ${cat("housing").base} reports (${pct(cat("housing"))}%)</strong>,
          ${top[0] && top[0].category === "housing" ? "more than any other problem" : "one of the most common problems"}:
          for example high rent, living far from campus, or leases that couldn't be ended early.</p>
          <p>Every university page lists where students lived and what they paid. Search “housing” on the
          <a href="#exchanges">Exchanges page</a> to compare.</p>`,
      next: ["visa", "money", "start"],
    },
    visa: {
      q: "Do I need a visa?",
      a: `<p>It depends on the country and your citizenship, so the embassy or the host university is the only reliable answer.</p>
          <p>Visa trouble shows up in <strong>${cat("visa").count} reports</strong>: late documents from the host, embassy visits and health checks.
          Start as soon as the host sends the documents.</p>
          <p>The “Visa, insurance and moving” stage in <a href="#plan/visa-insurance-and-moving">Plan my exchange</a> shows what students ran into.</p>`,
      next: ["start", "money", "reliable"],
    },
    money: {
      q: "How do I pay for it?",
      a: `<p>Look for grants early. In the example exchange, the student started 5 months before and wished they had started sooner.</p>
          <p>Grants and funding come up in ${cat("funding").count} reports, and cost of living in ${cat("money").count}.
          University pages show what students paid per month.</p>
          <p><a href="#finder">Find opportunities</a> lists funded programmes.</p>`,
      next: ["housing", "camps", "start"],
    },
    courses: {
      q: "Will my courses be recognised?",
      a: `<p>Get courses pre-approved at home before you go, and get more approved than you need. Course lists change.</p>
          <p>The travel reports name <strong>${courses} courses</strong> and what they counted as.
          <a href="#reports">Search them</a>, or try the <a href="#matcher">course matcher</a>.</p>`,
      next: ["problems", "start", "reliable"],
    },
    camps: {
      q: "What's the difference between an exchange and a camp?",
      a: `<p>An exchange is a full semester at a partner university, usually with credits that count at home.
          A camp or summer school lasts days or weeks, has its own application, and usually gives no credits.</p>
          <p>See <a href="#camps">Camps and summer schools</a>.</p>`,
      next: ["money", "start"],
    },
    reliable: {
      q: "Can I trust this information?",
      a: `<p>Travel report pages are AI summaries of what AU students wrote. No student has checked them, and they can be wrong.
          Student guides are written from the author's own exchange. Every page says where it comes from and when it was last checked.</p>
          <p>Read <a href="#about">How this wiki is maintained</a>, and always confirm deadlines with your international office.</p>`,
      next: ["problems", "start"],
    },
  };
}
const CHAT_START = ["start", "problems", "recommend", "housing", "visa", "courses", "camps", "reliable"];

function renderSoon() {
  const answers = chatAnswers();
  app.innerHTML = `
    <div class="hero">
      <h1>Coming soon</h1>
      <p class="lede">Two features we're planning. Neither exists yet, and nothing on this page uses AI.</p>
    </div>

    <div class="soon-grid">
      <article class="soon-card">
        <p><span class="tag tag-urgent">Planned · not available yet</span></p>
        <h2>AI Wiki Editor</h2>
        <p>A tool for the people who maintain the wiki. It would help them:</p>
        <ul>
          <li>sort new information into the right university and stage</li>
          <li>spot sections that may be out of date or that conflict with the travel reports</li>
          <li>review student suggestions, confirmations and flags faster</li>
        </ul>
        <p class="hint">A person would still decide every change. Today, maintainers do all of this by hand:
          see <a href="#about">How this wiki is maintained</a>.</p>
      </article>

      <article class="soon-card">
        <p><span class="tag tag-urgent">Planned · not available yet</span></p>
        <h2>Ask Exchange Helper</h2>
        <p>An assistant that would answer your exchange questions and point you to the right travel reports, guides and stages.</p>
        <p class="hint">Below is a demo of how it could feel. It has a fixed set of questions with pre-written answers.
          You can't type, and it doesn't use AI.</p>
      </article>
    </div>

    <section class="chat-demo" aria-labelledby="chat-title">
      <div class="chat-head">
        <h2 id="chat-title">Ask Exchange Helper</h2>
        <span class="tag">Demo: pre-written answers, not AI</span>
      </div>
      <div class="chat-log" id="chat-log" aria-live="polite">
        <div class="bubble bot"><p>Hi! I'm a demo of Ask Exchange Helper. Pick a question below.
          The numbers in my answers come from the ${allReports(reportUnis())} travel reports on this site, by AU students and students from other universities.</p></div>
      </div>
      <div class="chat-options" id="chat-options" role="group" aria-label="Questions you can ask"></div>
    </section>`;

  const log = document.getElementById("chat-log");
  const options = document.getElementById("chat-options");
  const showOptions = (keys, restart) => {
    options.innerHTML = keys.map((k) => `<button type="button" class="chat-choice" data-q="${k}">${esc(answers[k].q)}</button>`).join("")
      + (restart ? `<button type="button" class="chat-choice secondary" data-restart>See all questions</button>` : "");
  };
  options.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.hasAttribute("data-restart")) { showOptions(CHAT_START, false); return; }
    const a = answers[btn.dataset.q];
    log.insertAdjacentHTML("beforeend", `<div class="bubble you"><p>${esc(a.q)}</p></div><div class="bubble bot">${a.a}</div>`);
    log.scrollTop = log.scrollHeight;
    showOptions(a.next, true);
  });
  showOptions(CHAT_START, false);
}

// ---------- How this wiki is maintained ----------
function renderAbout(anchor) {
  const open = openFlags(() => true);
  const resolved = allFlags().filter((f) => f.status === "resolved");
  const whereLabel = (f) => f.university ? `${f.university} · travel reports` : `${(GUIDES.find((g) => g.id === f.guide) || {}).name || f.guide} · ${f.section}`;
  const flagItem = (f) => `<li><a href="${flagHref(f)}">${esc(whereLabel(f))}</a>
    <span class="hint">${esc(FLAG_TYPES[f.type] || "Needs checking")} · reported ${esc(fmtDate(f.reported))}</span>
    <p>${esc(f.note)}</p>${f.resolution ? `<p class="hint">Resolved: ${esc(f.resolution)}</p>` : ""}</li>`;
  const stale = GUIDES.flatMap((g) => g.sections.map((s, i) => ({ g, s, i })))
    .filter(({ g, s }) => sectionStatus(g, s).stale);

  app.innerHTML = `
    <h1>How this wiki is maintained</h1>
    <p class="lede">Everything here comes from students or from AU's travel reports, not from universities.
      This page explains where each piece of information comes from, how current it is, and how to fix it when it's wrong.</p>

    <section id="sources"><h2>Where the information comes from</h2>
      <ul>
        <li><strong>Student guides</strong> are written by a student from their own exchange, with the semester they went.</li>
        <li><strong>Sections added from other sources</strong> come from official pages, like a university's course rules or a ministry's visa page.
          They link to that source and stay marked until a student who went confirms them.</li>
        <li><strong>Travel report pages</strong> are AI summaries of the reports AU students file in MoveON.
          No student has checked them, and they can be wrong. Each page says how many reports and which semesters it covers.</li>
        <li><strong>Students from other universities</strong>: public travel reports by outgoing students of the University of Bergen,
          IT University of Copenhagen, TU Wien and Freie Universität Berlin. We collect only sites that allow it, sort the problems into the same
          categories as AU's reports, write them in our own words and link to every original. We never copy their text, names or photos.</li>
        <li><strong>Erasmus+ numbers</strong> come from the European Commission's open Erasmus+ mobility data (CC BY 4.0), via the Mobi-Twin project.</li>
      </ul>
    </section>

    <section id="labels"><h2>What the labels mean</h2>
      <dl class="label-list">
        <div><dt><span class="tag tag-strong">Checked by a student</span></dt><dd>Written by the guide's author from their own exchange.</dd></div>
        <div><dt><span class="tag tag-added">Added from other sources · not yet confirmed by a student</span></dt><dd>Taken from an official or other source. Check the linked source yourself.</dd></div>
        <div><dt><span class="tag tag-strong">Confirmed by 1 more student</span></dt><dd>Another student who went later said it's still right. Hover the label to see who and when.</dd></div>
        <div><dt><span class="tag">Checked March 2027</span></dt><dd>When someone last checked the section against its source.</dd></div>
        <div><dt><span class="tag">Updated 27 November 2026</span></dt><dd>Not checked separately yet, so this is when the guide was last edited.</dd></div>
        <div><dt><span class="tag tag-urgent">Checked October 2025 · over a year ago</span></dt><dd>Not checked or updated for more than ${STALE_MONTHS} months. Confirm it before you rely on it.</dd></div>
        <div><dt><span class="tag tag-urgent">Flagged</span></dt><dd>Someone reported that it may be outdated, conflicting or wrong. A maintainer is checking it.</dd></div>
      </dl>
    </section>

    <section id="contribute"><h2>How to help</h2>
      <p>Every guide section has these links at the bottom:</p>
      <ul>
        <li><strong>Suggest an edit</strong>: tell us what should change. A link to an official source helps.</li>
        <li><strong>Confirm it's still right</strong>: if you went later and it matched your experience. This adds a “Confirmed by” label.</li>
        <li><strong>Flag outdated or conflicting information</strong>: when something has changed, or two sources disagree.</li>
      </ul>
      <p>Each one opens your email app with everything filled in. To add a whole new stage or guide, <a href="#share">write a guide</a>.</p>
    </section>

    <section id="process"><h2>What happens next</h2>
      <ol>
        <li>A maintainer reads every suggestion, confirmation and flag.</li>
        <li>For a flag, they add it to the site straight away, so other students see the warning while it's being checked.</li>
        <li>They check the source: an official page, the original travel reports, or the student who wrote the section.</li>
        <li>They update the section and its “Checked” date, or add the confirmation. Then they mark the flag as resolved, with a note on what changed.</li>
        <li>Sections not checked for ${STALE_MONTHS} months are marked automatically, so they get looked at again.</li>
      </ol>
      <p class="hint">We never publish names or contact details of other students. Guide authors choose how their name is shown.</p>
    </section>

    <section id="flags"><h2>Open flags</h2>
      ${open.length ? `<ul class="flag-list">${open.map(flagItem).join("")}</ul>` : `<p class="empty">No open flags right now.</p>`}
      ${resolved.length ? `<details><summary>${plural(resolved.length, "resolved flag")}</summary><ul class="flag-list">${resolved.map(flagItem).join("")}</ul></details>` : ""}
    </section>

    ${stale.length ? `<section id="stale"><h2>Due for a check</h2>
      <p>These sections were last checked more than ${STALE_MONTHS} months ago. If you've been there recently, confirm or correct them.</p>
      <ul>${stale.map(({ g, s, i }) => `<li><a href="#guide-${g.id}/${slug(inferStage(s))}/sec-${i}">${esc(g.name)} · ${esc(s.title)}</a>
        <span class="hint">checked ${esc(fmtDate(sectionStatus(g, s).checked))}</span></li>`).join("")}</ul></section>` : ""}

    <section id="maintainers"><h2>For maintainers</h2>
      <ul>
        <li>Guides are in <code>data/guides.js</code>. Set <code>updated</code> on the guide, <code>checked</code> on a section you've checked,
          and add confirmations to its <code>verifiedBy</code>.</li>
        <li>Flags are in <code>data/flags.js</code>. Flag emails include a ready-made entry to paste in. Set <code>status: "resolved"</code> and a
          <code>resolution</code> note when it's fixed, and keep the entry.</li>
        <li>Travel report pages are rebuilt from <code>research/work/</code> with <code>tools/build_research.py</code>, which also sets their date.</li>
        <li>Other universities' reports: see <code>README_SCRAPING.md</code> (<code>tools/scrapers/</code>, then <code>tools/build_external.py</code>).
          Erasmus+ numbers: <code>tools/erasmus_flows.py</code>.</li>
      </ul>
    </section>`;
  scrollToAnchor(anchor);
}

// ---------- Opportunity finder ----------
const PROFILE_KEY = "finder-profile";
function loadProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; } catch { return {}; }
}
function saveProfile(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch {} }

function daysUntil(iso) {
  if (!iso) return null;
  const d = new Date(iso + "T23:59:59");
  return isNaN(d) ? null : Math.ceil((d - new Date()) / 86400000);
}

function scoreItem(it, prof) {
  let score = 0; const why = [];
  const fields = prof.fields || [];
  (it.fields || []).forEach((f) => { if (fields.includes(f)) { score += 3; why.push(f); } });
  const text = [it.name, it.summary, it.eligibility, it.organiser, it.country, ...(it.fields || [])].join(" ").toLowerCase();
  (prof.keywords || "").toLowerCase().split(/[,\s]+/).filter((w) => w.length > 2).forEach((w) => {
    if (text.includes(w)) { score += 2; why.push(`“${w}”`); }
  });
  if (prof.level && (it.levels || []).some((l) => l === prof.level || l === "any")) score += 1;
  return { score, why };
}

function renderFinder() {
  const data = typeof OPPORTUNITIES !== "undefined" ? OPPORTUNITIES : { items: [], fields: [] };
  if (!data.items.length) {
    app.innerHTML = `
      <h1>Find opportunities that fit you</h1>
      <p class="lede">No opportunities loaded yet. Run <code>python tools/fetch_opportunities.py</code>
      to collect and summarise the latest exchange programmes, summer schools, internships and fellowships.</p>`;
    return;
  }
  const prof = loadProfile();
  app.innerHTML = `
    <h1>Find opportunities that fit you</h1>
    <p class="lede">${data.items.length} exchange programmes, summer schools, internships and fellowships,
    read and sorted by AI. Updated ${esc(data.updated || "")}. Always check the official site before applying.</p>

    <fieldset class="profile">
      <legend>What are you interested in?</legend>
      <div class="chips">${data.fields.map((f) => `
        <label class="chip"><input type="checkbox" value="${esc(f)}" ${(prof.fields || []).includes(f) ? "checked" : ""}> ${esc(f)}</label>`).join("")}
      </div>
      <div class="two-col">
        <div><label for="kw">Other keywords <span class="hint">e.g. Japan, brain, learning</span></label>
          <input type="text" id="kw" value="${esc(prof.keywords || "")}"></div>
        <div><label for="lvl">You are a</label>
          <select id="lvl">
            ${["", "bachelor", "master", "phd"].map((l) => `<option value="${l}" ${prof.level === l ? "selected" : ""}>${l ? l + " student" : "any level"}</option>`).join("")}
          </select></div>
      </div>
      <label class="inline"><input type="checkbox" id="funded" ${prof.funded ? "checked" : ""}> Only fully funded</label>
      <label class="inline"><input type="checkbox" id="open" ${prof.open !== false ? "checked" : ""}> Hide closed deadlines</label>
    </fieldset>
    <div id="finder-results" aria-live="polite"></div>`;

  const update = () => {
    const p = {
      fields: [...app.querySelectorAll(".chips input:checked")].map((c) => c.value),
      keywords: document.getElementById("kw").value,
      level: document.getElementById("lvl").value,
      funded: document.getElementById("funded").checked,
      open: document.getElementById("open").checked,
    };
    saveProfile(p);
    const personalised = p.fields.length || p.keywords.trim();
    let list = data.items.map((it) => ({ it, ...scoreItem(it, p), days: daysUntil(it.deadline) }))
      .filter((r) => !p.funded || r.it.funding === "fully funded")
      .filter((r) => !p.open || r.days === null || r.days >= 0)
      .filter((r) => !personalised || r.score > 0);
    const order = (d) => d === null ? 9999 : d < 0 ? 99999 - d : d;   // open soonest first, unknown next, closed last
    list.sort((a, b) => (b.score - a.score) || (order(a.days) - order(b.days)));

    document.getElementById("finder-results").innerHTML = !list.length
      ? `<p class="empty">Nothing matches yet. Tick more interests or remove a filter.</p>`
      : `<p class="hint">${list.length} match${list.length === 1 ? "" : "es"}${personalised ? ", best fit first" : ", soonest deadline first"}</p>
         <ol class="opps">${list.map(oppCard).join("")}</ol>`;
  };
  app.querySelectorAll(".profile input, .profile select").forEach((el) => el.addEventListener("input", update));
  update();
}

// The fetcher writes this when it couldn't summarise a listing; the buttons already say it
const PLACEHOLDER_SUMMARY = /^details are available on the original listing/i;

// Card for one opportunity, used on the camps page and in the finder.
// The deadline gets its own box because it's the thing students act on.
function oppCard({ it, why, days }) {
  const date = esc(fmtDate(it.deadline));
  const when = !it.deadline
    ? `<div class="opp-when unknown"><b>–</b><span>No deadline stated</span></div>`
    : days < 0
      ? `<div class="opp-when closed"><b>Closed</b><span>${date}</span></div>`
      : `<div class="opp-when${days <= 14 ? " urgent" : ""}"><b>${days}</b><span>day${days === 1 ? "" : "s"} left</span><small>${date}</small></div>`;
  const name = String(it.name || it.title || "").replace(/\s*\(\s*\)/g, "");
  const meta = [it.organiser, it.country, it.programme_dates].filter(Boolean).map(esc).join(" · ");
  const summary = it.summary && !PLACEHOLDER_SUMMARY.test(it.summary) ? it.summary : "";
  return `<li class="opp" data-type="${esc(it.type || "")}">
    <div class="opp-top">
      <p class="opp-tags">${it.type ? `<span class="tag">${esc(capFirst(it.type))}</span>` : ""}
        <span class="tag ${it.funding === "fully funded" ? "tag-strong" : ""}">${esc(capFirst(it.funding || "funding unknown"))}</span></p>
      ${when}
    </div>
    <h3>${esc(name)}</h3>
    ${meta ? `<p class="hint">${meta}</p>` : ""}
    ${summary ? `<p class="opp-summary">${esc(summary)}</p>` : ""}
    ${it.eligibility ? `<p class="hint">Who can apply: ${esc(it.eligibility)}</p>` : ""}
    ${it.covers && it.covers.length ? `<p class="hint">Covers: ${it.covers.map(esc).join(", ")}</p>` : ""}
    ${why.length ? `<p class="hint">Matches: ${why.map(esc).join(", ")}</p>` : ""}
    <p class="opp-links">${it.official_url ? link(it.official_url, "Official site") : ""}
      ${link(it.source_url, "Listing on Opportunities Corners")}</p>
  </li>`;
}

// ---------- Travel reports (AI-summarised) ----------
const MOVEON_URL = "https://au.adv-pub.moveon4.de/exchange-home/";

// Shared layout for one university's travel reports, used here and on the university page
const capFirst = (t) => t ? String(t).charAt(0).toUpperCase() + String(t).slice(1) : t;
function recommendMeter(r) {
  if (!r.recommend_total) return `<span class="hint">No ratings given</span>`;
  const pct = Math.round((r.recommend_yes / r.recommend_total) * 100);
  return `<span class="meter" aria-hidden="true"><span style="width:${pct}%"></span></span>
    <span>${r.recommend_yes} of ${r.recommend_total} would recommend</span>`;
}
function reportFacts(r) {
  return `<dl class="facts">
    <div><dt>Travel reports</dt><dd>${allCount(r)}${extCount(r) ? `<small class="hint"> (${r.report_count} AU, ${extCount(r)} other)</small>` : ""}</dd></div>
    <div><dt>Semesters</dt><dd>${esc(semesterRange(r) || "Not stated")}</dd></div>
    <div><dt>Would recommend</dt><dd>${r.recommend_total ? `${r.recommend_yes} of ${r.recommend_total}` : "No ratings"}</dd></div>
    <div><dt>Courses named</dt><dd>${r.courses.length}</dd></div>
  </dl>`;
}
function housingTable(housing) {
  // One entry per housing option, with its price on top and the students' tips below at a readable width.
  const grouped = {};
  housing.forEach((h) => {
    const key = `${h.type || "Not stated"}|${h.monthly_cost || "Not stated"}`;
    if (!grouped[key]) {
      grouped[key] = { type: h.type, cost: h.monthly_cost, tips: [] };
    }
    if (h.tip) grouped[key].tips.push(h.tip);
  });

  return `<div class="housing-list">${Object.values(grouped).map((g) => `
    <article class="housing-item">
      <div class="housing-head">
        <p class="housing-type">${esc(capFirst(g.type) || "Not stated")}</p>
        <p class="housing-cost"><span class="housing-label">Per month</span> ${esc(capFirst(g.cost) || "Not stated")}</p>
      </div>
      ${g.tips.length ? `<ul class="housing-tips">${g.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    </article>`).join("")}</div>`;
}
function reportBody(u, h = "h3") {
  return `<p class="report-summary">${esc(u.summary)}</p>
    <div class="tips-grid">
      ${u.top_tips.length ? `<div><${h}>Tips</${h}><ul>${u.top_tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
      ${u.top_warnings.length ? `<div><${h}>Watch out</${h}><ul>${u.top_warnings.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
    </div>
    ${u.housing.length ? `<${h}>Housing</${h}>${housingTable(u.housing)}` : ""}
    ${u.courses.length ? `<${h}>Courses taken</${h}>${courseTable(u.courses)}` : ""}`;
}

const REPORTS_KEY = "reports-filters";
function renderReports() {
  const unis = reportUnis();
  const total = allReports(unis), auTotal = auReports(unis);

  if (!unis.length) {
    app.innerHTML = `
      <h1>Travel reports, summarised</h1>
      <p class="lede">No summaries yet. Put travel report PDFs in <code>reports/&lt;University name&gt;/</code>
      and run <code>python tools/summarise_reports.py</code>.</p>`;
    return;
  }
  const countries = [...new Set(unis.map((u) => u.country))].sort((a, b) => a.localeCompare(b));
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(REPORTS_KEY)) || {}; } catch {}

  app.innerHTML = `
    ${crumbs([["#exchanges", "Exchanges"]], "All travel reports")}
    <h1>What ${total} student${total === 1 ? "" : "s"} said about their exchange</h1>
    <p class="lede">An AI read the ${auTotal} travel reports from AU's exchange database and pulled out
    courses, recognition, housing and tips${total > auTotal ? `. Problem counts also include ${total - auTotal} reports by students from other universities who went to the same places` : ""}. Students stay anonymous: no names or contact details are kept.
    Summaries can be wrong, so check the <a href="${MOVEON_URL}" target="_blank" rel="noopener">original reports</a> before you decide.</p>
    <p class="hint"><sup>*</sup> Some reports cover earlier exchanges, so temporary conditions and arrangements in those years may skew results.</p>

    <section class="course-search">
      <label for="course-search">Which host courses got recognised as what?</label>
      <input type="text" id="course-search" placeholder="Try “psychology”, “statistics” or “tilvalg”">
      <div id="course-hits" aria-live="polite"></div>
    </section>

    <h2 style="margin-top:3rem">By university</h2>
    <div class="filter-bar" role="search">
      <div class="filter-search"><label for="rep-q">University or city</label>
        <input type="search" id="rep-q" value="${esc(saved.q || "")}" autocomplete="off" placeholder="e.g. Leuven"></div>
      <div><label for="rep-country">Country</label>
        <select id="rep-country"><option value="">All countries</option>
          ${countries.map((c) => `<option ${saved.country === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
      <div><label for="rep-sort">Sort by</label>
        <select id="rep-sort">${Object.entries(SORTS).map(([v, t]) => `<option value="${v}" ${saved.sort === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    </div>
    <p id="rep-status" class="hint" aria-live="polite"></p>
    <div id="rep-list"></div>`;

  const card = (u) => `
    <details class="uni" id="report-${slug(u.name)}">
      <summary>
        <span class="uni-name"><strong>${esc(u.name)}</strong> <span class="hint">${esc(u.country)}</span></span>
        <span class="uni-meta">
          <span class="tag" title="${esc(reportsLabel(u))}">${plural(allCount(u), "report")}</span>
          ${semesterRange(u) ? `<span class="tag">${esc(semesterRange(u))}</span>` : ""}
          <span class="uni-rec">${recommendMeter(u)}</span>
        </span>
      </summary>
      <div class="uni-body">
        ${reportBody(u)}
        <p class="uni-links"><a href="${reportHref(u)}">Open the ${esc(u.name)} page</a> for problems by stage, flags and more.</p>
      </div>
    </details>`;

  const update = () => {
    const f = { q: val("rep-q"), country: document.getElementById("rep-country").value, sort: document.getElementById("rep-sort").value };
    try { sessionStorage.setItem(REPORTS_KEY, JSON.stringify(f)); } catch {}
    const q = f.q.toLowerCase();
    const shown = unis.filter((u) => (!f.country || u.country === f.country) && (!q || `${u.name} ${u.country} ${u.summary}`.toLowerCase().includes(q)));
    const rate = (u) => u.recommend_total ? u.recommend_yes / u.recommend_total : -1;
    document.getElementById("rep-status").textContent =
      `${plural(shown.length, "university", "universities")}, ${plural(allReports(shown), "report")}`;
    const list = document.getElementById("rep-list");
    if (!shown.length) { list.innerHTML = `<p class="empty">No universities match. Try another name or country.</p>`; return; }
    if (f.sort === "reports" || f.sort === "recommend") {
      const sorted = [...shown].sort(f.sort === "reports"
        ? (a, b) => allCount(b) - allCount(a) || a.name.localeCompare(b.name)
        : (a, b) => rate(b) - rate(a) || allCount(b) - allCount(a));
      list.innerHTML = `<div class="uni-list">${sorted.map(card).join("")}</div>`;
    } else {
      list.innerHTML = [...new Set(shown.map((u) => u.country))].map((c) => `
        <section class="country-group"><h3 class="country-heading"><a href="#country-${slug(c)}">${esc(c)}</a></h3>
          <div class="uni-list">${shown.filter((u) => u.country === c).map(card).join("")}</div></section>`).join("");
    }
  };
  ["rep-q", "rep-country", "rep-sort"].forEach((id) => document.getElementById(id).addEventListener("input", update));
  update();

  const allCourses = unis.flatMap((u) => u.courses.map((c) => ({ ...c, uni: u.name })));
  const input = document.getElementById("course-search");
  const hits = document.getElementById("course-hits");
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 3) { hits.innerHTML = ""; return; }
    const found = allCourses.filter((c) =>
      [c.host_course, c.recognised_as, c.note, c.home_programme].some((f) => f && f.toLowerCase().includes(q)));
    hits.innerHTML = found.length
      ? `<p class="hint">${found.length} course${found.length === 1 ? "" : "s"} found</p>` + courseTable(found, true)
      : `<p class="hint">No courses mention “${esc(q)}”. Try a broader word.</p>`;
  });
}

function courseTable(courses, showUni) {
  const hasUni = showUni && courses.some((c) => c.uni);
  const hasProgramme = courses.some((c) => c.home_programme);
  const hasSemester = courses.some((c) => c.semester);
  
  return `<div class="table-wrap"><table>
    <thead><tr>${hasUni ? "<th>University</th>" : ""}<th>Course abroad</th>${hasProgramme ? "<th>Student's programme</th>" : ""}${hasSemester ? "<th>Semester</th>" : ""}</tr></thead>
    <tbody>${courses.map((c) => `<tr>${hasUni ? `<td><a href="#uni-${slug(c.uni)}/courses">${esc(c.uni)}</a></td>` : ""}
      <td>${esc(c.host_course)}${c.note ? `<br><span class="hint">${esc(c.note)}</span>` : ""}</td>${hasProgramme ? `<td>${esc(c.home_programme || "")}</td>` : ""}${hasSemester ? `<td>${esc(c.semester || "")}</td>` : ""}</tr>`).join("")}</tbody>
  </table></div>`;
}

// ---------- Course matcher ----------
// Prototype: keyword overlap, no AI yet. For the pitch, this is the
// "AI agent will do this" step, v2 can send both lists to an LLM.
const STOP = new Set("the and of to in a an for with on at by from is are be this that or as into its it course introduction intro basic advanced i ii iii".split(" "));
const words = (s) => new Set(s.toLowerCase().match(/[a-zæøåäöü]+/g)?.filter((w) => w.length > 2 && !STOP.has(w)) || []);
function similarity(a, b) {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return 0;
  let shared = 0; A.forEach((w) => B.has(w) && shared++);
  return shared / Math.min(A.size, B.size);
}

function renderMatcher() {
  app.innerHTML = `
    <h1>Which host courses could count as your electives?</h1>
    <p class="lede">Paste what your programme needs and what the host university offers.
    You get a first guess per elective to bring to your exam board.</p>
    <div class="two-col">
      <div><label for="home">What you need at home <span class="hint">one per line, add a short description</span></label>
        <textarea id="home" placeholder="Elective: Machine learning, supervised learning, neural networks&#10;Elective: Entrepreneurship and innovation management"></textarea></div>
      <div><label for="host">Courses at the host university <span class="hint">one per line, from their course catalogue</span></label>
        <textarea id="host" placeholder="Introduction to Neural Networks and Deep Learning&#10;Innovation and Start-up Management&#10;Japanese Language I"></textarea></div>
    </div>
    <button id="run">Find matches</button>
    <div id="results" aria-live="polite"></div>`;

  document.getElementById("run").onclick = () => {
    const home = lines("home"), host = lines("host");
    const out = document.getElementById("results");
    if (!home.length || !host.length) { out.innerHTML = `<p>Add at least one line in both boxes.</p>`; return; }
    out.innerHTML = `<h2 style="margin-top:2rem">Suggested matches</h2>` + home.map((h) => {
      const best = host.map((c) => ({ c, s: similarity(h, c) })).sort((x, y) => y.s - x.s).slice(0, 2);
      return `<div class="match"><strong>${esc(h)}</strong>` + best.map(({ c, s }) => `
        <div class="${s < 0.2 ? "weak" : ""}">${esc(c)}
          <div class="bar"><span style="width:${Math.round(s * 100)}%"></span></div>
          ${s < 0.2 ? "Weak match, check the syllabus" : Math.round(s * 100) + "% topic overlap"}</div>`).join("") + `</div>`;
    }).join("") + `<p class="hint">This is a keyword guess, not an approval. Your exam board decides.</p>`;
  };
}
const lines = (id) => document.getElementById(id).value.split("\n").map((s) => s.trim()).filter(Boolean);

// ---------- Share your exchange ----------
const DRAFT_KEY = "share-draft";
const STAGE_PROMPTS = {
  "Decide": "Why this university? What else did you consider?",
  "Apply at home university": "Deadlines, forms and who you talked to at home.",
  "Apply to host university": "Documents, deadlines and what the host asked for.",
  "Courses and pre-approval": "How you found courses and got them approved.",
  "Money": "Grants, scholarships and what a month cost.",
  "Visa, insurance and moving": "Visa steps and timing, insurance, arrival.",
  "Housing": "Where you lived, how you found it, rent.",
  "Coming home": "Transcript, credit transfer, what to do before you leave.",
};
const KINDS = ["Semester exchange", "Year exchange", "Summer school", "Winter camp", "Internship", "Other"];
const stageField = (i) => "s-stage-" + i;
const SHARE_FIELDS = ["s-uni", "s-place", "s-kind", "s-when", "s-programme", "s-name",
  ...EXCHANGE_STAGES.map((_, i) => stageField(i)), "s-courses", "s-tips", "s-contact"];

function loadDraft() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch { return {}; } }
function saveDraft(d) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch {} }

function renderShare(targetId, stageSlug) {
  const draft = loadDraft();
  const target = targetId && destinations().find((d) => d.id === targetId);
  const focusStage = stageBySlug(stageSlug);
  if (target && !draft["s-uni"]) {
    draft["s-uni"] = target.name;
    draft["s-place"] = placeOf(target);
    if (target.guide && KINDS.includes(target.type)) draft["s-kind"] = target.type;
  }
  const v = (f) => esc(draft[f] || "");

  app.innerHTML = `
    <h1>Write a guide for the next student</h1>
    <p class="lede">Ten minutes of your time can save someone weeks of emails.</p>
    ${target ? `<p class="callout">You're adding to <a href="${target.href}">${esc(target.name)}</a>${focusStage ? `, stage “${esc(focusStage)}”` : ""}.
      Write only what's new or different, and we'll fit it into the guide.</p>` : ""}
    <p class="callout"><strong>Nothing here is required.</strong> Fill in as much or as little as you like.
      One sentence about one stage already helps the next student, and we're glad you're here.</p>
    <ol class="how-steps">
      <li><strong>Write what you know.</strong> Skip anything you don't remember or don't want to share.</li>
      <li><strong>Send it.</strong> Your email app opens with everything filled in. Your draft stays saved in this browser until you clear it.</li>
      <li><strong>We read it and approve it.</strong> Nothing goes on the site until it has been read and approved.
        We'll email you if something is unclear.</li>
    </ol>
    <p class="hint">Only want to fix one thing? Use “Suggest an edit”, “Confirm it's still right” or “Flag” at the bottom of any guide section.
      <a href="#about">How this wiki is maintained</a></p>
    <form id="share-form" novalidate>
      <fieldset class="profile"><legend>Your exchange</legend>
        <div class="two-col">
          <div><label for="s-uni">University</label>
            <input type="text" id="s-uni" value="${v("s-uni")}"></div>
          <div><label for="s-place">City and country</label><input type="text" id="s-place" value="${v("s-place")}"></div>
          <div><label for="s-kind">Kind of stay</label><select id="s-kind">
            ${KINDS.map((k) => `<option ${draft["s-kind"] === k ? "selected" : ""}>${k}</option>`).join("")}</select></div>
          <div><label for="s-when">When <span class="hint">e.g. spring 2026</span></label><input type="text" id="s-when" value="${v("s-when")}"></div>
          <div><label for="s-programme">Your programme and home university</label><input type="text" id="s-programme" value="${v("s-programme")}"></div>
          <div><label for="s-name">Name to show <span class="hint">optional</span></label><input type="text" id="s-name" value="${v("s-name")}"></div>
        </div>
      </fieldset>
      <fieldset class="profile"><legend>What you know, stage by stage</legend>
        <p class="hint">Open the stages you can help with. Every guide uses the same stages, so your notes land in the right place.</p>
        ${EXCHANGE_STAGES.map((s, i) => `
          <details class="share-stage" ${focusStage === s || draft[stageField(i)] ? "open" : ""}>
            <summary><span>${esc(s)}</span> <span class="hint">${esc(STAGE_PROMPTS[s] || "")}</span></summary>
            <label class="visually-hidden" for="${stageField(i)}">${esc(s)}</label>
            <textarea id="${stageField(i)}">${v(stageField(i))}</textarea>
          </details>`).join("")}
      </fieldset>
      <label for="s-courses">Courses you took <span class="hint">one per line: course; ECTS; what it counted as at home</span></label>
      <textarea id="s-courses" placeholder="Deep Learning; 6; Elective ML&#10;Japanese I; 4; Free elective">${v("s-courses")}</textarea>
      <label for="s-tips">What do you wish you'd known?</label><textarea id="s-tips">${v("s-tips")}</textarea>
      <label for="s-contact">How other students can reach you <span class="hint">optional, e.g. email or LinkedIn</span></label>
      <input type="text" id="s-contact" value="${v("s-contact")}">
      <label class="inline consent"><input type="checkbox" id="s-consent"> I wrote this myself, and it may be published on the site once it's approved.
        <span class="hint">Optional. If you leave it unticked, we'll ask you before publishing anything.</span></label>
      <p id="share-status" class="hint" aria-live="polite"></p>
      <div class="button-row">
        <button type="submit" id="send">Send guide</button>
        <button type="button" id="copy" class="secondary">Copy text</button>
        <button type="button" id="clear" class="secondary">Clear draft</button>
      </div>
      <p class="hint">Some email apps cut off long messages. If that happens, use Copy text and paste it into an email to
        <a href="mailto:${SHARE_EMAIL}">${esc(SHARE_EMAIL)}</a>.</p>
    </form>`;

  const form = document.getElementById("share-form");
  const status = document.getElementById("share-status");
  const collect = () => Object.fromEntries(SHARE_FIELDS.map((f) => [f, val(f)]));
  form.addEventListener("input", () => { saveDraft(collect()); status.textContent = "Draft saved in this browser."; });

  const text = () => {
    const out = [
      `University: ${val("s-uni")}`, `City and country: ${val("s-place")}`, `Kind: ${val("s-kind")}`,
      `When: ${val("s-when")}`, `Programme and home university: ${val("s-programme")}`,
      `Name to show: ${val("s-name") || "(anonymous)"}`, `Contact for other students: ${val("s-contact") || "(none)"}`,
      `May be published once approved: ${document.getElementById("s-consent").checked ? "yes" : "not ticked, ask before publishing"}`,
      "Status: waiting for approval",
    ];
    if (target) out.push(`Adding to: ${target.name}${focusStage ? `, ${focusStage}` : ""}`);
    out.push("");
    EXCHANGE_STAGES.forEach((s, i) => { const t = val(stageField(i)); if (t) out.push(`## ${s}`, t, ""); });
    if (val("s-courses")) out.push("## Courses (course; ECTS; counted as)", val("s-courses"), "");
    if (val("s-tips")) out.push("## What I wish I'd known", val("s-tips"), "");
    return out.join("\n");
  };
  // No field is required. We only stop a completely blank form, so nobody sends an empty email by accident.
  const check = () => {
    if (SHARE_FIELDS.some((f) => val(f) && f !== "s-kind")) return true;
    status.textContent = "There's nothing to send yet. Write anything you like, even one line.";
    return false;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!check()) return;
    const subject = "Exchange Helper guide (waiting for approval): " + (val("s-uni") || "no university given");
    location.href = `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text())}`;
    status.textContent = "Thank you for sharing! Your email app should open now. We'll read it and approve it before it goes on the site. If nothing opens, use Copy text.";
  });
  document.getElementById("copy").addEventListener("click", () => {
    if (!check()) return;
    const done = () => { status.textContent = `Copied. Paste it into an email to ${SHARE_EMAIL}.`; };
    const fallback = () => {
      const t = document.createElement("textarea");
      t.value = text(); document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); done(); } catch { status.textContent = "Copying didn't work. Select the text in the boxes and copy it by hand."; }
      t.remove();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text()).then(done, fallback);
    else fallback();
  });
  document.getElementById("clear").addEventListener("click", () => {
    if (!confirm("Clear your draft? This can't be undone.")) return;
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
    renderShare(targetId, stageSlug);
  });
}
const val = (id) => document.getElementById(id).value.trim();

// Start after everything above is defined
route();
