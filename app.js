// ---- Settings: replace with your own links ----
const FEEDBACK_URL = "https://forms.gle/REPLACE_ME";   // Google Form for feedback
const SHARE_EMAIL = "your.email@student.utwente.nl";    // where shared guides go

const app = document.getElementById("app");
document.getElementById("feedback-link").href = FEEDBACK_URL;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- Router ----------
function route() {
  const [hash, query = ""] = (location.hash.slice(1) || "guides").split("?");
  const section = hash.startsWith("guide-") ? "guides" : hash;
  document.querySelectorAll("nav a").forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + section));

  if (hash.startsWith("guide-")) renderGuide(hash.slice(6));
  else if (hash === "finder") renderFinder();
  else if (hash === "reports") renderReports(new URLSearchParams(query).get("q") || "");
  else if (hash === "matcher") renderMatcher();
  else if (hash === "share") renderShare();
  else renderGuides();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

// ---------- Guide list ----------
function renderGuides() {
  app.innerHTML = `
    <section class="hero">
      <p class="eyebrow">Exchange guides by students</p>
      <h1>Plan your exchange with notes from someone who went</h1>
      <p class="lede">Each guide covers one university: the application steps in order, the documents,
      which courses counted back home, and the practical things the official pages leave out.</p>
      <div class="actions">
        <button type="button" data-scroll="guide-finder">Find my guide</button>
        <button type="button" class="button-secondary" data-scroll="guide-list">Browse all guides</button>
      </div>
    </section>

    <section id="guide-finder" class="home-block finder">
      <h2>Find a guide that fits</h2>
      <p class="hint">Answer three quick questions and we'll point you to the most relevant guides.</p>
      <div class="chat-log" aria-live="polite"></div>
      <div class="chat-controls"></div>
    </section>

    ${renderPopular()}

    <section id="guide-list" class="home-block">
      <div class="block-head">
        <h2>Guides</h2>
        <p class="hint">${GUIDES.length} ${GUIDES.length === 1 ? "guide" : "guides"} so far</p>
      </div>
      <ul class="guide-list">
        ${GUIDES.map((g) => `
          <li><a href="#guide-${g.id}">
            <span class="stamp">${esc(g.code)}</span>
            <div class="card-body">
              <p class="kind">${esc(g.kind || "Exchange")}</p>
              <h3>${esc(g.name)}</h3>
              <p>${esc(g.city)}</p>
              <p class="by">By ${esc(g.author)}</p>
            </div>
            <span class="go" aria-hidden="true">Read</span>
          </a></li>`).join("")}
      </ul>
    </section>

    <section class="home-block">
      <h2>What you can do here</h2>
      <div class="features">
        <div>
          <h3>Follow a guide</h3>
          <p>Deadlines, forms and checklists from a student who did it. Checklists remember what you've ticked.</p>
        </div>
        <div>
          <h3>Find opportunities</h3>
          <p>Summer schools, camps, internships and fellowships, sorted by your interests and deadline.</p>
          <a href="#finder">Browse opportunities</a>
        </div>
        <div>
          <h3>Match courses</h3>
          <p>Paste your electives and the host catalogue to get a first list of candidates for your exam board.</p>
          <a href="#matcher">Open the course matcher</a>
        </div>
        <div>
          <h3>Write your own</h3>
          <p>Back from somewhere we don't cover yet? Ten minutes of notes can save the next student a lot of emails.</p>
          <a href="#share">Share your exchange</a>
        </div>
      </div>
    </section>`;

  app.querySelectorAll("[data-scroll]").forEach((b) => b.addEventListener("click", () =>
    document.getElementById(b.dataset.scroll).scrollIntoView({ behavior: "smooth" })));
  mountFinder(document.getElementById("guide-finder"));
}

// ---------- Most popular places (from reviews) ----------
const avg = (rs) => rs.reduce((n, r) => n + r.rating, 0) / rs.length;

function renderPopular() {
  const rated = GUIDES.filter((g) => g.reviews && g.reviews.length)
    .sort((a, b) => avg(b.reviews) - avg(a.reviews) || b.reviews.length - a.reviews.length)
    .slice(0, 3);
  const body = !rated.length
    ? `<p class="empty">Once students start rating their exchanges, the best-reviewed places show up here.</p>`
    : `<ol class="popular">${rated.map((g) => `
        <li><a href="#guide-${g.id}">
          <span class="score">${avg(g.reviews).toFixed(1)}<span aria-hidden="true"> ★</span></span>
          <span><strong>${esc(g.name)}</strong><br><span class="hint">${esc(g.country || g.city)}, ${g.reviews.length} ${g.reviews.length === 1 ? "review" : "reviews"}</span></span>
        </a></li>`).join("")}</ol>`;
  return `<section class="home-block"><h2>Most popular places</h2>${body}</section>`;
}

