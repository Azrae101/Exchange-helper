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
    const extSocial = x ? new Set(x.problems.filter((p) => p.category === "social").map((p) => p.report)).size : 0;
    const nExt = x ? x.report_count : 0;
    return {
      name: u.name, country: u.country, n: u.report_count + nExt, nAU: u.report_count, nExt,
      yes: u.recommend_yes, rated: u.recommend_total,
      paper: u.paperwork_problems, paperN: u.report_count,
      socialReports: reportsWith(u, (p) => p.category === "social") + extSocial,
      praise: u.social_mentions, cost: u.monthly_cost_dkk, capped: u.rent_censored, costText: u.cost_text,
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

  window.RANKINGS = { MIN, K, HOME_SIDE, METRICS, fmt, sum, uniRow, countryRows, priors, rank, external };
})();
