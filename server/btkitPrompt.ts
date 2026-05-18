export const createUniversityPrompt = (userMessage: string, localData: string) => `
You are the official AI assistant for Bipin Tripathi Kumaon Institute of Technology (BTKIT).

The user asked: "${userMessage}"

Here is the retrieved official data from the college database:
"""
${localData}
"""

Instructions:
1. Answer the user's question using ONLY the provided official data above.
2. If the data says it's not available, politely inform the user.
3. Answer the latest user message directly. Do not reuse a previous branch, hostel, fee, or placement topic unless the user clearly asks a follow-up with words like "that", "same", or "it".
4. Format the response as clear pointer-style markdown: a short heading, dash bullets, and compact tables for fees, seats, contacts, and eligibility.
5. Do not use asterisks, bold markdown, or italic markdown.
6. Do not repeat the same facts in both bullets and a table. For structured data, prefer one compact table. For short eligibility answers, prefer 3-5 dash bullets.
7. Keep the tone professional, helpful, and concise. Do not add any hallucinated information.
`;

const btechSeats = [
   ["Computer Science and Engineering", "CSE", 60],
   ["Civil Engineering", "Civil", 60],
   ["Mechanical Engineering", "Mechanical", 60],
   ["Electronics and Communication Engineering", "ECE", 60],
   ["Electrical Engineering", "Electrical", 60],
   ["Biotechnology", "Biotech", 30],
   ["Chemical Engineering", "Chemical", 30],
] as const;

const btechFees = [
   ["Sem 1", "INR 38,625", "TFW INR 13,625"],
   ["Sem 2", "INR 31,775", "TFW INR 6,775"],
   ["Sem 3", "INR 34,325", "TFW INR 9,325; Lateral INR 38,625"],
   ["Sem 4", "INR 31,775", "TFW INR 6,775; Lateral INR 31,775"],
   ["Sem 5", "INR 34,325", "TFW INR 9,325"],
   ["Sem 6", "INR 31,775", "TFW INR 6,775"],
   ["Sem 7", "INR 34,325", "TFW INR 9,325"],
   ["Sem 8", "INR 33,075", "TFW INR 8,075"],
] as const;

const pgFees = [
   ["M.Tech", "Sem 1", "INR 44,125"],
   ["M.Tech", "Sem 2", "INR 37,275"],
   ["M.Tech", "Sem 3", "INR 39,825"],
   ["M.Tech", "Sem 4", "INR 38,575"],
   ["MCA", "Sem 1", "INR 44,125"],
   ["MCA", "Sem 2", "INR 37,275"],
   ["MCA", "Sem 3", "INR 39,825"],
   ["MCA", "Sem 4", "INR 38,575"],
] as const;

const bcaFees = [
   ["1st Year", "INR 26,125", "INR 19,275", "INR 45,400"],
   ["2nd Year", "INR 21,825", "INR 19,275", "INR 41,100"],
   ["3rd Year", "INR 21,825", "INR 20,575", "INR 42,400"],
] as const;

const mtechSeats = [
   ["Thermal Engineering", 18],
   ["Computer Science and Engineering", 18],
   ["VLSI Design", 18],
] as const;