// ---------- Guide finder (scripted chat) ----------
const unique = (xs) => [...new Set(xs.filter(Boolean))].sort();
const isSemester = (g) => /exchange/i.test(g.kind || "Exchange");

const FINDER_STEPS = [
  { key: "home", ask: "Hi! Which university do you study at now?",
    options: () => [...unique(GUIDES.map((g) => g.home)), "Somewhere else"],
    value: (label) => (label === "Somewhere else" ? null : label) },
  { key: "type", ask: "What kind of trip are you planning?",
    options: () => ["A full semester", "A short programme or camp", "Not sure yet"],
    value: (label) => ({ "A full semester": "semester", "A short programme or camp": "short" }[label] || null) },
  { key: "countries", ask: "Which countries are you curious about? Pick as many as you like.",
    options: () => [...unique(GUIDES.map((g) => g.country)), "Open to anywhere"],
    multi: true, any: "Open to anywhere" },
];

function finderMatches(a) {
  const byType = (g) => !a.type || (a.type === "semester") === isSemester(g);
  const byCountry = (g) => !a.countries.length || a.countries.includes(g.country);
  const byHome = (g) => !a.home || g.home === a.home;

  let list = GUIDES.filter((g) => byHome(g) && byType(g) && byCountry(g));
  if (list.length) return { list, note: (list.length === 1 ? "This guide fits." : "These guides fit.") + (a.home ? " They were written by students from your university, so the credit transfer steps should apply to you too." : "") };
  list = GUIDES.filter((g) => byType(g) && byCountry(g));
  if (list.length) return { list, note: "No one from your university has written about these yet, but the host university side still applies:" };
  list = GUIDES.filter(byCountry);
  if (list.length) return { list, note: "Nothing matches that trip type yet. These cover the countries you picked:" };
  return { list: GUIDES, note: "We don't have a guide for those countries yet. Here's everything we have so far." };
}

function mountFinder(root) {
  const log = root.querySelector(".chat-log");
  const controls = root.querySelector(".chat-controls");
  let step, answers;
  const say = (who, html) => log.insertAdjacentHTML("beforeend", `<div class="msg ${who}">${html}</div>`);
  const focusControls = () => controls.querySelector("button")?.focus({ preventScroll: true });

  function start() {
    step = 0; answers = { home: null, type: null, countries: [] };
    log.innerHTML = ""; ask();
  }

  function ask() {
    if (step >= FINDER_STEPS.length) return finish();
    const s = FINDER_STEPS[step];
    say("bot", esc(s.ask));
    controls.innerHTML = s.options().map((o) =>
      `<button type="button" class="chip"${s.multi ? ' aria-pressed="false"' : ""}>${esc(o)}</button>`).join("")
      + (s.multi ? `<button type="button" class="chip-done">Done</button>` : "");

    controls.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
      if (!s.multi) { answer(s, b.textContent, s.value(b.textContent)); return; }
      const on = b.getAttribute("aria-pressed") !== "true";
      const isAny = b.textContent === s.any;
      controls.querySelectorAll(".chip").forEach((c) => {
        if (c === b) c.setAttribute("aria-pressed", on);
        else if (on && (isAny || c.textContent === s.any)) c.setAttribute("aria-pressed", "false");
      });
    }));
    controls.querySelector(".chip-done")?.addEventListener("click", () => {
      const picked = [...controls.querySelectorAll('.chip[aria-pressed="true"]')].map((c) => c.textContent);
      const real = picked.filter((p) => p !== s.any);
      answer(s, real.length ? real.join(", ") : s.any, real);
    });
  }

  function answer(s, label, value) {
    answers[s.key] = value;
    say("you", esc(label));
    step++; ask(); focusControls();
  }

  function finish() {
    const { list, note } = finderMatches(answers);
    say("bot", `${esc(note)}
      <ul class="chat-results">${list.map((g) =>
        `<li><a href="#guide-${g.id}">${esc(g.name)}</a> <span class="hint">(${esc(g.kind || "Exchange")}, ${esc(g.country || g.city)})</span></li>`).join("")}</ul>`);
    controls.innerHTML = `<button type="button" class="chip-done">Start over</button>
      <a class="chip-link" href="#share">Been somewhere else? Write a guide</a>`;
    controls.querySelector("button").addEventListener("click", () => { start(); focusControls(); });
  }

  start();
}

