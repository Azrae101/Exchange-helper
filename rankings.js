// Rankings shared by destinations.html (Where to go) and the Reviews hub in home.html.
// Needs data/reports.js loaded first. Everything comes from the travel reports; nothing is invented.
(function () {
  const MIN = 3, K = 3; // minimum reports to rank on Where to go, and how strongly small samples are pulled toward the average
  const PAPER = new Set(["documents", "visa", "application", "host-contact", "english-test", "preapproval", "recognition", "transcript"]);

  const fmt = (n) => Math.round(n).toLocaleString("en");
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const reportsWith = (u, test) => new Set((u.problems || []).filter(test).map((p) => p.report)).size;
  const avg = (rows, num, den) => sum(rows, num) / Math.max(1, sum(rows, den));
  const smooth = (x, n, prior) => (x + K * prior) / (n + K);

  // One record per university, with everything the rankings need.
  const uniRow = (u) => ({
    name: u.name, country: u.country, n: u.report_count, yes: u.recommend_yes, rated: u.recommend_total,
    paper: u.paperwork_problems, socialReports: reportsWith(u, (p) => p.category === "social"),
    praise: u.social_mentions, cost: u.monthly_cost_dkk, capped: u.rent_censored, costText: u.cost_text,
  });

  // One record per country, adding up its universities. Rent is the median of the universities' rents.
  function countryRows(unis) {
    const by = {};
    unis.forEach((u) => (by[u.country] ||= []).push(u));
    return Object.entries(by).map(([c, us]) => {
      const costs = us.filter((u) => u.cost).map((u) => u.cost);
      return { name: c, country: `${us.length} ${us.length === 1 ? "university" : "universities"}`, n: sum(us, (u) => u.n),
        yes: sum(us, (u) => u.yes), rated: sum(us, (u) => u.rated), paper: sum(us, (u) => u.paper),
        socialReports: sum(us, (u) => u.socialReports), praise: sum(us, (u) => u.praise),
        cost: costs.length ? median(costs) : null, capped: costs.length && median(costs) >= 5000 };
    });
  }

  // Averages over the rows being ranked; small samples are pulled toward these.
  const priors = (rows) => ({ rec: avg(rows, (r) => r.yes, (r) => r.rated), soc: avg(rows, (r) => r.socialReports, (r) => r.n), paper: avg(rows, (r) => r.paper, (r) => r.n) });

  // Each metric returns a score for a row: lower score ranks higher when asc is true.
  const METRICS = {
    overall: { label: "Overall best", asc: true, why: "Ranked by a weighted combination of all factors: recommendation rate (most important), low paperwork problems, good social life, and affordable rent. Places with few reports are pulled toward the average.",
      score: (r, g) => {
        const rec = smooth(r.yes, r.rated, g.rec);
        const paper = smooth(r.paper, r.n, g.paper);
        const social = smooth(r.socialReports, r.n, g.soc);
        const costScore = r.cost ? Math.min(r.cost / 10000, 1) : 0.5; // 0-1, 0.5 when rent is unknown
        // Weighted: recommendation 40%, paperwork 30%, social 20%, rent 10%. Lower is better.
        return (1 - rec) * 0.4 + paper * 0.3 + social * 0.2 + costScore * 0.1;
      },
      value: (r) => `${r.rated ? Math.round(100 * r.yes / r.rated) : 0}%<small> overall fit</small>` },
    popular: { label: "Most popular", asc: false, why: "Ranked by how many students wrote a travel report about the place.",
      score: (r) => r.n, value: (r) => `${r.n}<small> reports</small>` },
    rated: { label: "Highest rated", asc: false, why: "Ranked by the share of students who would recommend the place. Places with few reports are pulled toward the average so one happy student doesn’t put a place first.",
      score: (r, g) => smooth(r.yes, r.rated, g.rec), value: (r) => `${r.rated ? Math.round(100 * r.yes / r.rated) : 0}%<small> would recommend</small>` },
    social: { label: "Best social life", asc: true, why: "Ranked by how rarely students wrote that it was hard to meet people, with praise for the social side as the tie-break. Fewer complaints is not the same as a wild social scene.",
      score: (r, g) => smooth(r.socialReports, r.n, g.soc) - r.praise * 1e-4, value: (r) => `${Math.round(100 * r.socialReports / r.n)}%<small> had trouble meeting people</small>` },
    paper: { label: "Easiest paperwork", asc: true, why: "Ranked by paperwork problems per report: documents, visa, application, waiting for the host, pre-approval, credit recognition and transcripts.",
      score: (r, g) => smooth(r.paper, r.n, g.paper), value: (r) => `${(r.paper / r.n).toFixed(1)}<small> problems per report</small>` },
    cheap: { label: "Cheapest", asc: true, why: "Ranked by typical monthly rent in DKK from the housing entries. This is rent only. Places where students reported more than 5,000 DKK are grouped at the end.",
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

  window.RANKINGS = { MIN, K, METRICS, fmt, sum, uniRow, countryRows, priors, rank };
})();
