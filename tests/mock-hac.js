/* =========================================================================
   Mock Frisco ISD Home Access Center & Canvas — FOR LOCAL TESTING ONLY.
   Imitates the eSchoolPlus HAC page structure so the DeetWiz scraper,
   FISD catalog rules, zero-credit waivers, multi-user switching, K-12
   Elementary/Middle/High accounts, Texas Test Scores -> Texas Student Portal
   (multi-year STAAR & EOC), and What-If GPA can be exercised thoroughly
   without a real student account.
     node tests/mock-hac.js            (listens on :4000 HAC, :4001 Canvas)
     HAC_BASE=http://localhost:4000 CANVAS_BASE=http://localhost:4001 AI_MOCK=1 node server.js
   Logins:
     123456 / test  (Jordan Rivera, 10th grade, Wakeland HS, Canvas connected)
     654321 / test  (Alex Kim, 9th grade, Liberty HS, 8 classes + Tech Waiver, Canvas disconnected)
     222222 / test  (Lucas Morales, 7th grade, Scoggins MS, Algebra I Adv + STAAR 6th/7th)
     111111 / test  (Maya Chen, 4th grade, Bledsoe Elementary, E/S/95 marks + STAAR 3rd/4th)
   ========================================================================= */
const http = require('http');
const PORT = Number(process.env.MOCK_PORT) || 4000;
const sessions = new Map();

const CLASSES_123456 = [
  { code: '1234A', sec: 1, title: 'AP CHEMISTRY', teacher: 'Patel, Anika', room: 'B204', credit: 1.0, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['08/20/2026', 'Unit 1 Test', 'Assessment of Learning', 88, 100], ['08/28/2026', 'Lab: Density', 'Progress Check for Learning', 19, 20], ['09/18/2026', 'Unit 2 Test', 'Assessment of Learning', 91, 100], ['10/01/2026', 'Problem Set 3', 'Progress Check for Learning', 10, 10]],
         2: [['10/20/2026', 'Unit 3 Test', 'Assessment of Learning', 82, 100], ['10/29/2026', 'Stoichiometry Lab', 'Progress Check for Learning', 18, 20], ['11/12/2026', 'Kinetics Quiz', 'Assessment of Learning', 41, 50], ['12/04/2026', 'Problem Set 6', 'Progress Check for Learning', 9, 10], ['12/15/2026', 'Unit 5 Test', 'Assessment of Learning', '', 100]] } },
  { code: '2345B', sec: 2, title: 'ENGLISH II ADV', teacher: 'Brooks, Dana', room: 'A112', credit: 1.0, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['08/25/2026', 'Narrative Essay', 'Assessment of Learning', 90, 100], ['09/10/2026', 'Vocab Quiz 1', 'Progress Check for Learning', 18, 20]],
         2: [['10/22/2026', 'Macbeth Essay', 'Assessment of Learning', 87, 100], ['11/05/2026', 'Vocab Quiz 5', 'Progress Check for Learning', 19, 20], ['12/02/2026', 'Socratic Seminar', 'Progress Check for Learning', 'X', 50]] } },
  { code: '3456C', sec: 3, title: 'ALGEBRA II ADV', teacher: 'Nguyen, Minh', room: 'C301', credit: 1.0, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['08/27/2026', 'Functions Test', 'Assessment of Learning', 95, 100], ['09/15/2026', 'HW Check', 'Progress Check for Learning', 10, 10]],
         2: [['10/26/2026', 'Quadratics Test', 'Assessment of Learning', 93, 100], ['11/18/2026', 'Polynomials Quiz', 'Assessment of Learning', 46, 50], ['12/09/2026', 'HW Check 8', 'Progress Check for Learning', 10, 10]] } },
  { code: '4567D', sec: 4, title: 'AP WORLD HISTORY', teacher: 'Garcia, Luis', room: 'A210', credit: 1.0, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/04/2026', 'Unit 1 MCQ', 'Assessment of Learning', 40, 55], ['09/25/2026', 'Reading Notes', 'Progress Check for Learning', 10, 10]],
         2: [['10/30/2026', 'DBQ Practice', 'Assessment of Learning', 5, 7], ['11/20/2026', 'Unit 3 MCQ', 'Assessment of Learning', 44, 55], ['12/10/2026', 'LEQ Outline', 'Progress Check for Learning', 9, 10]] } },
  { code: '5678E', sec: 5, title: 'SPANISH II', teacher: 'Ruiz, Elena', room: 'D105', credit: 1.0, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/02/2026', 'Oral Exam 1', 'Assessment of Learning', 96, 100]], 2: [['11/03/2026', 'Quiz Pretérito', 'Progress Check for Learning', 18, 20], ['12/08/2026', 'Oral Exam 2', 'Assessment of Learning', 94, 100]] } },
];