// ---------- One guide ----------
// { text, url } links the whole text; { text, url, label } adds a short link after the text.
const link = (url, t) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const item = (it) => typeof it === "string" ? esc(it)
  : it.label ? `${esc(it.text)} ${link(it.url, it.label)}` : link(it.url, it.text);

function loadChecks(id) { try { return JSON.parse(localStorage.getItem("checks-" + id)) || {}; } catch { return {}; } }
function saveChecks(id, v) { try { localStorage.setItem("checks-" + id, JSON.stringify(v)); } catch {} }

// Items starting with "TODO" are notes for the author and are not shown.
const isTodo = (it) => typeof it === "string" && it.startsWith("TODO");

function renderSection(g, sec, si) {
  if (sec.items.every(isTodo)) return "";
  sec = { ...sec, items: sec.items.filter((it) => !isTodo(it)) };
  const checks = loadChecks(g.id);
  let body;
  if (sec.type === "steps") body = `<ol>${sec.items.map((it) => `<li>${item(it)}</li>`).join("")}</ol>`;
  else if (sec.type === "checklist") body = `<ul class="checklist">${sec.items.map((it, i) => {
      const key = si + "-" + i;
      return `<li><label><input type="checkbox" data-key="${key}" ${checks[key] ? "checked" : ""}> <span>${item(it)}</span></label></li>`;
    }).join("")}</ul>`;
  else body = `<ul>${sec.items.map((it) => `<li>${item(it)}</li>`).join("")}</ul>`;
  return `<section><h2>${esc(sec.title)}</h2>${sec.intro ? `<p class="hint">${esc(sec.intro)}</p>` : ""}${body}</section>`;
}

