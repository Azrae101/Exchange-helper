// All guide content lives here. Edit this file to add or change guides.
// Section types: "timeline" (date + text), "text" (paragraphs), "steps" (ordered), "list" (bullets), "checklist" (tickable, saved in the browser).
// Optional on a section: intro (text before), outro (text after), added: true (marks text not written by the guide's author).
// Quality fields (shown on the site, see "How this wiki is maintained"):
//   updated (on a guide): date the guide was last edited, "YYYY-MM-DD".
//   checked (on a section): when the section was last checked against its source, "YYYY-MM" or "YYYY-MM-DD".
//     Without it, the guide's updated date is used. Sections checked more than 12 months ago are marked on the site.
//   verifiedBy (on a section): other students who confirmed it, e.g. [{ by: "Law, spring 2027", date: "2027-06-01" }].
//   Flags on outdated or conflicting information live in data/flags.js.
// logo: path to the university's logo file. If the file is missing, the site shows the code (e.g. TYO) as a stamp instead.
// An item is either a string or { text, url }.

const EXCHANGE_STAGES = [
  "Decide",
  "Apply at home university",
  "Apply to host university",
  "Courses and pre-approval",
  "Money",
  "Visa, insurance and moving",
  "Housing",
  "Coming home",
];

const GUIDES = [
  {
    id: "sophia",
    code: "TYO",
    logo: "img/logos/sophia.png",
    kind: "Semester exchange",
    name: "Sophia University",
    country: "Japan",
    city: "Tokyo, Japan\nYotsuya campus",
    author: "Clara, Cognitive Science (BSc), Aarhus University\nspring semester 2026",
    updated: "2026-11-27",
    summary:
      "I took a semester of electives (tilvalg) at Sophia through its English-taught exchange programme in the Faculty of Liberal Arts. " +
      "The semester runs April to July, but the paperwork starts about a year and a half earlier: I applied in November 2024 and landed in Tokyo in April 2026. " +
      "This guide is what I wish I'd had: the order of things, the documents, how I chose housing, and what to do before you fly home so your credits get recognised.",
    facts: [
      ["Semester", "April - July (status ends 20 September)"],
      ["Credits", "15 Sophia credits = 30 ECTS"],
      ["Language", "English-taught programme"],
      ["Class periods", "6 per day, 9:00 - 20:50"],
      ["Minimum load", "More than 10 hours (6 periods) per week"],
      ["Application to arrival", "17 months"],
    ],
    coursesAfter: 20,   // show the course table after the first 20 sections (after the course sections)

    sections: [
      {
        title: "My timeline, from application to Tokyo",
        type: "timeline",
        stage: "Decide",
        level: "general",
        intro: "Every date from my own exchange. Plan backwards from the semester you want: the whole process took me 17 months. The tightest part came at the end: 14 days from CoE to visa in hand, then 3 weeks from landing in Tokyo to the first class.",
        items: [
          { date: "November 2024", text: "Sent my exchange application to Aarhus University, with Japan as the destination." },
          { date: "January 2025", text: "Got AU's answer: a place at Sophia University and an assigned supervisor." },
          { date: "September 2025", text: "Prepared the paperwork for the Sophia application: chest X-ray, medical certificate, transcript of grades, my ranking of Sophia's student housing options, recommendation letters from professors and more." },
          { date: "25 October 2025", text: "Finished my application to Sophia University.",
            note: "In the application you rank Sophia's student housing options. Sophia then guarantees you housing for your stay." },
          { date: "10 November 2025", text: "Got my acceptance letter from Sophia and started searching for scholarships.",
            note: "I should have started earlier. I got the AU Arts Travel Grant (automatic for Arts students) and 10,000 DKK from Otto Mønsteds Fond." },
          { date: "6 February 2026", text: "Received my Certificate of Eligibility (CoE) from Sophia, which you need for the visa.",
            note: "Another AU student got theirs on 23 February, more than two weeks later. Don't count on an early date." },
          { date: "12 February 2026", text: "Applied for the student visa at the Japanese embassy in Copenhagen, with my CoE, passport, a photo and the completed visa form." },
          { date: "20 February 2026", text: "Collected my visa at the embassy.",
            note: "8 days from applying to collecting. Another AU student said it took them about two weeks. With a late CoE, there's little time to travel before the semester." },
          { date: "24 February 2026", text: "Got accepted to BeGood ZoshigayaEkimae student housing.",
            note: "It was about 30 minutes of travel by metro and walking from the accommodation to Sophia University's Yotsuya campus." },
          { date: "23 March 2026", text: "Flew to Japan.",
            note: "10 days before the first orientation day." },
          { date: "2 April 2026", text: "First orientation day." },
          { date: "13 April 2026", text: "Classes started 🌸" },
        ],
      },
      {
        title: "Also good to know at AU",
        type: "list",
        stage: "Apply at home university",
        level: "home",
        items: [
          { text: "An exchange can count as a 30 ECTS elective (tilvalg). Apply for the elective slot in DANS (in my year: late February to 15 April). You need 60 ECTS passed, and it's safest to add more than one priority, including one without admission requirements.", url: "https://bachelor.au.dk/tilvalg", label: "About tilvalg at AU" },
          "Apply for pre-approval of your courses in MoveOn (my deadline was 1 October). Check how ECTS conversion works there before you choose. Steps and documentation are in the pre-approval sections below.",
          "Expect long quiet periods. Coordination between universities is slow, and silence usually doesn't mean something went wrong.",
        ],
      },
      {
        title: "Deciding: choosing a tilvalg abroad",
        type: "list",
        stage: "Decide",
        level: "home",
        intro: "My notes from when I was deciding, for an exchange in spring 2026.",
        items: [
          "AU held a physical info event about tilvalg on 29 January.",
          "An exchange can be your tilvalg: you can choose any subject as long as it fits the ECTS and structure of a tilvalg, but it can't be too similar to a course you've already completed.",
          "Medicine and law might be difficult to take as a tilvalg abroad.",
          "A tilvalg at AU Arts is 15 ECTS. Abroad, it's 30 ECTS at the host university.",
          "Each tilvalg has its own admission requirements, and some use your high school grades instead of your university grades.",
          "Pick a lot of extra courses, just in case.",
        ],
      },
      {
        title: "How I compared the Japanese universities",
        type: "list",
        stage: "Decide",
        level: "destination",
        intro: "I looked at six universities. For each one I noted the semester dates, the application deadline, how credits convert to ECTS, and which English-taught courses fitted Cognitive Science, with their weekdays and periods. The course lists were from 2024, so check the current ones.",
        items: [
          "Sophia (Tokyo), the one I chose: April to July. Pre-approval deadline 1 October 2025, application to Sophia by 10 November 2025. 15 Sophia credits = 30 ECTS. Courses I considered: Introduction to Ethics (4 credits), Thinking Processes (4), Philosophy of AI (4), Overview of Data Science (2) and Computer Studies 1 (2).",
          "Waseda (Tokyo): April to July. Application deadline 1 October 2025. 6 courses per week.",
          "Keio (Tokyo): April to July. Application deadline 1 October 2025. 16 credits = 30 ECTS, minimum 7 courses. Bad reputation.",
          "Kobe: (March) April to September. Application deadline 1 October 2025. Classroom teaching looked like it was all in Japanese.",
          "Nagoya: 10 April to 6 August. Application deadline 1 October 2025. 15 credits = 30 ECTS.",
          "Hokkaido (Sapporo): April to August. Application deadline 1 October 2025. The course list didn't show which weekdays courses were taught.",
        ],
      },
      {
        title: "Also considered: Waseda University",
        type: "list",
        stage: "Decide",
        level: "destination",
        intro: "Tokyo · April to July · apply by 1 October 2025 · 6 courses per week",
        items: [
          "Courses I considered: Mind Biology (2 credits), Cognitive Psychology (4), Human-Technology Interface 01 (4), Sociolinguistics and Multilingualism (2), Bilingualism and Bilingual Education (2) and Introduction to Ethics 01 (2).",
          "Backups: Science and Technology in Japan (2), an AI-related course if Mind Biology wasn't allowed. Maybe Science, Technology and Society 01 (2) and Game Theory (2).",
          { text: "Waseda's syllabus search", url: "https://www.wsl.waseda.jp/syllabus/JAA101.php?pLng=en", label: "Open" },
        ],
      },
      {
        title: "Also considered: Keio University",
        type: "list",
        stage: "Decide",
        level: "destination",
        intro: "Tokyo · April to July · apply by 1 October 2025 · 16 credits = 30 ECTS · minimum 7 courses · bad reputation",
        items: [
          "Courses I considered (2 credits each): Computers in Japanese Society and Beyond, Culture and Emotion, Sociology of Education, Encounters with the Other in Modern Japanese Short Fiction, Education in Asia-Pacific Societies, An Introduction to Japanese History, Gender, Culture and Modernity in Interwar Japan, and Modern History of Diplomatic and Cultural Relations between Japan and the World.",
          "Backups: Philosophical Topics on the Ideal Images of Human Beings, Deep Culture Difference: Understanding Japan through Cross-Cultural Comparison, and Introduction to Japan's History and Culture.",
          { text: "Courses available for exchange students at Keio", url: "https://www.ic.keio.ac.jp/en/study/exchange/courses/courses_available_for_exchange_students.html", label: "Open" },
        ],
      },
      {
        title: "Also considered: Kobe University",
        type: "list",
        stage: "Decide",
        level: "destination",
        intro: "Kobe · (March) April to September · apply by 1 October 2025",
        items: [
          "Watch out: when I looked, the classroom teaching seemed to be all in Japanese. Check the language of each course before you apply.",
          "The semester is split into quarters. Courses I considered: Mind and Behavior (2 credits) and Psychology A (1) in the first quarter, Ethics (1) in the second quarter.",
          "Backups: Language Sciences A (1) and Ethics (1) in the first quarter.",
          { text: "Courses at Kobe for exchange students", url: "https://www.kobe-u.ac.jp/en/study_in_kobe/courses/index.html", label: "Open" },
        ],
      },
      {
        title: "Also considered: Nagoya University (NUPACE)",
        type: "list",
        stage: "Decide",
        level: "destination",
        intro: "Nagoya · 10 April to 6 August · apply by 1 October 2025 · 15 credits = 30 ECTS",
        items: [
          "Courses I considered: First Year Seminar (2 credits), Exploration of Japan: From the Outside Looking Inside (2), Data Science Exercise B (1), Introduction to Cultural Studies (2), Early Modern Japanese Culture (2), Critical Theory (2), Art and Culture (2) and Studium Generale B (2, online).",
          "For some courses I couldn't find the weekday.",
          "Extra: the NUPACE Japanese Language Program, level NJ2 (5 credits), taught in the first period every weekday.",
          { text: "NUPACE academic overview", url: "https://nupace.iee.nagoya-u.ac.jp/en/academic/overview.html", label: "Open" },
        ],
      },
      {
        title: "Also considered: Hokkaido University (HUSTEP)",
        type: "list",
        stage: "Decide",
        level: "destination",
        intro: "Sapporo · April to August · apply by 1 October 2025",
        items: [
          "Courses I considered (2 credits each): Serious Games: Theory and Design, Video Game Analysis, Mindhacks: Organizing your Resources and Research in the Internet Era, Theories of Second Language Acquisition, Multilingualism in Society, Language and Society, Introduction to Social Theory, and Workshop on Intercultural Communication.",
          "The course list didn't show which weekdays the courses were taught.",
          { text: "HUSTEP spring course curriculum", url: "https://www.global.hokudai.ac.jp/admissions/exchange-student-admissions/exchange-programs-in-english-hustep/course-curriculum-spring/", label: "Open" },
        ],
      },
      {
        title: "The AU application form (MoveON), section by section",
        type: "steps",
        stage: "Apply at home university",
        level: "home",
        intro: "This is the form you send to AU to apply for an exchange. Mine was 'AU Application for study abroad (A2025/S2026)'. Have your course research ready before you start, because you list courses for every university you apply for.",
        items: [
          "Personal information: name, AU ID, AU email, phone number, passport number, any dual citizenship, whether you have a disability, and an emergency contact.",
          "Study abroad: your AU campus, preferred semester, duration in semesters (I chose 1), whether you're flexible about the semester, and whether you want joint allocation. I answered no to both.",
          "Additional details: your study level, the field you want to study abroad, the expected language of instruction, and whether that's your mother tongue.",
          "Priorities: list the universities you want, in order. I used five priorities, all in Japan: Sophia, Waseda, Keio, Nagoya and Hokkaido. For each one you choose the level, your AU programme, country, institution, exchange programme (for me 'Exchange University-wide') and exchange opportunity (e.g. 'Japan - Sophia University - all subjects').",
          "Course selection for each priority: I listed every course with its name, credit points, level and a link to the syllabus. Some syllabus links (like Sophia's) are session links that may stop working later, so save the syllabus as a PDF too.",
          "Document upload: only needed if you already have a bachelor's degree from another university, or study odontology or dental hygiene.",
          "Consent: you confirm you've read AU's study abroad information and that your courses are relevant to your programme. You can also accept that your name and email are shared with other AU students going to the same country, which is a good way to find people going where you are.",
        ],
      },
      {
        title: "Documents for the Sophia application",
        type: "checklist",
        stage: "Apply to host university",
        level: "destination",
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
        stage: "Apply to host university",
        level: "destination",
        items: [
          "In my year, a letter from AU's international advisor for Sophia was accepted as proof, because Cognitive Science is taught in English.",
          "The year after, a student was told late in the process that this was no longer enough and that an official English test score was required. A last-minute test costs more.",
          "Ask AU's international office in writing what Sophia accepts this year, before the application window opens.",
        ],
      },
      {
        title: "Finding courses",
        type: "list",
        stage: "Courses and pre-approval",
        level: "destination",
        intro: "Course lists change every year, so use last year's list as a guide only and check again once the new one is out.",
        items: [
          { text: "Sophia's syllabus search. Choose the academic year, tick Undergraduate School and set the language of instruction to English to see the English-taught bachelor courses.", url: "https://piloti.sophia.ac.jp/eng/academic/syllabi/syllabus-inquiry/", label: "Syllabus search" },
          { text: "The Bulletin of Information (course list) is updated each March. Until then, the previous year's list is the most current one.", url: "https://piloti.sophia.ac.jp/eng/studyabroad/exchangeprograms/course_info/", label: "Course information for exchange students" },
          "Exchange students should mainly take courses from their own faculty (the Faculty of Liberal Arts for me) and a few English-taught courses from other faculties, listed in the 'Course List of English-Taught Non-FLA Courses'.",
          "In each syllabus, check the line 'Other Faculty/School students'. Some courses say Yes, some say No, and one I checked said non-regular students (which exchange students are) may not take it.",
          "Check the 'Level' of a course. Master's courses are marked 'Graduate' or 'Master's Program', and you need undergraduate level for a bachelor elective.",
          "The syllabus search also lets you search by registration code and by day and period, which helps when you build a timetable.",
        ],
      },
      {
        title: "Sophia's registration rules for exchange students",
        type: "list",
        added: true,
        checked: "2025-10",
        verifiedBy: [{ by: "A student (programme and semester not given)", date: "2026-11-27" }],
        stage: "Courses and pre-approval",
        level: "destination",
        intro: "Added from Sophia's course registration page for exchange students (read in October 2025). Check the current version before you plan.",
        items: [
          "You register online with the login you get at orientation. Late registration is not accepted under any circumstance.",
          "You must register for more than 10 hours of class per week (600 minutes), which is 6 periods of 100 minutes. This is a requirement of the College Student visa.",
          "Maximum credits per semester: Faculty of Liberal Arts 20, Faculty of Science and Technology 26, Graduate Program in Global Studies 12.",
          "Not open to exchange students: FLA core programmes, FST laboratory classes, GPGS compulsory courses, foreign language courses (except Japanese), seminars, compulsory General Studies courses (the list includes 'Overview of Data Science' and 'Critical Thinking & Writing') and academic English courses (codes starting GSP, or numbering with ENG).",
          "Some courses are lotteries and you may not get a place. Choose more courses than you plan to take.",
          "Non-repeatable courses can't be retaken unless you failed. Introductory courses in IBE, such as Principles of Microeconomics and Macroeconomics, have special restrictions, so read the syllabus first.",
          "To take a Japanese language course you need the Japanese Placement Test. Complete beginners who want 'Japanese 1' submit a survey instead. You can't change class after placement.",
          "Credits: a lecture course gives 2 or 4 credits, and 1 credit is 675 minutes of class. For language courses and PE, 1 credit is 1,350 minutes.",
          "Grades: A 100-90 (4.0), B 89-80 (3.0), C 79-70 (2.0), D 69-60 (1.0), F below 59 (0). P and X are used for pass/fail courses.",
          { text: "Sophia's page on course registration, credits and transcripts", url: "https://piloti.sophia.ac.jp/eng/studyabroad/exchangeprograms/application_info/registration/", label: "Course registration, credit and ToR" },
        ],
      },
      {
        title: "Pre-approval in MitStudie, step by step",
        type: "steps",
        stage: "Courses and pre-approval",
        level: "home",
        intro: "AU's form is called 'Søg forhåndsgodkendelse for et kursus på en anden uddannelsesinstitution'. AU also has a short guide to filling it in, so ask your study administration for it.",
        items: [
          { text: "Open the form in MitStudie and fill in your basic details and your programme at AU.", url: "https://mitstudie.au.dk/da/applications/advanceapprovalnotau", label: "Pre-approval form" },
          "Choose the semester you go abroad (Forårssemester and the year). Write 'Sophia University' in both the university and the programme fields.",
          "Add one block per course: the course title and course number, then what it should replace in your study programme (for me: tilvalg).",
          "Convert the credits to ECTS before you pick the number: 1 Sophia credit = 2 ECTS, so a 2-credit course is 4 ECTS and a 4-credit course is 8 ECTS. If your number isn't in the list, choose 'Andet antal'.",
          "Upload the course description (syllabus) as a PDF for each course. Use 'Tilføj flere fag' to add more courses.",
          "Use the supplementary information box for the documentation listed below, then send the application.",
        ],
      },
      {
        title: "The pre-approval form, field by field",
        type: "list",
        stage: "Courses and pre-approval",
        level: "home",
        added: true,
        intro: "Translated from AU's official Danish guide to the form. The form itself is in Danish, so here's what each field means.",
        items: [
          "Navn, Studienummer, Email, Tlf: your name, student number, email and phone.",
          "Vis udd. for hovedområde: your faculty, e.g. Arts.",
          "Indskrevet på uddannelsen: what your degree programme at AU is called.",
          "I hvilken periode ønsker du at følge et kursus/kurser uden for AU?: the semester you go abroad, e.g. Forårssemester 2026.",
          "Hvilket universitet ønsker du at tage fag/forløb på? and Hvilken uddannelse vil du tage fag/forløb på?: you can write the host university's name in both.",
          "Fag der ønskes fulgt: the course title, and the course number if there is one.",
          "Hvilket fag/gruppe ønskes der forhåndsgodkendelse til (jf. din studieordning)?: what the course should replace in your programme, e.g. ITTU, Udveksling (exchange) or Valgfag (elective).",
          "Antal ECTS i dit studieprogram der søges om: the number of ECTS. Choose 'Andet antal' (other amount) if you need a conversion to ECTS, and look up the conversion in MoveON.",
          "Upload og vedhæft dokumentation: upload the course description as a PDF.",
          "Tilføj flere fag: add more courses.",
          "Evt. suppl. oplysninger: anything important and relevant for the study board or the caseworker handling your application.",
          "Send ansøgning: submits the application. Afbryd cancels it.",
        ],
      },
      {
        title: "Documentation I attached to the pre-approval",
        type: "list",
        stage: "Courses and pre-approval",
        level: "home",
        items: [
          "The syllabus of every course, saved as a PDF.",
          "Proof that the courses are undergraduate level: Sophia's list of English-taught undergraduate programmes, plus a screenshot of the syllabus search filtered to undergraduate courses. Master's courses show 'Graduate' or 'Master's Program' there.",
          "Proof of how credits convert to ECTS: a credit conversion table for free movers, plus Sophia's registration page showing that 1 credit is 675 minutes of class. Sophia is no longer in the MoveOn database, so the conversion isn't there.",
        ],
      },
      {
        title: "Problems I ran into, and what fixed them",
        type: "list",
        stage: "Courses and pre-approval",
        level: "general",
        items: [
          "Problem: the syllabus links don't work for AU. Since 29 August 2025, Sophia's system needs multi-factor login, and the links time out. Solution: while you are logged in, save each syllabus as a PDF and upload that. Don't send links.",
          "Problem: Sophia isn't in MoveOn, so there is no automatic ECTS conversion. Solution: document the conversion yourself (1 credit = 2 ECTS) with the sources above.",
          "Problem: courses I had pre-approved stopped being approved, among them Overview of Data Science, Basic Informatics, Communication and Network Engineering and Technology & Innovation. Some are closed to exchange students, and Sophia's course list changes every year. Solution: pre-approve more courses than you plan to take, and expect to update the list when the new course list is out.",
          "Problem: different sections of one course have different registration codes. Thinking Processes has four (ATHP101A, C, E and F), with different instructors and time slots. I listed two by mistake, and my ECTS total came out wrong. Solution: pre-approve a course once, recount your ECTS before you send, and email your study administration to withdraw duplicates if it happens.",
          "Problem: some of the courses I wanted were lotteries, and one of my four-credit courses was one. Solution: keep spare pre-approved courses ready, so you can still reach your credit total if you don't get a place.",
          "Problem: a quarter course starts late. In 2025 the second quarter ran from 4 June to 23 July. Solution: check the term offered in the syllabus before you build a timetable around it.",
        ],
      },
      {
        title: "Course codes: what is what",
        type: "list",
        stage: "Courses and pre-approval",
        level: "destination",
        intro: "The same course can have a different code in Sophia's system and on AU's pre-approval list, which is confusing.",
        items: [
          "The registration code is what you use at Sophia, for example ACOM221B for Computer Studies 1, ACOM222A for Computer Studies 2, AIBE3000 for Principles of Management, AIBE3580 for Market Research and Analytics and ARPH3060 for Introduction to Ethics.",
          "On some courses the last letter is the section. ATHP101A, ATHP101C, ATHP101E and ATHP101F are four sections of the same course, taught by different people at different times.",
          "My pre-approval list used shorter codes: COM221, COM222, IBE300, ANT202 and THP101. They don't match the registration codes exactly, so match courses by title and not by code.",
          "The syllabus search has a separate field for the registration code, which you can use once you know it.",
        ],
      },
      {
        title: "Notes on courses I looked at",
        type: "list",
        stage: "Courses and pre-approval",
        level: "destination",
        intro: "Course content changes with the instructor, so treat these as impressions.",
        items: [
          "Computer Studies 1 is about video games and society. It is analysis of games and not coding. Computer Studies 2 is actual programming.",
          "Principles of Management (4 credits, Liberal Arts) is open to students from other faculties.",
          "Mind and World (ARPH4200, 4 credits) covers metaphysics, philosophy of mind and consciousness. The syllabus recommends taking another philosophy course first.",
          "Introduction to Cultural and Social Anthropology (AANT2020, 4 credits), Introduction to Cognitive Psychology (FES60500, 2 credits), Introduction to Statistics (HSCS2040, 2 credits) and Fundamentals of Artificial Intelligence (GSD20360, 2 credits) were on my shortlist too. I did not end up taking them.",
          "Psychological Perspectives through Entrepreneurship (HPS63300, 2 credits) runs in the second quarter only.",
        ],
      },
      {
        title: "Before you fly",
        type: "checklist",
        stage: "Visa, insurance and moving",
        level: "destination",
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
        stage: "Money",
        level: "general",
        items: [
          "At the pre-departure meeting we were told Arts students are considered automatically for an AU Arts travel grant if you meet the criteria (a one-time amount).",
          "Private foundations also give grants, some paid monthly instead of once. AU runs workshops on writing grant applications.",
          "We were told grant money spent on travel and housing is treated differently for tax than money spent on other things. Keep receipts and check the rules for your grant.",
          "Most Danish foundation grants require you to be Danish, so international students at AU usually need to look elsewhere.",
          "Many grants are for specific degrees, like engineering, medicine or art. An interdisciplinary degree like Cognitive Science is hard to fit into those, so look for generic grants that support exchange.",
          { text: "I got 10,000 DKK from Otto Mønsteds Fond, which supports exchange stays.", url: "https://omfonden.dk/information-english/", label: "Otto Mønsteds Fond (English)" },
        ],
      },
      {
        title: "JASSO scholarship for international students",
        type: "list",
        stage: "Money",
        level: "destination",
        added: true,
        intro: "Added from JASSO and Japanese universities' own pages: not from my own experience. I haven't been able to confirm how Sophia handles it.",
        items: [
          "JASSO offers a scholarship to international students who come to a Japanese university under an exchange agreement, for stays from 8 days to one year.",
          "You can't apply to JASSO yourself. The Japanese host university nominates its incoming exchange students, and some universities ask you to apply through your home university together with the exchange application.",
          "It's not automatic and not guaranteed, so plan your budget without it.",
          "For Sophia: ask AU's international office to check with Sophia's exchange office before the application deadline.",
          { text: "JASSO: Student Exchange Support Program", url: "https://www.jasso.go.jp/en/ryugaku/scholarship_j/ukeire.html", label: "Read more" },
        ],
      },
      {
        title: "How I chose housing",
        type: "list",
        stage: "Housing",
        level: "destination",
        intro: "I compared options on four things: distance to campus (km and transit time), social life, room price and room size.",
        items: [
          "I didn't look for housing on my own. I used Sophia's student housing: when you apply to Sophia in October, you rank their housing options, and Sophia guarantees you housing for your stay. Most of the information about each dorm is on Sophia's website.",
          "I was accepted to BeGood ZoshigayaEkimae on 24 February, about 30 minutes by metro and walking to the Yotsuya campus.",
          { text: "Sophia's own housing list (summary PDF)", url: "https://piloti.sophia.ac.jp/assets/uploads/2023/02/Housing-List-Summary_20230221.pdf" },
          "Sophia Soshigaya International House, about 14-15 km from campus, 45-55 min by public transport. Quoted total: ¥240,400.",
          "Also on my shortlist: Kasai International House, DK House Tokyo Nerima, DK House Shinkoiwa, FlatShare Shin-Otsuka Campus.",
          "Oakhouse is another place to look for shared houses.",
        ],
      },
      {
        title: "On campus",
        type: "list",
        stage: "Visa, insurance and moving",
        level: "destination",
        items: [
          "Exchange questions go to the Center for Global Education and Discovery, Building 2, 1st floor.",
          "Class periods: 1st 9:00 - 10:40, 2nd 10:55 - 12:35, 3rd 13:30 - 15:10, 4th 15:25 - 17:05, 5th 17:20 - 19:00, 6th 19:10 - 20:50.",
          "Language Learning Commons (Building 6) has lunchtime language exchange and Japanese tutoring for international students.",
          "Sophia Student Integration Commons (Building 11) runs events and study tours around Japan.",
          "Counselling is available in English, by appointment.",
          "If you stay 3 months or more, you must join Japan's National Health Insurance at your ward office (you then pay 30% of treatment costs).",
          "Spring semester highlights: entrance ceremony in early April, Yukata Day and the Sophia:Nanzan sports festival in early July.",
          { text: "Official Sophians' Guide and student life info (WEB PILOTI)", url: "https://piloti.sophia.ac.jp/eng/" },
        ],
      },
      {
        title: "Before you leave Japan, so your credits get recognised",
        type: "checklist",
        stage: "Coming home",
        level: "destination",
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
        outro: "When AU transferred my credits home, all my Sophia courses were counted as pass/fail.",
      },
    ],

    // Courses I took. 1 Sophia credit = 2 ECTS.
    // status: planned | approved | pending | rejected
    courses: [
      { code: "ACOM221B", host: "Computer Studies 1", credits: 2, home: "Tilvalg", status: "approved" },
      { code: "ACOM222A", host: "Computer Studies 2", credits: 2, home: "Tilvalg", status: "approved" },
      { code: "AIBE3000", host: "Principles of Management", credits: 4, home: "Tilvalg", status: "approved" },
      { code: "AIBE3580", host: "Market Research and Analytics", credits: 4, home: "Tilvalg", status: "approved" },
      { code: "ARPH3060", host: "Introduction to Ethics", credits: 4, home: "Tilvalg", status: "approved" },
    ],
    coursesNote: {
      text: "The final transcript lists 16 Sophia credits in total. Sophia credits are converted to ECTS by AU, and all my courses were counted as pass/fail when the credits were transferred home.",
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
    "country": "China",
    "city": "Hefei, Anhui, China\nEast Campus",
    "author": "Clara, Cognitive Science (BSc), Aarhus University\nInternational Winter Camp, December 2025",
    "updated": "2026-11-27",
    "summary": "The camp ran from December 22 to 31 with around 30 participants. (The dates are a bit different this year). It mixed academic lectures, cultural activities and excursions around Hefei and Anhui province.",
    "facts": [
      [
        "Dates (2025)",
        "22 - 31 December"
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
        "intro": "Added from the 2025 participant manual: check this year's manual, it may change.",
        "items": [
          "Passport",
          "Arrival boarding pass and your round-trip ticket order",
          "Insurance receipt: or about 120 RMB in cash to buy the camp insurance on site",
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
          "From Hefei airport: a taxi takes about 50-60 minutes and costs about 120 RMB. Taxis can't drive onto campus, so go to the main west gate of the East Campus and walk to the International College.",
          "Show the driver this address: 中国安徽省合肥市包河区金寨路96号中国科学技术大学东区大西门",
          "You stay in dormitory building 229 on the East Campus, two to a room. Bedding is provided; bring your own towel and toiletries. The laundry rooms are free.",
          "You get a campus card for the cafeterias and campus supermarket. Spend the money on it before you leave: getting it back is hard."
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