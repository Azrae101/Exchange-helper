// All guide content lives here. Edit this file to add or change guides.
// Section types: "timeline" (date + text), "text" (paragraphs), "steps" (ordered), "list" (bullets), "checklist" (tickable, saved in the browser).
// Optional on a section: intro (text before), outro (text after), added: true (marks text not written by the guide's author).
// logo: path to the university's logo file. If the file is missing, the site shows the code (e.g. TYO) as a stamp instead.
// An item is either a string or { text, url }.

const GUIDES = [
  {
    id: "sophia",
    code: "TYO",
    logo: "img/logos/sophia.png",
    kind: "Semester exchange",
    name: "Sophia University",
    city: "Tokyo, Japan\nYotsuya campus",
    author: "Clara, Cognitive Science (BSc), Aarhus University\nspring semester 2026",
    summary:
      "I took a semester of electives (tilvalg) at Sophia through its English-taught exchange programme in the Faculty of Liberal Arts. " +
      "The semester runs April to July, but the paperwork starts about a year and a half earlier: I applied in November 2024 and landed in Tokyo in April 2026. " +
      "This guide is what I wish I'd had: the order of things, the documents, how I chose housing, and what to do before you fly home so your credits get recognised.",
    facts: [
      ["Semester", "April – July (status ends 20 September)"],
      ["Credits", "15 Sophia credits = 30 ECTS"],
      ["Language", "English-taught programme"],
      ["Class periods", "6 per day, 9:00 – 20:50"],
      ["Application to arrival", "17 months"],
    ],
    coursesAfter: 3,   // show the course table after the first 3 sections

    sections: [
      {
        title: "My timeline, from application to Tokyo",
        type: "timeline",
        intro: "The months from my own exchange. Plan backwards from the semester you want. The whole process took me 17 months.",
        items: [
          { date: "November 2024", text: "Sent my exchange application to Aarhus University, with Japan as the destination." },
          { date: "January 2025", text: "Got AU's answer: a place at Sophia University and an assigned supervisor." },
          { date: "September 2025", text: "Prepared the paperwork for the Sophia application: chest X-ray, medical certificate, transcript of grades, my ranking of Sophia's student housing options, recommendation letters from professors and more." },
          { date: "October 2025", text: "Applied directly to Sophia University." },
          { date: "November 2025", text: "Got Sophia's answer and started searching for scholarships.",
            note: "I should have started earlier. I got the AU Arts Travel Grant and a grant from Otto Mønsteds Fond." },
          { date: "February 2026", text: "Received my Certificate of Eligibility (CoE) from Sophia, which you need for the visa.",
            note: "Mine came on 6 February, but another AU student got theirs on 23 February. Don't count on an early date." },
          { date: "February 2026", text: "Went to the Japanese embassy in Copenhagen for the student visa, with my CoE, passport, a photo and the completed visa form.",
            note: "I applied for my visa on 12 February and collected it on 20 February. Another AU student said it took about two weeks from handing in the documents to collecting the visa. With a late CoE, there's little time to travel before the semester." },
          { date: "24 February 2026", text: "Got accepted to BeGood ZoshigayaEkimae student housing.",
            note: "It was about 30 minutes of travel by metro and walking from the accommodation to Sophia University's Yotsuya campus." },
          { date: "23 March 2026", text: "Flew to Japan." },
          { date: "2 April 2026", text: "First orientation day." },
          { date: "13 April 2026", text: "Classes started." },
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
          "Proof of English proficiency, see the warning below",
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
          "Open an account with a travel-friendly card (I used Revolut), handy for paying people in Japan",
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
          "Sophia Soshigaya International House, about 14–15 km from campus, 45–55 min by public transport. Quoted total: ¥240,400.",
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
          "Sophia emails one official transcript to AU in mid-September, then send your recognition request",
        ],
      },
    ],

    // Courses I took. 1 Sophia credit = 2 ECTS.
    // status: planned | approved | pending | rejected
    courses: [
      { code: "N/A", host: "Computer Studies 1", credits: 2, home: "Tilvalg", status: "approved" },
      { code: "N/A", host: "Computer Studies 2", credits: 2, home: "Tilvalg", status: "approved" },
      { code: "N/A", host: "Principles of Management", credits: 4, home: "Tilvalg", status: "approved" },
      { code: "N/A", host: "Market Research and Analytics", credits: 4, home: "Tilvalg", status: "approved" },
      { code: "N/A", host: "Introduction to Ethics", credits: 4, home: "Tilvalg", status: "approved" },
    ],
    coursesNote: {
      text: "The final transcript lists 16 Sophia credits in total. Sophia credits are converted to ECTS by AU.",
      label: "Search Sophia's syllabus",
      url: "https://piloti.sophia.ac.jp/eng/academic/syllabi/syllabus-inquiry/",
    },
  },

  {
    "id": "ustc",
    "code": "HFE",
    "logo": "img/logos/ustc.png",
    "kind": "Winter camp",
    "name": "University of Science and Technology of China (USTC)",
    "city": "Hefei, Anhui, China\nEast Campus",
    "author": "Clara, Cognitive Science (BSc), Aarhus University\nInternational Winter Camp, December 2025",
    "summary": "The camp ran from December 22 to 31 with around 30 participants. (The dates are a bit different this year). It mixed academic lectures, cultural activities and excursions around Hefei and Anhui province.",
    "facts": [
      [
        "Dates (2025)",
        "22 – 31 December"
      ],
      [
        "Participants",
        "Around 30"
      ],
      [
        "Home base",
        "International College, East Campus"
      ],
      [
        "Format",
        "Lectures, culture, field trips"
      ]
    ],
    "sections": [
      {
        "title": "Before the camp",
        "type": "text",
        "items": [
          "Some paperwork is needed, especially if you require a visa, but you will receive all the information you need about this in your mail. The USTC department will also ask you to fill out forms e.g. a disclaimer of liability.",
          "For me personally, they also reached out about whether I could prepare a small speech as the student representative, which I accepted. Then at the opening ceremony, I said a few words about myself, my motivation for joining this winter camp and future academic pursuits."
        ]
      },
      {
        "title": "Visa for Danish citizens",
        "type": "list",
        "added": true,
        "intro": "Added from the Danish Ministry of Foreign Affair",
        "items": [
          "Danish citizens can currently enter China without a visa for stays of up to 30 days, including for exchange visits.",
          "This visa-free scheme officially runs until 31 December 2026. The camp usually ends around New Year, so check whether it has been extended before you travel.",
          {
            "text": "Danish Ministry of Foreign Affairs: travel to China",
            "url": "https://um.dk/rejse-og-ophold/rejse-til-udlandet/pas-og-visum/kina/"
          }
        ]
      },
      {
        "title": "Apps to download prior to your journey",
        "type": "checklist",
        "intro": "NB: If you have an android phone, you cannot download apps via google play in china, so make sure to download all these prior to your journey",
        "items": [
          "WeChat (and set up WeChat pay / Weixin pay + add your friends, family or other emergency contacts)",
          "Bing (as google is banned): you can take pictures of chinese text and translate with bing",
          "Offline translator app (download Mandarin (chinese) and your native tongue or english)",
          "Didi (taxi booking app, very important for traveling around Hefei)",
          "You can also use Wechat for getting taxis, but this only gives limited options",
          "Amap (and download at least the Hefei map for offline use)",
          "Optional: Quikshort (For making PDFs (paperwork like visa, commitment letter etc) readily available, if you otherwise store them in a non-chinese software like onedrive, dropbox, google drive etc.)"
        ]
      },
      {
        "title": "PDF documents to have on hand and if possible printed out",
        "type": "checklist",
        "items": [
          "Visa (if applicable)",
          "Travel insurance proof (your own)",
          "Health certificate",
          "Plane tickets (+ train tickets)"
        ]
      },
      {
        "title": "Bring to registration",
        "type": "checklist",
        "added": true,
        "intro": "Added from the 2025 participant manual – check this year's manual, it may change.",
        "items": [
          "Passport",
          "Arrival boarding pass and your round-trip ticket order",
          "Insurance receipt – or about 120 RMB in cash to buy the camp insurance on site",
          "Original physical examination report, or the signed commitment letter",
          "The liability waiver, emergency contact and photo release forms from the manual, filled in"
        ]
      },
      {
        "title": "Other practical information",
        "type": "list",
        "items": [
          "Make sure your powerbank has the \"CCC\" certificate, otherwise it will be confiscated in the airport. (It's a very good idea to bring a powerbank!)",
          "Exchange some chinese yuan prior, but not too much, as you (if eligible) will receive the scholarship/reimbursement in cash.",
          "Learn some very basic chinese, as you cannot expect anyone except for the university employees affiliated with the camp to know English. Not even at international airports, train stations, taxi drivers, hotels etc.; no one knew English.",
          "If you get reimbursed for your travel, you will just receive the money calculated based on your address and expected expenses directly in cash (chinese yuan), so you get to choose your own flights and transport."
        ]
      },
      {
        "title": "Traveling there",
        "type": "text",
        "items": [
          "I arrived in Hefei a few days prior to the camp to get adjusted to the jetlag, as I was flying all the way from Denmark. Personally, I traveled with China Eastern Airlines, and they were 2 hours delayed to my layover in Xi'an Xianyang International Airport, and the earliest next flight to Hefei Airport was 10 hours later. No one in the Airport spoke a word of English, so make sure to have downloaded offline translation apps. Moreover, WiFi in chinese airports requires a chinese phone number, so I had to find a sim card there as well. Therefore, I would advise to fly directly to either Shanghai or Beijing, maybe stay a few nights there to explore, and then take a train to Hefei. Make sure to buy the train tickets a few weeks in advance on WeChat or other websites."
        ]
      },
      {
        "title": "Arriving at USTC",
        "type": "list",
        "added": true,
        "intro": "Added from the 2025 participant manual.",
        "items": [
          "By train: choose a train that stops at Hefei South (合肥南站). A taxi from there to campus is under 25 RMB.",
          "From Hefei airport: a taxi takes about 50–60 minutes and costs about 120 RMB. Taxis can't drive onto campus, so go to the main west gate of the East Campus and walk to the International College.",
          "Show the driver this address: 中国安徽省合肥市包河区金寨路96号中国科学技术大学东区大西门",
          "You stay in dormitory building 229 on the East Campus, two to a room. Bedding is provided; bring your own towel and toiletries. The laundry rooms are free.",
          "You get a campus card for the cafeterias and campus supermarket. Spend the money on it before you leave – getting it back is hard."
        ]
      },
      {
        "title": "The camp itself: opening and getting to know USTC",
        "type": "text",
        "items": [
          "Most sessions took place at the International College on USTC's East Campus, so that quickly became our home base.",
          "After check-in and registration on the first day, the camp started with an opening ceremony, where I gave my speech as student representative. Afterwards we toured the USTC History Museum. In the afternoon we attended the scholarship distribution, where eligible participants received their scholarship/reimbursement in cash, and in the evening we visited Lei Street in Hefei. The next day we toured USTC's High-tech Campus and tried dragon dance on the basketball court at Middle Campus."
        ]
      },
      {
        "title": "Academic program",
        "type": "list",
        "intro": "We had four academic lectures covering a wide range of fields:",
        "items": [
          "Research and Development of Viral Neutralizing Antibody Drugs",
          "Beautiful Chemistry",
          "Internet of Everything, the Intelligent World",
          "Judgement and Decision Making: Human's Bias in Business Management"
        ],
        "outro": "You don't need a background in all of these to follow along. The lectures are aimed at a mixed group and give a good impression of the applied research happening at USTC. We also had a lab tour on West Campus."
      },
      {
        "title": "Chinese language and culture",
        "type": "list",
        "intro": "We had a Chinese language class and an evening Chinese culture class, which were a nice supplement to the basic Chinese I recommend learning before you go. The cultural activities were a big part of the camp:",
        "items": [
          "Chinese herbal sachets: we made our own sachets filled with traditional herbs.",
          "Huangmei Opera: an evening performance in Hefei of Huangmei Opera, a traditional opera form from Anhui province.",
          "Traditional Chinese Medicine workshop: a hands-on session at Anhui University of Chinese Medicine. This included acupuncture needles, cupping and massages (everything is voluntary to participate in, I only tried the massage).",
          "Tea ceremony: an introduction to Chinese tea culture.",
          "Lacquer fans: a workshop at the School of Humanities and Social Sciences where we made our own lacquer fans."
        ]
      },
      {
        "title": "Field trips",
        "type": "text",
        "items": [
          "We had a full-day field trip to Shouxian with delicious tofu-buffets and live music at the restaurant, and another field trip in Hefei combined with the lab tour."
        ]
      },
      {
        "title": "Social life",
        "type": "text",
        "items": [
          "Outside the official program, some of the PhD students took us out in the evenings. We went to karaoke, played pool at bars, and played card and board games together. This was a great way to get to know local students and see a more everyday side of student life in Hefei, and I'd really recommend joining if you get the chance."
        ]
      },
      {
        "title": "Closing",
        "type": "text",
        "items": [
          "The camp ended with a closing ceremony on December 30, where several of us shared a few words about the experience, followed by a free afternoon in Hefei before check-out on December 31. Here, I went around the city some more and explored nearby parks."
        ]
      },
      {
        "title": "After the camp",
        "type": "text",
        "items": [
          "I traveled to Shanghai with two new friends from the USTC Winter camp to celebrate new years eve together, and stayed for a few days. (I had booked all trains and hotels prior to the camp, but my new friends just happened to also plan to go to Shanghai.) Afterwards, I also traveled to Beijing for a few days. This is highly recommended, and I can give you even more tips for sightseeing and practical information about these two cities, if needed."
        ]
      },
      {
        "title": "Contact",
        "type": "list",
        "intro": "Feel free to reach out to me on LinkedIn, if you have any questions:",
        "items": [
          {
            "text": "www.linkedin.com/in/clara-holst-cogcards",
            "url": "https://www.linkedin.com/in/clara-holst-cogcards"
          }
        ]
      }
    ],
    "courses": []
  },
];