// Alex Kim (9th grade) — reproduces the exact 2026-27 FISD catalog schedule + zero-credit Tech Waiver + finalized Q1 w/o assignment rows
const CLASSES_654321 = [
  { code: 'ELA11500Y', sec: 1, title: 'GT HUMANITIES I / ENGLISH I ADV', teacher: 'Cannon, Stacie', room: 'A104', credit: 1.0, q1Final: 98, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [], 2: [['10/24/2026', 'Literary Analysis', 'Assessment of Learning', 96, 100], ['11/10/2026', 'Seminar Prep', 'Progress Check for Learning', 20, 20]] } },
  { code: 'MTH12200Y', sec: 2, title: 'ALGEBRA II ADV', teacher: 'Park, Min', room: 'C201', credit: 1.0, q1Final: 97, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/15/2026', 'Unit 1 Exam', 'Assessment of Learning', 97, 100]], 2: [['11/08/2026', 'Unit 3 Exam', 'Assessment of Learning', 95, 100]] } },
  { code: 'SCI11200Y', sec: 3, title: 'BIOLOGY ADV', teacher: 'Chen, David', room: 'B110', credit: 1.0, q1Final: 96, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/12/2026', 'Cells Exam', 'Assessment of Learning', 96, 100]], 2: [['11/14/2026', 'Genetics Lab', 'Progress Check for Learning', 98, 100]] } },
  { code: 'SST11500Y', sec: 4, title: 'AP HUMAN GEOGRAPHY', teacher: 'Lee, Rachel', room: 'A205', credit: 1.0, q1Final: 94, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/20/2026', 'Unit 1 FRQ', 'Assessment of Learning', 94, 100]], 2: [['11/12/2026', 'Population Quiz', 'Assessment of Learning', 96, 100]] } },
  { code: 'CATE03742Y', sec: 5, title: 'PLTW INTRO ENGR DES', teacher: 'Miller, Grant', room: 'E102', credit: 1.0, q1Final: 100, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/18/2026', 'CAD Sketch 1', 'Assessment of Learning', 100, 100]], 2: [['10/20/2026', 'CAD Model 1', 'Assessment of Learning', 100, 100], ['11/01/2026', 'CAD Model 2', 'Assessment of Learning', 100, 100], ['11/12/2026', 'CAD Model 3', 'Assessment of Learning', 100, 100], ['11/20/2026', 'CAD Model 4', 'Assessment of Learning', 100, 100], ['12/01/2026', 'Lab 2', 'Assessment of Learning', 91, 100]] } },
  { code: 'TEC21200Y', sec: 6, title: 'COMPUTER SCIENCE 1 ADV', teacher: 'Shah, Priya', room: 'E208', credit: 1.0, q1Final: 99, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/19/2026', 'Java Basics', 'Assessment of Learning', 99, 100]], 2: [['11/15/2026', 'Loops Lab', 'Assessment of Learning', 97, 100]] } },
  { code: 'TEC22400Y', sec: 7, title: '3D MODELING ANIM', teacher: 'Torres, Sofia', room: 'F101', credit: 1.0, q1Final: 98, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/22/2026', 'Mesh Project', 'Assessment of Learning', 98, 100]], 2: [['11/19/2026', 'Rigging Lab', 'Assessment of Learning', 99, 100]] } },
  { code: 'CATE11210Y', sec: 8, title: 'SURVEY BUS MKTG FIN', teacher: 'White, Owen', room: 'D204', credit: 1.0, q1Final: 95, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/16/2026', 'Marketing Plan', 'Assessment of Learning', 95, 100]], 2: [['11/11/2026', 'Finance Quiz', 'Assessment of Learning', 97, 100]] } },
  { code: 'TW000', sec: 9, title: 'TECH WAIVER- SEM 1', teacher: '', room: '', credit: 0.0, cats: [], q: { 1: [], 2: [] } },
];

// Lucas Morales (7th grade Middle School) — Scoggins MS + HS-credit Algebra I Adv + STAAR 6th/7th
const CLASSES_222222 = [
  { code: 'MTH11200Y', sec: 1, title: 'ALGEBRA I ADV', teacher: 'Keller, Hannah', room: 'C104', credit: 1.0, q1Final: 95, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/15/2026', 'Linear Equations Test', 'Assessment of Learning', 95, 100], ['09/28/2026', 'Slope Check', 'Progress Check for Learning', 19, 20]],
         2: [['10/28/2026', 'Systems of Equations Test', 'Assessment of Learning', 94, 100], ['11/14/2026', 'Quadratics Practice', 'Progress Check for Learning', 19, 20]] } },
  { code: 'ELA07200Y', sec: 2, title: 'ILA 7 ADV', teacher: 'Morales, Elena', room: 'A203', credit: 0.0, q1Final: 92, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/12/2026', 'Short Story Analysis', 'Assessment of Learning', 92, 100]],
         2: [['11/04/2026', 'Persuasive Essay', 'Assessment of Learning', 90, 100], ['11/18/2026', 'Grammar Check', 'Progress Check for Learning', 19, 20]] } },
  { code: 'SCI07200Y', sec: 3, title: 'SCIENCE 7 ADV', teacher: 'Desai, Rohan', room: 'B112', credit: 0.0, q1Final: 96, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/18/2026', 'Cells & Organelles Exam', 'Assessment of Learning', 96, 100]],
         2: [['11/06/2026', 'Body Systems Lab', 'Progress Check for Learning', 20, 20], ['11/20/2026', 'Genetics Quiz', 'Assessment of Learning', 94, 100]] } },
  { code: 'SST07100Y', sec: 4, title: 'TEXAS HISTORY 7', teacher: 'Brooks, Marcus', room: 'A109', credit: 0.0, q1Final: 91, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/21/2026', 'Texas Regions Test', 'Assessment of Learning', 91, 100]],
         2: [['11/10/2026', 'Texas Revolution Project', 'Assessment of Learning', 93, 100]] } },
  { code: 'MUS07100Y', sec: 5, title: 'SYMPHONIC BAND 7', teacher: 'Horton, Claire', room: 'F102', credit: 0.0, q1Final: 99, cats: [['Assessment of Learning', 60], ['Progress Check for Learning', 40]],
    q: { 1: [['09/25/2026', 'Chair Audition', 'Assessment of Learning', 99, 100]],
         2: [['11/12/2026', 'Winter Concert Playing Test', 'Assessment of Learning', 98, 100]] } },
  { code: 'PE07100Y', sec: 6, title: 'ATHLETICS 7', teacher: 'Vargas, Diego', room: 'GYM', credit: 0.0, q1Final: 100, cats: [['Progress Check for Learning', 100]],
    q: { 1: [['09/30/2026', 'Weekly Participation', 'Progress Check for Learning', 100, 100]],
         2: [['11/20/2026', 'Fitness Check', 'Progress Check for Learning', 100, 100]] } },
];

// Maya Chen (4th grade Elementary) — Bledsoe Elementary with E/S standards marks + numeric 95 + STAAR 3rd/4th
const CLASSES_111111 = [
  { code: 'MTH04', sec: 1, title: '4TH GRADE MATH', teacher: 'Carter, Michelle', room: '108', credit: 0.0, q1Final: 95, cats: [['Major', 60], ['Daily', 40]],
    q: { 1: [['09/14/2026', 'Place Value Check', 'Major', 95, 100], ['09/24/2026', 'Multiplication Facts', 'Daily', 19, 20]],
         2: [['10/29/2026', 'Fractions Unit Test', 'Major', 95, 100], ['11/12/2026', 'Area & Perimeter Practice', 'Daily', 19, 20]] } },
  { code: 'RLA04', sec: 2, title: '4TH GRADE READING LANG ARTS', teacher: 'Carter, Michelle', room: '108', credit: 0.0, q1Final: 94, cats: [['Major', 60], ['Daily', 40]],
    q: { 1: [['09/16/2026', 'Story Elements Check', 'Major', 94, 100]],
         2: [['11/03/2026', 'Main Idea Reading Quiz', 'Major', 93, 100], ['11/15/2026', 'Spelling Check', 'Daily', 20, 20]] } },
  { code: 'SCI04', sec: 3, title: '4TH GRADE SCIENCE', teacher: 'Carter, Michelle', room: '108', credit: 0.0, mark: 'E', q1Final: 'E', cats: [['Standards', 100]],
    q: { 1: [['09/18/2026', 'States of Matter Lab', 'Standards', 'E', 100]],
         2: [['11/06/2026', 'Circuits & Energy Investigation', 'Standards', 'E', 100]] } },
  { code: 'SOC04', sec: 4, title: '4TH GRADE SOCIAL STUDIES', teacher: 'Carter, Michelle', room: '108', credit: 0.0, mark: 'S', q1Final: 'S', cats: [['Standards', 100]],
    q: { 1: [['09/22/2026', 'Texas Map Skills', 'Standards', 'S', 100]],
         2: [['11/10/2026', 'Texas Regions Booklet', 'Standards', 'S', 100]] } },
  { code: 'ART04', sec: 5, title: 'ELEMENTARY ART 4', teacher: 'Kim, Grace', room: 'ART', credit: 0.0, mark: 'E', q1Final: 'E', cats: [['Standards', 100]],
    q: { 1: [], 2: [] } },
  { code: 'PE04', sec: 6, title: 'PHYSICAL EDUCATION 4', teacher: 'Ramirez, Coach', room: 'GYM', credit: 0.0, mark: 'E', q1Final: 'E', cats: [['Standards', 100]],
    q: { 1: [], 2: [] } },
];

const PORTAL_SCORES = {
  '123456': {
    '2025-26': [
      { testName: 'STAAR EOC English II', subject: 'English', date: '04/15/2026', scaleScore: 4410, level: 'Masters Grade Level' },
      { testName: 'STAAR EOC Biology', subject: 'Science', date: '04/28/2026', scaleScore: 4290, level: 'Meets Grade Level' },
      { testName: 'STAAR EOC Algebra I', subject: 'Math', date: '05/05/2026', scaleScore: 4480, level: 'Masters Grade Level' },
    ],
    '2024-25': [
      { testName: 'STAAR EOC English I', subject: 'English', date: '04/14/2025', scaleScore: 4320, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 8 Science', subject: 'Science', date: '04/24/2025', scaleScore: 4510, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 8 Social Studies', subject: 'Social Studies', date: '04/25/2025', scaleScore: 4220, level: 'Meets Grade Level' },
    ],
  },
  '654321': {
    '2025-26': [
      { testName: 'STAAR EOC English I', subject: 'English', date: '04/14/2026', scaleScore: 4460, level: 'Masters Grade Level' },
      { testName: 'STAAR EOC Biology', subject: 'Science', date: '04/28/2026', scaleScore: 4520, level: 'Masters Grade Level' },
    ],
    '2024-25': [
      { testName: 'STAAR EOC Algebra I', subject: 'Math', date: '05/06/2025', scaleScore: 4610, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 8 Reading Language Arts', subject: 'Reading', date: '04/16/2025', scaleScore: 1845, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 8 Science', subject: 'Science', date: '04/23/2025', scaleScore: 4380, level: 'Meets Grade Level' },
    ],
  },
  '222222': {
    '2025-26': [
      { testName: 'STAAR EOC Algebra I', subject: 'Math', date: '05/05/2026', scaleScore: 4490, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 7 Reading Language Arts', subject: 'Reading', date: '04/16/2026', scaleScore: 1790, level: 'Meets Grade Level' },
    ],
    '2024-25': [
      { testName: 'STAAR Grade 6 Mathematics', subject: 'Math', date: '05/01/2025', scaleScore: 1825, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 6 Reading Language Arts', subject: 'Reading', date: '04/17/2025', scaleScore: 1765, level: 'Meets Grade Level' },
    ],
  },
  '111111': {
    '2025-26': [
      { testName: 'STAAR Grade 4 Mathematics', subject: 'Math', date: '04/29/2026', scaleScore: 1695, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 4 Reading Language Arts', subject: 'Reading', date: '04/15/2026', scaleScore: 1640, level: 'Meets Grade Level' },
    ],
    '2024-25': [
      { testName: 'STAAR Grade 3 Mathematics', subject: 'Math', date: '04/30/2025', scaleScore: 1620, level: 'Masters Grade Level' },
      { testName: 'STAAR Grade 3 Reading Language Arts', subject: 'Reading', date: '04/16/2025', scaleScore: 1585, level: 'Meets Grade Level' },
    ],
  },
};

const USERS = {
  '123456': { id: '123456', name: 'Jordan Rivera', grade: 10, building: 'Wakeland High School', homeroom: 'B204', accessCode: 'HS941X', classes: CLASSES_123456 },
  '654321': { id: '654321', name: 'Alex Kim', grade: 9, building: 'Liberty High School', homeroom: 'Homeroom:', accessCode: 'HS654Z', classes: CLASSES_654321 },
  '222222': { id: '222222', name: 'Lucas Morales', grade: 7, building: 'Scoggins Middle School', homeroom: 'B112', accessCode: 'MS738P', classes: CLASSES_222222 },
  '111111': { id: '111111', name: 'Maya Chen', grade: 4, building: 'Bledsoe Elementary School', homeroom: '108', accessCode: 'EL492K', classes: CLASSES_111111 },
};

const page = (title, body, user) => `<!DOCTYPE html><html><head><title>${title}</title></head><body><div class="sg-banner"><div class="sg-banner-chooser"><span>${user?.name || 'Student'}</span></div></div><form method="post" action="">${body}</form></body></html>`;
const avg = (cls, q) => {
  if (cls.mark && !(cls.q[q] || []).some(a => typeof a[3] === 'number')) return cls.mark;
  const list = cls.q[q] || [];
  let num = 0, den = 0;
  for (const [cat, w] of cls.cats) { const rows = list.filter(a => a[2] === cat && typeof a[3] === 'number'); if (!rows.length) continue; const e = rows.reduce((s, a) => s + a[3], 0), t = rows.reduce((s, a) => s + a[4], 0); num += e / t * 100 * w; den += w; }
  return den ? (num / den).toFixed(2) : (cls.mark || '');
};
function assignmentsPage(run, user) {
  const runs = [1, 2, 3, 4].map(n => `<option value="${n}-2027" ${n === run ? 'selected="selected"' : ''}>${n}</option>`).join('');
  const body = user.classes.map((c, i) => `<div class="AssignmentClass"><div class="sg-header"><a class="sg-header-heading" href="#">${c.code} - ${c.sec}    ${c.title}</a><span class="sg-header-heading sg-right">Cycle Average ${run <= 2 ? avg(c, run) : ''}</span></div>
    <table class="sg-asp-table" id="plnMain_rptAssigmnetsByCourse_dgCourseAssignments_${i}"><tr class="sg-asp-table-header-row"><td>Date Due</td><td>Date Assigned</td><td>Assignment</td><td>Category</td><td>Score</td><td>Total Points</td><td>Weight</td><td>Weighted Score</td><td>Weighted Total Points</td><td>Percentage</td></tr>
    ${(c.q[run] || []).map(a => `<tr class="sg-asp-table-data-row"><td>${a[0]}</td><td>${a[0]}</td><td><a href="#" title="x">${a[1]}</a></td><td>${a[2]}</td><td>${a[3]}</td><td>${a[4]}.00</td><td>1.00</td><td>${a[3]}</td><td>${a[4]}</td><td>${typeof a[3] === 'number' ? (a[3] / a[4] * 100).toFixed(2) + '%' : ''}</td></tr>`).join('')}</table>
    <table class="sg-asp-table" id="plnMain_rptAssigmnetsByCourse_dgCourseCategories_${i}"><tr class="sg-asp-table-header-row"><td>Category</td><td>Student's Points</td><td>Maximum Points</td><td>Percent</td><td>Category Weight</td><td>Category Points</td></tr>
    ${c.cats.map(([n, w]) => `<tr class="sg-asp-table-data-row"><td>${n}</td><td>0</td><td>0</td><td>0%</td><td>${w}.000</td><td>0</td></tr>`).join('')}<tr class="sg-asp-table-data-row"><td>Total</td><td></td><td></td><td></td><td>100.000</td><td></td></tr></table></div>`).join('');
  return page('Classwork', `<input type="hidden" name="__VIEWSTATE" value="abc123"/><input type="hidden" name="__EVENTVALIDATION" value="def456"/>
    <select name="ctl00$plnMain$ddlReportCardRuns" id="plnMain_ddlReportCardRuns"><option value="ALL">(All Runs)</option>${runs}</select>
    <select name="ctl00$plnMain$ddlClasses"><option value="ALL" selected="selected">All Classes</option></select>
    <input type="submit" name="ctl00$plnMain$btnRefreshView" value="Refresh View" id="plnMain_btnRefreshView"/>${body}`, user);
}
const reportCard = user => page('Report Card', `<table class="sg-asp-table" id="plnMain_dgReportCard"><tr class="sg-asp-table-header-row"><td>Course</td><td>Description</td><td>Period</td><td>Teacher</td><td>Room</td><td>Att. Credit</td><td>Ern. Credit</td><td>1st</td><td>2nd</td><td>Exam1</td><td>Sem1</td><td>3rd</td><td>4th</td><td>Exam2</td><td>Sem2</td></tr>
  ${user.classes.map(c => {
    const a1 = avg(c, 1);
    const q1v = c.q1Final ?? (a1 ? (isNaN(Number(a1)) ? a1 : Math.round(Number(a1))) : '');
    return `<tr class="sg-asp-table-data-row"><td>${c.code} - ${c.sec}</td><td>${c.title}</td><td>${c.sec}</td><td>${c.teacher}</td><td>${c.room}</td><td>${(c.credit ?? 1).toFixed(3)}</td><td></td><td>${q1v}</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`;
  }).join('')}</table>`, user);
const schedule = user => page('Classes', `<table class="sg-asp-table" id="plnMain_dgSchedule"><tr class="sg-asp-table-header-row"><td>Course</td><td>Description</td><td>Periods</td><td>Teacher</td><td>Room</td><td>Days</td><td>Marking Periods</td><td>Building</td><td>Status</td></tr>
  ${user.classes.map(c => `<tr class="sg-asp-table-data-row"><td>${c.code} - ${c.sec}</td><td><a href="#">${c.title}</a></td><td>${c.sec}</td><td>${c.teacher ? `<a href="mailto:${c.teacher.split(',')[0].toLowerCase()}@friscoisd.org">${c.teacher}</a>` : ''}</td><td>${c.room}</td><td>A</td><td>Q1, Q2, Q3, Q4</td><td>${user.building}</td><td>Active</td></tr>`).join('')}</table>`, user);
const registration = u => page('Registration', `<span id="plnMain_lblRegStudentName">${u.name}</span><span id="plnMain_lblGrade">${u.grade}</span><span id="plnMain_lblBuildingName">${u.building}</span><span id="plnMain_lblHomeroom">${u.homeroom || ''}</span><span id="plnMain_lblAccessCode">${u.accessCode || ''}</span>`, u);
const transcript = user => {
  if (user.id === '111111' || user.id === '222222') {
    return page('Transcript', '<div>No high school transcript records on file.</div>', user);
  }
  if (user.id === '654321') {
    return page('Transcript', `<table><tr><td class="sg-transcript-group"><table id="plnMain_rpTranscriptGroup_tblYear_0"><tr><td><span id="plnMain_rpTranscriptGroup_lblYearValue_0">2025-2026</span></td><td><span id="plnMain_rpTranscriptGroup_lblGradeValue_0">08</span></td><td><span id="plnMain_rpTranscriptGroup_lblBuildingValue_0">Middle School</span></td></tr></table>
      <table class="sg-asp-table" id="plnMain_rpTranscriptGroup_dgCourses_0"><tr class="sg-asp-table-header-row"><td>Course</td><td>Description</td><td>Sem1</td><td>Sem2</td><td>Credit</td></tr>
      <tr class="sg-asp-table-data-row"><td>MTH11200Y</td><td>ALGEBRA I ADV</td><td>98</td><td>99</td><td>1.000</td></tr>
      <tr class="sg-asp-table-data-row"><td>MTH21200Y</td><td>GEOMETRY ADV</td><td>97</td><td>98</td><td>1.000</td></tr>
      <tr class="sg-asp-table-data-row"><td>AIDE01</td><td>OFFICE AIDE</td><td>P</td><td></td><td>0.500</td></tr>
      <tr class="sg-asp-table-data-row"><td></td><td>Total Credit</td><td></td><td></td><td>2.500</td></tr></table></td></tr></table>`, user);
  }
  return page('Transcript', `<table><tr><td class="sg-transcript-group"><table id="plnMain_rpTranscriptGroup_tblYear_0"><tr><td><span id="plnMain_rpTranscriptGroup_lblYearValue_0">2025-2026</span></td><td><span id="plnMain_rpTranscriptGroup_lblGradeValue_0">09</span></td><td><span id="plnMain_rpTranscriptGroup_lblBuildingValue_0">Wakeland High School</span></td></tr></table>
    <table class="sg-asp-table" id="plnMain_rpTranscriptGroup_dgCourses_0"><tr class="sg-asp-table-header-row"><td>Course</td><td>Description</td><td>Sem1</td><td>Sem2</td><td>Credit</td></tr>
    ${[['1001A', 'ENGLISH I ADV', 93, 95], ['1002A', 'GEOMETRY ADV', 92, 90], ['1003A', 'BIOLOGY ADV', 95, 96], ['1004A', 'AP HUMAN GEOGRAPHY', 88, 91], ['1005A', 'SPANISH I', 98, 99], ['1006A', 'HEALTH', 97, ''], ['1007A', 'PROF COMMUNICATIONS', '', 96], ['1008A', 'ATHLETICS', 100, 100]].map(r => `<tr class="sg-asp-table-data-row"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[2] && r[3] ? '1.000' : '0.500'}</td></tr>`).join('')}
    <tr class="sg-asp-table-data-row"><td></td><td>Total Credit</td><td></td><td></td><td>7.000</td></tr></table></td></tr></table>
    <table id="plnMain_rpTranscriptGroup_tblCumGPAInfo"><tr><td>Weighted GPA*</td><td><span>4.738</span></td></tr><tr><td>Unweighted GPA</td><td><span>3.929</span></td></tr></table>`, user);
};

const gradesShell = user => page('Grades', `<ul class="sg-hac-submenu">
  <li><a href="/HomeAccess/Content/Student/InterimProgress.aspx">IPR</a></li>
  <li><a href="/HomeAccess/Content/Student/ReportCards.aspx">Report Card</a></li>
  <li><a href="/HomeAccess/Content/Student/Transcript.aspx">Transcript</a></li>
  <li><a href="/HomeAccess/Content/Student/TestScores.aspx">Test Scores</a></li>
  <li><a href="/HomeAccess/Content/Student/TexasTestScores.aspx">Texas Test Scores</a></li>
</ul><iframe id="sg-main-iframe" src="/HomeAccess/Content/Student/ReportCards.aspx"></iframe>`, user);

const testScores = user => {
  const stdRows = user.id === '123456'
    ? `<tr class="sg-asp-table-data-row"><td>STAAR EOC English I</td><td>04/14/2025</td><td>4320</td><td>Masters Grade Level</td></tr>
       <tr class="sg-asp-table-data-row"><td>STAAR EOC Algebra I</td><td>05/05/2026</td><td>4480</td><td>Masters Grade Level</td></tr>
       <tr class="sg-asp-table-data-row"><td>STAAR EOC Biology</td><td>04/28/2026</td><td>4290</td><td>Meets Grade Level</td></tr>
       <tr class="sg-asp-table-data-row"><td>PSAT/NMSQT</td><td>10/16/2026</td><td>1340</td><td>Math 680 / EBRW 660</td></tr>`
    : '';
  return page('Test Scores', `<div class="sg-subnav"><a href="/HomeAccess/Content/Student/TexasTestScores.aspx">Texas Test Scores</a></div>
    <table class="sg-asp-table" id="plnMain_dgTests"><tr class="sg-asp-table-header-row"><td>Test Name</td><td>Date</td><td>Score</td><td>Performance Level</td></tr>${stdRows}</table>`, user);
};

const texasTestScores = user => page('Texas Test Scores', `<div class="sg-content-grid">
  <h2>Texas Test Scores (STAAR &amp; EOC)</h2>
  <p>View multi-year STAAR and EOC state assessment results in the official TEA Family Portal.</p>
  <p>Unique Access Code: <strong id="plnMain_lblAccessCode">${user.accessCode}</strong></p>
  <input type="hidden" name="accesscode" value="${user.accessCode}"/>
  <p><a id="plnMain_lnkTexasPortalEn" href="/TexasStudentPortal?student=${user.id}&amp;code=${user.accessCode}&amp;lang=en" target="_blank" rel="noopener">Click here to go to the Texas Student Portal (English version)</a></p>
  <p><a id="plnMain_lnkTexasPortalEs" href="/TexasStudentPortal?student=${user.id}&amp;code=${user.accessCode}&amp;lang=es" target="_blank" rel="noopener">Click here to go to the Texas Student Portal (Spanish version)</a></p>
</div>`, user);

const texasStudentPortal = (studentId, requestedYear) => {
  const byYear = PORTAL_SCORES[studentId] || PORTAL_SCORES['123456'];
  const years = Object.keys(byYear).sort().reverse();
  const activeYear = byYear[requestedYear] ? requestedYear : years[0];
  const rows = byYear[activeYear] || [];
  const u = USERS[studentId] || USERS['123456'];
  return `<!DOCTYPE html><html><head><title>Texas Student Portal — State Assessment Results</title></head><body>
    <h1>Texas Assessment Family Portal</h1>
    <p>Student: <strong>${u.name}</strong> · Access Code: <span id="portalAccessCode">${u.accessCode}</span></p>
    <nav class="tx-years" aria-label="School Years">
      ${years.map(y => `<a href="/TexasStudentPortal?student=${u.id}&amp;code=${u.accessCode}&amp;year=${y}" class="${y === activeYear ? 'active' : ''}">${y}</a>`).join(' | ')}
    </nav>
    <form method="get" action="/TexasStudentPortal">
      <select name="year">${years.map(y => `<option value="${y}" ${y === activeYear ? 'selected="selected"' : ''}>${y}</option>`).join('')}</select>
    </form>
    <h2>${activeYear} School Year STAAR &amp; EOC Results</h2>
    <table id="txPortalScores">
      <tr><th>School Year</th><th>Test Name</th><th>Subject</th><th>Date</th><th>Scale Score</th><th>Performance Level</th></tr>
      ${rows.map(r => `<tr><td>${activeYear}</td><td>${r.testName}</td><td>${r.subject}</td><td>${r.date}</td><td>${r.scaleScore}</td><td>${r.level}</td></tr>`).join('')}
    </table>
  </body></html>`;
};

const fmtUS = d => `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
const attendance = (prevMonth = false, user) => {
  const recentUnexc = new Date(Date.now() - 2 * 864e5);
  const earlierExc = new Date(Date.now() - 12 * 864e5);
  const tardyDay = new Date(Date.now() - 5 * 864e5);
  if (prevMonth) {
    return page('Attendance', `<table id="plnMain_cldAttendance"><tr><td align="center">November 2026</td></tr><tr><td style="background-color:#ff9999">14</td></tr></table>
      <table id="plnMain_tblLegend"><tr><td style="background-color:#ff9999">&nbsp;</td><td>Unexcused Absence</td></tr></table>`, user);
  }
  return page('Attendance', `<input type="hidden" name="__VIEWSTATE" value="attvs"/>
    <table id="plnMain_cldAttendance"><tr><td><a title="Go to the previous month" href="javascript:__doPostBack('ctl00$plnMain$cldAttendance','V9770')">&lt;</a></td><td align="center">December 2026</td></tr>
    <tr><td title="${fmtUS(recentUnexc)} - Unexcused Absence">${recentUnexc.getDate()}</td><td title="${fmtUS(earlierExc)} - Excused Absence">${earlierExc.getDate()}</td><td title="${fmtUS(tardyDay)} - Tardy">${tardyDay.getDate()}</td></tr></table>`, user);
};

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const p = u.pathname.toLowerCase();
  const sid = (req.headers.cookie || '').match(/ASP\.NET_SessionId=(\w+)/)?.[1];
  const user = sid && sessions.get(sid);
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    const send = (html, code = 200, headers = {}) => { res.writeHead(code, { 'Content-Type': 'text/html', ...headers }); res.end(html); };
    // Mock Texas Student Portal (simulates external TEA/Cambium portal linked from HAC Texas Test Scores)
    if (p === '/texasstudentportal') {
      const stId = u.searchParams.get('student') || user?.id || '123456';
      const yr = u.searchParams.get('year') || '';
      return send(texasStudentPortal(stId, yr));
    }
    if (p === '/homeaccess/account/logon') {
      if (req.method === 'POST') {
        const f = new URLSearchParams(body);
        const un = f.get('LogOnDetails.UserName');
        if (USERS[un] && f.get('LogOnDetails.Password') === 'test' && f.get('__RequestVerificationToken') === 'tok') {
          const id = Math.random().toString(36).slice(2); sessions.set(id, USERS[un]);
          return send('', 302, { Location: '/HomeAccess/', 'Set-Cookie': `ASP.NET_SessionId=${id}; path=/` });
        }
      }
      return send(page('Log On', `<input name="__RequestVerificationToken" type="hidden" value="tok"/><select name="Database"><option value="10" selected="selected">Frisco ISD</option></select><input name="LogOnDetails.UserName"/><input name="LogOnDetails.Password" type="password"/>${req.method === 'POST' ? '<div class="validation-summary-errors">Invalid</div>' : ''}`));
    }
    if (!user) return send('', 302, { Location: '/HomeAccess/Account/LogOn' });
    if (p === '/homeaccess/' || p === '/homeaccess') return send(page('Home', 'Welcome', user));
    if (p === '/homeaccess/grades' || p === '/homeaccess/home/grades' || p === '/homeaccess/classes' || p === '/homeaccess/classes/classwork') return send(gradesShell(user));
    if (p.endsWith('assignments.aspx')) { const run = req.method === 'POST' ? Number((new URLSearchParams(body).get('ctl00$plnMain$ddlReportCardRuns') || '2').split('-')[0]) : 2; return send(assignmentsPage(run, user)); }
    if (p.endsWith('reportcards.aspx')) return send(reportCard(user));
    if (p.endsWith('classes.aspx')) return send(schedule(user));
    if (p.endsWith('registration.aspx')) return send(registration(user));
    if (p.endsWith('transcript.aspx')) return send(transcript(user));
    if (p.endsWith('texastestscores.aspx') || p === '/homeaccess/grades/texastestscores' || p === '/homeaccess/classes/testscores') return send(texasTestScores(user));
    if (p.endsWith('testscores.aspx') || p === '/homeaccess/grades/testscores') return send(testScores(user));
    if (p.endsWith('interimprogress.aspx')) return send(page('IPR', '<table></table>', user));
    if (p.endsWith('/content/attendance/monthlyview.aspx') || p.endsWith('monthlyview.aspx')) {
      const prev = req.method === 'POST' && /V9770/.test(body);
      return send(attendance(prev, user));
    }
    send('Not found', 404);
  });
}).listen(PORT, () => console.log(`Mock HAC on http://localhost:${PORT}  (logins: 123456/test, 654321/test, 222222/test, 111111/test)`));

// Mock Canvas LMS on :4001 (auto-connects for 123456; SSO-disconnected for 654321 so both states are testable!)
const CANVAS_PORT = Number(process.env.MOCK_CANVAS_PORT) || 4001;
const cSessions = new Set();
const isoPlus = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname;
  const sid = (req.headers.cookie || '').match(/canvas_session=(\w+)/)?.[1];
  const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const authed = (sid && cSessions.has(sid)) || bearer === 'mock-canvas-token';
  let body = ''; req.on('data', c => body += c); req.on('end', () => {
    if (p === '/login/ldap' || p === '/login/canvas') {
      if (req.method === 'POST') {
        const f = new URLSearchParams(body);
        if (f.get('pseudonym_session[unique_id]') === '123456' && f.get('pseudonym_session[password]') === 'test') {
          const id = Math.random().toString(36).slice(2); cSessions.add(id);
          res.writeHead(302, { Location: '/', 'Set-Cookie': `canvas_session=${id}; path=/` }); return res.end();
        }
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end('<form method="post"><input name="authenticity_token" type="hidden" value="ctok"/><input name="pseudonym_session[unique_id]"/><input name="pseudonym_session[password]" type="password"/></form>');
    }
    if (!authed) { res.writeHead(401, { 'Content-Type': 'application/json' }); return res.end('{"error":"unauthorized"}'); }
    const j = o => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (p === '/api/v1/courses') return j([{ id: 101, name: 'AP Chemistry', course_code: '1234A' }, { id: 102, name: 'English II Advanced', course_code: '2345B' }, { id: 103, name: 'Algebra II Advanced', course_code: '3456C' }, { id: 104, name: 'AP World History', course_code: '4567D' }]);
    if (p === '/api/v1/planner/items') return j([
      { plannable_type: 'assignment', plannable_id: 901, course_id: 101, context_name: 'AP Chemistry', plannable_date: `${isoPlus(2)}T23:59:00Z`, html_url: '/courses/101/assignments/901', plannable: { id: 901, title: 'Thermodynamics Lab Report', points_possible: 50 }, submissions: { submitted: false, missing: false } },
      { plannable_type: 'quiz', plannable_id: 902, course_id: 104, context_name: 'AP World History', plannable_date: `${isoPlus(4)}T23:59:00Z`, html_url: '/courses/104/quizzes/902', plannable: { id: 902, title: 'Unit 4 SAQ Check', points_possible: 25 }, submissions: { submitted: false, missing: false } },
      { plannable_type: 'assignment', plannable_id: 903, course_id: 102, context_name: 'English II Advanced', plannable_date: `${isoPlus(1)}T23:59:00Z`, html_url: '/courses/102/assignments/903', plannable: { id: 903, title: 'Rhetorical Analysis Outline', points_possible: 30 }, submissions: { submitted: false, missing: false } },
    ]);
    if (p === '/api/v1/users/self/todo') return j([]);
    if (p === '/api/v1/announcements') return j([
      { id: 501, title: 'Unit 5 Review Session Thursday', message: '<p>Come to B204 before school at 8:15 AM for extra Thermodynamics practice.</p>', posted_at: `${isoPlus(0)}T14:00:00Z`, context_code: 'course_101', html_url: 'http://localhost:4001/courses/101/discussion_topics/501' },
      { id: 502, title: 'Bring Annotated Copy Tomorrow', message: '<p>Please bring your annotated text for Socratic discussion.</p>', posted_at: `${isoPlus(-1)}T15:30:00Z`, context_code: 'course_102', html_url: 'http://localhost:4001/courses/102/discussion_topics/502' },
    ]);
    if (p === '/api/v1/users/self/missing_submissions') return j([
      { id: 701, name: 'LEQ Practice Thesis', due_at: `${isoPlus(-2)}T23:59:00Z`, points_possible: 10, course_id: 104, course: { name: 'AP World History' }, html_url: 'http://localhost:4001/courses/104/assignments/701' },
    ]);
    res.writeHead(404); res.end('{}');
  });
}).listen(CANVAS_PORT, () => console.log(`Mock Canvas on http://localhost:${CANVAS_PORT}`));
