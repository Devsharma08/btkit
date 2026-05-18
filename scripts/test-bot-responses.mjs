import { createLocalBtkitReply } from "../server/btkitPrompt.ts";

const cases = [
  ["why shoul i join this college", ["Why Consider BTKIT", "Affordable government institute"]],
  ["best thing about bipin tripathi", ["Why Consider BTKIT", "High-Value ROI", "Elite Alumni Network"]],
  ["tell me about btkit", ["BTKIT Identity", "Bipin Tripathi Kumaon Institute of Technology", "155 acres"]],
  ["about the college", ["BTKIT Identity", "Dwarahat", "Veer Madho Singh"]],
  ["why is it's name btkit", ["Original name", "Kumaon Engineering College", "Bipin Chandra Tripathi"]],
  ["tell be about cse fees btech", ["B.Tech Semester-wise Fees", "INR 38,625", "TFW"]],
  ["btech sylabuss", ["B.Tech Syllabus", "full semester-wise B.Tech syllabus", "CSE curriculum focus"]],
  ["all labs in institute", ["Institute Labs and Technical Facilities", "Advanced Networking Lab", "Central library"]],
  ["cse labs", ["CSE Labs", "Advanced Networking Lab", "Cloud Computing Center"]],
  ["ece labs", ["ECE Labs", "Microprocessor", "VLSI Design Lab"]],
  ["mtech labs", ["M.Tech Labs", "VLSI Design", "Thermal Engineering"]],
  ["mca labs", ["MCA Academic Focus", "full-stack", "60 seats"]],
  ["Tell me MCA eligibility", ["MCA eligibility", "BCA", "bridge course"]],
  ["mca setas", ["MCA has 60 seats"]],
  ["bca fees", ["BCA Academic Fee Structure", "INR 1,28,900", "INR 26,125"]],
  ["bca seets and fees", ["BCA Academic Fee Structure", "BCA Seat Intake", "not provide confirmed BCA seat intake"]],
  ["bca sets", ["BCA at BTKIT", "Seat intake", "Not provided"]],
  ["mtech eligibility and seats", ["M.Tech Eligibility and Seats", "VLSI Design", "18"]],
  ["mtech seats and fees", ["M.Tech Seats and Fees", "VLSI Design", "M.Tech Fees"]],
  ["mtech course and fees", ["M.Tech Courses and Fees", "Thermal Engineering", "INR 44,125"]],
  ["mtech fess and courses", ["M.Tech Courses and Fees", "Thermal Engineering", "INR 44,125"]],
  ["mca course", ["MCA Course at BTKIT", "2 years", "60"]],
  ["mess fees", ["Hostel and Mess Fees", "INR 22,000", "INR 5,000"]],
  ["mess fees and hostels details", ["Hostel and Mess Details", "11 hostels", "INR 22,000"]],
  ["mess fees for college", ["Hostel and Mess Fees", "INR 22,000", "INR 5,000"]],
  ["hostels", ["11 hostels", "Gaumukh", "Yamunotri", "INR 22,000"]],
  ["total students enrolled", ["Student Enrollment / Strength", "1,668", "not the live enrolled headcount"]],
  ["student strength", ["Confirmed Sanctioned Intake", "B.Tech total annual intake", "360"]],
  ["mess workers", ["Mess Workers / Support Staff", "Student-cooperative mess model", "INR 22,000"]],
  ["hostel wardens", ["Mess Workers / Support Staff", "hostel office", "institute administration"]],
  ["non teaching staff", ["Mess Workers / Support Staff", "does not list names or counts"]],
  ["teachers", ["Faculty / Teacher Information", "Dr. Rajendra Kumar Bharti", "Dr. Shailendra Mishra"]],
  ["about the teachers their qualification", ["Faculty / Teacher Information", "Mrs. Bhawana Parihar", "faculty-student ratio"]],
  ["worst thing about btkit", ["Balanced view", "placement inconsistency"]],
  ["link for website", ["kecua.ac.in"]],
  ["reservation policy", ["Uttarakhand State Quota", "85%"]],
  ["placement policy", ["One Student, One Offer"]],
  ["Admission contacts", ["Admission Contacts", "admissionbtkit@gmail.com"]],
  ["alumini", ["Notable Alumni", "Vikash Verma", "DRDO"]],
  ["who made this chatbot", ["Chatbot Creator", "Dev Sharma", "full stack developer", "CSE"]],
  ["your creator", ["Chatbot Creator", "Dev Sharma", "Computer Science and Engineering"]],
  ["how to take admission in cse", ["B.Tech CSE Admission", "JEE Main", "UTU centralized counseling"]],
  ["admission for btech cse", ["B.Tech CSE Admission", "JEE Main", "Minimum marks"]],
  ["why should i j=admission in btkit", ["Why Consider BTKIT", "High-Value ROI", "Central Library"]],
  ["unique things about btkit", ["Core BTKIT Features", "Central Library", "Aarohan"]],
  ["last year cutoff", ["could not find"]],
];

const absentCases = [
  ["Admission contacts", ["R.C." + " Bel" + "wal", "969" + "0579312"]],
  ["owner", ["Dev Sharma", "Chatbot Creator", "full stack developer"]],
  ["owner of this chatbot", ["Dev Sharma", "Chatbot Creator", "full stack developer"]],
];

let failed = 0;

for (const [question, expectedParts] of cases) {
  const answer = createLocalBtkitReply(question);
  const missing = expectedParts.filter((part) => !answer.toLowerCase().includes(part.toLowerCase()));

  if (missing.length) {
    failed += 1;
    console.error(`FAIL: ${question}`);
    console.error(`Missing: ${missing.join(", ")}`);
    console.error(answer);
    console.error("---");
  } else {
    console.log(`PASS: ${question}`);
  }
}

for (const [question, forbiddenParts] of absentCases) {
  const answer = createLocalBtkitReply(question);
  const present = forbiddenParts.filter((part) => answer.toLowerCase().includes(part.toLowerCase()));

  if (present.length) {
    failed += 1;
    console.error(`FAIL: ${question}`);
    console.error(`Should not include: ${present.join(", ")}`);
    console.error(answer);
    console.error("---");
  } else {
    console.log(`PASS: ${question} excludes removed contacts`);
  }
}

if (failed) {
  process.exit(1);
}