function renderGuide(id) {
  const g = GUIDES.find((x) => x.id === id);
  if (!g) { app.innerHTML = `<h1>Guide not found</h1><p><a href="#guides">See all guides</a></p>`; return; }

  const coursesHtml = !g.courses || !g.courses.length ? "" : `
    <section><h2>Courses and how they transfer</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Code</th><th>Course</th><th>Credits</th><th>ECTS</th><th>Counts as at home</th><th>Status</th></tr></thead>
        <tbody>${g.courses.map((c) => `
          <tr><td>${esc(c.code)}</td><td>${esc(c.host)}</td>
          <td>${c.credits ?? "?"}</td><td>${c.credits ? c.credits * 2 : "?"}</td>
          <td>${esc(c.home)}</td><td class="status-${esc(c.status)}">${esc(c.status)}</td></tr>`).join("")}</tbody>
      </table></div>
      ${g.coursesNote ? `<p class="hint">${item(g.coursesNote)}</p>` : ""}
      <p class="hint"><a href="#matcher">Match host courses against your own electives</a>.</p>
    </section>`;

  app.innerHTML = `
    <article class="guide">
      <div class="guide-head">
        <span class="stamp big">${esc(g.code)}</span>
        <div><h1>${esc(g.name)}</h1><p class="lede">${esc(g.kind || "Exchange")} in ${esc(g.city)}</p></div>
      </div>
      <p class="byline">Written by ${esc(g.author)}${g.when ? `. ${esc(g.when)}` : ""}</p>
      <p>${esc(g.summary)}</p>
      ${(() => { const r = reportFor(g.name); return r ? `<p class="report-link"><a href="#reports?q=${encodeURIComponent(g.name)}">Read what ${r.report_count} other AU ${r.report_count === 1 ? "student" : "students"} wrote about ${esc(g.name)}</a></p>` : ""; })()}
      ${g.facts && g.facts.length ? `<dl class="facts">${g.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      ${g.sections.slice(0, 2).map((s, i) => renderSection(g, s, i)).join("")}
      ${coursesHtml}
      ${g.sections.slice(2).map((s, i) => renderSection(g, s, i + 2)).join("")}
      <p class="feedback"><a href="${FEEDBACK_URL}" target="_blank" rel="noopener">Was this guide useful? Tell us in 1 minute.</a></p>
    </article>`;

  app.querySelectorAll(".checklist input").forEach((box) => box.addEventListener("change", () => {
    const v = loadChecks(g.id); v[box.dataset.key] = box.checked; saveChecks(g.id, v);
  }));
}

// ---------- Opportunity finder (data/opportunities.js) ----------
const OPPS = (typeof OPPORTUNITIES !== "undefined" && OPPORTUNITIES) || { items: [], fields: [] };
const LEVELS = [["", "Any level"], ["bachelor", "Bachelor's"], ["master", "Master's"], ["phd", "PhD"]];
const TYPES = ["summer school", "winter school", "camp", "exchange", "internship", "fellowship", "conference", "other"];

function loadProfile() {
  const blank = { level: "", fields: [], type: "", fundedOnly: false, showPast: false };
  try { return { ...blank, ...JSON.parse(localStorage.getItem("opp-profile")) }; } catch { return blank; }
}
function saveProfile(p) { try { localStorage.setItem("opp-profile", JSON.stringify(p)); } catch {} }

// Whole days from today to an ISO date (negative = passed), or null if unknown.
function daysUntil(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + "T00:00:00") - today) / 864e5);
}

// Higher = better fit. Returns -1 if a hard filter rules the item out.
function scoreItem(it, p) {
  const days = daysUntil(it.deadline);
  if (!p.showPast && days !== null && days < 0) return -1;
  if (p.fundedOnly && it.funding !== "fully funded") return -1;
  if (p.type && it.type !== p.type) return -1;
  const levels = it.levels || [];
  if (p.level && levels.length && !levels.includes(p.level) && !levels.includes("any")) return -1;

  let s = 0;
  s += 3 * (it.fields || []).filter((f) => p.fields.includes(f)).length;
  if (it.funding === "fully funded") s += 2;
  else if (it.funding === "partially funded") s += 1;
  if (days !== null && days >= 0 && days <= 30) s += 1;   // closing soon, worth seeing now
  return s;
}

const fmtDate = (iso) => new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function deadlineTag(iso) {
  const d = daysUntil(iso);
  if (d === null) return `<span class="tag">Deadline not stated</span>`;
  if (d < 0) return `<span class="tag tag-past">Closed ${fmtDate(iso)}</span>`;
  const left = d === 0 ? "today" : d === 1 ? "tomorrow" : `in ${d} days`;
  return `<span class="tag${d <= 14 ? " tag-soon" : ""}">Deadline ${fmtDate(iso)}, ${left}</span>`;
}

function oppCard(it) {
  const where = [it.organiser, it.country].filter(Boolean).join(", ");
  const facts = [
    it.programme_dates && ["When", it.programme_dates],
    it.covers && it.covers.length && ["Covers", it.covers.join(", ")],
    it.eligibility && ["Who can apply", it.eligibility],
  ].filter(Boolean);
  return `
    <article class="opp">
      <div class="opp-tags">
        ${it.type ? `<span class="tag">${esc(it.type[0].toUpperCase() + it.type.slice(1))}</span>` : ""}
        ${it.funding === "fully funded" ? `<span class="tag tag-funded">Fully funded</span>`
          : it.funding === "partially funded" ? `<span class="tag">Partly funded</span>` : ""}
        ${deadlineTag(it.deadline)}
      </div>
      <h2>${esc(it.name || it.title)}</h2>
      ${where ? `<p class="hint">${esc(where)}</p>` : ""}
      ${it.summary ? `<p>${esc(it.summary)}</p>` : ""}
      ${facts.length ? `<dl class="opp-facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      <p class="opp-links">
        ${it.official_url ? link(it.official_url, "Official site") : ""}
        ${it.source_url ? link(it.source_url, "Original listing") : ""}
      </p>
    </article>`;
}

function renderFinder() {
  if (!OPPS.items.length) {
    app.innerHTML = `
      <h1>Find opportunities</h1>
      <p class="lede">Summer schools, camps, exchanges, internships and fellowships, sorted by what you're interested in.</p>
      <p class="empty">No opportunities have been collected yet.</p>
      <p>To collect them, set your API key and run:</p>
      <pre><code>pip install -r tools/requirements.txt
python tools/fetch_opportunities.py --pages 1</code></pre>`;
    return;
  }
  const p = loadProfile();
  const fields = OPPS.fields && OPPS.fields.length ? OPPS.fields : unique(OPPS.items.flatMap((it) => it.fields || []));

  app.innerHTML = `
    <h1>Find opportunities</h1>
    <p class="lede">Summer schools, camps, exchanges, internships and fellowships. Pick what you're interested in and the best fits come first.</p>
    <div class="profile">
      <p class="profile-label">I'm interested in</p>
      <div class="chips">${fields.map((f) =>
        `<button type="button" class="chip" data-field="${esc(f)}" aria-pressed="${p.fields.includes(f)}">${esc(f[0].toUpperCase() + f.slice(1))}</button>`).join("")}</div>
      <div class="filters">
        <label>Level <select id="f-level">${LEVELS.map(([v, t]) => `<option value="${v}"${p.level === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>
        <label>Type <select id="f-type"><option value="">Any type</option>${TYPES.map((t) => `<option value="${t}"${p.type === t ? " selected" : ""}>${t[0].toUpperCase() + t.slice(1)}</option>`).join("")}</select></label>
        <label class="check"><input type="checkbox" id="f-funded"${p.fundedOnly ? " checked" : ""}> Fully funded only</label>
        <label class="check"><input type="checkbox" id="f-past"${p.showPast ? " checked" : ""}> Show closed ones</label>
      </div>
    </div>
    <p class="hint" id="o-count" aria-live="polite"></p>
    <div id="o-list"></div>
    ${OPPS.updated ? `<p class="hint">List updated ${fmtDate(OPPS.updated)}. Always check the official site for the current details.</p>` : ""}`;

  const draw = () => {
    saveProfile(p);
    const shown = OPPS.items.map((it) => ({ it, s: scoreItem(it, p) })).filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s || (daysUntil(a.it.deadline) ?? 1e9) - (daysUntil(b.it.deadline) ?? 1e9));
    document.getElementById("o-count").textContent = `${shown.length} of ${OPPS.items.length} opportunities`;
    document.getElementById("o-list").innerHTML = shown.map((x) => oppCard(x.it)).join("")
      || `<p class="empty">Nothing fits these filters. Try another level or type, or untick "Fully funded only".</p>`;
  };

  app.querySelectorAll(".chip[data-field]").forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.field, on = !p.fields.includes(f);
    p.fields = on ? [...p.fields, f] : p.fields.filter((x) => x !== f);
    b.setAttribute("aria-pressed", on);
    draw();
  }));
  document.getElementById("f-level").onchange = (e) => { p.level = e.target.value; draw(); };
  document.getElementById("f-type").onchange = (e) => { p.type = e.target.value; draw(); };
  document.getElementById("f-funded").onchange = (e) => { p.fundedOnly = e.target.checked; draw(); };
  document.getElementById("f-past").onchange = (e) => { p.showPast = e.target.checked; draw(); };
  draw();
}

// ---------- Travel reports (summaries from data/reports.js) ----------
const REPORT_UNIS = (typeof REPORTS !== "undefined" && REPORTS.universities) || [];
const reportFor = (name) => REPORT_UNIS.find((u) => u.name.toLowerCase() === String(name).toLowerCase());

function courseTable(courses) {
  if (!courses.length) return `<p class="hint">No courses mentioned in these reports.</p>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>Course at host</th><th>ECTS</th><th>Counted as at AU</th><th>Semester</th><th>Student's programme</th></tr></thead>
    <tbody>${courses.map((c) => `
      <tr><td>${esc(c.host_course)}${c.note ? `<br><span class="hint">${esc(c.note)}</span>` : ""}</td>
      <td>${c.ects ?? "?"}</td><td>${esc(c.recognised_as || "Not stated")}</td>
      <td>${esc(c.semester || "")}</td><td>${esc(c.home_programme || "")}</td></tr>`).join("")}</tbody>
  </table></div>`;
}

function reportCard({ u, courses, filtered }) {
  const guide = GUIDES.find((g) => g.name.toLowerCase() === u.name.toLowerCase());
  const list = (title, xs) => xs && xs.length ? `<div><h3>${title}</h3><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  const housing = (u.housing || []).map((h) => [h.type, h.monthly_cost && `${h.monthly_cost} a month`, h.tip].filter(Boolean).join(". "));
  return `
    <article class="report">
      <h2>${esc(u.name)}</h2>
      <p class="hint">Based on ${u.report_count} ${u.report_count === 1 ? "report" : "reports"}${u.recommend_total ? `. ${u.recommend_yes} of ${u.recommend_total} would recommend it` : ""}.</p>
      ${u.summary ? `<p>${esc(u.summary)}</p>` : ""}
      <div class="two-col">${list("Tips", u.top_tips)}${list("Watch out for", u.top_warnings)}</div>
      <details${filtered ? " open" : ""}><summary>${filtered ? "Matching courses" : "Courses students took"} (${courses.length})</summary>${courseTable(courses)}</details>
      ${housing.length ? `<details><summary>Housing (${housing.length})</summary><ul>${housing.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></details>` : ""}
      ${guide ? `<p><a href="#guide-${guide.id}">Read the full student guide for ${esc(guide.name)}</a></p>` : ""}
    </article>`;
}

function renderReports(initial) {
  if (!REPORT_UNIS.length) {
    app.innerHTML = `
      <h1>Travel reports</h1>
      <p class="lede">Short summaries of the travel reports AU students write after their exchange, one page per university.</p>
      <p class="empty">No reports have been summarised yet.</p>
      <p>To add them, put the PDFs from MoveON in <code>reports/&lt;University name&gt;/</code> and run:</p>
      <pre><code>pip install -r tools/requirements.txt
python tools/summarise_reports.py --dry-run
python tools/summarise_reports.py</code></pre>`;
    return;
  }
  app.innerHTML = `
    <h1>What AU students wrote after their exchange</h1>
    <p class="lede">Summaries of travel reports from AU's MoveON database. Check the original reports before you decide on anything.</p>
    <label for="r-q">Search universities or courses</label>
    <input type="search" id="r-q" value="${esc(initial)}" placeholder="e.g. Keio, statistics, psychology">
    <p class="hint" id="r-count" aria-live="polite"></p>
    <div id="r-list"></div>`;

  const input = document.getElementById("r-q");
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    const has = (s) => s && String(s).toLowerCase().includes(q);
    const shown = REPORT_UNIS.map((u) => {
      if (!q || has(u.name)) return { u, courses: u.courses || [] };
      const courses = (u.courses || []).filter((c) => has(c.host_course) || has(c.recognised_as));
      return courses.length ? { u, courses, filtered: true } : null;
    }).filter(Boolean);
    document.getElementById("r-count").textContent = q
      ? `${shown.length} of ${REPORT_UNIS.length} universities match "${input.value.trim()}"`
      : `${REPORT_UNIS.length} universities`;
    document.getElementById("r-list").innerHTML = shown.map(reportCard).join("")
      || `<p class="empty">Nothing matches. Try a shorter word or a course topic.</p>`;
  };
  input.addEventListener("input", draw);
  draw();
}

// ---------- Course matcher ----------
// Simple keyword overlap between each home elective and each host course.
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
          ${s < 0.2 ? "Weak match. Check the syllabus" : Math.round(s * 100) + "% topic overlap"}</div>`).join("") + `</div>`;
    }).join("") + `<p class="hint">This is a keyword guess, not an approval. Your exam board decides.</p>`;
  };
}
const lines = (id) => document.getElementById(id).value.split("\n").map((s) => s.trim()).filter(Boolean);

// ---------- Share your exchange ----------
function renderShare() {
  app.innerHTML = `
    <h1>Write a guide for the next student</h1>
    <p class="lede">Ten minutes of your time can save someone weeks of emails.</p>
    <label for="s-uni">University and city</label><input type="text" id="s-uni">
    <label for="s-steps">How did you apply? <span class="hint">one step per line</span></label><textarea id="s-steps"></textarea>
    <label for="s-courses">Courses you took <span class="hint">one per line: course; ECTS; what it counted as at home</span></label>
    <textarea id="s-courses" placeholder="Deep Learning; 6; Elective ML&#10;Japanese I; 4; Free elective"></textarea>
    <label for="s-tips">What do you wish you'd known?</label><textarea id="s-tips"></textarea>
    <button id="send">Send guide</button>`;

  document.getElementById("send").onclick = () => {
    const body = ["University: " + val("s-uni"), "", "How I applied:", val("s-steps"), "",
      "Courses:", val("s-courses"), "", "Tips:", val("s-tips")].join("\n");
    location.href = `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent("Exchange Helper guide: " + val("s-uni"))}&body=${encodeURIComponent(body)}`;
  };
}
const val = (id) => document.getElementById(id).value.trim();

// Start after everything above is defined
route();
