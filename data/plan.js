// Tasks for "Plan my exchange", grouped by the eight stages in data/guides.js.
//
// months: suggested timing in months before the semester starts (negative = after it starts).
//   Only set it when a real, dated exchange backs it up (PLAN_TIMING_SOURCE below). Otherwise leave it out:
//   the site then shows "no fixed date" with the `when` text instead of making one up.
// scope: who sets the real deadline, shown as a label on the task.
//   general     = the same for everyone
//   home        = your home university decides (deadlines, forms, recognition)
//   host        = varies by host university (applications, courses, housing)
//   destination = varies by country (visa, insurance, residence rules)
// note: extra context, e.g. what happened in the example exchange.
// link: a page on the site. "{guide}" is replaced with the chosen destination's page.

const PLAN_TIMING_SOURCE = {
  label: "one AU student's exchange to Sophia University, Tokyo (semester started April 2026)",
  href: "#guide-sophia/decide/sec-0",
};

const PLAN_TASKS = [
  // Decide
  { id: "decide-deadline", stage: "Decide", scope: "home", when: "Before anything else",
    text: "Find your home university's exchange application deadline and go to its info meeting." },
  { id: "decide-shortlist", stage: "Decide", scope: "general", when: "Before your home application",
    text: "Shortlist universities: compare semester dates, application deadlines, credit conversion and courses taught in English.",
    link: "#exchanges" },
  { id: "decide-reports", stage: "Decide", scope: "general", when: "Before your home application",
    text: "Read student guides and travel reports for the places on your shortlist.", link: "{guide}" },

  // Apply at home university
  { id: "home-apply", stage: "Apply at home university", scope: "home", months: 17,
    text: "Send your exchange application to your home university, with your priorities in order." },
  { id: "home-answer", stage: "Apply at home university", scope: "home", months: 15,
    text: "Get your home university's answer: a place at a host university (nomination)." },

  // Apply to host university
  { id: "host-english", stage: "Apply to host university", scope: "host", when: "As soon as you have a place",
    text: "Ask in writing what proof of English (or other language) the host accepts this year." },
  { id: "host-documents", stage: "Apply to host university", scope: "host", months: 7,
    text: "Collect the host's application documents, e.g. transcript, recommendation letters, health certificate or language proof.",
    note: "Medical checks and recommendation letters take weeks to get, so start early." },
  { id: "host-apply", stage: "Apply to host university", scope: "host", months: 6,
    text: "Apply to the host university before its deadline." },
  { id: "host-answer", stage: "Apply to host university", scope: "host", months: 5,
    text: "Get the host's acceptance letter." },

  // Courses and pre-approval
  { id: "courses-find", stage: "Courses and pre-approval", scope: "host", months: 7,
    text: "Find courses in the host's course catalogue, and save each syllabus as a PDF.",
    note: "Syllabus links can stop working, so keep a copy." },
  { id: "courses-preapprove", stage: "Courses and pre-approval", scope: "home", months: 6,
    text: "Apply for pre-approval of your courses at home. Get more courses approved than you need." },
  { id: "courses-update", stage: "Courses and pre-approval", scope: "host", when: "When the host publishes this year's course list",
    text: "Check your courses against the new course list and update your pre-approval if courses changed." },

  // Money
  { id: "money-grants", stage: "Money", scope: "general", months: 7,
    text: "Search and apply for grants and scholarships.",
    note: "In the example, the search started 5 months before, and the student wished they had started earlier." },
  { id: "money-budget", stage: "Money", scope: "destination", when: "Before you accept the place",
    text: "Make a monthly budget. Travel reports list rent and living costs per university.", link: "{guide}" },

  // Visa, insurance and moving
  { id: "visa-documents", stage: "Visa, insurance and moving", scope: "destination", months: 2,
    text: "Get the documents your visa needs from the host (for Japan, the Certificate of Eligibility).",
    note: "These can arrive late: two students at the same university got theirs more than two weeks apart." },
  { id: "visa-apply", stage: "Visa, insurance and moving", scope: "destination", months: 2,
    text: "Apply for your visa or residence permit as soon as you have the documents.",
    note: "In the example, the visa was ready 8 days after applying." },
  { id: "visa-insurance", stage: "Visa, insurance and moving", scope: "destination", when: "Before you book travel",
    text: "Arrange insurance, and check what your home country's coverage includes abroad." },
  { id: "visa-travel", stage: "Visa, insurance and moving", scope: "host", months: 1,
    text: "Book travel so you arrive before the host's orientation.",
    note: "In the example, the student arrived 10 days before the first orientation day." },

  // Housing
  { id: "housing-options", stage: "Housing", scope: "host", when: "When you apply to the host",
    text: "Find out whether the host offers housing and when you apply for it.",
    note: "Some hosts let you rank their housing in the application; others leave you to find a place yourself." },
  { id: "housing-confirm", stage: "Housing", scope: "host", months: 2,
    text: "Get your housing confirmed before you book travel." },

  // Coming home
  { id: "back-departure", stage: "Coming home", scope: "host", when: "Before you leave",
    text: "Do the host's departure tasks (e.g. a departure notification), or you may not get a transcript." },
  { id: "back-transcript", stage: "Coming home", scope: "host", months: -5,
    text: "Check that the host sends your official transcript to your home university.",
    note: "In the example, the transcript was emailed about 5 months after the semester started." },
  { id: "back-recognition", stage: "Coming home", scope: "home", when: "When the transcript arrives",
    text: "Apply for credit recognition at your home university." },
  { id: "back-share", stage: "Coming home", scope: "general", when: "When you're back",
    text: "Write your travel report, and share what you learned for the next student.", link: "#share" },
];
