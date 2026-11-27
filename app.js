// ---- Settings: replace with your own links ----
const FEEDBACK_URL = "https://forms.gle/REPLACE_ME";   // Google Form for feedback
const SHARE_EMAIL = "your.email@student.utwente.nl";    // where shared guides go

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
  app.innerHTML = `<h1>${esc(what)} not found</h1><p><a href="#guides">See all destinations</a></p>`;
}

// ---------- Information quality: dates, verification and flags ----------
const STALE_MONTHS = 12;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const today = () => new Date().toISOString().slice(0, 10);
function fmtDate(s) {
  if (!s) return "";
  const [y, m, d] = String(s).split("-").map(Number);
  return [d, MONTHS[m - 1], y].filter(Boolean).join(" ");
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
  location.href = `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent("Swapnotes flag: " + form.dataset.label)}&body=${encodeURIComponent(body)}`;
  status.textContent = "Thanks. Your email app should open with the flag filled in. Send it, and a maintainer will check it.";
});

function confirmHref(g, sec, permalink) {
  const subject = `Swapnotes confirmation: ${g.name}, ${sec.title}`;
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

let destinationCache;
function destinations() {
  if (destinationCache) return destinationCache;
  const reports = reportUnis();
  const list = GUIDES.map((g) => ({
    id: g.id, name: g.name, country: guideCountry(g), city: String(g.city || "").split("\n")[0],
    type: g.kind || "Exchange", guide: g, href: `#guide-${g.id}`,
    report: reports.find((r) => normName(r.name) === normName(g.name)),
  }));
  reports.forEach((r) => {
    if (list.some((d) => d.report === r)) return;
    list.push({ id: slug(r.name), name: r.name, country: r.country || "Other", city: "",
      type: "Travel reports only", report: r, href: reportHref(r) });
  });
  list.sort((a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name));
  return (destinationCache = list);
}

function destinationCard(d) {
  const r = d.report;
  const tags = [
    d.guide ? `<span class="tag tag-strong">Student guide</span>` : "",
    r ? `<span class="tag">${plural(r.report_count, "travel report")}</span>` : "",
    r && r.recommend_total ? `<span class="tag">${r.recommend_yes} of ${r.recommend_total} recommend</span>` : "",
    destinationFlags(d).length ? `<span class="tag tag-urgent">${plural(destinationFlags(d).length, "open flag")}</span>` : "",
  ].join("");
  return `<li><a href="${d.href}">
    ${d.guide ? badge(d.guide) : `<span class="stamp">${esc(initials(d.name))}</span>`}
    <div><h3>${esc(d.name)}</h3>
      <p>${esc(d.guide ? d.type : "No student guide yet")}<br>${esc(placeOf(d))}</p>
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
    const base = { country: d.country, type: d.type };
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
      out.push({ ...base, title: `What students said about ${r.name}`, where: `${plural(r.report_count, "travel report")} · ${d.country}`,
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
  const hash = location.hash.slice(1) || "guides";
  const [head, ...rest] = hash.split("/");
  const section = /^(guide|stage|country|uni)-/.test(head) ? "guides" : head;
  document.querySelectorAll(".top nav a").forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + section));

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
  else renderGuides();
  previousHash = hash;
}
window.addEventListener("hashchange", route);

// ---------- Destinations (start page) ----------
const HUB_KEY = "hub-filters";
function renderGuides() {
  const all = destinations();
  const countries = [...new Set(all.map((d) => d.country))].sort((a, b) => a.localeCompare(b));
  const types = [...new Set(all.map((d) => d.type))];
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(HUB_KEY)) || {}; } catch {}

  app.innerHTML = `
    <div class="hero">
      <h1>Exchange and camp guides from students who already went</h1>
      <p class="lede">The application steps, the courses that actually got approved back home,
      and what nobody tells you, written by students, per university. Search by university, country or topic.</p>
    </div>
    <div class="filter-bar" role="search">
      <div class="filter-search">
        <label for="hub-q">Search guides and travel reports</label>
        <input type="search" id="hub-q" value="${esc(saved.q || "")}" autocomplete="off"
          placeholder="Try “visa”, “housing”, “Japan” or “scholarship”">
      </div>
      <div><label for="hub-country">Country</label>
        <select id="hub-country"><option value="">All countries</option>
          ${countries.map((c) => `<option ${saved.country === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
        </select></div>
      <div><label for="hub-type">Kind</label>
        <select id="hub-type"><option value="">All kinds</option>
          ${types.map((t) => `<option ${saved.type === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
        </select></div>
    </div>
    <p id="hub-status" class="hint" aria-live="polite"></p>
    <div id="hub-results"></div>
    <p class="contribute-cta">Been on exchange somewhere else? <a href="#share">Write a guide</a>. It takes about ten minutes.</p>`;

  const q = document.getElementById("hub-q");
  const countrySel = document.getElementById("hub-country");
  const typeSel = document.getElementById("hub-type");
  const update = () => {
    const f = { q: q.value, country: countrySel.value, type: typeSel.value };
    try { sessionStorage.setItem(HUB_KEY, JSON.stringify(f)); } catch {}
    const inFilter = (x) => (!f.country || x.country === f.country) && (!f.type || x.type === f.type);
    const shown = all.filter(inFilter);
    const terms = searchTerms(f.q);
    const out = document.getElementById("hub-results");
    const status = document.getElementById("hub-status");

    if (!terms.length) {
      const byCountry = [...new Set(shown.map((d) => d.country))];
      status.textContent = `${plural(shown.length, "destination")} in ${plural(byCountry.length, "country", "countries")}`;
      out.innerHTML = shown.length ? byCountry.map((c) => {
        const ds = shown.filter((d) => d.country === c);
        return `<section class="country-group">
          <h2><a href="#country-${slug(c)}">${esc(c)}</a> <span class="hint">${plural(ds.length, "destination")}</span></h2>
          <ul class="guide-list">${ds.map(destinationCard).join("")}</ul></section>`;
      }).join("") : `<p class="empty">No destinations match these filters.</p>`;
      fixMissingLogos();
      return;
    }

    const destHits = shown.filter((d) => terms.every((t) => [d.name, d.country, d.city, d.type].join(" ").toLowerCase().includes(t)));
    const hits = searchIndex().filter(inFilter)
      .map((e) => ({ e, score: scoreEntry(e, terms) })).filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);
    const total = destHits.length + hits.length;
    status.textContent = total ? `${plural(total, "result")} for “${f.q.trim()}”` : "";
    out.innerHTML = !total
      ? `<p class="empty">Nothing found for “${esc(f.q.trim())}”. Try a broader word, or clear the country and kind filters.</p>`
      : (destHits.length ? `<h2 class="results-heading">Destinations</h2><ul class="guide-list">${destHits.map(destinationCard).join("")}</ul>` : "")
        + (hits.length ? `<h2 class="results-heading">In guides and travel reports</h2>
          <ol class="results">${hits.slice(0, 50).map(({ e }) => `
            <li><a href="${e.href}">${highlight(e.title, terms)}</a>
              <span class="hint">${esc(e.where)}</span>
              <p>${snippet(e.text, terms)}</p></li>`).join("")}</ol>
          ${hits.length > 50 ? `<p class="hint">Showing the 50 best matches. Add a word to narrow the search.</p>` : ""}` : "");
    fixMissingLogos();
  };
  q.addEventListener("input", update);
  countrySel.addEventListener("change", update);
  typeSel.addEventListener("change", update);
  update();
}

// ---------- Country page ----------
function renderCountry(countrySlug) {
  const ds = destinations().filter((d) => slug(d.country) === countrySlug);
  if (!ds.length) return notFound("Country");
  const country = ds[0].country;
  const opps = opportunitiesFor(country);
  const reports = ds.reduce((n, d) => n + (d.report ? d.report.report_count : 0), 0);
  app.innerHTML = `
    ${crumbs([["#guides", "Destinations"]], country)}
    <h1>${esc(country)}</h1>
    <p class="lede">${plural(ds.length, "destination")}: ${plural(ds.filter((d) => d.guide).length, "student guide")}
      and ${plural(reports, "travel report")} from AU students.</p>
    <ul class="guide-list">${ds.map(destinationCard).join("")}</ul>
    ${opps.length ? `<aside class="related"><h2>Opportunities mentioning ${esc(country)}</h2>
      <ul>${opps.slice(0, 6).map(oppLink).join("")}</ul>
      <p class="hint"><a href="#finder">See all opportunities</a></p></aside>` : ""}
    <p class="contribute-cta">Been on exchange in ${esc(country)}? <a href="#share">Write a guide</a>.</p>`;
  fixMissingLogos();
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

  app.innerHTML = `
    ${crumbs([["#guides", "Destinations"], [`#country-${slug(d.country)}`, d.country]], r.name)}
    <article class="guide">
      <div class="guide-head">
        ${d.guide ? badge(d.guide, true) : `<span class="stamp big">${esc(initials(r.name))}</span>`}
        <div><h1>${esc(r.name)}</h1><p class="lede">${esc(d.country)}<br>${plural(r.report_count, "travel report")} from AU students</p></div>
      </div>
      <div class="callout source-box">
        <p><strong>Source:</strong> an AI summary of ${plural(r.report_count, "travel report")} AU students filed in
          <a href="${MOVEON_URL}" target="_blank" rel="noopener">AU's MoveON database</a>${sem.length ? `, covering ${esc(sem[0])}${sem.length > 1 ? ` to ${esc(sem[sem.length - 1])}` : ""}` : ""}.
          ${REPORTS.updated ? `Summarised ${esc(fmtDate(REPORTS.updated))}.` : ""}</p>
        <p><span class="tag tag-added">Not checked by a student</span> Summaries can be wrong or out of date, so check the original reports before you decide.
          <a href="#about">How this wiki is maintained</a></p>
        ${d.guide ? `<p>A student has also written a guide: <a href="#guide-${d.guide.id}">read the ${esc(d.guide.name)} guide</a>.</p>` : ""}
      </div>
      <dl class="facts">
        <div><dt>Travel reports</dt><dd>${r.report_count}</dd></div>
        ${r.recommend_total ? `<div><dt>Would recommend</dt><dd>${r.recommend_yes} of ${r.recommend_total}</dd></div>` : ""}
        <div><dt>Courses mentioned</dt><dd>${r.courses.length}</dd></div>
        <div><dt>Housing reports</dt><dd>${r.housing.length}</dd></div>
      </dl>
      <nav class="toc" aria-label="On this page"><p class="hint">On this page</p><ol>
        <li><a href="${reportHref(r)}/summary">What students said</a></li>
        ${r.top_tips.length ? `<li><a href="${reportHref(r)}/tips">Tips</a></li>` : ""}
        ${r.top_warnings.length ? `<li><a href="${reportHref(r)}/warnings">Watch out</a></li>` : ""}
        ${r.housing.length ? `<li><a href="${reportHref(r)}/housing">Housing</a></li>` : ""}
        ${r.courses.length ? `<li><a href="${reportHref(r)}/courses">Courses</a></li>` : ""}
      </ol></nav>
      <section id="summary"><h2>What students said</h2>${partFlags("summary")}<p>${esc(r.summary)}</p></section>
      ${r.top_tips.length ? `<section id="tips"><h2>Tips</h2>${partFlags("tips")}<ul>${r.top_tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
      ${r.top_warnings.length ? `<section id="warnings"><h2>Watch out</h2>${partFlags("warnings")}<ul>${r.top_warnings.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
      ${r.housing.length ? `<section id="housing"><h2>Housing</h2>${partFlags("housing")}<ul>${r.housing.map((h) =>
        `<li>${[h.type, h.monthly_cost, h.tip].filter(Boolean).map(esc).join("<br>")}</li>`).join("")}</ul></section>` : ""}
      ${r.courses.length ? `<section id="courses"><h2>Courses taken</h2>${partFlags("courses")}${courseTable(r.courses)}
        <p class="hint"><a href="#matcher">Match host courses against your own electives</a>.</p></section>` : ""}
      <section class="report-flag"><h2>Something here outdated or conflicting?</h2>
        <p class="hint">Tell us what changed, ideally with a link. Say which part (summary, tips, housing or courses) it's about.</p>
        ${flagForm("u", { university: r.name, part: "summary" }, reportHref(r), `${r.name}, travel report summary`)}</section>
      <aside class="related"><h2>Related</h2><ul>
        ${others.length ? `<li>Also in ${esc(d.country)}: ${others.map((o) => `<a href="${o.href}">${esc(o.name)}</a>`).join(", ")}</li>` : ""}
        <li><a href="#country-${slug(d.country)}">Everything about ${esc(d.country)}</a></li>
        ${opps.length ? `<li>Opportunities mentioning ${esc(d.country)}: <ul>${opps.slice(0, 3).map(oppLink).join("")}</ul></li>` : ""}
        <li><a href="#reports">Search courses across all travel reports</a></li>
      </ul></aside>
      <p class="contribute-cta">Studied here? <a href="#share/${esc(d.id)}">${d.guide ? "Add to the guide" : "Write the first guide"}</a>.</p>
    </article>`;
  fixMissingLogos();
  scrollToAnchor(anchor);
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
  const subject = `Swapnotes correction: ${g.name}, ${sec.title}`;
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
    <li><a href="#share/${esc(g.id)}">Went here too? Add to this guide</a></li>
  </ul></aside>`;

  app.innerHTML = `
    ${crumbs([["#guides", "Destinations"], [`#country-${slug(d.country)}`, d.country]], g.name)}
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

function oppCard({ it, why, days }) {
  const deadline = it.deadline
    ? (days < 0 ? `Deadline passed (${esc(it.deadline)})` : `Deadline ${esc(it.deadline)}<br>${days} day${days === 1 ? "" : "s"} left`)
    : "Deadline not stated";
  const meta = [it.type, it.organiser, it.country].filter(Boolean).map(esc).join("<br>");
  return `<li class="opp">
    <h3>${esc(it.name || it.title)}</h3>
    <p class="hint">${meta}</p>
    <p class="opp-tags"><span class="tag ${it.funding === "fully funded" ? "tag-strong" : ""}">${esc(it.funding || "funding unknown")}</span>
      <span class="tag ${days !== null && days >= 0 && days <= 14 ? "tag-urgent" : ""}">${deadline}</span></p>
    <p>${esc(it.summary || "")}</p>
    ${it.eligibility ? `<p class="hint">Who can apply: ${esc(it.eligibility)}</p>` : ""}
    ${it.covers && it.covers.length ? `<p class="hint">Covers: ${it.covers.map(esc).join(", ")}</p>` : ""}
    ${why.length ? `<p class="hint">Matches: ${why.map(esc).join(", ")}</p>` : ""}
    <p class="opp-links">${it.official_url ? link(it.official_url, "Official site") : ""}
      ${link(it.source_url, "Listing on Opportunities Corners")}</p>
  </li>`;
}

// ---------- Travel reports (AI-summarised) ----------
const MOVEON_URL = "https://au.adv-pub.moveon4.de/exchange-home/";

function renderReports() {
  const unis = reportUnis();
  const total = unis.reduce((n, u) => n + u.report_count, 0);

  if (!unis.length) {
    app.innerHTML = `
      <h1>Travel reports, summarised</h1>
      <p class="lede">No summaries yet. Put travel report PDFs in <code>reports/&lt;University name&gt;/</code>
      and run <code>python tools/summarise_reports.py</code>.</p>`;
    return;
  }

  app.innerHTML = `
    <h1>What ${total} AU student${total === 1 ? "" : "s"} said about their exchange</h1>
    <p class="lede">An AI read the travel reports from AU's exchange database and pulled out
    courses, recognition, housing and tips. Summaries can be wrong. Check the
    <a href="${MOVEON_URL}" target="_blank" rel="noopener">original reports</a> before you decide.</p>

    <label for="course-search">Which host courses got recognised as what?</label>
    <input type="text" id="course-search" placeholder="Try “psychology”, “statistics” or “tilvalg”">
    <div id="course-hits" aria-live="polite"></div>

    <h2 style="margin-top:3rem">By university</h2>
    <div class="uni-list">${unis.map((u) => `
      <details class="uni">
        <summary><strong>${esc(u.name)}</strong>
          <span class="hint">${esc(u.country || "")} · ${u.report_count} report${u.report_count === 1 ? "" : "s"}${u.recommend_total ? `<br>${u.recommend_yes} of ${u.recommend_total} would recommend` : ""}</span></summary>
        <p><a href="${reportHref(u)}">Open the ${esc(u.name)} page</a></p>
        <p>${esc(u.summary)}</p>
        ${u.top_tips.length ? `<h3>Tips</h3><ul>${u.top_tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        ${u.top_warnings.length ? `<h3>Watch out</h3><ul>${u.top_warnings.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
        ${u.housing.length ? `<h3>Housing</h3><ul>${u.housing.map((h) => `<li>${[h.type, h.monthly_cost, h.tip].filter(Boolean).map(esc).join("<br>")}</li>`).join("")}</ul>` : ""}
        ${u.courses.length ? `<h3>Courses taken</h3>${courseTable(u.courses)}` : ""}
      </details>`).join("")}
    </div>`;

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
  return `<div class="table-wrap"><table>
    <thead><tr>${showUni ? "<th>University</th>" : ""}<th>Course abroad</th><th>ECTS</th><th>Recognised as at AU</th><th>Student's programme</th><th>Semester</th></tr></thead>
    <tbody>${courses.map((c) => `<tr>${showUni ? `<td><a href="#uni-${slug(c.uni)}/courses">${esc(c.uni)}</a></td>` : ""}
      <td>${esc(c.host_course)}${c.note ? `<br><span class="hint">${esc(c.note)}</span>` : ""}</td>
      <td>${c.ects ?? "?"}</td><td>${esc(c.recognised_as || "not stated")}</td>
      <td>${esc(c.home_programme || "")}</td><td>${esc(c.semester || "")}</td></tr>`).join("")}</tbody>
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
    <ol class="how-steps">
      <li><strong>Write what you know.</strong> Skip any stage you don't remember. One good stage is already useful.</li>
      <li><strong>Send it.</strong> Your email app opens with everything filled in. Your draft stays saved in this browser until you clear it.</li>
      <li><strong>We add it to the site.</strong> We'll email you if something is unclear before it goes up.</li>
    </ol>
    <p class="hint">Only want to fix one thing? Use “Suggest an edit”, “Confirm it's still right” or “Flag” at the bottom of any guide section.
      <a href="#about">How this wiki is maintained</a></p>
    <form id="share-form" novalidate>
      <fieldset class="profile"><legend>Your exchange</legend>
        <div class="two-col">
          <div><label for="s-uni">University <span class="hint">required</span></label>
            <input type="text" id="s-uni" required value="${v("s-uni")}"></div>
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
      <label class="inline consent"><input type="checkbox" id="s-consent"> I wrote this myself, and it may be published on the site.</label>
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
    ];
    if (target) out.push(`Adding to: ${target.name}${focusStage ? `, ${focusStage}` : ""}`);
    out.push("");
    EXCHANGE_STAGES.forEach((s, i) => { const t = val(stageField(i)); if (t) out.push(`## ${s}`, t, ""); });
    if (val("s-courses")) out.push("## Courses (course; ECTS; counted as)", val("s-courses"), "");
    if (val("s-tips")) out.push("## What I wish I'd known", val("s-tips"), "");
    return out.join("\n");
  };
  const check = () => {
    const hasContent = [...EXCHANGE_STAGES.map((_, i) => stageField(i)), "s-courses", "s-tips"].some((f) => val(f));
    const problem = !val("s-uni") ? ["s-uni", "Add the university you went to."]
      : !hasContent ? [stageField(0), "Write something in at least one stage, the courses or the tips."]
      : !document.getElementById("s-consent").checked ? ["s-consent", "Tick the box to confirm you wrote this and it may be published."]
      : null;
    if (problem) {
      status.textContent = problem[1];
      const el = document.getElementById(problem[0]);
      el.closest("details")?.setAttribute("open", "");
      el.focus();
    }
    return !problem;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!check()) return;
    location.href = `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent("Swapnotes guide: " + val("s-uni"))}&body=${encodeURIComponent(text())}`;
    status.textContent = "Your email app should open now. If nothing happens, use Copy text.";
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
