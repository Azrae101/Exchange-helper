// All guide content lives here. Edit this file to add or change guides.
// Section types: "timeline" ({ date, text, note? }), "steps" (ordered), "list" (bullets), "checklist" (tickable, saved in the browser).
// logo: path to the university logo. If the file is missing, the code (e.g. TYO) is shown as a stamp instead.
// coursesAfter: show the course table after this many sections (default 2).
// An item is either a string or { text, url }. Items starting with "TODO" are hidden on the site.
//
// Fields used by the guide finder and the front page:
//   country  host country, used for the "countries" filter
//   home     the author's home university
//   kind     "Semester exchange", "Winter camp", ... (contains "exchange" = full semester)
//   reviews  [{ rating: 1-5, text: "..." }]. Guides with reviews show up under "Most popular places".

const GUIDES = [
  {
    id: "sophia",
    code: "TYO",
    logo: "img/logos/sophia.png",
    kind: "Semester exchange",
    name: "Sophia University",
    city: "Tokyo, Japan (Yotsuya campus)",
    country: "Japan",
    home: "Aarhus University",
    reviews: [],
    author: "Clara, Cognitive Science (BSc), Aarhus University",
    when: "Spring semester 2026",
    summary:
      "I took a semester of electives (tilvalg) at Sophia through its English-taught exchange programme in the Faculty of Liberal Arts. " +
      "The semester runs April to July, but the paperwork starts about a year and a half earlier: I applied in November 2024 and landed in Tokyo in April 2026. " +
      "Below is the order I did things in, the documents, how I chose housing, and what to do before you fly home so your credits get recognised.",
    facts: [
      ["Semester", "April to July (status ends 20 September)"],
      ["Credits", "15 Sophia credits = 30 ECTS"],
      ["Language", "English-taught programme"],
      ["Class periods", "6 per day, 9:00 to 20:50"],
      ["Application to arrival", "17 months"],
    ],
    coursesAfter: 3,   // show the course table after the first 3 sections

    sections: [
      {
        title: "My timeline, from application to Tokyo",
        type: "timeline",
        intro: "The months from my own exchange. The whole process took me 17 months, so plan backwards from the semester you want.",
        items: [
          { date: "November 2024", text: "Sent my exchange application to Aarhus University, with Japan as the destination." },
          { date: "January 2025", text: "Got AU's answer: a place at Sophia University and an assigned supervisor." },
          { date: "September 2025", text: "Prepared the paperwork for the Sophia application: chest X-ray, medical certificate, transcript of grades, my ranking of Sophia's student housing options, and more." },
          { date: "October 2025", text: "Applied directly to Sophia University." },
          { date: "November 2025", text: "Got Sophia's answer and started searching for scholarships." },
          { date: "February 2026", text: "Received my Certificate of Eligibility (CoE) from Sophia, which you need for the visa.",
            note: "Mine came on 6 February, but another AU student got theirs on 23 February. Don't count on an early date." },
          { date: "March 2026", text: "Went to the Japanese embassy in Copenhagen for the student visa, with my CoE, passport, a photo and the completed visa form.",
            note: "Another AU student said it took about two weeks from handing in the documents to collecting the visa. With a late CoE, there's little time to travel before the semester." },
          { date: "April 2026", text: "Finally in Japan 🥳🌸" },
        ],
      },
      {
        title: "Also good to know at AU",
        type: "list",
        items: [
          { text: "An exchange can count as a 30 ECTS elective (tilvalg). Apply for the elective slot in DANS (in my year: late February to 15 April). You need 60 ECTS passed, and it's safest to add more than one priority, including one without admission requirements.", url: "https://bachelor.au.dk/tilvalg", label: "About tilvalg at AU" },
          "Apply for pre-approval of your courses in MoveOn (my deadline was 1 October). Check how ECTS conversion works there before you choose.",
          "Expect long quiet periods. Coordination between universities is slow, and silence usually doesn't mean something went wrong.",
        ],
      },
      {
        title: "Documents for the Sophia application",
        type: "checklist",
        intro: "Tick them off as you go. Your progress is saved in this browser.",
        items: [
          "Application form (you can download it after finishing the online application in the portal)",
          "Certificate of health (Sophia's form)",
          "Chest X-ray result",
          "Digital colour photo",
          "Copy of your passport",
          "Official academic transcript(s)",
          "List of courses you're currently taking, if they aren't on the transcript",
          "Letter of academic recommendation (Sophia's form)",
          "Proof of English proficiency (see the warning below)",
          "Academic purpose essay (about 1,000 characters): why Sophia, which courses, how they fit your studies",
          "Your ranking of Sophia's student housing options",
          "Application for Certificate of Eligibility (CoE)",
        ],
      },
      {
        title: "Watch out: English proficiency",
        type: "list",
        items: [
          "In my year, a letter from AU's international advisor for Sophia was accepted as proof, because Cognitive Science is taught in English.",
          "The year after, a student was told late in the process that this was no longer enough and that an official English test score was required. A last-minute test costs more.",
          "Ask AU's international office in writing what Sophia accepts this year, before the application window opens.",
        ],
      },
      {
        title: "Before you fly",
        type: "checklist",
        items: [
          "Open an account with a travel-friendly card (I used Revolut). Handy for paying people in Japan",
          "Bringing medication? Check Japan's import rules and fill in the online forms in time",
          "Student visa at the Japanese embassy in Copenhagen: CoE, passport, a photo and the completed visa form. Allow about two weeks",
          "Extend your travel insurance. Mine (IDA) only covered 60 days a year",
          "Tell borgerservice you're moving abroad",
          "Fill in the document for permission to work part-time, if you want a job",
          "Fill in the arrival card online and print your entry documents",
          "Get a Japanese mobile plan (Rakuten's unlimited plan can be bought online)",
          "Apply for grants (legater), see below",
          "Graduating soon after? Master's applications overlap with the exchange, so plan them now",
        ],
      },
      {
        title: "Money and grants",
        type: "list",
        items: [
          "At the pre-departure meeting we were told Arts students are considered automatically for an AU Arts travel grant if you meet the criteria (a one-time amount).",
          "Private foundations also give grants, some paid monthly instead of once. AU runs workshops on writing grant applications.",
          "We were told grant money spent on travel and housing is treated differently for tax than money spent on other things. Keep receipts and check the rules for your grant.",
        ],
      },
      {
        title: "How I chose housing",
        type: "list",
        intro: "I compared options on four things: distance to campus (km and transit time), social life, room price and room size.",
        items: [
          { text: "Sophia's own housing list (summary PDF)", url: "https://piloti.sophia.ac.jp/assets/uploads/2023/02/Housing-List-Summary_20230221.pdf" },
          "Sophia Soshigaya International House: about 14–15 km from campus, 45–55 min by public transport. Quoted total: ¥240,400.",
          "Also on my shortlist: Kasai International House, DK House Tokyo Nerima, DK House Shinkoiwa, FlatShare Shin-Otsuka Campus.",
          "Oakhouse is another place to look for shared houses.",
        ],
      },
      {
        title: "On campus",
        type: "list",
        items: [
          "Exchange questions go to the Center for Global Education and Discovery, Building 2, 1st floor.",
          "Class periods: 1st 9:00–10:40, 2nd 10:55–12:35, 3rd 13:30–15:10, 4th 15:25–17:05, 5th 17:20–19:00, 6th 19:10–20:50.",
          "Language Learning Commons (Building 6) has lunchtime language exchange and Japanese tutoring for international students.",
          "Sophia Student Integration Commons (Building 11) runs events and study tours around Japan.",
          "Counselling is available in English, by appointment.",
          "If you stay 3 months or more, you must join Japan's National Health Insurance at your ward office (you then pay 30% of treatment costs).",
          "Spring semester highlights: entrance ceremony in early April, Yukata Day and the Sophia–Nanzan sports festival in early July.",
          { text: "Official Sophians' Guide and student life info (WEB PILOTI)", url: "https://piloti.sophia.ac.jp/eng/" },
        ],
      },
      {
        title: "Before you leave Japan, so your credits get recognised",
        type: "checklist",
        intro: "Some of these block your transcript. Without a transcript, AU can't recognise your credits.",
        items: [
          "Submit Sophia's departure notification (no transcript without it)",
          "Finish all in-person exams before flying home. They can't be taken online",
          "Return library books and anything you borrowed (no transcript otherwise)",
          "Pay final utility, phone and dorm bills (unpaid dorm bills get reported to your home university)",
          "Cancel National Health Insurance at the ward office",
          "Submit the moving-out notification at the ward office (up to 2 weeks before you leave)",
          "Close your Japanese bank account (after any final scholarship payment)",
          "Return your residence card at passport control",
          "Remember your Loyola password. Grades appear from 10 September and you lose access after 20 September",
          { text: "Order an extra official transcript if you need one (from 10 September).", label: "Order online", url: "https://piloti.sophia.ac.jp/eng/academicrecords/certificate/" },
          "Sophia emails one official transcript to AU in mid-September. Then send your recognition request",
        ],
      },
    ],

    // Courses I applied with. 1 Sophia credit = 2 ECTS.
    // status: planned | approved | pending | rejected
    courses: [
      { code: "ATHP101E", host: "Thinking Processes", credits: 4, home: "Tilvalg", status: "planned" },
      { code: "FES60500", host: "Introduction to Cognitive Psychology", credits: null, home: "Tilvalg", status: "planned" },
      { code: "HSCS2040", host: "Introduction to Statistics", credits: null, home: "Tilvalg", status: "planned" },
      { code: "HPS63300", host: "Psychological Perspectives through Entrepreneurship", credits: null, home: "Tilvalg", status: "planned" },
      { code: "GSD20360", host: "Fundamentals of Artificial Intelligence", credits: null, home: "Tilvalg", status: "planned" },
      { code: "ACOM221B", host: "Computer Studies 1", credits: 2, home: "Tilvalg", status: "planned" },
      { code: "ACOM222A", host: "Computer Studies 2", credits: null, home: "Tilvalg", status: "planned" },
    ],
    coursesNote: {
      text: "Pick more courses than you need, since not all get approved or fit the timetable. Backups I looked at: Introduction to Ethics (4), Philosophy of AI (4), Overview of Data Science (2). ",
      label: "Search Sophia's syllabus",
      url: "https://piloti.sophia.ac.jp/eng/academic/syllabi/syllabus-inquiry/",
    },
  },

  {
    id: "ustc",
    code: "HFE",
    logo: "img/logos/ustc.png",
    kind: "Winter camp",
    name: "University of Science and Technology of China (USTC)",
    city: "Hefei, Anhui, China (East Campus)",
    country: "China",
    home: "Aarhus University",
    reviews: [],
    author: "Clara, Cognitive Science (BSc), Aarhus University",
    when: "International Winter Camp, December 2025",
    summary:
      "A ten-day winter camp run by USTC's International College: academic lectures, lab tours, Chinese language and culture classes, and field trips around Hefei, staying on campus. " +
      "It's a short, low-risk way to see what studying in China is like, and a good way to check out USTC if you're considering a master's there.",
    facts: [
      ["Dates", "22 to 31 December 2025"],
      ["Format", "10-day camp, no credits"],
      ["Accommodation", "Twin room on campus"],
      ["Language", "English, plus basic Chinese classes"],
      ["Next camp", "19 December 2026 to 1 January 2027"],
      ["Fee (2026/27)", "3,000 CNY, scholarships available"],
    ],

    sections: [
      {
        title: "The 2026/27 camp: dates, fee and who can apply",
        type: "list",
        intro: "From USTC's official call for applications. Check the page for changes before you apply.",
        items: [
          "Dates: 19 December 2026 to 1 January 2027 in Hefei, a few days longer than the 2025 camp.",
          "Deadline: 8 November 2026 (China time, UTC+8). The online application and all required documents must be in by then.",
          "Fee: 3,000 CNY, which covers tuition, a twin room on campus and the field trips. Insurance and travel are not included.",
          "Scholarship: strong applicants can get the USTC Fellowship, which can cover some or all of travel, medical insurance, accommodation and a stipend.",
          "Who can apply: non-Chinese citizens with a valid passport and good English, who are bachelor's or master's students or have finished one of those degrees.",
          "You can't apply if you've already been to a USTC International Winter or Summer Camp.",
          "How to apply: in USTC's online application system, register, then choose Start Application, Application, Non-Degree Programs Application and Winter Camp. Fill in the form, upload the documents (fields with an asterisk are required) and submit.",
          "Questions: email visiting@ustc.edu.cn or call +86 551 6360 3531.",
          { text: "Official call for applications at USTC's International College", url: "https://ic.ustc.edu.cn/?abroad=179" },
        ],
      },
      {
        title: "How I found it and applied",
        type: "list",
        items: [
          { text: "I found the camp through a site that lists exchange programmes and camps.", url: "https://opportunitiescorners.com/category/exchange-programs/", label: "Opportunities Corners" },
          "In the motivation, I connected the camp to concrete goals: my studies, my startup, and that I was considering a master's at USTC. Naming what you want from the lectures, lab tours and cultural exchange makes it specific.",
          "I was asked to be a student representative and speak at the opening ceremony. Have two or three minutes ready about who you are and why you came, just in case.",
          "TODO: which documents you uploaded and how long it took to hear back",
          "TODO: visa, what you needed as a Danish citizen and how long it took",
        ],
      },
      {
        title: "Bring to registration",
        type: "checklist",
        intro: "Registration is on the first day at the International College, East Campus. Tick them off as you pack.",
        items: [
          "Passport",
          "Arrival boarding pass and your round-trip ticket order",
          "Insurance receipt, or about 120 RMB in cash to buy it on site",
          "Original physical examination report, or the signed commitment letter",
          "Liability waiver form, filled in and signed (in the participant manual)",
          "Emergency contact form, filled in (in the participant manual)",
          "Photo and video release form, signed (in the participant manual)",
        ],
      },
      {
        title: "Before you fly",
        type: "checklist",
        items: [
          "Set up WeChat before you leave. The camp group chat runs on it",
          "Set up Alipay and link a Visa or Mastercard. Expect a top-up fee and spending limits on the tourist card",
          "Sort out mobile data: a roaming plan, or a Chinese SIM (sold on campus). Campus Wi-Fi needs a Chinese number to get the password",
          "Plug adapter for Chinese sockets (220 V)",
          "Some cash in yuan for the first days",
          "Towels and toiletries. Bedding is provided, the rest isn't",
          "Print the Chinese address of the East Campus gate to show taxi drivers",
        ],
      },
      {
        title: "Getting there",
        type: "list",
        items: [
          "From Hefei airport: take a taxi (about 120 RMB, 50–60 min) to the main west gate of the East Campus. Taxis can't drive onto campus, so walk from there to the International College.",
          "Show the driver this address: 中国安徽省合肥市包河区金寨路96号中国科学技术大学东区大西门",
          "By train: pick one that stops at Hefei South (合肥南站). A taxi from there to campus is under 25 RMB.",
          "Most drivers don't speak English, so have the address and a photo of the gate ready on your phone.",
          "Emergency numbers in China: police 110, fire 119, ambulance 120.",
        ],
      },
      {
        title: "What the ten days looked like",
        type: "list",
        intro: "The 2025 programme. It changes a bit every year.",
        items: [
          "22 Dec: check-in and registration",
          "23 Dec: opening ceremony, USTC history museum, scholarship ceremony, evening on Lei Street",
          "24 Dec: visit to the High-Tech Campus, dragon dance",
          "25 Dec: Chinese language class, making herbal sachets, Huangmei opera in the evening",
          "26 Dec: two academic lectures, traditional Chinese medicine workshop",
          "27 Dec: field trip to Shouxian",
          "28 Dec: lab tour on West Campus and a trip into Hefei",
          "29 Dec: two more lectures, tea ceremony, Chinese culture class",
          "30 Dec: lacquer fan painting, closing ceremony, free evening in Hefei",
          "31 Dec: check-out and departure",
        ],
      },
      {
        title: "On campus",
        type: "list",
        items: [
          "You stay in dormitory building 229 on the East Campus, two to a room. The laundry rooms are free.",
          "You get a campus card for the cafeterias and the campus supermarket. A small card fee is taken from your first top-up.",
          "Spend everything on the campus card before you leave. Getting money back off it is hard.",
          "USTC has three campuses (East, West and High-Tech). The camp is based on East, with trips to the others.",
          "You also get a camp jacket, backpack, handbook and map at registration.",
        ],
      },
      {
        title: "What I wish I'd known",
        type: "list",
        items: [
          "TODO: what surprised you most",
          "TODO: which apps you actually used every day",
          "TODO: rough total cost (flights, visa, insurance, food)",
          "TODO: did you get a certificate, and could it count for anything at AU?",
        ],
      },
    ],

    courses: [],
  },
];
