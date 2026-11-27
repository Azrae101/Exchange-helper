// Flags on information that may be outdated, conflicting or wrong.
// Students send flags from the site (they arrive by email with a ready-made entry).
// A maintainer pastes the entry here while checking it, then sets status to "resolved"
// with a resolution note once the section is fixed or confirmed. Keep resolved flags as a record.
//
// Guide flags:   guide = the guide's id, section = the section's exact title
// Report flags:  university = the exact name in data/reports.js,
//                part = "summary" | "tips" | "warnings" | "housing" | "courses"
// type:   outdated | conflict | wrong | source
// status: open | resolved

const FLAGS = [
  {
    id: "2026-11-27-ustc-visa",
    guide: "ustc",
    section: "Visa for Danish citizens",
    type: "outdated",
    reported: "2026-11-27",
    status: "open",
    note: "The visa-free scheme is stated to run until 31 December 2026, and the camp usually ends around New Year. Check whether it has been extended before you rely on it.",
  },
  {
    id: "2026-11-27-cupl-health-check",
    university: "China University of Political Science and Law",
    part: "summary",
    type: "conflict",
    reported: "2026-11-27",
    status: "open",
    note: "Two reports disagree on what the health check cost: one says about 12,000 DKK, a later one says about 1,800 DKK and that the higher figure is wrong. Ask the clinic for the current price.",
  },
];
