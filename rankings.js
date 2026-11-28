// Rankings shared by destinations.html (Where to go) and the Reviews hub in home.html.
// Needs data/reports.js loaded first, and data/external.js if present. Everything comes from the travel reports; nothing is invented.
//
// Reports from other universities' students (data/external.js) are merged in where they are comparable:
// report counts, social life and the other host-side problems. They are left out of:
// - "would recommend": they rarely give a rating, so a "no" could almost never be coded;
// - rent: they have no structured rent;
// - paperwork and the other HOME_SIDE categories: they were coded for problems at the host only.
(function () {
  const MIN = 3, K = 3; // minimum reports to rank on Where to go, and how strongly small samples are pulled toward the average
  // Problems that happen at the student's home university. Counted from AU reports only.
  const HOME_SIDE = new Set(["choosing", "application", "documents", "deadlines", "preapproval", "funding", "recognition", "grades"]);
  const PAPER = new Set(["documents", "visa", "application", "host-contact", "english-test", "preapproval", "recognition", "transcript"]);

  const fmt = (n) => Math.round(n).toLocaleString("en");
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const reportsWith = (u, test) => new Set((u.problems || []).filter(test).map((p) => p.report)).size;
  const avg = (rows, num, den) => sum(rows, num) / Math.max(1, sum(rows, den));
  const smooth = (x, n, prior) => (x + K * prior) / (n + K);

  const external = (name) => (typeof EXTERNAL !== "undefined" && EXTERNAL.universities && EXTERNAL.universities[name]) || null;

  // One record per university, with everything the rankings need.
  // n = all reports (AU + other universities); nAU = AU reports, the base for recommend and paperwork.
  const uniRow = (u) => {
    const x = external(u.name);
    const extWith = (cat) => x ? new Set(x.problems.filter((p) => p.category === cat).map((p) => p.report)).size : 0;
    const extSocial = extWith("social");
    const nExt = x ? x.report_count : 0;
    return {
      name: u.name, country: u.country, n: u.report_count + nExt, nAU: u.report_count, nExt,
      yes: u.recommend_yes, rated: u.recommend_total,
      paper: u.paperwork_problems, paperN: u.report_count,
      socialReports: reportsWith(u, (p) => p.category === "social") + extSocial,
      praise: u.social_mentions, cost: u.monthly_cost_dkk, capped: u.rent_censored, costText: u.cost_text,
      // Host-side, so pooled across AU and other universities' reports
      housingReports: reportsWith(u, (p) => p.category === "housing") + extWith("housing"),
      languageReports: reportsWith(u, (p) => p.category === "language") + extWith("language"),
    };
  };

  // One record per country, adding up its universities. Rent is the median of the universities' rents.
  function countryRows(unis) {
    const by = {};
    unis.forEach((u) => (by[u.country] ||= []).push(u));
    return Object.entries(by).map(([c, us]) => {
      const costs = us.filter((u) => u.cost).map((u) => u.cost);
      return { name: c, country: `${us.length} ${us.length === 1 ? "university" : "universities"}`, n: sum(us, (u) => u.n),
        nAU: sum(us, (u) => u.nAU), nExt: sum(us, (u) => u.nExt), paperN: sum(us, (u) => u.paperN),
        yes: sum(us, (u) => u.yes), rated: sum(us, (u) => u.rated), paper: sum(us, (u) => u.paper),
        socialReports: sum(us, (u) => u.socialReports), praise: sum(us, (u) => u.praise),
        cost: costs.length ? median(costs) : null, capped: costs.length && median(costs) >= 5000 };
    });
  }

  // Averages over the rows being ranked; small samples are pulled toward these.
  const priors = (rows) => ({ rec: avg(rows, (r) => r.yes, (r) => r.rated), soc: avg(rows, (r) => r.socialReports, (r) => r.n), paper: avg(rows, (r) => r.paper, (r) => r.paperN) });

  // Each metric returns a score for a row: lower score ranks higher when asc is true.
  const METRICS = {
    overall: { label: "Overall best", asc: true, why: "Ranked by a weighted combination of all factors: recommendation rate (most important), low paperwork problems, good social life, and affordable rent. Places with few reports are pulled toward the average.",
      score: (r, g) => {
        const rec = smooth(r.yes, r.rated, g.rec);
        const paper = smooth(r.paper, r.paperN, g.paper);
        const social = smooth(r.socialReports, r.n, g.soc);
        const costScore = r.cost ? Math.min(r.cost / 10000, 1) : 0.5; // 0-1, 0.5 when rent is unknown
        // Weighted: recommendation 40%, paperwork 30%, social 20%, rent 10%. Lower is better.
        return (1 - rec) * 0.4 + paper * 0.3 + social * 0.2 + costScore * 0.1;
      },
      value: (r) => `${r.rated ? Math.round(100 * r.yes / r.rated) : 0}%<small> overall fit</small>` },
    popular: { label: "Most popular", asc: false, why: "Ranked by how many students wrote a travel report about the place: AU students and students from four other universities.",
      score: (r) => r.n, value: (r) => `${r.n}<small> reports</small>` },
    rated: { label: "Highest rated", asc: false, why: "Ranked by the share of AU students who would recommend the place (other universities' reports rarely give a rating, so they're left out here). Places with few reports are pulled toward the average so one happy student doesn’t put a place first.",
      score: (r, g) => smooth(r.yes, r.rated, g.rec), value: (r) => `${r.rated ? Math.round(100 * r.yes / r.rated) : 0}%<small> would recommend</small>` },
    social: { label: "Best social life", asc: true, why: "Ranked by how rarely students (AU and other universities) wrote that it was hard to meet people, with praise for the social side as the tie-break. Fewer complaints is not the same as a wild social scene.",
      score: (r, g) => smooth(r.socialReports, r.n, g.soc) - r.praise * 1e-4, value: (r) => `${Math.round(100 * r.socialReports / r.n)}%<small> had trouble meeting people</small>` },
    paper: { label: "Easiest paperwork", asc: true, why: "Ranked by paperwork problems per AU report: documents, visa, application, waiting for the host, pre-approval, credit recognition and transcripts. Other universities' reports are left out because most of these steps happen at the student's own university.",
      score: (r, g) => smooth(r.paper, r.paperN, g.paper), value: (r) => `${(r.paper / Math.max(1, r.paperN)).toFixed(1)}<small> problems per report</small>` },
    cheap: { label: "Cheapest", asc: true, why: "Ranked by typical monthly rent in DKK from the housing entries in AU reports. This is rent only. Places where students reported more than 5,000 DKK are grouped at the end.",
      score: (r) => r.cost, value: (r) => r.capped ? `5,000+<small> DKK rent a month</small>` : `~${fmt(r.cost)}<small> DKK rent a month</small>`, need: (r) => r.cost != null },
  };

  // Sort rows by a metric. Rows the metric can't score (e.g. no rent reported) come back separately.
  function rank(rows, metric, g = priors(rows)) {
    const M = METRICS[metric];
    const ranked = rows.filter((r) => (M.need ? M.need(r) : true));
    const unranked = rows.filter((r) => !ranked.includes(r));
    const sign = M.asc ? 1 : -1;
    ranked.sort((a, b) => sign * (M.score(a, g) - M.score(b, g)) || b.n - a.n || a.name.localeCompare(b.name));
    return { ranked, unranked, g };
  }

  // ---------- "Help me choose" questionnaire on Where to go ----------
  // Regions for the countries in the reports. Greenland sits with Europe (part of the Danish Realm).
  const REGION = {
    Europe: ["Austria", "Belgium", "Czech Republic", "Finland", "France", "Germany", "Greece", "Greenland", "Hungary", "Iceland",
      "Ireland", "Italy", "Latvia", "Lithuania", "Netherlands", "Norway", "Poland", "Portugal", "Slovenia", "Spain", "Sweden",
      "Switzerland", "Türkiye", "United Kingdom"],
    Asia: ["China", "India", "Japan", "Kazakhstan", "South Korea", "Malaysia", "Singapore", "Taiwan", "Thailand"],
    "North America": ["Canada", "United States"],
    "Latin America": ["Argentina", "Brazil", "Chile", "Mexico", "Peru"],
    "Australia and New Zealand": ["Australia", "New Zealand"],
    "Middle East and Africa": ["Egypt", "Israel"],
  };
  const regionOf = (country) => Object.keys(REGION).find((r) => REGION[r].includes(country)) || "Other";
  // EU/EEA countries and Switzerland: EU citizens can study there without a visa (free movement).
  const NO_VISA = new Set(["Austria", "Belgium", "Czech Republic", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland",
    "Ireland", "Italy", "Latvia", "Lithuania", "Netherlands", "Norway", "Poland", "Portugal", "Slovenia", "Spain", "Sweden", "Switzerland"]);

  const QUESTIONS = [
    { id: "region", q: "Where would you like to go?", options: [["any", "Anywhere"], ...Object.keys(REGION).map((r) => [r, r])] },
    { id: "visa", q: "Would you rather avoid applying for a visa?", hint: "For EU citizens, EU/EEA countries and Switzerland need no visa.",
      options: [["avoid", "Yes, EU/EEA or Switzerland only"], ["fine", "No, a visa is fine"]] },
    { id: "budget", q: "How much can you spend on rent each month?", hint: "Typical rent from AU students' reports. Total living costs are higher.",
      options: [["3000", "Under 3,000 DKK"], ["5000", "Up to 5,000 DKK"], ["any", "Rent won't decide it"]] },
    { id: "priority", q: "What matters most to you?",
      options: [["rated", "That students recommend it"], ["social", "Meeting people easily"], ["paper", "Little paperwork"], ["cheap", "Low rent"]] },
    { id: "housing", q: "How do you feel about finding housing?",
      options: [["easy", "I want it to be easy"], ["manage", "I'll manage"]] },
    { id: "language", q: "Do you want to get by in English in daily life?",
      options: [["english", "Yes, please"], ["any", "I don't mind a language barrier"]] },
    { id: "evidence", q: "How much do you want to know about a place before you go?",
      options: [["5", "A lot: at least 5 travel reports"], ["3", "Some: at least 3 reports"], ["1", "Any amount"]] },
  ];

  // Returns { picks, matched, relax }: the 5 best universities for the answers, how many passed the filters,
  // and (when none did) which answer to relax. Lower score is better; each criterion is a 0-1 rank among the matches.
  function suggest(unis, a) {
    const minN = Number(a.evidence || 1);
    const steps = [
      ["region", (r) => a.region === "any" || !a.region || regionOf(r.country) === a.region],
      ["visa", (r) => a.visa !== "avoid" || NO_VISA.has(r.country)],
      ["budget", (r) => !a.budget || a.budget === "any" || (r.cost != null && !r.capped && r.cost <= Number(a.budget))],
      ["evidence", (r) => r.n >= minN],
    ];
    let pool = unis, relax = null;
    for (const [id, test] of steps) {
      const next = pool.filter(test);
      if (!next.length && !relax) relax = id;
      pool = next;
    }
    if (!pool.length) return { picks: [], matched: 0, relax };
    const g = priors(unis);
    const pct = (f) => { // rank 0 (best) .. 1 (worst) for a "lower is better" value
      const vals = pool.map(f), sorted = [...vals].sort((x, y) => x - y);
      return (v) => pool.length === 1 ? 0 : sorted.indexOf(v) / (pool.length - 1);
    };
    const share = (k) => (r) => smooth(r[k], r.n, avg(unis, (u) => u[k], (u) => u.n));
    const crit = [[1, (r) => METRICS.overall.score(r, g)]];
    const P = METRICS[a.priority];
    if (P) crit.push([1.5, (r) => (P.need && !P.need(r)) ? Infinity : (P.asc ? 1 : -1) * P.score(r, g)]);
    if (a.housing === "easy") crit.push([1, share("housingReports")]);
    if (a.language === "english") crit.push([1, share("languageReports")]);
    const ranks = crit.map(([w, f]) => { const rk = pct(f); return [w, (r) => rk(f(r))]; });
    const scored = pool.map((r) => ({ r, score: ranks.reduce((t, [w, f]) => t + w * f(r), 0) }));
    scored.sort((x, y) => x.score - y.score || y.r.n - x.r.n);
    return { picks: scored.slice(0, 5).map((x) => x.r), matched: pool.length, relax: null };
  }

  window.RANKINGS = { MIN, K, HOME_SIDE, METRICS, fmt, sum, uniRow, countryRows, priors, rank, external,
    REGION, regionOf, NO_VISA, QUESTIONS, suggest };
})();
