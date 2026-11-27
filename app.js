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

function loadChoice(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function saveChoice(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}
function homeUniversityOptions() {
  const reports = typeof REPORTS !== "undefined" && REPORTS.universities
    ? REPORTS.universities.map((u) => u.name).filter(Boolean)
    : [];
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

// ---------- Router ----------
function route() {
  const hash = location.hash.slice(1) || "guides";
  const section = hash.startsWith("guide-") ? "guides" : hash;
  document.querySelectorAll("nav a").forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === "#" + section));

  if (hash.startsWith("guide-")) renderGuide(hash.slice(6));
  else if (hash === "finder") renderFinder();
  else if (hash === "reports") renderReports();
  else if (hash === "matcher") renderMatcher();
  else if (hash === "share") renderShare();
  else renderGuides();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

// ---------- Guide list ----------
function renderGuides() {
  const selected = loadChoice(HOME_UNIVERSITY_KEY, "Aarhus University");
  app.innerHTML = `
    <div class="hero">
      <h1>Exchange and camp guides from students who already went</h1>
      <p class="lede">The application steps, the courses that actually got approved back home,
      and what nobody tells you, written by students, per university.</p>
    </div>
    <div class="wiki-controls">
      <label for="home-university">Home university
        <select id="home-university">
          ${homeUniversityOptions().map((name) =>
            `<option value="${esc(name)}" ${name === selected ? "selected" : ""}>${esc(name)}</option>`).join("")}
        </select>
      </label>
    </div>
    <ul class="guide-list">
      ${GUIDES.map((g) => `
        <li><a href="#guide-${g.id}">
          ${badge(g)}
          <div><h2>${esc(g.name)}</h2><p>${esc(g.kind || "Exchange")}<br>${esc(g.city)}</p></div>
        </a></li>`).join("")}
    </ul>
    <p style="margin-top:2rem">Been on exchange somewhere else? <a href="#share">Write a guide</a>.</p>`;
  document.getElementById("home-university").addEventListener("change", (event) => {
    saveChoice(HOME_UNIVERSITY_KEY, event.target.value);
  });
  fixMissingLogos();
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

function renderSection(g, sec, si) {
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
  return `<section class="${sec.added ? "added" : ""}"><h2>${esc(sec.title)}</h2>${intro}${body}${outro}</section>`;
}

function renderGuide(id) {
  const g = GUIDES.find((x) => x.id === id);
  if (!g) { app.innerHTML = `<h1>Guide not found</h1><p><a href="#guides">See all guides</a></p>`; return; }

  const homeUniversity = loadChoice(HOME_UNIVERSITY_KEY, "Aarhus University");
  let stage = loadChoice(STAGE_KEY, "Decide");
  if (!EXCHANGE_STAGES.includes(stage)) stage = "Decide";
  let level = loadChoice(LEVEL_KEY, "general");
  if (!["general", "home", "destination"].includes(level)) level = "general";

  const coursesHtml = stage !== "Courses and pre-approval" || !g.courses || !g.courses.length ? "" : `
    <section><h2>Courses and how they transfer</h2>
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

  const stageSections = g.sections.map((sec, index) => ({ sec, index })).filter(({ sec }) =>
    inferStage(sec) === stage &&
    (sec.level || "general") === level);

  let stageContent = stageSections.map(({ sec, index }) => renderSection(g, sec, index)).join("");
  if (!stageContent) {
    if (level === "home") {
      stageContent = homeUniversity === "Aarhus University"
        ? `<p class="empty">No verified Aarhus University information has been added for this stage. Check with your international office before making decisions.</p>`
        : `<p class="empty">No verified home-university information has been added for ${esc(homeUniversity)}. Confirm requirements and deadlines with your international office.</p>`;
    } else if (level === "destination") {
      stageContent = `<p class="empty">No verified destination information has been added for this stage. Check the host university's official instructions.</p>`;
    } else {
      stageContent = `<p class="empty">No general information has been added for this stage. Use only official and verified sources until details are available.</p>`;
    }
  }

  app.innerHTML = `
    <article class="guide">
      <div class="guide-head">
        ${badge(g, true)}
        <div><h1>${esc(g.name)}</h1><p class="lede">${esc(g.kind || "Exchange")}<br>${esc(g.city)}</p></div>
      </div>
      <p class="byline">Written by ${esc(g.author)}</p>
      <p>${esc(g.summary)}</p>
      ${g.facts && g.facts.length ? `<dl class="facts">${g.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      <div class="wiki-controls guide-controls">
        <label for="guide-home-university">Home university
          <select id="guide-home-university">
            ${homeUniversityOptions().map((name) =>
              `<option value="${esc(name)}" ${name === homeUniversity ? "selected" : ""}>${esc(name)}</option>`).join("")}
          </select>
        </label>
        <fieldset class="level-filter">
          <legend>Information level</legend>
          ${["general", "home", "destination"].map((value) =>
            `<label class="inline"><input type="radio" name="guide-level" value="${value}" ${level === value ? "checked" : ""}> ${value === "home" ? "Home university and country" : value === "destination" ? "Destination" : "General"}</label>`).join("")}
        </fieldset>
      </div>
      <nav class="stage-nav" aria-label="Exchange stages">
        ${EXCHANGE_STAGES.map((name) =>
          `<button type="button" class="stage-button ${stage === name ? "active" : ""}" data-stage="${esc(name)}">${esc(name)}</button>`).join("")}
      </nav>
      <div class="stage-content">${stageContent}${coursesHtml}</div>
      <p class="feedback"><a href="${FEEDBACK_URL}" target="_blank" rel="noopener">Was this guide useful? Tell us in 1 minute.</a></p>
    </article>`;

  fixMissingLogos();
  document.getElementById("guide-home-university").addEventListener("change", (event) => {
    saveChoice(HOME_UNIVERSITY_KEY, event.target.value);
    renderGuide(id);
  });
  app.querySelectorAll(".stage-button").forEach((button) => button.addEventListener("click", () => {
    saveChoice(STAGE_KEY, button.dataset.stage);
    renderGuide(id);
  }));
  app.querySelectorAll("input[name='guide-level']").forEach((radio) => radio.addEventListener("change", () => {
    saveChoice(LEVEL_KEY, radio.value);
    renderGuide(id);
  }));
  app.querySelectorAll(".checklist input").forEach((box) => box.addEventListener("change", () => {
    const v = loadChecks(g.id); v[box.dataset.key] = box.checked; saveChecks(g.id, v);
  }));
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
  const unis = (typeof REPORTS !== "undefined" && REPORTS.universities) || [];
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
          <span class="hint">${u.report_count} report${u.report_count === 1 ? "" : "s"}${u.recommend_total ? `<br>${u.recommend_yes} of ${u.recommend_total} would recommend` : ""}</span></summary>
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
    <tbody>${courses.map((c) => `<tr>${showUni ? `<td>${esc(c.uni)}</td>` : ""}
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
    location.href = `mailto:${SHARE_EMAIL}?subject=${encodeURIComponent("Swapnotes guide: " + val("s-uni"))}&body=${encodeURIComponent(body)}`;
  };
}
const val = (id) => document.getElementById(id).value.trim();

// Start after everything above is defined
route();