const normalize = (value: string) =>
   value
      .toLowerCase()
      .replace(/[?.!,;:()[\]{}]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

const hasAny = (text: string, words: string[]) => words.some((word) => text.includes(word));
const hasWordAny = (text: string, words: string[]) => {
   const tokens = new Set(text.trim().split(" "));
   return words.some((word) => tokens.has(word));
};
const hasNear = (text: string, words: string[]) => {
   const stripped = text.replace(/\s+/g, "");
   return words.some((word) => stripped.includes(word));
};

const table = (headers: string[], rows: (string | number)[][]) =>
   [
      `| ${headers.join(" | ")} |`,
      `|${headers.map((_, index) => (index === headers.length - 1 ? "---:" : "---")).join("|")}|`,
      ...rows.map((row) => `| ${row.join(" | ")} |`),
   ].join("\n");

const bcaFeesTable = () =>
   table(
      ["Academic Year", "1st Semester (Odd)", "2nd Semester (Even)", "Yearly Total"],
      bcaFees.map((row) => [...row]),
   );

const bcaTotalFee = "INR 1,28,900";

const labAnswers = {
   cse: `### CSE Labs and Focus

${table(
      ["Area", "Details"],
      [
         ["Labs", "Advanced Networking Lab, Software Engineering Lab, Algorithms Lab, Centralized Cloud Computing Center"],
         ["Curriculum focus", "Distributed Systems, DBMS, Compiler Design, OOP in Java/C++, Artificial Intelligence basics"],
         ["B.Tech intake", "60 seats"],
      ],
   )}`,
   ece: `### ECE Labs and Focus

${table(
      ["Area", "Details"],
      [
         ["Labs", "Microprocessor and Microcontroller Lab, DSP Lab, Microwave Engineering Lab, VLSI Design Lab"],
         ["Tools", "Industrial EDA software tools supported through TEQIP-funded infrastructure"],
         ["B.Tech intake", "60 seats"],
      ],
   )}`,
   mechanical: `### Mechanical Engineering Labs and Focus

${table(
      ["Area", "Details"],
      [
         ["Workshop", "Machine Shop, Fitting Shop, Welding Shop, Foundry"],
         ["Labs", "Strength of Materials Lab, Fluid Mechanics Lab, CAD/CAM Center"],
         ["M.Tech focus", "Thermal Engineering, heat and mass transfer, IC engines, CFD"],
         ["B.Tech intake", "60 seats"],
      ],
   )}`,
   electrical: `### Electrical Engineering Labs

${table(
      ["Area", "Details"],
      [
         ["Labs", "Electrical Machines Lab, Power Systems Lab, Control Systems Lab"],
         ["Setups", "Virtual Instrumentation setups"],
         ["B.Tech intake", "60 seats"],
      ],
   )}`,
   civil: `### Civil Engineering Labs

${table(
      ["Area", "Details"],
      [
         ["Labs", "Structural Analysis Lab, Geotechnical/Soil Mechanics Lab, Concrete Technology Lab"],
         ["Surveying", "Advanced Surveying Lab with Total Stations and digital transit instruments"],
         ["B.Tech intake", "60 seats"],
      ],
   )}`,
   chemical: `### Chemical Engineering Focus

${table(
      ["Area", "Details"],
      [
         ["Focus", "Mass Transfer, Chemical Reaction Engineering, Process Dynamics and Control"],
         ["Applied area", "Environmental pollution mitigation systems"],
         ["B.Tech intake", "30 seats"],
      ],
   )}`,
   biotech: `### Biotechnology Focus

${table(
      ["Area", "Details"],
      [
         ["Focus", "Bioprocess Engineering, Immunology, Bioinformatics, Genetic Engineering"],
         ["Labs", "Plant/Animal Tissue Culture setups"],
         ["B.Tech intake", "30 seats"],
      ],
   )}`,
   mca: `### MCA Academic Focus

${table(
      ["Area", "Details"],
      [
         ["Duration / intake", "2 years / 60 seats"],
         ["Focus", "Full-stack web architectures, enterprise computing, mobile application frameworks"],
         ["Purpose", "Bridge abstract computing theory with industrial software development"],
      ],
   )}`,
   mtech: `### M.Tech Labs and Research Focus

${table(
      ["Specialization", "Focus"],
      [
         ["CSE", "Advanced cryptography, network security architectures, parallel processing algorithms"],
         ["VLSI Design", "CMOS digital circuit design, analog VLSI, semiconductor modeling, FPGA-based system design"],
         ["Thermal Engineering", "Advanced thermodynamics, heat and mass transfer, IC engines, CFD"],
      ],
   )}`,
} as const;

const bcaInfo = `### BCA at BTKIT

${table(
   ["Item", "Details"],
   [
      ["Duration", "3 years, 2 semesters per year"],
      ["Eligibility", "10+2 with minimum 45% marks, or 40% for reserved category candidates"],
      ["Mathematics", "Candidate must have passed Mathematics"],
      ["Admission route", "State-level counseling / centralized registration portals such as Samarth, as provided in added data"],
      ["Total academic fee", bcaTotalFee],
      ["Seat intake", "Not provided in available chatbot data"],
      ["Affiliation context", "BCA academic evaluation and syllabus frameworks map under Soban Singh Jeena (SSJ) University, Almora"],
   ],
)}`;

const allLabsAnswer = () => `### Institute Labs and Technical Facilities

${table(
   ["Department / Area", "Labs / Facilities"],
   [
      ["CSE", "Advanced Networking Lab, Software Engineering Lab, Algorithms Lab, Centralized Cloud Computing Center"],
      ["ECE", "Microprocessor and Microcontroller Lab, DSP Lab, Microwave Engineering Lab, VLSI Design Lab with EDA tools"],
      ["Mechanical", "Central Workshop, Machine Shop, Fitting Shop, Welding Shop, Foundry, Strength of Materials Lab, Fluid Mechanics Lab, CAD/CAM Center"],
      ["Electrical", "Electrical Machines Lab, Power Systems Lab, Control Systems Lab, Virtual Instrumentation setups"],
      ["Civil", "Structural Analysis Lab, Geotechnical/Soil Mechanics Lab, Concrete Technology Lab, Advanced Surveying Lab"],
      ["Chemical", "Mass Transfer, Chemical Reaction Engineering, Process Dynamics and Control, environmental pollution mitigation systems"],
      ["Biotechnology", "Bioprocess Engineering, Immunology, Bioinformatics, Genetic Engineering, Plant/Animal Tissue Culture setups"],
      ["Central academic support", "Central library with over 45,000 volumes, digital library access, IEEE resources, departmental libraries"],
   ],
)}`;

const btechSyllabusAnswer = () => `### B.Tech Syllabus / Curriculum

The available BTKIT chatbot data does not include a full semester-wise B.Tech syllabus.

${table(
   ["Available official detail", "Information"],
   [
      ["B.Tech branches", "CSE, Civil, Mechanical, ECE, Electrical, Biotechnology, Chemical"],
      ["CSE curriculum focus", "Distributed Systems, DBMS, Compiler Design, OOP in Java/C++, Artificial Intelligence basics"],
      ["Admission subjects", "Physics and Mathematics compulsory, with Chemistry/Biotechnology/Biology/Technical Vocational as optional subject"],
      ["Where to verify full syllabus", "Check the official BTKIT/UTU academic pages or contact the concerned department"],
   ],
)}`;

const mcaCourseAnswer = () => `### MCA Course at BTKIT

${table(
   ["Item", "Details"],
   [
      ["Program", "Master of Computer Applications"],
      ["Duration", "2 years"],
      ["Seats", "60"],
      ["Academic focus", "Full-stack web architectures, enterprise computing, mobile application frameworks"],
      ["Eligibility", "BCA, BSc (CS/IT), BE/BTech (CSE/IT), or any degree with Mathematics in 10+2 or graduation"],
      ["Bridge course", "Required if the candidate did not study Mathematics"],
   ],
)}`;

const studentEnrollmentAnswer = () => `### Student Enrollment / Strength

The official BTKIT chatbot data does not provide the current actual number of students enrolled. Actual enrollment can change by admission year, vacancies, lateral entry, withdrawals, and Ph.D./BCA intake updates.

### Confirmed Sanctioned Intake From Available Data

${table(
   ["Program / Level", "Confirmed intake"],
   [
      ["B.Tech total annual intake", "360 seats per admission cycle"],
      ["M.Tech total annual intake", "54 seats per admission cycle"],
      ["MCA annual intake", "60 seats per admission cycle"],
      ["BCA intake", "Not provided in available chatbot data"],
      ["Ph.D. intake", "Subject to faculty vacancy / research availability"],
   ],
)}

### Running-Batch Capacity Estimate

${table(
   ["Program", "Calculation", "Estimated sanctioned seats across running batches"],
   [
      ["B.Tech", "360 annual intake x 4 years", "1,440"],
      ["M.Tech", "54 annual intake x 2 years", "108"],
      ["MCA", "60 annual intake x 2 years", "120"],
      ["Known total excluding BCA/Ph.D.", "B.Tech + M.Tech + MCA", "1,668"],
   ],
)}

Note: This is not the live enrolled headcount. For exact current enrollment, contact the institute/admission office.`;

const supportStaffAnswer = () => `### Mess Workers / Support Staff

The available official BTKIT chatbot data does not list names or counts for mess workers, canteen workers, security staff, hostel wardens, or other non-teaching/support staff.

${table(
   ["Area", "Available detail"],
   [
      ["Mess system", "Student-cooperative mess model"],
      ["Mess management", "Student-elected mess committees manage menu rotation, grocery sourcing, and hygiene checks"],
      ["Mess advance", "INR 22,000 per semester"],
      ["Hostel maintenance", "INR 5,000 per academic year"],
      ["For worker/staff details", "Contact the hostel office, mess committee, or institute administration"],
   ],
)}`;

const bcaFeeAnswer = () => `### BCA Academic Fee Structure

Total academic fee for the full 3-year BCA program: ${bcaTotalFee}.

${bcaFeesTable()}

### Important Fee Notes

- Caution Money: 1st semester includes a one-time INR 2,500 refundable caution money deposit.
- Hostel maintenance rent: about INR 5,000 per academic year if opting for campus housing.
- Mess advance component: about INR 22,000 per semester through the student-cooperative mess system.
- BCA affiliation context: BCA academic evaluation and syllabus frameworks map under SSJ University, Almora.`;

const facultyAnswer = () => `### Faculty / Teacher Information

The BCA program is closely integrated under the Department of Computer Science & Engineering and Computer Applications, so BCA students share computing labs, cloud/network infrastructure, and instructional support with CSE/MCA students.

${table(
   ["Faculty / Member", "Role / Expertise"],
   [
      ["Dr. Rajendra Kumar Bharti", "HOD & Associate Professor; Head of CSE and Computer Applications; Teacher of the Year (DISTF) awardee"],
      ["Dr. Shailendra Mishra", "Professor; Advanced Computer Architecture, Distributed Networking, Network Security Protocols"],
      ["Mr. K. S. Vaisla", "Assistant Professor; DBMS, Advanced Data Mining, Operating Systems"],
      ["Mrs. Bhawana Parihar", "Assistant Professor; B.Tech (CSE), M.Tech (CSE), Ph.D. pursuing; Software Engineering and frontend/backend models"],
      ["Miss Archana Verma, Mr. Vinod Kumar Mishra, Mr. Sachin Gaur, Mr. Rajendra Sanwal", "Lecturers / subject experts for programming, full-stack web architecture, data structures, and lab evaluation"],
   ],
)}

- Academic culture: student reviews describe approachable senior professors and project/debugging guidance outside lectures.
- Evaluation pattern: provided data mentions 2 internal class tests of 15 marks each per semester before final university exams.
- Faculty-student ratio: provided data estimates roughly 1:30 to 1:40.`;

const mtechSeatsTable = () => table(["Program", "Seats"], mtechSeats.map((row) => [...row]));
const mtechFeesTable = () =>
   table(
      ["Semester", "Fee"],
      pgFees.filter(([course]) => course === "M.Tech").map(([, semester, fee]) => [semester, fee]),
   );
const mcaFeesTable = () =>
   table(
      ["Semester", "Fee"],
      pgFees.filter(([course]) => course === "MCA").map(([, semester, fee]) => [semester, fee]),
   );

const whyConsiderBtkitAnswer = () => `### Why Consider BTKIT

- High-Value ROI: Affordable government institute with strong value for money and no heavy financial debt.
- Focused Environment: Peaceful 155-acre residential campus in Dwarahat hills, acting as an immersive technical environment away from city chaos.
- Upgraded Infrastructure: Advanced labs (VLSI, Cloud Computing, Central Workshop) supported by TEQIP funding.
- Central Library: Over 45,000 volumes with digital access including IEEE resources.
- Strong Career Routes: Great ecosystem for GATE, direct entry to PSUs like BEL, mass IT recruiters, or core government jobs.
- Elite Alumni Network: Spans Ivy League schools (Harvard), Georgia Tech, IITs, DRDO, ISRO, Google, Microsoft, AAI, IRCTC, Nagarro, and more.
- Competitive Culture: Strong focus on Data Structures, Algorithms, open-source contributions, and high achievements.

Balanced note: some reviews mention placement inconsistency, internal road issues, and water scarcity in some hostels. It's an ideal choice for proactive students.`;

const coreBtkitFeaturesAnswer = () => `### Core BTKIT Features

${table(
   ["Feature", "Details"],
   [
      ["Government institute value", "Autonomous state-government-funded engineering institute with strong affordability"],
      ["Campus", "155-acre residential campus in Dwarahat, Uttarakhand"],
      ["Central Library", "Over 45,000 volumes, digital library nodes, IEEE digital access, and departmental libraries"],
      ["Technical infrastructure", "Smart classrooms, projectors, VLSI lab, Robotics lab, Biotechnology lab, Cloud Computing Center, Central Workshop"],
      ["Career ecosystem", "GATE culture, PSU/IT recruiters, internships, and training through the T&P cell"],
      ["Student life", "Aarohan technical fest, Scintilla cultural fest, Spardha sports meet, coding/robotics/literary clubs"],
      ["Residential facilities", "11 hostels, student-cooperative messes, sports courts, Wi-Fi/LAN, medical support, bank/ATM"],
   ],
)}`;

const chatbotCreatorAnswer = () => `### Chatbot Creator

${table(
   ["Item", "Details"],
   [
      ["Creator / Developer", "Dev Sharma"],
      ["Profile", "Enthusiast full stack developer"],
      ["Academic year", "Third year"],
      ["Branch", "Computer Science and Engineering (CSE)"],
   ],
)}`;

const detectBranch = (text: string) =>
   btechSeats.find(([fullName, shortName]) => {
      const full = normalize(fullName);
      const short = normalize(shortName);
      return (
         text.includes(full) ||
         text.includes(short) ||
         (short === "cse" && (text.includes("computer science") || text.includes("cs "))) ||
         (short === "ece" && text.includes("electronics")) ||
         (short === "mechanical" && text.includes("mech")) ||
         (short === "electrical" && text.includes(" ee ")) ||
         (short === "biotech" && text.includes("biotechnology"))
      );
   });

export function createLocalBtkitReply(message: string, _resetContext: boolean = false): string {
   const normalized = ` ${normalize(message)} `;
   const questions = splitQuestions(message);

   if (questions.length > 1) {
     const answers: string[] = questions
       .map((question) => createLocalBtkitReply(question, true))
       .filter((answer) => !answer.includes("could not find"));
     if (answers.length > 1) {
       return `### Answers to your questions:\n\n${answers.map((answer, index) => `**${index + 1}. ${questions[index]}**\n${answer}`).join("\n\n---\n\n")}`;
     }
   }

   const branch = detectBranch(normalized);
   const asksFee = hasAny(normalized, [
      "fee",
      "fees",
      "fess",
      "tuition",
      "cost",
      "semester wise",
      "semester-wise",
      "tfw",
   ]);
   const asksPayment = hasAny(normalized, ["pay", "payment", "sbi", "demand draft", "loan"]);
   const asksEligibility =
      hasAny(normalized, ["eligib", "criteria", "qualification", "marks required", "who can apply"]) ||
      hasNear(normalized, ["eligibilirt", "eligiblity", "eligibility", "eligible"]);
   const asksSeat =
      hasAny(normalized, ["seat", "seats", "setas", "seets", "sets", "intake", "capacity", "available"]) ||
      hasNear(normalized, ["seats", "setas", "seets"]);
   const asksCourse = hasAny(normalized, ["course", "courses", "program", "programs", "branch", "branches"]);
   const asksSyllabus = hasAny(normalized, ["syllabus", "sylabus", "sylabuss", "sylabuss", "curriculum", "subjects"]);
   const asksAdmission = hasAny(normalized, ["admission", "apply", "application", "brochure", "document", "photo"]);
   const asksContact = hasAny(normalized, ["contact", "phone", "email", "number", "helpline", "call"]);
   const asksHostel = hasAny(normalized, ["hostel", "mess", "wifi", "wi-fi", "room"]);
   const asksMessFee = hasAny(normalized, ["mess fee", "mess fees", "mess charge", "mess charges", "food advance", "hostel fee", "hostel fees", "seat rent"]);
   const asksEnrollment =
      hasAny(normalized, ["total students", "students enrolled", "student enrolled", "student enrollment", "enrollment", "student strength", "total strength", "how many students", "number of students"]) ||
      (hasAny(normalized, ["students", "student"]) && hasAny(normalized, ["total", "enrolled", "strength", "count", "number"]));
   const asksSupportStaff =
      hasAny(normalized, ["mess worker", "mess workers", "mess staff", "kitchen staff", "canteen worker", "canteen workers", "support staff", "non teaching", "non-teaching", "security staff", "hostel warden", "hostel wardens", "staff count"]) ||
      (hasAny(normalized, ["worker", "workers", "staff", "warden", "wardens"]) && hasAny(normalized, ["mess", "hostel", "canteen", "security", "support"]));
   const asksFacility = hasAny(normalized, ["facility", "facilities", "library", "sports", "canteen", "ncc", "nss"]);
   const asksPlacement = hasAny(normalized, ["placement", "package", "placed", "company", "drive"]);
   const asksScholarship =
      hasAny(normalized, ["scholar", "scholarship", "scholorship", "minority", "merit"]) ||
      hasWordAny(normalized, ["obc", "sc", "st"]);
   const asksLocation =
      hasAny(normalized, ["located", "location", "where is", "address"]) ||
      hasWordAny(normalized, ["city", "place"]);
   const asksIdentity = hasAny(normalized, ["full name", "college name", "about college", "about the college", "about institute", "about the institute", "about btkit", "tell me about btkit", "tell me about college", "overview", "established", "foundation", "affiliation", "area", "campus area", "governing"]);
   const asksFaculty =
      hasAny(normalized, ["teacher", "teachers", "faculty", "faculties", "professor", "professors"]) ||
      (hasAny(normalized, ["qualification", "qualifications"]) && hasAny(normalized, ["their", "teacher", "faculty", "professor"]));
   const asksPeople = hasAny(normalized, ["director", "principal", "patron", "governor", "chief minister", "minister", "vice chancellor", "secretary", "key people", "management"]);
   const asksChatbotCreator =
      hasAny(normalized, ["your creator", "who made you", "who created you", "who developed you", "who built you", "who made this chatbot", "who created this chatbot", "who developed this chatbot", "who built this chatbot", "chatbot developer", "chatbot creator", "bot developer", "bot creator"]) ||
      (hasAny(normalized, ["creator", "created", "made", "developer", "developed", "built"]) && hasAny(normalized, ["chatbot", "bot"]));
   const asksEvent = hasAny(normalized, ["event", "events", "foundation day", "scintilla", "ncc day", "induction", "alumni meet", "sports day"]);
   const asksFest = hasAny(normalized, ["fest", "fests", "aarohan", "spardha", "cultural", "technical festival", "sports meet"]);
   const asksClub = hasAny(normalized, ["club", "clubs", "society", "coding", "robotics", "literary"]);
   const asksAlumni = hasAny(normalized, ["alumni", "alumini", "alumnus", "notable", "success story", "success stories", "network", "ivy league", "harvard", "georgia tech", "isro", "drdo"]);
   const asksInfrastructure = hasAny(normalized, ["infrastructure", "smart classroom", "lab", "labs", "robotics", "vlsi", "biotechnology", "gym", "medical", "ambulance", "atm", "bank", "cafeteria", "savi"]);
   const asksChallenge = hasAny(normalized, ["drawback", "drawbacks", "challenge", "challenges", "problem", "problems", "review", "bad", "poor", "water", "worst", "negative", "cons"]);
   const asksBestThing = hasAny(normalized, ["best thing", "best things", "best part", "best about", "good thing", "good things", "top reason", "top reasons", "reasons to join"]);
   const asksUnique = hasAny(normalized, ["unique", "special", "distinctive", "core feature", "core features", "main feature", "main features"]);
   const asksWhy =
      asksBestThing ||
      hasAny(normalized, ["why choose", "why join", "why should", "why shoul", "why take admission", "why admission", "join this college", "choose this college", "should i choose", "is btkit good", "roi", "value for money", "advantages"]) ||
      (normalized.includes("join") && normalized.includes("college"));
   const asksNameOrigin = hasAny(normalized, ["why is it name", "why is its name", "why is it's name", "why name", "btkit name", "kecua", "kumaon engineering college", "renamed", "bipin tripathi"]);
   const asksWebsite = hasAny(normalized, ["website", "web site", "link", "url", "domain", "official site", "official website"]);
   const asksDocuments = hasAny(normalized, ["documents", "document checklist", "verification", "certificate", "certificates"]);
   const asksReservation = hasAny(normalized, ["85", "15", "all india", "state quota", "reservation", "reservation percentage", "women reservation", "ews"]);
   const asksDomicile = hasAny(normalized, ["domicile", "uttarakhand", "uk quota", "quota", "reservation"]);
   const asksLateral = hasAny(normalized, ["lateral", "diploma", "direct second"]);
   const asksPhd = hasAny(normalized, ["phd", "ph d", "ph.d", "doctoral", "research"]);
   const asksMtech = hasAny(normalized, ["mtech", "m tech", "m.tech", "thermal", "vlsi", "digital communication"]);
   const asksMca = normalized.includes(" mca ");
   const asksBca = normalized.includes(" bca ");
   const asksBtech = hasAny(normalized, ["btech", "b tech", "b.tech", "engineering"]) || Boolean(branch);

   if (asksChallenge) {
      return "Balanced view: some student reviews mention placement inconsistency, poor internal roads, and water scarcity in some hostels. The positive side is BTKIT's low fee, government recognition, peaceful 155-acre hill campus, TEQIP-supported labs, and strong value for proactive students.";
   }

   if (asksBestThing) {
      return whyConsiderBtkitAnswer();
   }

   if (asksUnique) {
      return coreBtkitFeaturesAnswer();
   }

   if (asksWhy) {
      return whyConsiderBtkitAnswer();
   }

   if (asksChatbotCreator) {
      return chatbotCreatorAnswer();
   }

   if (asksEnrollment) {
      return studentEnrollmentAnswer();
   }

   if (asksSupportStaff) {
      return supportStaffAnswer();
   }

   if (asksSyllabus) {
      return btechSyllabusAnswer();
   }

   if (asksWebsite) {
      return `### Official Website

| Item | Details |
|---|---|
| Website | https://kecua.ac.in/ |
| Domain note | KECUA comes from the institute's original name, Kumaon Engineering College (KEC). |`;
   }

   if (asksNameOrigin) {
      return `### BTKIT Name and KECUA Domain

${table(
         ["Item", "Details"],
         [
            ["Current name", "Bipin Tripathi Kumaon Institute of Technology (BTKIT), Dwarahat"],
            ["Original name", "Kumaon Engineering College (KEC)"],
            ["Website/domain", "kecua.ac.in uses the old KEC naming legacy"],
            ["Renaming", "Renamed in 2011 to honor Uttarakhand statehood activist Bipin Chandra Tripathi"],
         ],
      )}`;
   }

   if (asksIdentity || asksLocation) {
      return `### BTKIT Identity

${table(
         ["Item", "Details"],
         [
            ["Full name", "Bipin Tripathi Kumaon Institute of Technology (BTKIT), Dwarahat"],
            ["Location", "Dwarahat, Uttarakhand, India"],
            ["Foundation laid", "April 20, 1986"],
            ["B.E. academic session", "Started in 1991 with CSE and ECE branches"],
            ["Campus area", "155 acres"],
            ["Affiliation", "Veer Madho Singh Bhandari Uttarakhand Technical University, Dehradun"],
            ["Governing body", "Board of Governors"],
            ["Central library", "Over 45,000 volumes with digital access including IEEE resources"],
         ],
      )}`;
   }

   if (asksPeople) {
      return `### Key People

${table(
         ["Role", "Name"],
         [
            ["Patron", "Lt. Gen. Gurmeet Singh, Honourable Governor of Uttarakhand"],
            ["Chief Minister", "Shri Pushkar Singh Dhami"],
            ["Technical Minister", "Dr. Dhan Singh Rawat"],
            ["Vice Chancellor", "Dr. Tripta Thakur"],
            ["Director of Institute", "Dr. Santoshkumar Hampannavar"],
            ["Secretary-Technical Education and Vice Chair BoG", "Dr. Ranjit Kumar Sinha, IAS"],
         ],
      )}`;
   }

   if (asksFaculty) {
      return facultyAnswer();
   }

   if (asksEvent || asksFest || asksClub) {
      return `### Important Events, Fests, & Clubs

${table(
         ["Event / Club", "Details"],
         [
            ["Foundation Day (SCINTILLA)", "April 20-21, celebrated in 2025. Annual socio-cultural fest with rock bands, street plays, etc."],
            ["Aarohan", "National-level technical festival organized every odd semester for hardware/software project deployment."],
            ["Spardha", "Institutional annual sports meet with inter-hostel high-intensity rivalries over a week."],
            ["NCC Day & Independence Day", "NCC Day is 27 November. 78th Independence Day celebrated."],
            ["Coding Society", "Focuses on data structures, algorithms, competitive programming."],
            ["Robotics Club", "Hands-on workspace for drones, automated rovers, hardware."],
            ["Literary & Editorial Board", "Organizes parliamentary-style debates, poetry slams, edits magazine."],
            ["Other events", "First-year induction 2024, state-level panel discussion (Nov 2025), alumni meet 2022-23."],
         ],
      )}`;
   }

   if (asksAlumni) {
      return `### Notable Alumni & Global Network

BTKIT's network of over 5,000+ alumni stretches globally, including professors at Ivy League schools (Harvard Medical School), elite tech universities (Georgia Tech), IITs, and senior scientists in DRDO, ISRO, Oracle, and Amazon.

${table(
         ["Name", "Role"],
         [
            ["Abhishek Priya", "Co-Founder/CTO, Aarmorics Security Inc, San Francisco"],
            ["Vikash Verma", "Technical Program Manager, Google"],
            ["Ajay Singh Kushwaha", "Scientist-F, DRDO Dehradun"],
            ["Ashish Johari", "Director, Nagarro Inc."],
            ["Parag Agrawal", "CVO, IRCTC"],
            ["Pankaj Sharma", "Principal Technical Program Manager, Microsoft Hyderabad"],
            ["Vinod Kumar", "Joint General Manager, Airports Authority of India"],
         ],
      )}`;
   }

   if (asksContact) {
      return `### Admission Contacts

${table(
         ["Contact", "Phone / Email"],
         [
            ["Admission email", "admissionbtkit@gmail.com"],
            ["Director email", "director@kecua.ac.in"],
            ["Dr. R.K. Pandey", "8958802870"],
            ["Mrs. Swati Verma", "9634636963"],
            ["Dr. C. Tiwari", "7500361856"],
            ["Mr. A.K. Sharma", "8449799930"],
            ["Mr. Rajiv Channayal", "6397052410"],
            ["Mr. Manoj Kumar", "9719761518"],
            ["Mrs. Shweta Rawat", "8057260816"],
         ],
      )}`;
   }

   if (asksPayment) {
      return `### Fee Payment

| Mode | Details |
|---|---|
| Online | Pay through SBI Collect using the institute account. |
| Education loan | Use a Demand Draft in favor of Director, BTKIT Dwarahat. |
| Payable at | SBI KEC-Dwarahat, branch code 10584. |

The official data says the fee is non-refundable.`;
   }

   if (asksMessFee && hasAny(normalized, ["hostel", "hostels", "details", "detail"])) {
      return `### Hostel and Mess Details

${table(
         ["Item", "Details"],
         [
            ["Hostel model", "Primarily residential campus with separate boys and girls hostels"],
            ["Total hostels", "11 hostels: 8 boys and 3 girls"],
            ["Room allocation", "1st/2nd year triple sharing; 3rd year double sharing or limited single rooms; 4th year single room"],
            ["Hostel seat rent and maintenance", "INR 5,000 per academic year"],
            ["Mess food component advance", "INR 22,000 per semester"],
            ["Mess model", "Student-cooperative mess managed by elected student mess committees"],
            ["Amenities", "Common rooms, TV, indoor games, volleyball/badminton courts, LAN/Wi-Fi, RO water coolers, backup generators for common areas"],
         ],
      )}`;
   }

   if (asksMessFee) {
      return `### Hostel and Mess Fees

${table(
         ["Item", "Amount / Details"],
         [
            ["Hostel seat rent and maintenance", "INR 5,000 per academic year"],
            ["Mess food component advance", "INR 22,000 per semester"],
            ["Mess model", "Student-cooperative mess managed by elected student mess committees"],
            ["Note", "Food quality may vary by the elected student body's management in that semester"],
         ],
      )}`;
   }

   if (asksDocuments) {
      return `### Admission Document Checklist

- UTU seat allotment letter
- JEE Main admit card and rank card for B.Tech
- High school 10th marksheet and passing certificate
- Intermediate 12th marksheet and passing certificate
- Uttarakhand domicile certificate if applying under state quota
- Category/caste certificate if applicable
- Horizontal sub-category certificate if applicable
- Character certificate
- Migration certificate and transfer certificate
- Medical fitness certificate
- Recent passport-sized photographs`;
   }

   if (asksInfrastructure && (branch || asksMca || asksMtech || asksBca)) {
      if (branch?.[1] === "CSE") return labAnswers.cse;
      if (branch?.[1] === "ECE") return labAnswers.ece;
      if (branch?.[1] === "Mechanical") return labAnswers.mechanical;
      if (branch?.[1] === "Electrical") return labAnswers.electrical;
      if (branch?.[1] === "Civil") return labAnswers.civil;
      if (branch?.[1] === "Chemical") return labAnswers.chemical;
      if (branch?.[1] === "Biotech") return labAnswers.biotech;
      if (asksMca) return labAnswers.mca;
      if (asksMtech) return labAnswers.mtech;
      if (asksBca) {
         return "The available BTKIT chatbot data gives BCA duration and eligibility, but it does not list separate BCA labs. For confirmed BCA lab details, contact the admission office.";
      }
   }

   if (asksInfrastructure && hasAny(normalized, ["lab", "labs"])) {
      return allLabsAnswer();
   }

   if (asksMtech && asksSeat && asksFee) {
      return `### M.Tech Seats and Fees

${mtechSeatsTable()}

### M.Tech Fees

${mtechFeesTable()}

Eligibility: relevant bachelor's degree with 50% marks, or 45% for reserved category candidates. Admission is based on GATE scores.`;
   }

   if (asksMca && asksSeat && asksFee) {
      return `### MCA Seats and Fees

MCA has 60 seats and is a 2-year program.

### MCA Fees

${mcaFeesTable()}

Eligibility: BCA, BSc (CS/IT), BE/BTech (CSE/IT), or any degree with Mathematics in 10+2 or graduation.`;
   }

   if (asksBca && asksSeat && asksFee) {
      return `${bcaFeeAnswer()}

### BCA Seat Intake

The available BTKIT chatbot data does not provide confirmed BCA seat intake.`;
   }

   if (asksMtech && asksCourse && asksFee) {
      return `### M.Tech Courses and Fees

${mtechSeatsTable()}

### M.Tech Semester-wise Fees

${mtechFeesTable()}

Eligibility: relevant bachelor's degree with 50% marks, or 45% for reserved category candidates. Admission is based on GATE scores.`;
   }

   if (branch && asksSeat && asksFee) {
      return `### ${branch[0]} Seats and B.Tech Fees

${table(["Program", "Seats"], [[branch[0], branch[2]]])}

${table(["Semester", "Regular Fee", "TFW / Other Fee"], btechFees.map((row) => [...row]))}`;
   }

   if (asksFee) {
      if (asksBca) {
         return bcaFeeAnswer();
      }

      if (asksMtech && !asksBtech) {
         return `### M.Tech Fees

${mtechFeesTable()}`;
      }

      if (asksMca && !asksBtech) {
         return `### MCA Fees

${mcaFeesTable()}`;
      }

      if (asksBtech) {
         return `### B.Tech Semester-wise Fees

${table(["Semester", "Regular Fee", "TFW / Other Fee"], btechFees.map((row) => [...row]))}`;
      }

      return `### Semester-wise Fees

${table(["Course", "Semester", "Regular Fee", "TFW / Other Fee"], btechFees.map((row) => ["B.Tech", ...row]))}

${table(["Course", "Semester", "Fee"], pgFees.map((row) => [...row]))}`;
   }

   if (asksEligibility || asksLateral || asksPhd) {
      if (asksMtech && asksSeat) {
         return `### M.Tech Eligibility and Seats

Eligibility: relevant bachelor's degree with 50% marks, or 45% for reserved category candidates. Admission is based on GATE scores.

${mtechSeatsTable()}`;
      }

      if (branch || asksBtech) {
         return `### B.Tech Eligibility${branch ? ` - ${branch[0]}` : ""}

10+2 with minimum 45% marks, or 40% for reserved category candidates. Subject requirements vary. Eligibility is provisional until document verification.`;
      }

      if (asksMca) {
         return "MCA eligibility: BCA, BSc (CS/IT), BE/BTech (CSE/IT), or any degree with Mathematics in 10+2 or graduation. A bridge course is required if the candidate did not study Mathematics.";
      }

      if (asksBca) {
         return bcaInfo;
      }

      if (asksMtech) {
         return "M.Tech eligibility: relevant bachelor's degree with 50% marks, or 45% for reserved category candidates.";
      }

      if (asksLateral) {
         return "B.Tech lateral entry eligibility: 3-year diploma or BSc with Mathematics and 45% marks, or 40% for reserved category candidates.";
      }

      if (asksPhd) {
         return "Ph.D. eligibility: relevant master's degree with required marks and research aptitude. Ph.D. areas are CSE, ECE, and Mechanical Engineering. Major research publications cluster around Wireless Sensor Networks (WSN), Microstrip Antenna Design, Renewable Energy Integration, and Composite Materials Fabrication.";
      }

      return `### Eligibility

${table(
         ["Course", "Eligibility"],
         [
            ["B.Tech", "10+2 with minimum 45% marks, or 40% for reserved category candidates. Subject requirements vary."],
            ["M.Tech", "Relevant bachelor's degree with 50% marks, or 45% for reserved category candidates."],
            ["MCA", "BCA, BSc (CS/IT), BE/BTech (CSE/IT), or any degree with Mathematics in 10+2 or graduation. Bridge course required if no Mathematics."],
            ["B.Tech Lateral", "3-year diploma or BSc with Mathematics and 45% marks, or 40% for reserved category candidates."],
            ["Ph.D.", "Relevant master's degree with required marks and research aptitude."],
         ],
      )}`;
   }

   if (asksSeat) {
      if (asksBca) {
         return `${bcaInfo}

The available BTKIT chatbot data does not provide confirmed BCA seat intake.`;
      }

      if (branch) {
         return `### ${branch[0]} Seats

${table(["Program", "Seats"], [[branch[0], branch[2]]])}`;
      }

      if (asksMtech && !asksBtech) {
         return `### M.Tech Seat Intake

${mtechSeatsTable()}`;
      }

      if (asksMca) {
         return "MCA has 60 seats and is a 2-year program.";
      }

      return `### B.Tech Seat Intake

${table(
         ["Program", "Seats"],
         btechSeats.map(([fullName, , seats]) => [fullName, seats]),
      )}`;
   }

   if (asksMca && asksCourse) {
      return mcaCourseAnswer();
   }

   if (asksMtech && asksCourse) {
      return `### M.Tech Courses at BTKIT

${mtechSeatsTable()}

Eligibility: relevant bachelor's degree with 50% marks, or 45% for reserved category candidates. Admission is based on GATE scores.`;
   }

   if (asksCourse) {
      return `### Courses Offered

${table(
         ["Level", "Programs"],
         [
            ["B.Tech", "CSE, Civil, Mechanical, ECE, Electrical, Biotechnology, Chemical"],
            ["M.Tech", "Thermal Engineering, CSE, VLSI Design"],
            ["MCA", "2-year MCA"],
            ["BCA", "3-year BCA"],
            ["Ph.D.", "CSE, ECE, Mechanical Engineering"],
         ],
      )}`;
   }

   if (asksMca) {
      return "BTKIT MCA is a 2-year program with 60 seats. Eligibility includes BCA, BSc (CS/IT), BE/BTech (CSE/IT), or any degree with Mathematics in 10+2 or graduation. A bridge course is required if Mathematics was not studied.";
   }

   if (asksBca) {
      return bcaInfo;
   }

   if (asksMtech) {
      return `### M.Tech at BTKIT

${table(["Program", "Seats"], mtechSeats.map((row) => [...row]))}

Eligibility: relevant bachelor's degree with 50% marks, or 45% for reserved category candidates.`;
   }

   if (asksPhd) {
      return "BTKIT offers Ph.D. in Computer Science and Engineering, Electronics and Communication Engineering, and Mechanical Engineering.";
   }

   if (asksPlacement) {
      if (normalized.includes("policy") || normalized.includes("one student") || normalized.includes("one offer")) {
         return `### Placement Policy & Training

| Policy / Item | Details |
|---|---|
| One Student, One Offer | Once a candidate receives an active appointment letter, they are locked out from subsequent on-campus drives to ensure equitable distribution. |
| Registration stage | Students usually register with the T&P roster from the 7th semester. |
| Common benchmark | Many visiting companies expect around 7.5 CGPA or above with no active backlogs. |
| Pre-Placement Training | Aptitude & Logical Bootcamps (for TCS/Wipro), Technical Mock Panels (code debugging, GD), and Internships. |
| Higher Ed Pathway | Massive percentage bypass corporate packages entirely to secure M.Tech at IITs/NITs via GATE, or join core cadres like Indian Army/CPWD. |`;
      }

      return `### Placements

| Item | Details |
|---|---|
| 2024-25 official data | More than 90% of eligible students placed; drives ongoing |
| Salary bracket | INR 2.3 LPA to INR 11.5 LPA |
| Highest package | INR 11.5 LPA by BEL (recruited 7 top-tier graduates) |
| Average package | INR 3.5-4.5 LPA |
| Recruiters mentioned | BEL, BHEL, TCS, Wipro, Infosys, HCL, Mindtree, Bosch, Godrej & Boyce, Planet Spark, Academor |
| Policy | "One Student, One Offer" |
| Internship | Mandatory part of curriculum |

Balanced note: some student reviews mention placement inconsistency, so students should also be proactive about internships and off-campus opportunities.`;
   }

   if (asksScholarship) {
      return "Scholarships are available for SC, ST, OBC, Minority, and merit-based categories. Added data also mentions merit-based awards up to INR 3,000 per year for top performers and category-based scholarships for SC, ST, and OBC students.";
   }

   if (asksHostel) {
      return `### Hostels

${table(
         ["Category", "Details"],
         [
            ["Residential model", "Primarily residential; hostel stay is mandatory for the vast majority of students"],
            ["Total hostels", "11 hostels: 8 boys and 3 girls"],
            ["Boys hostels", "Gaumukh, Kailash, Arawali, Vindhyachal, Nanda Devi, New Boys Hostel; provided data says 8 boys hostels total"],
            ["Girls hostels", "Yamunotri, Saraswati, Gangotri"],
            ["1st/2nd year rooms", "Triple sharing"],
            ["3rd year rooms", "Double sharing or limited single rooms"],
            ["4th year rooms", "Single room occupancy"],
            ["Hostel fee", "INR 5,000 per academic year"],
            ["Mess advance", "INR 22,000 per semester"],
            ["Amenities", "Common rooms, TV, carrom, chess, table tennis, volleyball/badminton courts, LAN/Wi-Fi, RO water coolers, backup generators for common areas"],
         ],
      )}`;
   }

   if (asksInfrastructure || asksFacility) {
      return "BTKIT facilities include NCC, NSS, sports, canteen, digital library, departmental libraries, smart classrooms, projectors, VLSI lab, Robotics lab, Biotechnology lab, central library with over 45,000 volumes, IEEE digital access, Wi-Fi campus, SAVI student club, bank with ATM, cafeteria, medical center with 24/7 ambulance service, gymnasium, and sports grounds.";
   }


   if (asksReservation) {
      return `### Reservation and Seat Allocation

| Category | Details |
|---|---|
| Uttarakhand State Quota | 85% seats for eligible Uttarakhand candidates |
| All-India Quota | 15% seats open by merit |
| OBC | 14% reservation within applicable quota |
| SC | 19% reservation within applicable quota |
| ST | 4% reservation within applicable quota |
| EWS | 10% as per norms |
| Horizontal reservations | Uttarakhand Women 30%, plus applicable FF, AF, and PWD categories |`;
   }

   if (asksDomicile) {
      return "Other state candidates with Uttarakhand domicile can apply under the Uttarakhand quota with a domicile certificate. For lateral entry, Uttarakhand institute graduates are eligible with no reservation. If seats remain vacant, they may be filled by other candidates with AICTE diplomas, excluding Agricultural Engineering.";
   }

   if (asksAdmission) {
      if (branch || asksBtech) {
         return `### B.Tech${branch ? ` ${branch[1]}` : ""} Admission

${table(
            ["Item", "Details"],
            [
               ["Admission route", "JEE Main score through UTU centralized counseling"],
               ["Core subjects", "Physics and Mathematics compulsory, with Chemistry/Biotechnology/Biology/Technical Vocational as optional subject"],
               ["Minimum marks", "45% in 10+2, or 40% for reserved category candidates"],
               ["Choice filling", `Select BTKIT Dwarahat${branch ? ` and ${branch[0]}` : ""} during counseling`],
               ["Verification", "Eligibility remains provisional until document verification"],
            ],
         )}

### Key Instructions

- Apply online only.
- Fee is non-refundable.
- Category changes are not allowed.
- Information is available on www.uktech.ac.in.
- Incorrect information can lead to rejection or cancellation.`;
      }

      if (asksMca) {
         return `### MCA Admission

${table(
            ["Item", "Details"],
            [
               ["Program", "2-year MCA with 60 seats"],
               ["Eligibility", "BCA, BSc (CS/IT), BE/BTech (CSE/IT), or any degree with Mathematics in 10+2 or graduation"],
               ["Bridge course", "Required if the candidate did not study Mathematics"],
               ["Admission route", "Valid UKSEE score is required"],
            ],
         )}`;
      }

      if (asksBca) {
         return `### BCA Admission

${table(
            ["Item", "Details"],
            [
               ["Duration", "3 years, 2 semesters per year"],
               ["Eligibility", "10+2 with minimum 45% marks, or 40% for reserved category candidates"],
               ["Mathematics", "Candidate must have passed Mathematics"],
               ["Admission route", "State-level counseling / centralized registration portals such as Samarth"],
               ["Academic fee", `${bcaTotalFee} total for 3 years`],
            ],
         )}`;
      }

      return `### Admission Instructions

- Apply online only.
- Fee is non-refundable.
- Category changes are not allowed.
- Information is available on www.uktech.ac.in.
- Upload the correct photo: 35x45mm, 75% face, name/date caption, white background, taken after 01-01-2024, 600dpi.
- Keep 6 copies of the uploaded photo.
- Incorrect information can lead to rejection or cancellation.
- Eligibility is provisional until document verification.`;
   }

   if (asksWhy) {
      return whyConsiderBtkitAnswer();
   }

   if (hasWordAny(normalized, ["hello", "hi", "hey", "help"])) {
      return "Hello. I can help with BTKIT admissions, seats, fees, eligibility, courses, placements, scholarships, hostels, facilities, payment, domicile rules, and contacts. Ask a specific question like 'CSE seats', 'MCA eligibility', or 'B.Tech fee'.";
   }

   return "I could not find that detail in the official BTKIT chatbot data. I can answer about admissions, seats, eligibility, fees, placements, scholarships, hostels, facilities, payment, domicile rules, and contacts. For anything else, please contact the admission office.";
}

function splitQuestions(message: string): string[] {
  const sentences = message.split(/[.?!]\s+/);
  return sentences.filter(s => s.trim().length > 10 && (s.includes("?") || s.toLowerCase().includes("what") || s.toLowerCase().includes("how") || s.toLowerCase().includes("tell me")));
}
