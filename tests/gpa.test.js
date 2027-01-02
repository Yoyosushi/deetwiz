/* Unit tests for DeetWiz: FISD GPA, Gradebook, Goal Coach, SRS, HAC parsers & token sealing.
   Run: npm test */
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), assert = require('assert');
const UNIT_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'deetwiz-unit-'));
process.env.DATA_DIR = UNIT_DATA_DIR;
const srv = require('../server.js');
const store = {};
const ctx = {
  window: {}, URL, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = v, removeItem: k => delete store[k] },
  structuredClone, console, setTimeout, clearTimeout, setInterval, clearInterval,
  App: {
    SUBJECT_META: {
      science: { name: 'Science', color: '#30d158' }, math: { name: 'Math', color: '#f5f5f7' },
      english: { name: 'English', color: '#ff9f0a' }, social: { name: 'Social Studies', color: '#fa243c' },
      lote: { name: 'World Language', color: '#bf5af2' }, tech: { name: 'Tech & Engineering', color: '#a1a1aa' },
      finearts: { name: 'Fine Arts', color: '#ff375f' }, other: { name: 'Other', color: '#8e8e93' },
    },
    folderKey: s => ['science', 'math', 'english', 'social', 'lote', 'tech', 'finearts'].includes(s) ? s : 'other',
    ensureFolder: key => {
      const s = ctx.Store.s; let f = s.folders.find(x => x.key === key);
      if (!f) { const m = ctx.App.SUBJECT_META[key] || ctx.App.SUBJECT_META.other; f = { id: ctx.U.uid(), key, name: m.name, color: m.color }; s.folders.push(f); }
      return f;
    },
    folderClasses: f => ctx.Store.s.classes.filter(c => !c.isWaiver && ctx.App.folderKey(c.subject) === f.key).map(c => c.name),
    whatIfMap: {},
    hasAnyWhatIf: () => false,
    getWhatIf: () => null,
    ensureWhatIf: () => ({ added: [], edits: {}, dropped: {} }),
    clearWhatIf: () => {},
    completedCourses: () => ctx.Store.s.transcript.filter(c => c.status !== 'planned'),
    currentAsCourses: () => ctx.Store.s.classes.filter(c => !c.isWaiver && Number(c.credits) !== 0).map(c => ({
      id: c.id, code: c.code, name: c.name, tier: c.tier, dual: c.dual, credits: c.credits || 0.5,
      subject: c.subject, passfail: c.passfail, optOut: c.optOut,
      s1: ctx.Book.semesterGrade(c, 's1'), s2: null,
      b1: ctx.Book.semesterBreakdown(c, 's1'), b2: ctx.Book.semesterBreakdown(c, 's2'),
    })),
    gpaNow: () => ctx.GPA.calc([...ctx.App.completedCourses(), ...ctx.App.currentAsCourses()], ctx.Store.s.profile.gradYear),
    creditSummary: () => {
      const out = {};
      Object.keys(ctx.FISD.SUBJECTS).forEach(k => out[k] = { earned: 0, prog: 0, items: [], waivedBy: [] });
      return { out, total: { earned: 0, prog: 0 } };
    },
  },
};
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['fisd-catalog.js', 'data.js', 'core.js', 'views-grades.js', 'views-study.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), ctx);
const { GPA, Book, Notif, SRS, Store, U, Views } = ctx; Store.load();
let n = 0; const tests = []; const t = (name, fn) => tests.push([name, fn]);

t('Tier III chart: 100→6.0, 90→5.0, 70→3.0', () => { assert.equal(GPA.weightedPoints(100, 3), 6.0); assert.equal(GPA.weightedPoints(90, 3), 5.0); assert.equal(GPA.weightedPoints(70, 3), 3.0); });
t('Tier II chart: 100→5.5, 85→4.0, 70→2.5', () => { assert.equal(GPA.weightedPoints(100, 2), 5.5); assert.equal(GPA.weightedPoints(85, 2), 4.0); assert.equal(GPA.weightedPoints(70, 2), 2.5); });
t('Tier I chart: 100→5.0, 77→2.7, 70→2.0', () => { assert.equal(GPA.weightedPoints(100, 1), 5.0); assert.equal(GPA.weightedPoints(77, 1), 2.7); assert.equal(GPA.weightedPoints(70, 1), 2.0); });
t('Below 70 = 0 on every tier', () => { [1, 2, 3].forEach(x => assert.equal(GPA.weightedPoints(69, x), 0)); });
t('Every row of the FISD chart matches (70–100)', () => { for (let g = 70; g <= 100; g++) { assert.equal(GPA.weightedPoints(g, 3), Math.round((6 - (100 - g) / 10) * 10) / 10); assert.equal(GPA.weightedPoints(g, 1), Math.round((5 - (100 - g) / 10) * 10) / 10); } });
t('Grades above 100 cap at 100', () => assert.equal(GPA.weightedPoints(104, 3), 6.0));
t('Unweighted scale 90/80/70', () => { assert.equal(GPA.unweightedPoints(90), 4); assert.equal(GPA.unweightedPoints(89), 3); assert.equal(GPA.unweightedPoints(70), 2); assert.equal(GPA.unweightedPoints(69), 0); });
t('Semester averaging + 2-credit courses count twice', () => {
  const r = GPA.calc([{ name: 'AP Bio', tier: 3, s1: 95, s2: 95, credits: 0.5 }, { name: 'Practicum', tier: 1, s1: 90, s2: null, credits: 1 }], 2029);
  assert.equal(r.wN, 4); assert.equal(Math.round(r.weighted * 1000) / 1000, Math.round(((5.5 * 2) + (4.0 * 2)) / 4 * 1000) / 1000);
});
t('Dual credit: Tier II for 2029, Tier III for 2030+', () => {
  const c = { name: 'DC Comp I', tier: 2, dual: true, s1: 100 };
  assert.equal(GPA.calc([c], 2029).weighted, 5.5); assert.equal(GPA.calc([c], 2030).weighted, 6.0);
});
t('Pass/fail & CBE excluded; opt-out excluded from weighted only', () => {
  const r = GPA.calc([{ tier: 1, s1: 100 }, { tier: 1, s1: 70, passfail: true }, { tier: 1, s1: 70, cbe: true }, { tier: 1, s1: 80, optOut: true }], 2028);
  assert.equal(r.weighted, 5.0); assert.equal(r.unweighted, 3.5);
});
t('Average pass rule', () => { assert.ok(GPA.averagePass(65, 75)); assert.ok(!GPA.averagePass(60, 75)); });
t('Gradebook category weighting & what-if overlay', () => {
  const d = { categories: [{ name: 'A', weight: 60 }, { name: 'P', weight: 40 }], assignments: [{ category: 'A', score: 80, total: 100 }, { category: 'P', score: 10, total: 10 }] };
  assert.equal(Book.average(d).avg, 88);
  const ov = Book.withOverlay(d, { added: [{ category: 'A', score: 100, total: 100 }], edits: {}, dropped: {} });
  assert.equal(Book.average(ov).avg, 94);
});
t('One-time Grade Deltas display on first session & disappear on next open', () => {
  const cls = { unseenDelta: { q2: { delta: 1.8, label: 'New grade', at: Date.now(), seen: false, sessionId: null } } };
  const first = Book.visibleDelta(cls, 'q2');
  assert.ok(first && first.delta === 1.8);
  // Still visible within the same page session
  const sameSession = Book.visibleDelta(cls, 'q2');
  assert.ok(sameSession && sameSession.delta === 1.8);
  // Disappears on the next app open (new SESSION_ID)
  ctx.SESSION_ID = 'next-session-id';
  assert.equal(Book.visibleDelta(cls, 'q2'), null);
  // Reappears when a new grade changes the class average
  cls.unseenDelta.q2 = { delta: -2.4, label: 'New grade', at: Date.now(), seen: false, sessionId: null };
  const fresh = Book.visibleDelta(cls, 'q2');
  assert.ok(fresh && fresh.delta === -2.4);
});
t('Multi-account Store supports adding & switching between students', () => {
  Store.startFreshForAccount('acct-a', '123456', 'tok-a');
  Store.s.profile.name = 'Jordan Rivera'; Store.s.profile.firstName = 'Jordan'; Store.saveLocal();
  Store.startFreshForAccount('acct-b', '654321', 'tok-b');
  Store.s.profile.name = 'Alex Kim'; Store.s.profile.firstName = 'Alex'; Store.saveLocal();
  assert.equal(Store.listAccounts().length, 2);
  assert.equal(Store.s.profile.firstName, 'Alex');
  assert.ok(Store.switchAccount('acct-a'));
  assert.equal(Store.s.profile.firstName, 'Jordan');
  Store.removeAccount('acct-b'); Store.removeAccount('acct-a');
});
t('SRS succession: new → recognize → recall → graduated', () => {
  const card = { front: 'a', back: 'b' }; assert.ok(SRS.isNew(card)); SRS.step(card, true); assert.equal(card.srs.stage, 1); SRS.step(card, true); assert.equal(card.srs.stage, 2); assert.equal(card.srs.interval, 1);
  SRS.rate(card, 3); SRS.rate(card, 3); assert.ok(card.srs.interval >= 3);
});
t('Server token sealing round-trip & tamper rejection', () => {
  const tok = srv.seal({ u: '123456', p: 'secret' });
  assert.deepEqual(srv.unseal(tok), { u: '123456', p: 'secret' });
  const bad = tok.slice(0, -2) + (tok.endsWith('XX') ? 'YY' : 'XX');
  assert.equal(srv.unseal(bad), null);
});
t('Name formatting handles Last, First & 2-letter App Store monograms', () => {
  assert.equal(U.fullName('RIVERA, JORDAN'), 'Jordan Rivera');
  assert.equal(U.firstName('RIVERA, JORDAN'), 'Jordan');
  assert.equal(U.initials('Tejas Chowdary Veldi'), 'TV');
  assert.equal(U.initials('RIVERA, JORDAN'), 'JR');
});
t('FISD.guessCourse detects HAC AP/Adv/DC tiers accurately', () => {
  assert.equal(ctx.FISD.guessCourse('AP World History').tier, 3);
  assert.equal(ctx.FISD.guessCourse('AP CHEMISTRY').tier, 3);
  assert.equal(ctx.FISD.guessCourse('English II Advanced').tier, 2);
  assert.equal(ctx.FISD.guessCourse('ALGEBRA II ADV').tier, 2);
  assert.equal(ctx.FISD.guessCourse('DC US HISTORY I').dual, true);
  assert.equal(ctx.FISD.guessCourse('PROF COMMUNICATIONS').subject, 'speech');
});
t('FISD quarter-to-semester averaging (Q1 + Q2 → S1)', () => {
  assert.equal(GPA.avgQuarters(92, 85), 89); // (92+85)/2 = 88.5 -> 89
  assert.equal(GPA.avgQuarters(92.4, 85.2), 89); // rounds quarters first (92+85)/2 -> 89
  assert.equal(GPA.avgQuarters(94, null), 94);
  const b = Book.semesterBreakdown({ rc: { q1: 92 }, q: { q2: { avg: 85.2 } } }, 's1');
  assert.equal(b.qa, 92); assert.equal(b.qb, 85); assert.equal(b.grade, 89);
});
t('HAC TestScores & Attendance parsers extract EOCs, PSAT & counts', () => {
  const ts = srv.parseTestScores(`<table><tr><th>Test</th><th>Date</th><th>Score</th><th>Level</th></tr>
    <tr><td>STAAR EOC English I</td><td>04/12/2025</td><td>4380</td><td>Masters Grade Level</td></tr>
    <tr><td>STAAR EOC Algebra I</td><td>05/06/2025</td><td>4520</td><td>Masters Grade Level</td></tr>
    <tr><td>PSAT/NMSQT</td><td>10/16/2025</td><td>1340</td><td>98th Percentile</td></tr></table>`);
  assert.equal(ts.eocs.eng1.status, 'masters');
  assert.equal(ts.eocs.alg1.score, 4520);
  assert.equal(ts.scores.length, 1);
  assert.equal(ts.scores[0].score, 1340);
  const att = srv.parseAttendance(`<table><tr><td title="12/15/2026 - Unexcused Absence">15</td><td title="12/18/2026 - Tardy">18</td><td title="12/10/2026 - Excused Absence">10</td></tr></table>`);
  assert.equal(att.absences, 2); assert.equal(att.unexcused, 1); assert.equal(att.excused, 1); assert.equal(att.tardies, 1);
  assert.equal(att.records.length, 3);
  assert.equal(att.records.find(r => r.date === '2026-12-15').excused, false);
  assert.equal(att.records.find(r => r.date === '2026-12-10').excused, true);
});
t('Encrypted DeetWiz cloud account save & reload round-trip', async () => {
  const testUser = '__unit_test_acct__';
  const id = srv.acctId(testUser);
  const payload = { profile: { firstName: 'Jordan', onboarded: true }, goals: { gpa: 5.2 }, service: [{ id: 's1', org: 'Library', hours: 4 }] };
  await srv.saveAccount(id, payload);
  const loaded = await srv.loadAccount(id);
  assert.equal(loaded.profile.firstName, 'Jordan');
  assert.equal(loaded.goals.gpa, 5.2);
  assert.equal(loaded.service[0].hours, 4);
  fs.rmSync(path.join(__dirname, '..', 'data', 'accounts', `${id}.enc`), { force: true });
  fs.rmSync(path.join(__dirname, '..', 'data', 'accounts', `${testUser}.enc`), { force: true });
});
t('Book.assignmentImpact & latestImpact compute exact Gradeway deltas', () => {
  const data = {
    categories: [{ name: 'Major', weight: 60 }, { name: 'Minor', weight: 40 }],
    assignments: [
      { date: '2026-10-10', name: 'Unit 1 Test', category: 'Major', score: 80, total: 100 },
      { date: '2026-10-20', name: 'Quiz 1', category: 'Minor', score: 100, total: 100 },
      { date: '2026-11-01', name: 'Unit 2 Test', category: 'Major', score: 100, total: 100 },
      { date: '2026-11-10', name: 'Upcoming', category: 'Major', score: null, total: 100 },
    ],
  };
  // Without Unit 2 Test: 80*0.6 + 100*0.4 = 88. With Unit 2 Test: 90*0.6 + 100*0.4 = 94 -> +6.0
  assert.equal(Book.assignmentImpact(data, 2), 6);
  // Ungraded assignment has null impact
  assert.equal(Book.assignmentImpact(data, 3), null);
  const cls = { q: { q2: data } };
  const latest = Book.latestImpact(cls, 'q2');
  assert.ok(latest && latest.delta === 6 && latest.name === 'Unit 2 Test');
});
t('extractJson handles plain JSON, code fences, surrounding prose & trailing commas', () => {
  assert.deepEqual(srv.extractJson('{"title":"Mitosis","cards":[]}'), { title: 'Mitosis', cards: [] });
  assert.deepEqual(
    srv.extractJson('Here is your study pack:\n```json\n{"title":"Cells","count":2,}\n```\nGood luck!'),
    { title: 'Cells', count: 2 }
  );
  assert.deepEqual(
    srv.extractJson('Sure! {"title":"Forces, } etc","items":["a","b",],} Let me know if you need more {info}!'),
    { title: 'Forces, } etc', items: ['a', 'b'] }
  );
  assert.equal(srv.extractJson('not valid json at all'), null);
  assert.equal(srv.extractJson(''), null);
});
t('youtubeId parses watch, youtu.be, shorts, live, embed & mobile URLs', () => {
  assert.equal(srv.youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(srv.youtubeId('https://www.youtube.com/watch?list=PL123&v=abcDEF_1234&t=42s'), 'abcDEF_1234');
  assert.equal(srv.youtubeId('https://youtu.be/dQw4w9WgXcQ?si=share123'), 'dQw4w9WgXcQ');
  assert.equal(srv.youtubeId('https://www.youtube.com/shorts/short_ID999'), 'short_ID999');
  assert.equal(srv.youtubeId('https://www.youtube.com/live/liveVid_888'), 'liveVid_888');
  assert.equal(srv.youtubeId('https://m.youtube.com/watch?v=mobVid_7777'), 'mobVid_7777');
  assert.equal(srv.youtubeId('https://www.youtube.com/embed/embVid_6666'), 'embVid_6666');
  assert.equal(srv.youtubeId('https://vimeo.com/123456789'), null);
  assert.equal(srv.youtubeId('not-a-url'), null);
});
t('localPackFromText builds summary, keyPoints, flashcards & 4-choice quiz from notes/bullets', () => {
  const notes = `# Cellular Respiration
- **Glycolysis:** Breaks down glucose into pyruvate in the cytoplasm, producing 2 ATP.
- **Krebs Cycle** - Occurs in the mitochondrial matrix and releases carbon dioxide while generating NADH and FADH2.
- Electron Transport Chain: Uses oxygen as the final electron acceptor to produce roughly 34 ATP in the inner membrane.
- Fermentation - Anaerobic pathway that regenerates NAD+ so glycolysis can continue without oxygen.
- ATP: Adenosine triphosphate, the main energy currency used by cells.
- Mitochondria: Double-membraned organelle where aerobic respiration takes place.`;
  const t0 = Date.now();
  const pack = srv.localPackFromText(notes, 'bio_notes.txt', ['Science', 'Math', 'English', 'Other']);
  const elapsed = Date.now() - t0;
  assert.ok(elapsed < 100, `Expected <100ms, got ${elapsed}ms`);
  assert.equal(pack.title, 'Cellular Respiration');
  assert.equal(pack.subject, 'Science');
  assert.ok(pack.summary.length > 20);
  assert.ok(pack.keyPoints.length >= 4);
  assert.ok(pack.cards.length >= 6);
  assert.ok(pack.questions.length >= 4);
  for (const q of pack.questions) {
    assert.equal(q.choices.length, 4);
    assert.ok(q.answer >= 0 && q.answer < 4);
    assert.ok(q.explain.length > 0);
  }
  // Respects forcedSubject (lockedSubject) without overriding
  const locked = srv.localPackFromText(notes, 'notes.txt', ['Science', 'AP Biology', 'Other'], 'AP Biology');
  assert.equal(locked.subject, 'AP Biology');
});
t('localPackFromText handles plain prose paragraphs without bullets', () => {
  const prose = `The Treaty of Versailles ended World War I in 1919 and imposed heavy reparations on Germany.
The League of Nations was an international organization created to prevent future global conflicts.
Industrialization transformed European economies by shifting labor from farms to urban factories.
Imperialism refers to the expansion of a nation's power through diplomacy or military force across overseas territories.
Nationalism is a strong sense of pride and devotion to one's nation that intensified European rivalries.`;
  const pack = srv.localPackFromText(prose, 'Unit 6 History', ['Science', 'Social Studies', 'English', 'Other']);
  assert.equal(pack.subject, 'Social Studies');
  assert.ok(pack.cards.length >= 4);
  assert.ok(pack.questions.length >= 4);
  assert.ok(pack.questions.every(q => q.choices.length === 4));
});
t('MIME types cover all PWA icons and images', () => {
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp', '.ico', '.webmanifest', '.js', '.css', '.html']) {
    assert.ok(srv.MIME[ext], `Missing MIME type for ${ext}`);
  }
});
t('HAC Attendance legend color matching + U.gradeColor grade-matched bars', () => {
  const html = `<table id="plnMain_cldAttendance"><tr><td>November 2026</td></tr><tr><td style="background-color:#ff9999">14</td></tr></table>
    <table id="plnMain_tblLegend"><tr><td style="background-color:#ff9999">&nbsp;</td><td>Unexcused Absence</td></tr></table>`;
  const att = srv.parseAttendance(html);
  assert.equal(att.absences, 1);
  assert.equal(att.unexcused, 1);
  assert.equal(att.records[0].date, '2026-11-14');
  assert.equal(U.gradeColor(100), 'var(--green)');
  assert.equal(U.gradeColor(88.2), 'var(--blue)');
  assert.equal(U.gradeColor(75), 'var(--orange)');
  assert.equal(U.gradeColor(69.4), 'var(--red)');
});
t('Strict 2026-27 FISD Catalog: PLTW IED is Tier I (tech, NOT English), EDD is Tier II, CS1 Adv is tech, 3D Modeling is Fine Arts', () => {
  const iedByCode = ctx.FISD.guessCourse('PLTW INTRO ENGR DES', 'CATE03742Y');
  assert.equal(iedByCode.tier, 1);
  assert.equal(iedByCode.subject, 'tech');
  assert.equal(GPA.weightedPoints(99, iedByCode.tier), 4.9);

  const iedByTitle = ctx.FISD.guessCourse('PLTW Intro Engr Des');
  assert.equal(iedByTitle.tier, 1);
  assert.equal(iedByTitle.subject, 'tech');

  const edd = ctx.FISD.guessCourse('PLTW Engineering Design & Development', 'CATE03749Y');
  assert.equal(edd.tier, 2);
  assert.equal(GPA.weightedPoints(99, edd.tier), 5.4);

  const cs1 = ctx.FISD.guessCourse('COMPUTER SCIENCE 1 ADV', 'TEC21200Y');
  assert.equal(cs1.tier, 2);
  assert.equal(cs1.subject, 'tech');

  const art3d = ctx.FISD.guessCourse('3D MODELING ANIM', 'TEC22400Y');
  assert.equal(art3d.tier, 1);
  assert.equal(art3d.subject, 'finearts');
  assert.equal(art3d.techWaiverEligible, true);

  const waiver = ctx.FISD.guessCourse('TECH WAIVER- SEM 1', 'TW000');
  assert.equal(waiver.isWaiver, true);
  assert.equal(waiver.credits, 0);
  assert.equal(waiver.waiverSatisfies, 'tech');
  assert.equal(GPA.calc([waiver, { tier: 1, s1: 99, credits: 0.5 }], 2030).wN, 1);
});
t('What-If overlay propagates through Book.semesterBreakdown into What-If GPA', () => {
  const cls = {
    id: 'c1', tier: 1, credits: 0.5, rc: { q1: 100 },
    q: { q2: { categories: [{ name: 'Major', weight: 100 }], assignments: [
      { category: 'Major', score: 100, total: 100 },
      { category: 'Major', score: 100, total: 100 },
      { category: 'Major', score: 100, total: 100 },
      { category: 'Major', score: 100, total: 100 },
      { category: 'Major', score: 91, total: 100 },
    ] } },
  };
  const actual = Book.semesterBreakdown(cls, 's1');
  assert.equal(actual.qa, 100);
  assert.equal(actual.qb, 98);
  assert.equal(actual.grade, 99);
  assert.equal(actual.simulated, false);
  // Drop the 91 and one 100 → Q2 becomes 100 → S1 becomes 100 (5.0 pts instead of 4.9)
  const sim = Book.semesterBreakdown(cls, 's1', { 'c1:q2': { added: [], edits: {}, dropped: { 0: true, 4: true } } });
  assert.equal(sim.qb, 100);
  assert.equal(sim.grade, 100);
  assert.equal(sim.actualGrade, 99);
  assert.equal(sim.simulated, true);
  assert.equal(GPA.weightedPoints(sim.grade, 1), 5.0);
});
t('Class rank & cutoff items removed cleanly from FISD FAQ', () => {
  assert.equal(ctx.FISD.UT_AUSTIN_POLICY, undefined);
  assert.ok(!ctx.FISD.FAQ.some(f => /class rank|top 10%|ut austin/i.test(f.q)));
});
t('Thea-style localPackFromText produces wrongReasons, sourceQuote & conceptMap', () => {
  const pack = srv.localPackFromText(`# Plate Tectonics
- Divergent Boundary: Tectonic plates move apart and magma rises to form new crust.
- Convergent Boundary: Tectonic plates collide, causing subduction or mountain building.
- Transform Boundary: Tectonic plates slide horizontally past each other, triggering earthquakes.
- Subduction: Dense oceanic crust sinks beneath less dense continental crust into the mantle.
- Lithosphere: Rigid outer shell of Earth divided into moving tectonic plates.`, 'earth.txt', ['Science', 'Other']);
  assert.ok(pack.conceptMap && pack.conceptMap.branches.length >= 4);
  for (const q of pack.questions) {
    assert.ok(Array.isArray(q.wrongReasons) && q.wrongReasons.length === 4);
    q.wrongReasons.forEach((r, idx) => {
      if (idx === q.answer) assert.equal(r, '');
      else assert.ok(r.length > 5, 'Expected explanation for why wrong choice is wrong');
    });
    assert.ok(q.sourceQuote && q.sourceQuote.length > 5);
  }
});
t('U.ago handles both numeric timestamps and ISO date strings without NaN', () => {
  assert.equal(U.ago(Date.now()), 'Just now');
  assert.equal(U.ago(new Date().toISOString()), 'Just now');
  assert.equal(U.ago(new Date(Date.now() - 5 * 60000).toISOString()), '5m ago');
  assert.equal(U.ago('invalid'), '—');
});
t('Game.dailyLine adapts warmly for breaks vs school days & UI.isLocked blocks early dismiss', () => {
  assert.ok(/break/i.test(ctx.Game.dailyLine('2026-12-29', { title: 'Winter Break' })));
  assert.ok(ctx.Game.dailyLine('2027-01-12', null).length > 10);
  assert.equal(ctx.UI.isLocked(), false);
});
t('Admin User Database lists accounts without exposing tokens & deletes safely', async () => {
  const id = srv.acctId('__admin_db_test__');
  await srv.saveAccount(id, {
    createdAt: Date.now() - 3600000,
    canvasToken: 'secret-canvas-tok-never-leak',
    meta: { username: '999888', name: 'Test Maverick', schoolName: 'Emerson High School', grade: 10 },
    state: {
      auth: { user: '999888', lastSync: Date.now() },
      profile: { name: 'Test Maverick', firstName: 'Test', schoolName: 'Emerson High School', grade: 10, gradYear: 2029 },
      classes: [{ name: 'AP Physics 1', tier: 3 }],
      packs: [{ title: 'Kinematics', cards: [{ front: 'v', back: 'd/t' }] }],
      service: [{ org: 'Library', hours: 5.5 }],
      canvas: { connected: true },
    },
  });
  assert.ok(srv.safeEqual('my-key', 'my-key'));
  assert.ok(!srv.safeEqual('my-key', 'other-key'));
  const listed = await srv.listAccounts();
  const row = listed.users.find(u => u.id === id);
  assert.ok(row, 'Expected test user in listAccounts()');
  assert.equal(row.name, 'Test Maverick');
  assert.equal(row.username, '999888');
  assert.equal(row.schoolName, 'Emerson High School');
  assert.equal(row.packCount, 1);
  assert.equal(row.serviceHours, 5.5);
  assert.equal(row.canvasConnected, true);
  assert.equal(row.canvasToken, undefined, 'Must never expose canvasToken in admin listing');
  assert.equal(await srv.deleteAccount('../escape'), false);
  assert.equal(await srv.deleteAccount(id), true);
  assert.equal(await srv.loadAccount(id), null);
});
t('Cross-device Store.mergeFromCloud syncs packs, folders, SRS progress, service & deletes across devices', () => {
  Store.startFreshForAccount('cross-dev-1', '123456', 'tok-1');
  Store.s.folders = [{ id: 'f-local-sci', key: 'science', name: 'Science', color: '#30d158' }];
  Store.s.packs = [{ id: 'p-laptop', folderId: 'f-local-sci', title: 'Laptop Pack', created: 1000, cards: [{ id: 'c1', front: 'A', back: 'B', srs: { stage: 1, last: 2000 } }] }];
  Store.s.service = [{ id: 'sv-1', org: 'Food Bank', hours: 3, xello: false }];
  // Phone device has its own folder ID for Science, a brand-new phone pack, newer SRS on c1, and submitted sv-1 to Xello
  const phoneCloud = {
    folders: [{ id: 'f-phone-sci', key: 'science', name: 'Science', color: '#30d158' }, { id: 'f-phone-custom', key: 'custom-band', name: 'Band', color: '#ff9f0a' }],
    packs: [
      { id: 'p-phone', folderId: 'f-phone-sci', title: 'Phone Pack', created: 3000, cards: [{ id: 'c2', front: 'Cell', back: 'Unit of life' }] },
      { id: 'p-laptop', folderId: 'f-phone-sci', title: 'Laptop Pack', created: 1000, lastStudied: 5000, cards: [{ id: 'c1', front: 'A', back: 'B', srs: { stage: 2, last: 5000, interval: 1 } }] },
    ],
    service: [{ id: 'sv-1', org: 'Food Bank', hours: 3, xello: true, xelloAt: 6000 }, { id: 'sv-2', org: 'Library', hours: 2.5, xello: false }],
    events: [{ id: 'ev-phone', title: 'Chemistry Quiz', date: '2027-01-10', done: false }],
  };
  const changed = Store.mergeFromCloud(phoneCloud);
  assert.equal(changed, true);
  // Science folder was deduplicated (NOT 2 Science folders!), custom Band folder added
  assert.equal(Store.s.folders.filter(f => f.key === 'science').length, 1);
  assert.equal(Store.s.folders.length, 2);
  // Both Phone Pack and Laptop Pack exist, Phone Pack remapped cleanly to f-local-sci, and c1 got newer SRS stage 2!
  assert.equal(Store.s.packs.length, 2);
  const phonePack = Store.s.packs.find(p => p.id === 'p-phone');
  assert.equal(phonePack.folderId, 'f-local-sci');
  const laptopPack = Store.s.packs.find(p => p.id === 'p-laptop');
  assert.equal(laptopPack.cards[0].srs.stage, 2);
  // Service hours merged & Xello submission carried over
  assert.equal(Store.s.service.length, 2);
  assert.equal(Store.s.service.find(x => x.id === 'sv-1').xello, true);
  assert.equal(Store.s.events.length, 1);
  // Deletions sync via tombstone and stay deleted even if old cloud copy still had it
  Store.markDeleted('packs', 'p-phone');
  Store.s.packs = Store.s.packs.filter(p => p.id !== 'p-phone');
  Store.mergeFromCloud(phoneCloud);
  assert.equal(Store.s.packs.find(p => p.id === 'p-phone'), undefined);
  Store.removeAccount('cross-dev-1');
});
t('Social in-app browser detection (Snapchat, Instagram, TikTok) & breakout URLs', () => {
  const snapUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Snapchat/13.0.0';
  const igUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22A3354 Instagram 350.0.0';
  const ttUA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36 musical_ly_350004';
  const safariUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  const chromeUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/128.0.6613.98 Mobile/15E148 Safari/604.1';
  assert.equal(U.detectInAppBrowser(snapUA, false)?.id, 'snapchat');
  assert.equal(U.detectInAppBrowser(igUA, false)?.id, 'instagram');
  assert.equal(U.detectInAppBrowser(ttUA, false)?.id, 'tiktok');
  assert.equal(U.detectInAppBrowser(safariUA, false), null);
  assert.equal(U.detectInAppBrowser(chromeUA, false), null);
  assert.equal(U.detectInAppBrowser(snapUA, true), null, 'Standalone PWA must never trigger IAB gate');
  const androidIntent = U.externalBrowserUrl('https://deetwiz.onrender.com/?iab=tiktok', ttUA);
  assert.ok(androidIntent.startsWith('intent://deetwiz.onrender.com/#Intent;scheme=https;'));
  assert.ok(!androidIntent.includes('iab=tiktok'));
  const iosSafari = U.externalBrowserUrl('https://deetwiz.onrender.com/?iab=instagram', igUA);
  assert.equal(iosSafari, 'x-safari-https://deetwiz.onrender.com/');
  assert.equal(U.chromeIOSUrl('https://deetwiz.onrender.com/?iab=snapchat'), 'googlechromes://deetwiz.onrender.com/');
});
t('Live concurrent presence, PWA app download tracking & admin analytics rollup', async () => {
  srv.resetTelemetryForTests();
  const aid = srv.acctId('analytics-user');
  const tok = srv.seal({ id: aid, u: 'analytics-user', p: 'pw', t: Date.now() });
  await srv.saveAccount(aid, { createdAt: Date.now(), meta: { username: 'analytics-user', name: 'Ava Patel', schoolName: 'Emerson High School', grade: 10 }, state: { profile: { name: 'Ava Patel', schoolName: 'Emerson High School', grade: 10 }, classes: [{ name: 'AP Bio' }], packs: [], service: [] } });
  // Signed-in iPhone user opens installed PWA from Snapchat + Android guest browses in Chrome from TikTok
  await srv.recordTelemetryPing({ event: 'open', sid: 's-ava-1', deviceId: 'dev-ava', platform: 'ios', browser: 'safari', source: 'snapchat', standalone: true, notif: true, route: 'grades', token: tok });
  await srv.recordTelemetryPing({ event: 'open', sid: 's-guest-1', deviceId: 'dev-guest', platform: 'android', browser: 'chrome', source: 'tiktok', standalone: false, route: 'home' });
  await srv.recordTelemetryPing({ event: 'install', sid: 's-guest-1', deviceId: 'dev-guest', platform: 'android', browser: 'chrome', source: 'tiktok', standalone: false, route: 'home' });
  const db = await srv.listAccounts();
  assert.equal(db.live.onlineNow, 2);
  assert.equal(db.live.onlineSignedIn, 1);
  assert.equal(db.live.onlineGuests, 1);
  assert.equal(db.live.peakAllTime >= 2, true);
  assert.equal(db.analytics.uniqueVisitors, 2);
  assert.equal(db.analytics.totalInstalls, 2);
  assert.equal(db.analytics.installPlatforms.ios, 1);
  assert.equal(db.analytics.installPlatforms.android, 1);
  assert.equal(db.analytics.sources.snapchat, 1);
  assert.equal(db.analytics.sources.tiktok, 1);
  const ava = db.users.find(u => u.id === aid);
  assert.equal(ava.isOnline, true);
  assert.equal(ava.installedApp, true);
  assert.equal(ava.source, 'snapchat');
  assert.equal(ava.notifEnabled, true);
  // Guest leaves -> online count drops cleanly to 1
  await srv.recordTelemetryPing({ event: 'leave', sid: 's-guest-1', deviceId: 'dev-guest' });
  const db2 = await srv.listAccounts();
  assert.equal(db2.live.onlineNow, 1);
  await srv.deleteAccount(aid);
  srv.resetTelemetryForTests();
});
t('Cleared notifications stay permanently dismissed across Notif.evaluate(), HAC re-sync & cloud merge', () => {
  Store.startFreshForAccount('notif-persist-1', '123456', 'tok-n1');
  Store.s.hac.attendance = { absences: 1, unexcused: 1, records: [{ date: '2026-12-18', kind: 'absence', excused: false, label: 'Unexcused Absence' }] };
  Store.s.canvas = { connected: true, missing: [{ id: 'm1', course: 'AP Chem', title: 'Lab 4', due: '2026-12-15' }], items: [] };
  Notif.evaluate();
  assert.equal(Store.s.notifications.length, 2, 'Should create absence + missing Canvas notifications');
  // Clear All -> records dismissed keys and clears list
  Notif.clearAll();
  assert.equal(Store.s.notifications.length, 0);
  assert.ok(Store.s.dismissedNotifs['unrep-abs:2026-12-18']);
  assert.ok(Store.s.dismissedNotifs['cv-miss:m1']);
  // Re-running evaluate() (simulating app reopen or HAC re-sync!) must NOT resurrect cleared alerts!
  Notif.evaluate();
  assert.equal(Store.s.notifications.length, 0, 'Cleared notifications must never reappear on reopen or HAC sync');
  // Genuinely new alert with a different key STILL appears!
  assert.equal(Notif.push({ key: 'grade:APCHEM:q2:97.2', kind: 'grade-up', title: 'AP Chem (+1.2)', body: 'Moved to 97.2', os: false }), true);
  assert.equal(Store.s.notifications.length, 1);
  // Single dismiss also persists across cloud merge from an older device that still had the old notification
  const idToDismiss = Store.s.notifications[0].id;
  Notif.dismiss(idToDismiss);
  assert.equal(Store.s.notifications.length, 0);
  Store.mergeFromCloud({
    notifications: [{ id: 'old-1', key: 'unrep-abs:2026-12-18', title: 'Old', body: 'Old', at: 1000, read: false }],
    dismissedNotifs: {},
    canvas: { connected: true, fetchedAt: Date.now(), courses: [{ id: 1, name: 'AP Chem' }], items: [], missing: [] },
    profile: { schoolEmail: 'student@k12.friscoisd.org' },
    classes: [{ key: 'CATE03742Y', name: 'IED', tier: 2, tierSet: true, subject: 'tech', subjectSet: true, optOut: false, updatedAt: Date.now() }],
  });
  assert.equal(Store.s.notifications.length, 0, 'Cloud merge must not resurrect dismissed notifications');
  assert.equal(Store.s.profile.schoolEmail, 'student@k12.friscoisd.org', 'Xello schoolEmail syncs across devices');
  assert.equal(Store.s.canvas.connected, true, 'Canvas connection syncs across devices');
  assert.equal(Store.s.classes[0].tier, 2, 'Class overrides sync across devices');
  Store.removeAccount('notif-persist-1');
});
t('Day-1 admin telemetry monotonic union merge never wipes or shrinks historical data across deploys', async () => {
  const day1Ts = Date.parse('2026-10-01T14:00:00Z');
  const day45Ts = Date.parse('2026-11-15T18:00:00Z');
  const remoteHistory = {
    version: 2,
    firstVisitAt: day1Ts,
    peakConcurrentAllTime: 42,
    peakConcurrentAt: day1Ts + 3600000,
    totals: { visits: 320, uniqueVisitors: 85, installs: 49, signups: 61, syncs: 500, packs: 120 },
    devices: {
      'dev-first-user': { firstSeen: day1Ts, lastSeen: day1Ts + 60000, visits: 4, platform: 'ios', source: 'snapchat', installed: true, installedAt: day1Ts + 120000, notif: true },
    },
    daily: {
      '2026-10-01': { visits: 50, uniqueCount: 24, signups: 18, installs: 12, peakConcurrent: 42 },
      '2026-11-15': { visits: 30, uniqueCount: 15, signups: 8, installs: 6, peakConcurrent: 14 },
    },
  };
  // Simulate a fresh container booting up after a Render deploy with only 1 brand-new visitor in memory!
  const freshContainer = {
    version: 2,
    firstVisitAt: day45Ts,
    peakConcurrentAllTime: 1,
    totals: { visits: 1, uniqueVisitors: 1, installs: 0, signups: 0, syncs: 0, packs: 0 },
    devices: {
      'dev-new-deploy': { firstSeen: day45Ts, lastSeen: day45Ts, visits: 1, platform: 'android', source: 'tiktok', installed: false },
    },
    daily: {
      '2026-12-30': { visits: 1, uniqueCount: 1, signups: 1, installs: 0, peakConcurrent: 1, visitorIds: ['dev-new-deploy'] },
    },
  };
  const merged = srv.mergeTelemetry(remoteHistory, freshContainer);
  assert.equal(merged.firstVisitAt, day1Ts, 'Must preserve exact Day-1 launch timestamp');
  assert.equal(merged.peakConcurrentAllTime, 42, 'Must never shrink all-time peak concurrent');
  assert.equal(merged.totals.visits, 320, 'Must never shrink all-time visits');
  assert.equal(merged.totals.installs, 49, 'Must never shrink all-time installs');
  assert.equal(merged.totals.signups, 61, 'Must never shrink all-time signups');
  assert.ok(merged.daily['2026-10-01'], 'Must NEVER prune Day-1 historical days older than 35 days');
  assert.equal(merged.daily['2026-10-01'].uniqueCount, 24);
  assert.ok(merged.daily['2026-12-30'], 'Must include new container day');
  assert.ok(merged.devices['dev-first-user'] && merged.devices['dev-new-deploy'], 'Must union devices from both snapshots');
});
t('Async background Study Job completes independently, saves to cloud & caches repeat sources', async () => {
  const aid = srv.acctId('study-bg-student');
  const tok = srv.seal({ id: aid, u: 'study-bg-student', p: 'pw', t: Date.now() });
  await srv.saveAccount(aid, {
    createdAt: Date.now(),
    meta: { username: 'study-bg-student', name: 'Sam Lee' },
    state: { profile: { name: 'Sam Lee' }, folders: [{ id: 'f-sci', key: 'science', name: 'Science' }], packs: [], game: { stats: { packs: 0 } } },
  });
  const longNotes = 'Photosynthesis: converts sunlight into chemical energy in chloroplasts.\nChlorophyll: green pigment absorbing red and blue light.\nThylakoid: membrane sac where light-dependent reactions happen.\nCalvin Cycle: builds glucose from CO2 in the stroma.\nATP: carries energy between light reactions and Calvin Cycle.\n';
  assert.ok(srv.compactSourceText('a'.repeat(40000), 28000).length <= 28010, 'Compacts oversized input for faster generation');
  const job = srv.startStudyJob({
    token: tok, kind: 'text', text: longNotes,
    subjects: ['Science', 'Other'], lockedSubject: 'Science',
    folderId: 'f-sci', folderName: 'Science', sourceMeta: { type: 'text', label: 'Bio Notes' },
  });
  assert.ok(job.id && job.packId);
  // Wait briefly for async background job to complete (even with zero HTTP client attached!)
  for (let i = 0; i < 40 && job.status === 'running'; i++) await new Promise(r => setTimeout(r, 50));
  assert.equal(job.status, 'done', `Background study job should succeed, got error: ${job.error}`);
  assert.ok(job.pack && job.pack.cards.length >= 3);
  assert.equal(job.savedToCloud, true, 'Server must auto-save finished pack directly into student cloud account');
  const savedAcct = await srv.loadAccount(aid);
  assert.ok(savedAcct.state.packs.some(p => p.id === job.packId), 'Pack must be saved in cloud account even if client closed app');
  // Repeat request hits instant LRU pack cache
  const cached = await srv.generatePack({ kind: 'text', text: longNotes, subjects: ['Science', 'Other'], lockedSubject: 'Science' });
  assert.equal(cached.cached, true, 'Identical source should hit instant LRU cache');
  await srv.deleteAccount(aid);
});
t('Demo Mode is completely removed and Privacy Policy is built into the app', () => {
  assert.equal(Store.enterDemo, undefined, 'Store.enterDemo must be removed');
  assert.equal(Store.exitDemo, undefined, 'Store.exitDemo must be removed');
  assert.equal(Store.isDemo, undefined, 'Store.isDemo must be removed');
  const idxHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.ok(!idxHtml.includes('id="demoBar"') && !idxHtml.includes('Demo Mode'), 'index.html must not contain Demo Mode bar');
  assert.ok(idxHtml.includes('id="appPrivacyLink"') && idxHtml.includes('Privacy Policy'), 'index.html must expose Privacy Policy link');
  const privHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'privacy.html'), 'utf8');
  assert.ok(privHtml.includes('DeetWiz™ Privacy Policy') && privHtml.includes('AES-256-GCM') && !privHtml.includes('Demo Mode'), 'public/privacy.html must contain complete Privacy Policy with no Demo Mode reference');
});
t('Self-serve account deletion removes account from storage cleanly', async () => {
  const aid = srv.acctId('self-delete-student');
  await srv.saveAccount(aid, { createdAt: Date.now(), meta: { username: 'self-delete-student', name: 'Delete Me' }, state: { profile: { name: 'Delete Me' }, packs: [] } });
  assert.ok(await srv.loadAccount(aid), 'Account should exist before deletion');
  assert.equal(await srv.deleteAccount(aid), true);
  assert.equal(await srv.loadAccount(aid), null, 'Account must be permanently deleted');
});
t('v15.7 version markers match across server, client, package.json & service worker', () => {
  assert.equal(srv.APP_VERSION, 'v15.7');
  assert.equal(ctx.window.DEETWIZ_VERSION, 'v15.7');
  assert.equal(typeof ctx.Ico.pen, 'function');
  assert.equal(typeof ctx.Ico.pin, 'function');
  assert.equal(typeof ctx.Ico.wand, 'function');
  assert.equal(typeof ctx.Ico.wizard, 'function');
  assert.ok(ctx.Ico.pen().includes('<svg') && ctx.Ico.pin().includes('<svg') && ctx.Ico.wand().includes('ico-wand') && ctx.Ico.wizard().includes('ico-wizard'));
  assert.ok(ctx.Ico.home().includes('ico-fill') && ctx.Ico.grades().includes('ico-fill') && ctx.Ico.service().includes('ico-fill'), 'Navigation icons must use solid SF-Symbol-style filled glyphs');
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.version, '15.7.0');
  assert.equal(pkg.license, 'UNLICENSED', 'package.json must be UNLICENSED (never MIT open-source)');
  assert.equal(pkg.private, true, 'package.json must be marked private');
  const lic = fs.readFileSync(path.join(__dirname, '..', 'LICENSE'), 'utf8');
  assert.ok(lic.includes('All Rights Reserved') && lic.includes('DeetWiz™'), 'Proprietary LICENSE must protect DeetWiz™');
  const idxHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.ok(!idxHtml.includes('id="magicBtn"'), 'Removed useless topbar magic wand button from index.html');
  assert.ok(!idxHtml.includes('maximum-scale=1') && !idxHtml.includes('user-scalable=no') && idxHtml.includes('viewport-fit=cover'), 'index.html must keep accessible clean viewport meta (no maximum-scale=1 / user-scalable=no)');
  assert.ok(idxHtml.includes('data-theme="light"') && idxHtml.includes("||'light'") && idxHtml.includes('id="appCopyrightBar"') && idxHtml.includes('id="appPrivacyLink"') && idxHtml.includes('© 2026 Tejas') && idxHtml.includes('DeetWiz™') && idxHtml.includes('js/intro.js?v=15.7') && idxHtml.includes('css/styles.css?v=15.7'), 'Signed-in app must default to Light Mode, show copyright & privacy bar, and load v15.7 assets');
  const swSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("CACHE = 'deetwiz-v15.7'") && swSrc.includes('/js/fisd-catalog.js?v=15.7') && swSrc.includes('/js/intro.js?v=15.7') && swSrc.includes('/privacy.html') && swSrc.includes('event.waitUntil(revalidate()'), 'Service worker cache must be bumped to deetwiz-v15.7 and serve app shell Cache-First with background revalidation');
  // Every install guide step across Safari (4), Chrome (3), Android (2), and Desktop (2) must include visual image directions (.mock-frame)
  const appSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');
  const instBlock = appSrc.slice(appSrc.indexOf('function installGuide('), appSrc.indexOf('function shouldAutoInstallGuide('));
  const stepBlocks = instBlock.split('<div class="install-step">').slice(1);
  assert.equal(stepBlocks.length, 11, 'Install guide should have 11 total steps across Safari (4), Chrome (3), Android (2), and Desktop (2)');
  for (const sb of stepBlocks) {
    assert.ok(sb.includes('mock-frame') || sb.includes('mockAddToHomeRow') || sb.includes('mockTapAddCard'), 'Every install step must include a visual diagram');
  }
  // Health CBE preset must NEVER map to elective — must auto-route straight to health
  const vgSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-grades.js'), 'utf8');
  assert.ok(vgSrc.includes("{ name: 'Health', subject: 'health', cr: 0.5 }"), 'Health CBE preset must map directly to health');
  assert.ok(!vgSrc.includes("{ name: 'Health', subject: 'elective'"), 'Health CBE preset must never map to elective');
  // Stick cleanly to Render — no leftover Firebase config files
  for (const fb of ['firebase.json', '.firebaserc', 'FIREBASE_MIGRATION.md', 'deploy-firebase.ps1']) {
    assert.equal(fs.existsSync(path.join(__dirname, '..', fb)), false, `${fb} must not exist on Render-only setup`);
  }
});
t('Store.defaults().settings.homeLayout order & visibility persist locally and across cloud merge', () => {
  const def = Store.defaults();
  assert.deepEqual(def.settings.homeLayout, {
    order: ['hero', 'absences', 'metrics', 'missing', 'classes', 'upcoming', 'announcements'],
    hidden: {},
  });
  Store.startFreshForAccount('home-layout-1', '112233', 'tok-hl');
  Store.s.profile.firstName = 'Jordan';
  Store.s.classes = [{ id: 'cls-1', key: 'APCHEM', name: 'AP Chemistry', period: 1, tier: 3, credits: 0.5, teacher: 'Dr. Stone', q: { q2: { avg: 95.4, assignments: [], categories: [] } }, rc: {} }];
  // Customize order & try to move/hide hero + hide metrics -> hero MUST stay hard-locked at index 0 & unhidden; classes becomes index 1
  Views.home.saveLayout({
    order: ['classes', 'metrics', 'hero', 'absences', 'missing', 'upcoming', 'announcements'],
    hidden: { hero: true, metrics: true },
  });
  assert.equal(Store.s.settings.homeLayout.order[0], 'hero', 'Daily Summary & Rings hero must ALWAYS be locked at index 0');
  assert.equal(Store.s.settings.homeLayout.order[1], 'classes');
  assert.equal(Store.s.settings.homeLayout.hidden.hero, undefined, 'Daily Summary & Rings hero must NEVER be removable/hidden');
  assert.equal(Store.s.settings.homeLayout.hidden.metrics, true);
  // Reloading from localStorage preserves locked hero at index 0 + custom order below
  Store.load();
  const loaded = Views.home.getLayout();
  assert.equal(loaded.order[0], 'hero');
  assert.equal(loaded.order[1], 'classes');
  assert.equal(loaded.hidden.hero, undefined);
  assert.equal(loaded.hidden.metrics, true);
  // Rendered Home ALWAYS renders hero first while respecting hidden metrics
  const html = Views.home.render();
  assert.ok(html.includes('data-a="editHome"'), 'Customize Today pen button must remain accessible');
  assert.ok(html.includes('hero-apple'), 'Daily Summary & Rings hero must always stay permanently visible');
  assert.ok(!html.includes('apple-metrics'), 'Hidden metrics widget must not render in normal view');
  assert.ok(html.includes('AP Chemistry'), 'Visible classes widget must render');
  // Cloud merge with newer timestamp updates homeLayout & STILL hard-locks hero at index 0 and strips hidden.hero
  Store.mergeFromCloud({
    meta: { updatedAt: Date.now() + 5000 },
    settings: {
      homeLayout: {
        order: ['metrics', 'classes', 'hero', 'absences', 'missing', 'upcoming', 'announcements'],
        hidden: { hero: true, metrics: false },
      },
    },
  });
  const afterCloud = Views.home.getLayout();
  assert.equal(afterCloud.order[0], 'hero', 'Cloud merge must always keep hero locked at index 0');
  assert.equal(afterCloud.order[1], 'metrics');
  assert.equal(afterCloud.hidden.hero, undefined, 'Cloud merge must never allow hero to be hidden');
  assert.equal(afterCloud.hidden.metrics, undefined, 'Unhiding a widget on another device must clear hidden flag');
  Store.removeAccount('home-layout-1');
});
t('Study Creator removes manual #srcClass subject dropdown & auto-detects subjects accurately', () => {
  Store.startFreshForAccount('study-auto-1', '445566', 'tok-sa');
  Store.s.folders = [];
  Store.s.classes = [
    { id: 'c-ied', key: 'CATE03742Y', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', subject: 'tech', tier: 1 },
    { id: 'c-apwh', key: 'SOC33200Y', code: 'SOC33200Y', name: 'AP World History', subject: 'social', tier: 3 },
    { id: 'c-span', key: 'FL11200Y', code: 'FL11200Y', name: 'Spanish II', subject: 'lote', tier: 1 },
  ];
  const unlockedHtml = Views.study.Creator.html();
  assert.ok(!unlockedHtml.includes('srcClass'), 'Unlocked Creator must NOT include #srcClass manual subject dropdown');
  assert.ok(!unlockedHtml.includes('<select'), 'Unlocked Creator must have zero <select> subject dropdowns');
  assert.ok(unlockedHtml.includes('hero-stars'), 'v12.6 Study Creator displays magical twinkling hero stars');
  assert.ok(unlockedHtml.includes('id="srcHint"'), 'Creator retains optional Focus (#srcHint) input');

  const sciFolder = ctx.App.ensureFolder('science');
  const lockedHtml = Views.study.Creator.html(sciFolder.id);
  assert.ok(!lockedHtml.includes('srcClass'), 'Locked Creator must not include #srcClass dropdown');
  assert.ok(lockedHtml.includes('Saving into') && lockedHtml.includes('Science'), 'Locked Creator shows target folder pill');

  // Client-side autoMatchFolder matches keywords, enrolled class names/codes, and custom folders
  assert.equal(Views.study.autoMatchFolder({ title: 'Mitosis, Meiosis & ATP Synthesis', summary: 'Cell division in eukaryotes' }).key, 'science');
  assert.equal(Views.study.autoMatchFolder({ title: 'Derivatives, Integrals & Limits', summary: 'Fundamental theorem of calculus' }).key, 'math');
  assert.equal(Views.study.autoMatchFolder({ title: 'Rhetorical Appeals: Ethos, Pathos & Logos', summary: 'Shakespearean diction and syntax' }).key, 'english');
  assert.equal(Views.study.autoMatchFolder({ title: 'Unit 4 Review', summary: 'Isometric sketches and CAD constraints' }, 'PLTW Intro to Engineering Design').key, 'tech');
  assert.equal(Views.study.autoMatchFolder({ title: 'Preterite vs Imperfect Conjugations', summary: 'Vocabulario y gramática en español' }).key, 'lote');
  Store.s.folders.push({ id: 'f-custom-debate', key: 'custom-debate', name: 'Debate', color: '#ff9f0a' });
  assert.equal(Views.study.autoMatchFolder({ subject: 'Debate', title: 'Lincoln-Douglas Cases' }).id, 'f-custom-debate');

  // Server-side inferSubject & localPackFromText also auto-detect accurately using source + student classes
  const subjects = ['Science', 'Math', 'English', 'Social Studies', 'World Language', 'Tech & Engineering', 'Fine Arts', 'Other'];
  assert.equal(srv.inferSubject('Java recursion, arrays, boolean logic, and algorithms', 'cs_notes.txt', subjects, 'Computer Science 1 Advanced (Tech & Engineering)'), 'Tech & Engineering');
  assert.equal(srv.inferSubject('Preterite and imperfect Spanish verb conjugations', 'unit3.txt', subjects, 'Spanish II (World Language)'), 'World Language');
  Store.removeAccount('study-auto-1');
});
t('Smart Teacher Email modal helper & class-row mailTeacher buttons appear across Home, Grades, Detail & GPA', () => {
  Store.startFreshForAccount('mail-test-1', '778899', 'tok-mt');
  Store.s.profile.name = 'Jordan Rivera';
  Store.s.profile.firstName = 'Jordan';
  Store.s.profile.gradYear = 2028;
  Store.s.hac.currentQuarter = 'q2';
  Store.s.classes = [{
    id: 'cls-phys', key: 'SCI34100Y', code: 'SCI34100Y', name: 'AP Physics 1', period: 3, tier: 3, credits: 0.5,
    teacher: 'CANNON, STACIE',
    q: {
      q2: {
        avg: 93.6,
        categories: [{ name: 'Assessment of Learning', weight: 100 }],
        assignments: [{ date: '2026-11-12', name: 'Thermodynamics Quiz', category: 'Assessment of Learning', score: 89, total: 100 }],
      },
    },
    rc: { q1: 95 },
  }];
  assert.equal(typeof Views.grades.emailTeacherModal, 'function');
  assert.equal(Views.grades.EMAIL_TEMPLATES.length, 5);
  assert.equal(Views.grades.suggestTeacherEmail('CANNON, STACIE', ''), 'stacie.cannon@friscoisd.org');
  assert.equal(Views.grades.suggestTeacherEmail('Dr. Marcus Vance Jr.', ''), 'marcus.vance@friscoisd.org');
  assert.equal(Views.grades.suggestTeacherEmail('CANNON, STACIE', 'custom.teacher@friscoisd.org'), 'custom.teacher@friscoisd.org');

  const draft = Views.grades.emailTeacherModal('cls-phys', { assignmentIdx: 0, q: 'q2' });
  assert.equal(draft.to, 'stacie.cannon@friscoisd.org');
  assert.ok(draft.subject.includes('AP Physics 1') && draft.subject.includes('Thermodynamics Quiz') && draft.subject.includes('Jordan Rivera'));
  assert.ok(draft.body.includes('Thermodynamics Quiz (89/100)') && draft.body.includes('778899') && draft.body.includes('Period 3') && draft.body.includes('93.6'));
  assert.ok(draft.mailto.startsWith('mailto:stacie.cannon@friscoisd.org?subject='));
  assert.ok(draft.gmail.startsWith('https://mail.google.com/mail/?view=cm&fs=1&to='));
  assert.ok(draft.outlook.startsWith('https://outlook.office.com/mail/deeplink/compose?to='));

  const homeHtml = Views.home.render();
  const gradesHtml = Views.grades.render([]);
  const detailHtml = Views.grades.detail('cls-phys', 'q2');
  const gpaHtml = Views.gpa.render(['overview']);
  assert.ok(homeHtml.includes('data-a="mailTeacher"') && homeHtml.includes('data-id="cls-phys"'), 'Home classes must include mailTeacher button');
  assert.ok(gradesHtml.includes('data-a="mailTeacher"') && gradesHtml.includes('data-id="cls-phys"'), 'Grades sheet must include mailTeacher button');
  assert.ok(detailHtml.includes('data-a="mailTeacher"') && detailHtml.includes('data-asg="0"'), 'Class Detail header and assignment rows must include mailTeacher button');
  assert.ok(gpaHtml.includes('data-a="mailTeacher"') && gpaHtml.includes('data-id="cls-phys"'), 'GPA Semesters rows must include mailTeacher button');
  Store.removeAccount('mail-test-1');
});
t('v12.2 Landing Page restores OG .hero-stars & blue flair, removes Study stat bar & STAAR UI, and uses transparent Liquid Glass', () => {
  const makeEl = () => ({
    innerHTML: '', textContent: '', hidden: false, value: '', type: 'password', style: {}, dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, getAttribute: () => null, addEventListener() {}, focus() {}, scrollIntoView() {}, remove() {},
    querySelector: () => makeEl(), querySelectorAll: () => [],
  });
  const viewEl = makeEl();
  const els = { view: viewEl };
  const appCtx = {
    window: {}, URL, URLSearchParams, structuredClone, console, setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: fn => fn(0), performance: { now: () => 0 },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { hash: '#/home', href: 'https://deetwiz.onrender.com/', search: '', protocol: 'file:', host: 'deetwiz.onrender.com' },
    navigator: { userAgent: 'Mozilla/5.0', platform: 'Win32', maxTouchPoints: 0 },
    innerWidth: 1280, innerHeight: 800, scrollY: 0, scrollTo() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}, removeEventListener() {},
    document: {
      title: '', hidden: false, visibilityState: 'visible',
      documentElement: { dataset: {} },
      body: makeEl(),
      getElementById: id => els[id] || (els[id] = makeEl()),
      querySelector: () => makeEl(),
      querySelectorAll: () => [],
      createElement: () => makeEl(),
      addEventListener() {},
    },
  };
  appCtx.window = appCtx;
  vm.createContext(appCtx);
  for (const f of ['fisd-catalog.js', 'data.js', 'core.js', 'views-grades.js', 'views-study.js', 'views-more.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), appCtx);
  }
  appCtx.Store.load();
  appCtx.App.welcome();
  const lp = viewEl.innerHTML;
  assert.ok(!lp.includes('lp-kicker') && !lp.includes('lp-peek') && !lp.includes('lp-pillar') && !lp.includes('lp-sec-grid') && !lp.includes('lp-founder'), 'Landing page must be a clean zero-scroll single screen with zero AI kicker pills or stacked walls');
  assert.ok(!lp.includes('STAAR'), 'Landing page must not mention removed STAAR section');
  assert.ok(lp.includes('Built by Tejas, a Frisco ISD student'), 'Landing page must retain exact Tejas founder credit');
  assert.ok(!lp.includes('lpDemoBtn') && !lp.includes('Try Live Demo') && !lp.includes('Try Demo'), 'Landing page must have Demo Mode completely removed');
  assert.ok(lp.includes('id="lpNavPriv"') && lp.includes('id="privBtn"') && lp.includes('Privacy Policy'), 'Landing page must provide clean Privacy Policy access without clutter');
  assert.ok(lp.includes('id="hacForm"'), 'Landing page must put #hacForm front-and-center');
  assert.ok(lp.includes('id="why"') && lp.includes('id="security"') && lp.includes('id="signin"'), 'Landing page must retain #why, #security, and #signin anchors');
  assert.ok(lp.includes('lp-bento') && lp.includes('lp-kinetic') && lp.includes('lp-emblem-sq'), 'Landing page must render glassmorphic 2x2 Bento cards, kinetic headline, and centered squircle emblem');
  assert.ok(lp.includes('v15') && lp.includes('DeetWiz™') && lp.includes('All Rights Reserved'), 'Landing page footer must display v15, DeetWiz™, and All Rights Reserved');
  assert.ok(!lp.includes('github.com/Yoyosushi'), 'Landing page must not expose private GitHub source link');
  assert.ok(!lp.includes('season-pill'), 'Seasonal theme must not appear on the landing page');
  // Seasonal detail lives only as a subtle edge on the Today hero
  const winterEdge = appCtx.Theme.edgeHtml(appCtx.getActiveSeason(new Date('2026-12-15T18:00:00Z')));
  assert.ok(winterEdge.includes('season-edge') && winterEdge.includes('se-cap'), 'Winter edge renders a snow cap');
  assert.equal(appCtx.Theme.edgeHtml(appCtx.getActiveSeason(new Date(), 'classic')), '', 'Classic theme renders no edge');
  assert.equal(typeof appCtx.LiquidGlass?.init, 'function');
  assert.equal(typeof appCtx.LiquidGlass?.syncLenses, 'function');

  // Helper to hydrate realistic K-12 test accounts cleanly (without Demo Mode)
  const seedStudent = (level) => {
    appCtx.Store.startFreshForAccount(`qa-${level}`, `qa-${level}`, 'tok-qa');
    const st = appCtx.Store.s;
    st.profile.onboarded = true;
    if (level === 'high') {
      st.profile.name = 'Maya Patel'; st.profile.firstName = 'Maya'; st.profile.schoolName = 'Emerson High School'; st.profile.grade = 10; st.profile.gradYear = 2029;
      st.classes = [
        { id: 'c1', code: 'SCI12500Y', name: 'AP Chemistry', period: 1, tier: 3, credits: 0.5, totalCredits: 1, subject: 'science', q: { q1: { average: 95 }, q2: { average: 94.8 } }, rc: { q1: 95, q2: 95, s1: 95 } },
        { id: 'c2', code: 'MTH12200Y', name: 'Algebra II Advanced', period: 2, tier: 2, credits: 0.5, totalCredits: 1, subject: 'math', q: { q1: { average: 96 }, q2: { average: 95.4 } }, rc: { q1: 96, q2: 95, s1: 96 } },
        { id: 'c3', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', period: 3, tier: 1, credits: 0.5, totalCredits: 1, subject: 'tech', q: { q1: { average: 99 }, q2: { average: 99 } }, rc: { q1: 99, q2: 99, s1: 99 } },
      ];
      st.transcript = [{ id: 't1', year: '2025-2026', gradeLevel: 9, name: 'Biology Advanced', tier: 2, s1: 95, s2: 96, credits: 0.5, totalCredits: 1, subject: 'science', status: 'done' }];
    } else if (level === 'middle') {
      st.profile.name = 'Ethan Brooks'; st.profile.firstName = 'Ethan'; st.profile.schoolName = 'Wester Middle School'; st.profile.grade = 7; st.profile.gradYear = 2032;
      st.classes = [{ id: 'm1', code: 'MTH11200Y', name: 'Algebra I Advanced', period: 1, tier: 2, hsCredit: true, credits: 0.5, subject: 'math', q: { q1: { average: 94 }, q2: { average: 95 } } }];
    } else {
      st.profile.name = 'Chloe Rivera'; st.profile.firstName = 'Chloe'; st.profile.schoolName = 'Bledsoe Elementary'; st.profile.grade = 4; st.profile.gradYear = 2035;
      st.classes = [{ id: 'e1', code: 'EL04MTH', name: 'Math 4', period: 1, tier: 1, credits: 0, subject: 'math', q: { q1: { average: 'E' }, q2: { average: 'E' } } }];
    }
  };

  // Study hub must NOT render the removed 4-box game stat bar (.study-hero-stats / XP Level)
  seedStudent('high');
  const homeHtml = appCtx.Views.home.render();
  assert.ok(!homeHtml.includes('season-pill') && !homeHtml.includes('streak-pill') && !homeHtml.includes('xp-pill'), 'Today hero has no badge soup');
  assert.ok(homeHtml.includes('hero-summary') && homeHtml.includes('hero-metric'), 'Today hero shows big number + plain-language summary');
  const studyHtml = appCtx.Views.study.hub();
  assert.ok(!studyHtml.includes('study-hero-stats'), 'Study menu must not contain removed 4-box game stat bar');
  assert.ok(!studyHtml.includes('XP Level'), 'Study menu must not contain XP Level box');
  // STAAR & EOC section must be completely removed across HS, Middle & Elementary Progress/Credits views
  const hsCreds = appCtx.Views.gpa.render(['credits']);
  assert.ok(!hsCreds.includes('staar-card') && !hsCreds.includes('Texas Student Portal'), 'HS Credits must not render STAAR/EOC section');
  seedStudent('middle');
  const msProg = appCtx.Views.gpa.render([]);
  assert.ok(!msProg.includes('staar-card') && !msProg.includes('STAAR'), 'Middle School Progress must not render STAAR section');
  seedStudent('elementary');
  const elProg = appCtx.Views.gpa.render([]);
  assert.ok(!elProg.includes('staar-card') && !elProg.includes('STAAR'), 'Elementary Progress must not render STAAR section');

  // CSS enforces unified Starlight Magic palette, Apple SF Pro (no Plus Jakarta Sans), ZERO feTurbulence lag filter, .magic-sky & GPA chart/rank rules
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  const htmlSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  assert.ok(cssSrc.includes('--accent: #0066FF;') && cssSrc.includes('--accent: #1A7BFF;'), 'v15.2 Dual-Edition Electric Blue (#0066FF) & Midnight Blue (#1A7BFF) accents must be set');
  assert.ok(!cssSrc.includes('feTurbulence'), 'Lag-inducing SVG feTurbulence filter must stay removed');
  assert.ok(!cssSrc.includes('Plus Jakarta Sans') && !htmlSrc.includes('Plus+Jakarta+Sans'), 'Reverted to native Apple SF Pro (no Plus Jakarta Sans)');
  assert.ok(htmlSrc.includes('class="magic-sky"') && htmlSrc.includes('aurora-wisp') && htmlSrc.includes('ms-shoot') && cssSrc.includes('.magic-sky') && cssSrc.includes('.aurora-wisp') && cssSrc.includes('.wand-burst') && cssSrc.includes('.wand-dust') && cssSrc.includes('.quick-tile') && cssSrc.includes('.forecast-card') && cssSrc.includes('.wiz-loader'), 'v12.10 aurora wisps, twinkling starfield, shooting stars, magic wand bursts, stardust trail, 1-tap quick grid, Forecast & Study Spell Loader CSS must be present');
  assert.equal(typeof appCtx.LiquidGlass?.castDust, 'function', 'LiquidGlass.castDust zero-reflow stardust trail helper must exist');
  const appended = [];
  appCtx.document.body.appendChild = el => { appended.push(el); return el; };
  appCtx.LiquidGlass.castSparkle(120, 240, 7);
  appCtx.LiquidGlass.castDust(160, 280);
  assert.ok(appended.some(el => el.className === 'wand-burst' && el.innerHTML.includes('✦')), 'castSparkle must append .wand-burst sparkle host');
  assert.ok(appended.some(el => el.className === 'wand-dust'), 'castDust must append .wand-dust stardust particle');
  seedStudent('high');
  const acctHtml = appCtx.Views.account.render();
  assert.ok(acctHtml.includes('fold-card') && acctHtml.includes('More Settings &amp; FISD Tools'), 'Account collapses secondary settings into a clean drawer');
  assert.ok(acctHtml.includes('Privacy Policy') && !acctHtml.includes('Switch Demo'), 'Account exposes Privacy Policy and removes Switch Demo');
  // In-app Privacy Policy modal renders complete policy with zero Demo Mode references
  let modalHtml = '';
  appCtx.document.body.appendChild = el => { if (el.id === 'modal') modalHtml = el.innerHTML; return el; };
  appCtx.App.privacyModal();
  assert.ok(modalHtml.includes('DeetWiz™ Privacy Policy') && modalHtml.includes('AES-256-GCM') && modalHtml.includes('/privacy') && !modalHtml.includes('Demo Mode'), 'privacyModal must render complete Privacy Policy');
  const homeQuickHtml = appCtx.Views.home.render();
  assert.ok(homeQuickHtml.includes('quick-grid') && homeQuickHtml.includes('quick-tile') && homeQuickHtml.includes('Unweighted') && !homeQuickHtml.includes('— cr earned'), 'High school Today renders 1-tap Quick Launch Grid with real earned credits');
  assert.ok(appCtx.Views.study.Creator.estRange('youtube').includes('22') && appCtx.Views.study.Creator.estRange('text').includes('16'), 'Study Creator shows honest real-world ETA ranges instead of misleadingly short times');

  // Regression check: Views.home.editing survives App.refresh() on #/home and resets when navigating away
  appCtx.location.hash = '#/home';
  appCtx.Views.home.editing = true;
  appCtx.Views.home.cleanup();
  assert.equal(appCtx.Views.home.editing, true, 'Customize Today mode must survive App.refresh() while on #/home');
  appCtx.location.hash = '#/grades';
  appCtx.Views.home.cleanup();
  assert.equal(appCtx.Views.home.editing, false, 'Customize Today mode must reset when navigating away from #/home');
});
t('Canvas .ics calendar feed URL validation strictly enforces fisd.instructure.com origin & parses VEVENT due dates', () => {
  assert.equal(srv.canvasIcsUrl('https://fisd.instructure.com/feeds/calendars/user_abc123XYZ.ics'), 'https://fisd.instructure.com/feeds/calendars/user_abc123XYZ.ics');
  assert.equal(srv.canvasIcsUrl('webcal://fisd.instructure.com/feeds/calendars/user_abc123XYZ.ics'), 'https://fisd.instructure.com/feeds/calendars/user_abc123XYZ.ics');
  assert.equal(srv.canvasIcsUrl('https://evil.example.com/feeds/calendars/user_abc123XYZ.ics'), '', 'Must reject non-Canvas origins (SSRF guard)');
  assert.equal(srv.canvasIcsUrl('https://fisd.instructure.com/api/v1/users/self'), '', 'Must reject non-feed paths');
  const dueSoon = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10).replace(/-/g, '');
  const parsed = srv.parseCanvasIcs(`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:assignment_99\r\nDTSTART:${dueSoon}\r\nSUMMARY:Unit 5 FRQ [AP Chemistry]\r\nURL:https://fisd.instructure.com/calendar?include_contexts=course_42\r\nEND:VEVENT\r\nEND:VCALENDAR`);
  assert.ok(parsed && parsed.items.length === 1);
  assert.equal(parsed.items[0].title, 'Unit 5 FRQ');
  assert.equal(parsed.courses.length, 1);
});
t('SEASONAL_THEMES & getActiveSeason() resolve Dec 31 -> newyears, holidays, seasons & classic override', () => {
  const { SEASONAL_THEMES, getActiveSeason, FISD_DATA } = ctx.window;
  assert.ok(Array.isArray(SEASONAL_THEMES) && SEASONAL_THEMES.length >= 11, 'Expected full seasonal theme catalog');
  assert.equal(FISD_DATA, ctx.FISD, 'FISD_DATA alias must point to FISD');
  assert.equal(typeof getActiveSeason, 'function');
  // America/Chicago midday UTC dates to avoid timezone boundary ambiguity
  assert.equal(getActiveSeason(new Date('2026-12-31T18:00:00Z')).id, 'newyears');
  assert.equal(getActiveSeason(new Date('2027-01-02T18:00:00Z')).id, 'newyears');
  assert.equal(getActiveSeason(new Date('2026-12-15T18:00:00Z')).id, 'winter');
  assert.equal(getActiveSeason(new Date('2027-01-15T18:00:00Z')).id, 'winter');
  assert.equal(getActiveSeason(new Date('2026-02-14T18:00:00Z')).id, 'valentines');
  assert.equal(getActiveSeason(new Date('2026-04-10T18:00:00Z')).id, 'spring');
  assert.equal(getActiveSeason(new Date('2026-05-20T18:00:00Z')).id, 'finals');
  assert.equal(getActiveSeason(new Date('2026-07-04T18:00:00Z')).id, 'summer');
  assert.equal(getActiveSeason(new Date('2026-08-20T18:00:00Z')).id, 'backtoschool');
  assert.equal(getActiveSeason(new Date('2026-10-10T18:00:00Z')).id, 'autumn');
  assert.equal(getActiveSeason(new Date('2026-10-31T18:00:00Z')).id, 'halloween');
  assert.equal(getActiveSeason(new Date('2026-11-26T18:00:00Z')).id, 'thanksgiving');
  // Explicit overrides take precedence over calendar date
  assert.equal(getActiveSeason(new Date('2026-12-31T18:00:00Z'), 'classic').id, 'classic');
  assert.equal(getActiveSeason(new Date('2026-12-31T18:00:00Z'), 'halloween').id, 'halloween');
  assert.equal(getActiveSeason(new Date('2026-12-31T18:00:00Z'), 'auto').id, 'newyears');
  // Classic theme disables particles
  assert.equal(SEASONAL_THEMES.classic.particleCount, 0);
});
t('FISD_DATA.getSchoolLevel() & FISD_DATA.formatGradeMark() support full K-12 Elementary, Middle & High School', () => {
  const { FISD_DATA } = ctx.window;
  assert.equal(FISD_DATA.getSchoolLevel('PK', ''), 'elementary');
  assert.equal(FISD_DATA.getSchoolLevel('K', ''), 'elementary');
  assert.equal(FISD_DATA.getSchoolLevel(4, 'Bledsoe Elementary'), 'elementary');
  assert.equal(FISD_DATA.getSchoolLevel(null, 'Bledsoe Elementary School'), 'elementary');
  assert.equal(FISD_DATA.getSchoolLevel(7, 'Scoggins Middle School'), 'middle');
  assert.equal(FISD_DATA.getSchoolLevel(null, 'Scoggins Middle School'), 'middle');
  assert.equal(FISD_DATA.getSchoolLevel(10, 'Wakeland High School'), 'high');
  assert.equal(FISD_DATA.getSchoolLevel(null, 'Emerson High School'), 'high');
  // Explicit overrides win over detected grade/campus
  assert.equal(FISD_DATA.getSchoolLevel(10, 'Emerson High School', 'elementary'), 'elementary');
  assert.equal(FISD_DATA.getSchoolLevel(4, 'Bledsoe Elementary', 'middle'), 'middle');
  assert.equal(FISD_DATA.getSchoolLevel(7, 'Scoggins MS', 'high'), 'high');

  // formatGradeMark handles elementary standards marks, 4-pt rubric, numeric averages, letter grades & empty/null
  const mE = FISD_DATA.formatGradeMark('E');
  assert.equal(mE.display, 'E'); assert.equal(mE.tone, 'great'); assert.equal(mE.gradeClass, 'g-a'); assert.equal(mE.numeric, null);
  const mS = FISD_DATA.formatGradeMark('S');
  assert.equal(mS.display, 'S'); assert.equal(mS.tone, 'good'); assert.equal(mS.gradeClass, 'g-b');
  const mN = FISD_DATA.formatGradeMark('N');
  assert.equal(mN.display, 'N'); assert.equal(mN.tone, 'warn'); assert.equal(mN.gradeClass, 'g-c');
  const mU = FISD_DATA.formatGradeMark('U');
  assert.equal(mU.display, 'U'); assert.equal(mU.tone, 'bad'); assert.equal(mU.gradeClass, 'g-f');
  const m95 = FISD_DATA.formatGradeMark(95);
  assert.equal(m95.display, '95'); assert.equal(m95.tone, 'great'); assert.equal(m95.numeric, 95);
  const mAminus = FISD_DATA.formatGradeMark('A-');
  assert.equal(mAminus.display, 'A-'); assert.equal(mAminus.tone, 'great'); assert.equal(mAminus.numeric, 91);
  const mNull = FISD_DATA.formatGradeMark(null);
  assert.equal(mNull.display, '—'); assert.equal(mNull.tone, 'neutral'); assert.equal(mNull.numeric, null);
  assert.equal(FISD_DATA.formatGradeMark('').display, '—');
  assert.equal(FISD_DATA.formatGradeMark('4', 'elementary').tone, 'great');
  assert.equal(FISD_DATA.formatGradeMark('4', 'high').tone, 'bad');

  // Server-side parseGradeMark preserves E/S/N/U & numeric marks cleanly
  assert.equal(srv.parseGradeMark('E').rawAverage, 'E');
  assert.equal(srv.parseGradeMark('E').average, 'E');
  assert.equal(srv.parseGradeMark('S').rawAverage, 'S');
  assert.equal(srv.parseGradeMark('Cycle Average 95.4').average, 95.4);
});
t('Progressive Study Pack structure (15+ cards, 12+ Easy/Medium/Hard Qs, conditional visuals & XSS safety)', () => {
  const richNotes = `# Cellular Respiration & Thermodynamics
- Glycolysis: Splits 6-carbon glucose into two 3-carbon pyruvate molecules in the cytoplasm, netting 2 ATP and 2 NADH without requiring oxygen.
- Pyruvate Oxidation: Converts each pyruvate into Acetyl-CoA inside the mitochondria while releasing carbon dioxide and forming NADH.
- Krebs Cycle: Cyclic pathway in the mitochondrial matrix that releases CO2, nets 2 ATP, and loads NADH and FADH2 electron carriers.
- Electron Transport Chain: Protein complexes embedded in the inner mitochondrial membrane that transfer electrons to oxygen to pump protons.
- Chemiosmosis: Protons flow down their electrochemical gradient through ATP synthase, spinning the enzyme to phosphorylate ADP into ~34 ATP.
- Oxygen Final Acceptor: Oxygen accepts low-energy electrons and protons at the end of the ETC to form water; without it the chain backs up.
- Anaerobic Fermentation: Cytoplasmic pathway used when oxygen is absent to regenerate NAD+ from NADH so glycolysis keeps making 2 ATP.
- Lactic Acid Fermentation: Occurs in human muscle cells during intense sprints when pyruvate accepts electrons from NADH.
- Alcohol Fermentation: Used by yeast cells to convert pyruvate into ethanol and carbon dioxide while regenerating NAD+.
- Mitochondria Cristae: Deep folds of the inner membrane that increase surface area for ATP synthase and electron transport proteins.
- Intermembrane Space: Narrow compartment between outer and inner mitochondrial membranes where high H+ concentration builds up.
- Matrix: Innermost fluid space of the mitochondria where pyruvate oxidation and the Krebs cycle enzymes operate.
- Substrate-Level Phosphorylation: Direct enzyme-catalyzed transfer of a phosphate group to ADP during glycolysis and the Krebs cycle.
- Oxidative Phosphorylation: Indirect ATP production driven by redox reactions and the proton motive force across the cristae.
- ATP Equation: NetATP = 2 + 2 + 34 = 38 ATP per glucose in ideal aerobic conditions compared to 2 ATP in anaerobic fermentation.
- Uncoupling Protein: Creates a proton leak across the inner membrane, lowering ATP output while releasing gradient energy as heat.
First glucose enters glycolysis, next pyruvate enters the Krebs cycle, then NADH powers the electron transport chain, and finally chemiosmosis produces ATP.
Aerobic respiration requires oxygen inside mitochondria for ~38 ATP, whereas anaerobic fermentation runs in the cytoplasm without oxygen for 2 ATP.`;
  const pack = srv.localPackFromText(richNotes, 'AP Bio Respiration Notes', ['Science', 'Math', 'English', 'Other']);
  assert.ok(pack.cards.length >= 15, `Expected 15+ cards, got ${pack.cards.length}`);
  assert.ok(pack.questions.length >= 12, `Expected 12+ questions, got ${pack.questions.length}`);
  const tiers = new Set(pack.questions.map(q => q.tier));
  assert.ok(tiers.has('easy') && tiers.has('medium') && tiers.has('hard'), `Expected easy/medium/hard tiers, got ${[...tiers]}`);
  const validVisTypes = new Set(['flowchart', 'cycle', 'timeline', 'comparison', 'formula', 'graph']);
  const withVisual = pack.questions.filter(q => q.visual != null);
  const withoutVisual = pack.questions.filter(q => q.visual == null);
  assert.ok(withVisual.length >= 1, 'Expected at least 1 conditional visual on structured science notes');
  assert.ok(withoutVisual.length >= 1, 'Expected visual to be null when plain text is clearer');
  for (const q of withVisual) assert.ok(validVisTypes.has(q.visual.type), `Invalid visual type: ${q.visual.type}`);

  // sanitizeVisual accepts valid schemas and rejects broken/sparse/unknown ones
  assert.ok(srv.sanitizeVisual({ type: 'flowchart', title: 'Flow', steps: ['Step 1', 'Step 2', 'Step 3'] }));
  assert.ok(srv.sanitizeVisual({ type: 'cycle', title: 'Cycle', steps: ['A', 'B', 'C'] }));
  assert.ok(srv.sanitizeVisual({ type: 'timeline', title: 'Era', items: [{ label: '1776', sub: 'Declaration' }, { label: '1787', sub: 'Constitution' }, { label: '1791', sub: 'Bill of Rights' }] }));
  assert.ok(srv.sanitizeVisual({ type: 'comparison', title: 'A vs B', left: { title: 'A', points: ['Fast', 'Aerobic'] }, right: { title: 'B', points: ['Slow', 'Anaerobic'] } }));
  assert.ok(srv.sanitizeVisual({ type: 'formula', title: 'Newton', formula: 'F = ma', parts: [{ sym: 'F', meaning: 'Force' }, { sym: 'm', meaning: 'Mass' }] }));
  assert.ok(srv.sanitizeVisual({ type: 'graph', title: 'Yield', points: [{ x: 1, y: 2 }, { x: 2, y: 34 }] }));
  assert.equal(srv.sanitizeVisual({ type: 'flowchart', steps: ['Only One', 'Only Two'] }), null);
  assert.equal(srv.sanitizeVisual({ type: 'timeline', items: [{ label: '1776', sub: 'Only One' }, { label: '1787', sub: 'Only Two' }] }), null);
  assert.equal(srv.sanitizeVisual({ type: 'cycle', steps: ['A', 'B'] }), null);
  assert.equal(srv.sanitizeVisual({ type: 'unknown', steps: ['A', 'B', 'C'] }), null);
  assert.equal(srv.sanitizeVisual(null), null);

  // Views.study.renderVisual renders SVG/HTML for valid visuals, empty string for null, and escapes XSS
  assert.equal(Views.study.renderVisual(null), '');
  const xssHtml = Views.study.renderVisual({ type: 'flowchart', title: '<img src=x onerror=alert(1)>', steps: ['<b>One</b>', 'Two'] });
  assert.ok(xssHtml.includes('study-visual') && !xssHtml.includes('<img') && xssHtml.includes('&lt;img'), 'renderVisual must escape XSS');
  const cycHtml = Views.study.renderVisual({ type: 'cycle', title: 'Water Cycle', steps: ['Evaporation', 'Condensation', 'Precipitation'] });
  assert.ok(cycHtml.includes('<svg') && cycHtml.includes('sv-cycle'));
});
t('Live E2E HTTP: AI_MOCK=1 Study Job % milestones + Mock HAC multi-year STAAR/EOC scraping across HS (123456), MS (222222) & Elem (111111)', async () => {
  const { spawn } = require('child_process');
  const os = require('os');
  const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'deetwiz-qa-test-'));
  const HAC_PORT = 4114, CANVAS_PORT = 4115, APP_PORT = 3114;
  const mockProc = spawn(process.execPath, [path.join(__dirname, 'mock-hac.js')], {
    env: { ...process.env, MOCK_PORT: String(HAC_PORT), MOCK_CANVAS_PORT: String(CANVAS_PORT) },
    stdio: 'pipe',
  });
  const appProc = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: {
      ...process.env,
      PORT: String(APP_PORT),
      HAC_BASE: `http://localhost:${HAC_PORT}`,
      CANVAS_BASE: `http://localhost:${CANVAS_PORT}`,
      AI_MOCK: '1',
      GEMINI_API_KEY: '',
      DATA_DIR: tmpDataDir,
    },
    stdio: 'pipe',
  });
  const waitUp = async (url, tries = 40) => {
    for (let i = 0; i < tries; i++) {
      try { const r = await fetch(url); if (r.status < 500) return; } catch { }
      await new Promise(r => setTimeout(r, 100));
    }
    throw new Error(`Timed out waiting for ${url}`);
  };
  const postJson = async (url, body, extraHeaders = {}) => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...extraHeaders }, body: JSON.stringify(body) });
    return { status: r.status, json: await r.json() };
  };
  try {
    await Promise.all([
      waitUp(`http://localhost:${HAC_PORT}/HomeAccess/Account/LogOn`),
      waitUp(`http://localhost:${APP_PORT}/api/health`),
    ]);

    // 1. SSRF allowlist check on Texas Student Portal URLs
    assert.equal(srv.isAllowedPortalUrl('https://www.texasassessment.gov/families.html', `http://localhost:${HAC_PORT}`), true);
    assert.equal(srv.isAllowedPortalUrl(`http://localhost:${HAC_PORT}/TexasStudentPortal`, `http://localhost:${HAC_PORT}`), true);
    assert.equal(srv.isAllowedPortalUrl('https://evil.example.com/steal', `http://localhost:${HAC_PORT}`), false);

    // 2. High School (123456), Middle School (222222), Elementary (111111) HAC login + multi-year STAAR/EOC + POST /api/hac/test-scores
    const cases = [
      { user: '123456', code: 'HS941X', minYears: 2, minScores: 5, expectTest: /English II/i, expectGrade: 10 },
      { user: '222222', code: 'MS738P', minYears: 2, minScores: 4, expectTest: /Grade 6|Algebra I/i, expectGrade: 7 },
      { user: '111111', code: 'EL492K', minYears: 2, minScores: 4, expectTest: /Grade 4|Grade 3/i, expectGrade: 4 },
    ];
    let hsToken = '';
    for (const tc of cases) {
      const login = await postJson(`http://localhost:${APP_PORT}/api/hac/login`, { username: tc.user, password: 'test' });
      assert.equal(login.status, 200, `Login failed for ${tc.user}: ${JSON.stringify(login.json)}`);
      assert.equal(login.json.data.student.grade, tc.expectGrade);
      const ts = login.json.data.testScores;
      assert.ok(ts && ts.portalScraped === true, `Expected portalScraped=true for ${tc.user}`);
      assert.equal(ts.accessCode, tc.code);
      assert.ok(ts.years.length >= tc.minYears, `Expected >=${tc.minYears} years for ${tc.user}, got ${ts.years}`);
      assert.ok(ts.scores.length >= tc.minScores, `Expected >=${tc.minScores} scores for ${tc.user}, got ${ts.scores.length}`);
      assert.ok(ts.scores.some(s => tc.expectTest.test(s.testName)), `Expected matching STAAR/EOC score for ${tc.user}`);
      if (tc.user === '111111') {
        const q2 = login.json.data.quarters?.q2 || [];
        const sci = q2.find(c => /SCIENCE/i.test(c.title));
        const soc = q2.find(c => /SOCIAL STUDIES/i.test(c.title));
        const math = q2.find(c => /MATH/i.test(c.title));
        assert.equal(sci?.rawAverage || sci?.average, 'E', 'Elementary Science must preserve E mark');
        assert.equal(soc?.rawAverage || soc?.average, 'S', 'Elementary Social Studies must preserve S mark');
        assert.equal(Number(math?.average), 95, 'Elementary Math must preserve numeric 95');
        const rc = login.json.data.reportCard || [];
        assert.ok(rc.some(r => r.credit === 0 && (r.q1 === 'E' || r.rawMarks?.q1 === 'E')), 'Elementary report card preserves E mark with 0 credit');
      }
      if (tc.user === '123456') {
        hsToken = login.json.token;
        // Dedicated POST /api/hac/test-scores refresh endpoint
        const ref = await postJson(`http://localhost:${APP_PORT}/api/hac/test-scores`, { token: hsToken });
        assert.equal(ref.status, 200);
        assert.equal(ref.json.ok, true);
        assert.equal(ref.json.testScores.accessCode, 'HS941X');
        assert.ok(ref.json.testScores.years.includes('2025-26') && ref.json.testScores.years.includes('2024-25'));
      }
    }

    // 3. AI_MOCK=1 Study Job live monotonic % milestones + 15+ cards, 12+ progressive Qs & conditional visuals
    const authHdr = { Authorization: `Bearer ${hsToken}` };
    const start = await postJson(`http://localhost:${APP_PORT}/api/study/jobs`, {
      token: hsToken,
      kind: 'text',
      text: 'Cellular respiration converts glucose and oxygen into ATP across glycolysis, the Krebs cycle, and the electron transport chain.',
      subjects: ['Science', 'Math', 'English', 'Other'],
      sourceMeta: { type: 'text', label: 'Respiration Quick Notes' },
    }, authHdr);
    assert.equal(start.status, 202);
    assert.ok(start.json.jobId && typeof start.json.progress === 'number');
    // Unauthenticated status lookup must be rejected with 401
    const unauthJobSt = await fetch(`http://localhost:${APP_PORT}/api/study/job/status?id=${encodeURIComponent(start.json.jobId)}`);
    assert.equal(unauthJobSt.status, 401, 'Unauthenticated GET /api/study/job/status must return 401');
    const seenPcts = [start.json.progress];
    let finalJob = start.json;
    for (let i = 0; i < 40 && finalJob.status === 'running'; i++) {
      await new Promise(r => setTimeout(r, 80));
      const r = await fetch(`http://localhost:${APP_PORT}/api/study/job/status?id=${encodeURIComponent(start.json.jobId)}`, { headers: authHdr });
      assert.equal(r.status, 200);
      finalJob = await r.json();
      assert.ok(finalJob.progress >= seenPcts[seenPcts.length - 1], `Progress must be monotonic: ${seenPcts} -> ${finalJob.progress}`);
      seenPcts.push(finalJob.progress);
    }
    assert.equal(finalJob.status, 'done');
    assert.equal(finalJob.progress, 100);
    assert.ok(new Set(seenPcts).size >= 3, `Expected multiple live % milestones, saw ${seenPcts}`);
    assert.ok(finalJob.pack.cards.length >= 15, `Expected 15+ cards, got ${finalJob.pack.cards.length}`);
    assert.ok(finalJob.pack.questions.length >= 12, `Expected 12+ questions, got ${finalJob.pack.questions.length}`);
    const qTiers = new Set(finalJob.pack.questions.map(q => q.tier));
    assert.ok(qTiers.has('easy') && qTiers.has('medium') && qTiers.has('hard'));
    assert.ok(finalJob.pack.questions.some(q => q.visual != null) && finalJob.pack.questions.some(q => q.visual == null));
    // POST /api/study/job/status fallback also works with Bearer auth
    const postSt = await postJson(`http://localhost:${APP_PORT}/api/study/job/status`, { jobId: start.json.jobId }, authHdr);
    assert.equal(postSt.status, 200);
    assert.equal(postSt.json.status, 'done');

    // 4. Privacy-preserving same-school same-grade hypothetical rank endpoint & standalone /privacy route
    const rankRes = await postJson(`http://localhost:${APP_PORT}/api/gpa/rank-estimate`, {
      token: hsToken,
      gpa: 5.05,
      projectedGpa: 5.35,
    });
    assert.equal(rankRes.status, 200);
    assert.equal(rankRes.json.ok, true);
    assert.equal(rankRes.json.estimate.grade, 10, 'Must auto-detect 10th grade from HAC account 123456');
    assert.ok(rankRes.json.estimate.estimatedRank >= 1 && rankRes.json.estimate.estimatedRank <= rankRes.json.estimate.estimatedClassSize);
    assert.ok(rankRes.json.estimate.projectedRank <= rankRes.json.estimate.estimatedRank, 'Strong senior-year projected GPA (5.35 vs 5.05) must yield equal or better rank');
    assert.equal(rankRes.json.estimate.buckets.length, 14);
    assert.ok(!JSON.stringify(rankRes.json).includes('Jordan'), 'Rank API must never leak peer names or PII');

    // v14.6 regression: /api/gpa/rank-estimate must respect client schoolName (campus picker) & grade override over stored profile
    const saveProfRes = await postJson(`http://localhost:${APP_PORT}/api/account/save`, {
      token: hsToken,
      state: { profile: { schoolName: 'Wakeland High School', grade: 10, gradYear: 2029 } },
    });
    assert.equal(saveProfRes.status, 200);
    const overrideRankRes = await postJson(`http://localhost:${APP_PORT}/api/gpa/rank-estimate`, {
      token: hsToken,
      gpa: 5.05,
      projectedGpa: 5.35,
      schoolName: 'Panther Creek High School',
      grade: 11,
    });
    assert.equal(overrideRankRes.status, 200);
    assert.equal(overrideRankRes.json.ok, true);
    assert.equal(overrideRankRes.json.estimate.schoolName, 'Panther Creek High School', 'Client campus picker schoolName must override stored Wakeland profile');
    assert.equal(overrideRankRes.json.estimate.estimatedClassSize, 338, 'Must use Panther Creek class size (338), not stored Wakeland (561)');
    assert.equal(overrideRankRes.json.estimate.grade, 11, 'Client grade override (11) must override stored 10th grade');

    // Demo bypass must be rejected with 401 now that Demo Mode is removed
    const unauthRank = await postJson(`http://localhost:${APP_PORT}/api/gpa/rank-estimate`, {
      demo: true, gpa: 4.97, projectedGpa: 5.15, schoolName: 'Emerson High School', grade: 10, gradYear: 2029,
    });
    assert.equal(unauthRank.status, 401, 'Unauthenticated/demo rank requests must be rejected with 401');

    // Standalone GET /privacy serves the complete Privacy Policy page
    const privPage = await fetch(`http://localhost:${APP_PORT}/privacy`);
    assert.equal(privPage.status, 200, 'GET /privacy must return HTTP 200');
    const privBody = await privPage.text();
    assert.ok(privBody.includes('DeetWiz™ Privacy Policy') && privBody.includes('AES-256-GCM'), '/privacy must serve the full Privacy Policy HTML');

    // Missing static .js asset must return 404 (never 200 index.html SPA fallback)
    const missingJs = await fetch(`http://localhost:${APP_PORT}/js/does-not-exist-v145.js`);
    assert.equal(missingJs.status, 404, 'Missing .js file must return HTTP 404, not 200 index.html');
  } finally {
    try { mockProc.kill(); } catch { }
    try { appProc.kill(); } catch { }
    await new Promise(r => setTimeout(r, 150));
    fs.rmSync(tmpDataDir, { recursive: true, force: true });
  }
});
t('GPA.buildTrajectory() computes clickable semester progression & adaptive hypothetical trajectory to 12th S2', () => {
  Store.startFreshForAccount('traj-test-10', 'traj10', 'tok-traj');
  Store.s.profile = { ...Store.s.profile, name: 'Maya Patel', firstName: 'Maya', schoolName: 'Emerson High School', grade: 10, gradYear: 2029, onboarded: true };
  Store.s.transcript = [
    { id: 'ms1', year: '2024-2025', gradeLevel: 8, name: 'Algebra I Advanced', tier: 2, s1: 94, s2: 96, credits: 0.5, totalCredits: 1, subject: 'math', status: 'done' },
    { id: 'g9a', year: '2025-2026', gradeLevel: 9, name: 'Biology Advanced', tier: 2, s1: 93, s2: 95, credits: 0.5, totalCredits: 1, subject: 'science', status: 'done' },
    { id: 'g9b', year: '2025-2026', gradeLevel: 9, name: 'AP Human Geography', tier: 3, s1: 92, s2: 94, credits: 0.5, totalCredits: 1, subject: 'social', status: 'done' },
  ];
  Store.s.classes = [
    { id: 'h1', code: 'SCI12500Y', name: 'AP Chemistry', period: 1, tier: 3, credits: 0.5, totalCredits: 1, subject: 'science', q: { q1: { average: 95 }, q2: { average: 95 } }, rc: { q1: 95, q2: 95, s1: 95 } },
    { id: 'h2', code: 'MTH12200Y', name: 'Algebra II Advanced', period: 2, tier: 2, credits: 0.5, totalCredits: 1, subject: 'math', q: { q1: { average: 94 }, q2: { average: 96 } }, rc: { q1: 94, q2: 96, s1: 95 } },
    { id: 'h3', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', period: 3, tier: 1, credits: 0.5, totalCredits: 1, subject: 'tech', q: { q1: { average: 99 }, q2: { average: 99 } }, rc: { q1: 99, q2: 99, s1: 99 } },
  ];
  const cur = ctx.App.currentAsCourses({ useWhatIf: false });
  const done = Store.s.transcript.filter(t => t.status !== 'planned');
  const tCur = GPA.buildTrajectory(done, cur, { gradYear: 2029, profile: Store.s.profile, includeCurrent: true, currentSem: 's1', paceMode: 'current' });
  const tBoost = GPA.buildTrajectory(done, cur, { gradYear: 2029, profile: Store.s.profile, includeCurrent: true, currentSem: 's1', paceMode: 'boost' });
  const tHigh = GPA.buildTrajectory(done, cur, { gradYear: 2029, profile: Store.s.profile, includeCurrent: true, currentSem: 's1', paceMode: 'high95' });

  assert.equal(tCur.currentGrade, 10);
  assert.ok(tCur.actualCount >= 4, `Expected MS + 9th S1 + 9th S2 + 10th S1 (>=4 actual pts), got ${tCur.actualCount}`);
  assert.equal(tCur.projectedCount, 5, '10th S1 should project 5 remaining semesters (10th S2..12th S2)');
  assert.equal(tCur.points[tCur.points.length - 1].shortLabel, '12th S2');
  assert.ok(tCur.points.every(p => p.cumWeighted >= 2.0 && p.cumWeighted <= 6.0));
  assert.ok(tBoost.projectedFinal > tCur.projectedFinal, 'Boost pace mode must project higher 12th S2 GPA than current pace');
  assert.ok(tHigh.projectedFinal >= tCur.projectedFinal - 0.5);

  // GPA overview stays barebones; Rank tab opens Hypothetical Rank cleanly (and aliases #/gpa/forecast -> rank)!
  const ovHtml = Views.gpa.render(['overview']);
  assert.ok(!ovHtml.includes('id="trajChartBox"') && !ovHtml.includes('id="cohortRankCard"'), 'GPA overview must stay barebones without chart or standing wall');
  assert.ok(ovHtml.includes('data-t="rank"') && ovHtml.includes('>Rank<'), 'GPA tab bar must label tab "Rank"');
  const fcHtml = Views.gpa.render(['rank']);
  assert.ok(fcHtml.includes('Hypothetical Rank') && fcHtml.includes('id="trajChartBox"') && fcHtml.includes('id="trajInspector"') && fcHtml.includes('data-a="pace"'));
  assert.ok(fcHtml.includes('id="cohortRankCard"') && fcHtml.includes('ico-wand') && fcHtml.includes('Steady') && fcHtml.includes('+APs') && fcHtml.includes('95+'));
  // Backward-compatible #/gpa/forecast route alias still opens Hypothetical Rank cleanly
  const fcAlias = Views.gpa.render(['forecast']);
  assert.ok(fcAlias.includes('Hypothetical Rank') && fcAlias.includes('id="trajChartBox"'));
  // Grades tab renders T1, T2, and T3 badges cleanly for high school classes
  const gradesHtml = Views.grades.render([]);
  assert.ok(gradesHtml.includes('tier-mini t1">T1<') && gradesHtml.includes('tier-mini t2">T2<') && gradesHtml.includes('tier-mini t3">T3<'), 'Grades tab must show T1, T2, and T3 badges');
  // Courses Taken tab exposes 1-tap Add CBE inside Courses (not cluttering top GPA card)
  assert.ok(!ovHtml.includes('data-a="addCbe"'), 'Top GPA card stays clean without duplicate CBE button');
  const cbeTabHtml = Views.gpa.render(['courses']);
  assert.ok(cbeTabHtml.includes('Courses Taken') && cbeTabHtml.includes('data-a="addCbe"') && cbeTabHtml.includes('Add CBE'));
  assert.ok(cbeTabHtml.includes('tx-row') && !cbeTabHtml.includes('<table'), 'GPA Courses Taken must use zero-horizontal-scroll .tx-row cards instead of wide horizontal tables');
  Store.removeAccount('traj-test-10');

  // Official 576-course Frisco ISD Course Catalog (2024-28): Outdoor Rec -> PE, 0.5 cr Health/Speech, exact PLTW/CS3/Multivar tiers & PE/Tech waivers!
  assert.ok(ctx.FISD.OFFICIAL_LIST.length >= 500, `Expected 500+ official FISD courses, got ${ctx.FISD.OFFICIAL_LIST.length}`);
  const outRec = ctx.FISD.guessCourse('Lifetime Recreation Outdoor YR', 'PELR1001Y');
  assert.equal(outRec.subject, 'pe', 'Lifetime Recreation Outdoor YR (PELR1001Y) must map to PE');
  assert.equal(outRec.tier, 1);
  assert.equal(outRec.totalCredits, 1);
  assert.equal(ctx.FISD.guessCourse('Outdoor Recreation').subject, 'pe', '"Outdoor Recreation" must map to PE');
  assert.equal(ctx.FISD.guessCourse('Health', 'HPE45100').subject, 'health');
  assert.equal(ctx.FISD.guessCourse('Health', 'HPE45100').totalCredits, 0.5, 'Health is a 0.5-credit semester course');
  assert.equal(ctx.FISD.guessCourse('Professional Communication', 'ELA25500').subject, 'speech');
  assert.equal(ctx.FISD.guessCourse('Professional Communication', 'ELA25500').totalCredits, 0.5);
  assert.equal(ctx.FISD.guessCourse('Floral Design 1', 'CATE01800Y').subject, 'finearts');
  assert.equal(ctx.FISD.guessCourse('Dance 1 YR', 'FNA51101Y').peWaiverEligible, true);
  assert.equal(ctx.FISD.guessCourse('Band Master', 'FNA25101').peWaiverEligible, true);
  assert.equal(ctx.FISD.guessCourse('PLTW Dig Electronics YR@CTEC', 'CATE03744Y').tier, 2);
  assert.equal(ctx.FISD.guessCourse('PLTW Civil Engr Arch YR@CTEC', 'CATE03747Y').tier, 2);
  assert.equal(ctx.FISD.guessCourse('Computer Sci 3 Adv YR', 'TEC22200Y').tier, 3);
  assert.equal(ctx.FISD.guessCourse('Multivariable Calculus', 'MTH38100Y').tier, 3);
  assert.equal(ctx.FISD.guessCourse('Rehabilitation Aide', 'COL04200Y').passfail, false, '2-credit CTE Rehabilitation Aide must NOT be marked passfail');
  assert.equal(ctx.FISD.guessCourse('Rehabilitation Aide', 'COL04200Y').totalCredits, 2);
  // Real-world Health / Speech / Tech HAC title variations must NEVER fall into Elective!
  assert.equal(ctx.FISD.guessCourse('MS Health').subject, 'health');
  assert.equal(ctx.FISD.guessCourse('8th Grade Health').subject, 'health');
  assert.equal(ctx.FISD.guessCourse('HS Health').subject, 'health');
  assert.equal(ctx.FISD.guessCourse('Health & Wellness').subject, 'health');
  assert.equal(ctx.FISD.guessCourse('Online Health').subject, 'health');
  assert.equal(ctx.FISD.guessCourse('Communication Applications').subject, 'speech');
  assert.equal(ctx.FISD.guessCourse('BIM I').subject, 'tech');

  // Regression: MS HS-credit courses MUST keep BOTH s1 AND s2 so Hypothetical Rank "Now" GPA matches exact Weighted GPA (e.g., 5.013 === 5.013, NOT 4.992!)
  const msCourses = [
    { id: 'ms-alg', year: '2025-2026', gradeLevel: 8, code: 'MTH11200Y', name: 'Algebra I Advanced', s1: 96, s2: 98, credits: 0.5, tier: 2 },
    { id: 'ms-geo', year: '2025-2026', gradeLevel: 8, code: 'MTH21200Y', name: 'Geometry Advanced', s1: 95, s2: 97, credits: 0.5, tier: 2 },
    { id: 'ms-sp1', year: '2025-2026', gradeLevel: 8, code: 'FLG21100HY', name: 'Spanish I', s1: 96, s2: 98, credits: 0.5, tier: 1 },
    { id: 'ms-hlt', year: '2025-2026', gradeLevel: 8, code: 'HPE45100', name: 'Health Education', s1: 98, s2: null, credits: 0.5, tier: 1 },
  ];
  const hs9Cur = [
    { id: 'c1', code: 'ELA11500Y', name: 'GT Humanities I', s1: 96, s2: null, credits: 0.5, tier: 2 },
    { id: 'c2', code: 'MTH12200Y', name: 'Algebra II Advanced', s1: 97, s2: null, credits: 0.5, tier: 2 },
    { id: 'c3', code: 'SCI11200Y', name: 'Biology Advanced', s1: 96, s2: null, credits: 0.5, tier: 2 },
    { id: 'c4', code: 'SST11500Y', name: 'AP Human Geography', s1: 94, s2: null, credits: 0.5, tier: 3 },
    { id: 'c5', code: 'TEC21200Y', name: 'Computer Science I Advanced', s1: 98, s2: null, credits: 0.5, tier: 2 },
    { id: 'c6', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', s1: 99, s2: null, credits: 0.5, tier: 1 },
    { id: 'c7', code: 'TEC22400Y', name: '3D Modeling & Animation', s1: 98, s2: null, credits: 0.5, tier: 1 },
    { id: 'c8', code: 'CATE11210Y', name: 'Survey of Business Marketing', s1: 97, s2: null, credits: 0.5, tier: 1 },
  ];
  const exactCalc = GPA.calc([...msCourses, ...hs9Cur], 2030);
  const exactTraj = GPA.buildTrajectory(msCourses, hs9Cur, { gradYear: 2030, grade: 9, profile: { grade: 9, gradYear: 2030 }, includeCurrent: true, currentSem: 's1', now: new Date('2026-12-31T18:00:00Z') });
  const nowPt = exactTraj.points.find(p => p.isLatestActual);
  assert.equal(nowPt.shortLabel, '9th S1');
  assert.equal(Math.round(nowPt.cumWeighted * 1000), Math.round(exactCalc.weighted * 1000), `Hypothetical Rank Now GPA (${nowPt.cumWeighted}) MUST match exact Weighted GPA (${exactCalc.weighted})!`);

  // Deterministic Hypothetical Rank stability: client GPA.estimateRank matches server identically & small random peer fluctuations (<25 peers) NEVER change rank!
  const cliRank = GPA.estimateRank({ gpa: 5.013, projectedGpa: 5.20, schoolName: 'Emerson High School', grade: 9 });
  const srvRank0 = srv.computeCohortRankEstimate({ gpa: 5.013, projectedGpa: 5.20, schoolName: 'Emerson High School', grade: 9, peerGpas: [] });
  const srvRank5 = srv.computeCohortRankEstimate({ gpa: 5.013, projectedGpa: 5.20, schoolName: 'Emerson High School', grade: 9, peerGpas: [5.5, 5.4, 5.3, 5.2, 5.1] });
  assert.equal(cliRank.estimatedRank, srvRank0.estimatedRank, 'Client deterministic rank must match server rank identically');
  assert.equal(srvRank5.estimatedRank, srvRank0.estimatedRank, 'Small biased peer samples (<25) must NOT make rank jump randomly across restarts');
  assert.equal(cliRank.topPct, srvRank0.topPct);

  // Official 2026-27 FISD Calendar date-aware S1 vs S2 resolution: Dec 31 (Winter Break) MUST stay S1/Q2 even if HAC dropdown flipped to empty Q3!
  const dec31 = new Date('2026-12-31T18:00:00Z');
  const jan06 = new Date('2027-01-06T18:00:00Z');
  assert.equal(ctx.FISD.calendarPeriod(dec31).semester, 's1');
  assert.equal(ctx.FISD.calendarPeriod(dec31).quarter, 'q2');
  assert.equal(ctx.FISD.calendarPeriod(dec31).s2Started, false);
  assert.equal(ctx.FISD.calendarPeriod(jan06).semester, 's2');
  assert.equal(ctx.FISD.calendarPeriod(jan06).quarter, 'q3');
  Store.startFreshForAccount('date-sem-test', '556677', 'tok-ds');
  Store.s.hac.currentQuarter = 'q3'; // HAC flipped dropdown during Winter Break with empty Q3!
  Store.s.classes = [{ id: 'c-bio', code: 'SCI11200Y', name: 'Biology Advanced', tier: 2, q: { q1: { avg: 95 }, q2: { avg: 97 }, q3: { avg: null, assignments: [] } }, rc: { q1: 95, q2: 97 } }];
  assert.equal(Book.currentQuarter(dec31), 'q2', 'Dec 31 with empty Q3 must stay on Q2 (S1) per official FISD calendar');
  assert.equal(Book.semOf(Book.currentQuarter(dec31)), 's1');
  const decTraj = GPA.buildTrajectory([], [{ id: 'c-bio', code: 'SCI11200Y', name: 'Biology Advanced', s1: 96, s2: null, tier: 2, credits: 0.5 }], { gradYear: 2030, grade: 9, profile: { grade: 9, gradYear: 2030 }, includeCurrent: true, currentSem: 's2', now: dec31 });
  assert.equal(decTraj.currentSem, 's1', 'Hypothetical Rank on Dec 31 must resolve current semester as S1 (not S2!)');
  assert.equal(decTraj.points.find(p => p.isLatestActual)?.shortLabel, '9th S1');
  Store.removeAccount('date-sem-test');

  // Regression: 9th grader with prior/current 9th courses + CBE must NEVER get duplicate 9th S1 / 9th S2 on the chart!
  const dupTraj = GPA.buildTrajectory(
    [
      { id: 'ms1', year: '2025-2026', gradeLevel: 8, name: 'Algebra I Advanced', s1: 95, s2: 96, credits: 0.5, tier: 2 },
      { id: 'cbe1', year: 'CBE (Credit by Exam)', gradeLevel: 9, name: 'Spanish II', s1: 92, s2: 92, credits: 0.5, earnedCredits: 1.0, cbe: true, passfail: true },
      { id: 'g9tx', year: '2026-2027', gradeLevel: 9, code: 'ELA11500Y', name: 'English I Advanced', s1: 94, s2: null, credits: 0.5, tier: 2 },
    ],
    [
      { id: 'cur1', code: 'ELA11500Y', name: 'English I Advanced', s1: 94, s2: null, credits: 0.5, tier: 2 },
      { id: 'cur2', code: 'SCI11200Y', name: 'Biology Advanced', s1: 96, s2: null, credits: 0.5, tier: 2 },
    ],
    { gradYear: 2030, grade: 9, profile: { grade: 9, gradYear: 2030 }, includeCurrent: true, currentSem: 's1', paceMode: 'current' }
  );
  const labels = dupTraj.points.map(p => p.shortLabel);
  assert.equal(labels.filter(l => l === '9th S1').length, 1, `9th S1 must appear ONCE, got: ${labels.join(', ')}`);
  assert.equal(labels.filter(l => l === '9th S2').length, 1, `9th S2 must appear ONCE, got: ${labels.join(', ')}`);

  // CBE credit calculation: CBE course with NO numeric grade earns full 1.0 graduation credit & 0 GPA impact!
  const cbeCalc = GPA.calc([
    { name: 'AP Human Geo', s1: 95, s2: 95, tier: 3, credits: 0.5 },
    { name: 'Spanish II (CBE)', s1: null, s2: null, cbe: true, passfail: true, earnedCredits: 1.0, credits: 0.5 },
  ], 2030);
  assert.equal(cbeCalc.weighted, 5.5, 'CBE course must NEVER dilute weighted GPA');
  assert.equal(cbeCalc.credits, 2.0, 'CBE course with no numeric grade must still award its full 1.0 earned credit');

  // Server-side CRDT mergeAccountStates: stale Desktop push MUST NEVER wipe Mobile service hours or packs!
  const mobileSaved = {
    service: [{ id: 'svc-m1', org: 'Frisco Library', activity: 'Tutoring', hours: 5, date: '2026-12-28', xello: false, updatedAt: 2000 }],
    packs: [{ id: 'pk-m1', folderId: 'f1', title: 'Cell Bio', cards: [{ id: 'c1', front: 'ATP', back: 'Energy' }], updatedAt: 2000 }],
    transcript: [{ id: 'cbe-m1', source: 'manual', name: 'Spanish I', cbe: true, passfail: true, earnedCredits: 1.0, updatedAt: 2000 }],
    deletedIds: { packs: {}, folders: {}, service: {}, events: {}, transcript: {} },
    meta: { updatedAt: 2000 },
  };
  const staleDesktopPush = {
    service: [],
    packs: [],
    transcript: [],
    deletedIds: { packs: {}, folders: {}, service: {}, events: {}, transcript: {} },
    meta: { updatedAt: 3000 },
  };
  const merged = srv.mergeAccountStates(mobileSaved, staleDesktopPush);
  assert.equal(merged.service.length, 1, 'Stale desktop save must NEVER erase mobile service hours!');
  assert.equal(merged.service[0].hours, 5);
  assert.equal(merged.packs.length, 1, 'Stale desktop save must NEVER erase mobile study packs!');
  assert.equal(merged.transcript.length, 1, 'Stale desktop save must NEVER erase mobile CBE courses!');
  // Explicit deletion tombstone MUST remove deleted service item across devices
  const afterDelete = srv.mergeAccountStates(merged, {
    ...staleDesktopPush,
    deletedIds: { packs: {}, folders: {}, service: { 'svc-m1': 4000 }, events: {}, transcript: {} },
    meta: { updatedAt: 4000 },
  });
  assert.equal(afterDelete.service.length, 0, 'Explicit service deletion tombstone must remove entry across devices');

  // Server cohort rank math adapts monotonically to GPA, FISD campus size, grade-level curve & peer pool
  assert.equal(srv.normalizeCampusKey('Emerson High School'), 'emerson');
  assert.equal(srv.normalizeCampusKey('Emerson HS'), 'emerson');
  assert.equal(srv.detectHsGrade(10, 2029), 10);
  const rHigh = srv.computeCohortRankEstimate({ gpa: 5.45, projectedGpa: 5.55, schoolName: 'Emerson High School', grade: 10, peerGpas: [5.2, 4.9, 4.7, 4.5, 4.2] });
  const rMid = srv.computeCohortRankEstimate({ gpa: 4.50, projectedGpa: 4.70, schoolName: 'Emerson High School', grade: 10, peerGpas: [5.2, 4.9, 4.7, 4.5, 4.2] });
  assert.ok(rHigh.estimatedRank < rMid.estimatedRank, 'Higher GPA must receive better estimated rank');
  assert.equal(rHigh.deetwizPeers.rank, 1, '5.45 must be #1 among provided peer GPAs');
  assert.equal(rHigh.deetwizPeers.total, 6);
  assert.equal(rHigh.quartileLabel, 'Top 10%');
  assert.ok(rHigh.top10Cutoff > 4.9 && rHigh.top10Cutoff < 5.5);

  // Campus-calibrated class sizes & grade-level FISD 6.0 adjustments
  const em9 = srv.computeCohortRankEstimate({ gpa: 5.013, projectedGpa: 5.28, schoolName: 'Emerson High School', grade: 9, peerGpas: [] });
  const em12 = srv.computeCohortRankEstimate({ gpa: 5.013, projectedGpa: null, schoolName: 'Emerson High School', grade: 12, peerGpas: [] });
  const wak10 = srv.computeCohortRankEstimate({ gpa: 5.10, projectedGpa: 5.30, schoolName: 'Wakeland High School', grade: 10, peerGpas: [] });
  const pc10 = srv.computeCohortRankEstimate({ gpa: 5.10, projectedGpa: 5.30, schoolName: 'Panther Creek High School', grade: 10, peerGpas: [] });
  assert.equal(em9.estimatedClassSize, 463, 'Emerson ~463 students/grade (UIL 2026-28)');
  assert.equal(wak10.estimatedClassSize, 561, 'Wakeland ~561 students/grade (UIL 2026-28)');
  assert.equal(pc10.estimatedClassSize, 338, 'Panther Creek ~338 students/grade (UIL 2026-28)');
  assert.ok(em9.topPct < em12.topPct, 'Same 5.013 GPA must rank higher in 9th grade than 12th grade on FISD 6.0 scale');
  assert.ok(em9.top10Cutoff < em12.top10Cutoff, '9th grade Top 10% cutoff must be lower than 12th grade cutoff');

  // 5-layer grade auto-detection: accurately detects 9th/10th/11th/12th from active FISD courses even when profile.grade is null!
  const tejasClasses = [
    { code: 'ELA11500Y', name: 'GT Humanities I / English I Advanced' },
    { code: 'MTH12200Y', name: 'Algebra II Advanced' },
    { code: 'SCI11200Y', name: 'Biology Advanced' },
    { code: 'SST11500Y', name: 'AP Human Geography' },
    { code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design' },
  ];
  assert.equal(srv.inferGradeFromCourses(tejasClasses, []), 9, 'Server must auto-detect 9th grade from English I / Bio / AP Human Geo');
  assert.equal(GPA.detectGrade({ grade: null, gradYear: null }, [], tejasClasses), 9, 'Client GPA.detectGrade must detect 9th grade when profile.grade is null');
  assert.equal(srv.inferGradeFromCourses([{ name: 'English II Advanced' }, { name: 'Chemistry Advanced' }, { name: 'AP World History' }], []), 10);
  assert.equal(srv.inferGradeFromCourses([{ name: 'AP English Language' }, { name: 'AP US History' }, { name: 'Physics' }], []), 11);
  assert.equal(srv.inferGradeFromCourses([{ name: 'AP English Literature' }, { name: 'AP US Government' }, { name: 'Macroeconomics' }], []), 12);
  assert.equal(srv.inferGradeFromCourses([], [{ year: '2025-2026', gradeLevel: 8 }]), 9, 'Only completed 8th-grade HS credit infers active 9th grade');
  assert.equal(srv.extractHacGrade({ reg: '', report: '<div><span>Grade:</span><span>09</span></div>' }), 9, 'Multi-page HAC grade extraction reads ReportCard header when Registration lacks lblGrade');

  // Complete cross-device cloud sync: saves ALL meaningful data (profile/gradeOverride/appearance/email,
  // service/badges, packs/SRS, events, reportedAbsences, hac, canvas, freezes/activity, class overrides)
  // while stripping transient junk (auth & already-seen unseenDelta flags).
  Store.startFreshForAccount('cloud-full-a', '998877', 'tok-cf');
  Store.s.profile.name = 'Phone Student';
  Store.s.profile.gradeOverride = 9;
  Store.s.profile.grade = 9;
  Store.s.profile.gradYear = 2030;
  Store.s.profile.schoolEmail = 'phone@k12.friscoisd.org';
  Store.s.profile.appearance = 'light';
  Store.s.game.freezes = 2;
  Store.s.game.activity = { '2026-12-30': 4 };
  Store.s.hac.attendance = { absences: 2, excused: 1, unexcused: 1, tardies: 0, records: [{ date: '2026-12-10', kind: 'absence', excused: false, label: 'Unexcused' }] };
  Store.s.hac.fetchedAt = '2026-12-31T12:00:00Z';
  Store.s.classes = [{ id: 'c1', key: 'ALG1', name: 'Algebra I', tier: 2, tierSet: true, hsCredit: true, teacherEmail: 't@friscoisd.org', unseenDelta: { q2: { delta: 1.2, label: 'Quiz', seen: true, sessionId: 'old' } }, updatedAt: Date.now() }];
  Store.s.service = [{ id: 'sv1', kind: 'Kindness', org: 'Library', activity: 'Book buddy', hours: 3, date: '2026-12-20', xello: true, updatedAt: Date.now() }];
  Store.s.meta = { updatedAt: Date.now() + 5000 };
  const payload = Store.cloudPayload();
  assert.equal(payload.auth, undefined, 'cloudPayload must never include auth token');
  assert.deepEqual(payload.classes[0].unseenDelta, {}, 'cloudPayload must strip already-seen transient unseenDelta junk');
  // Simulate signing in on a second device (fresh laptop) and merging cloud snapshot
  Store.startFreshForAccount('cloud-full-b', '998877', 'tok-cf2');
  Store.s.meta = { updatedAt: 1000 };
  Store.mergeFromCloud(payload);
  assert.equal(Store.s.profile.gradeOverride, 9);
  assert.equal(Store.s.profile.gradYear, 2030);
  assert.equal(Store.s.profile.appearance, 'light');
  assert.equal(Store.s.profile.schoolEmail, 'phone@k12.friscoisd.org');
  assert.equal(Store.s.game.freezes, 2);
  assert.equal(Store.s.game.activity['2026-12-30'], 4);
  assert.equal(Store.s.hac.attendance.absences, 2);
  assert.equal(Store.s.classes[0].hsCredit, true);
  assert.equal(Store.s.classes[0].teacherEmail, 't@friscoisd.org');
  assert.equal(Store.s.service.length, 1);
  assert.equal(Store.s.service[0].xello, true);
});
t('v12.18 Mobile PWA Install Bar & Guided 5s Visual Install Modal integrity', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const appSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');
  assert.ok(html.includes('id="installBar"') && html.includes('id="installBarBtn"'), 'Mobile sticky Install App bar must exist in index.html');
  assert.ok(html.includes('id="appCopyrightBar"'), 'In-app copyright bar must remain in index.html');
  assert.ok(appSrc.includes('function syncInstallBar()') && appSrc.includes("has-install-bar"), 'syncInstallBar must toggle mobile banner cleanly');
  assert.ok(!appSrc.includes('enforceWait: true'), 'Auto mobile install guide must pop up immediately without a countdown timer lock');
  assert.ok(appSrc.includes('isIOSChrome()') && appSrc.includes('Tap More (⋯)') && appSrc.includes('mock-frame'), 'Visual image directions & browser auto-detection must remain intact');
  assert.ok(!appSrc.includes("addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false })"), 'Must not attach blocking non-passive touchstart on document (degrades mobile web scroll FPS)');
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  assert.ok(cssSrc.includes('height: 100lvh;') && cssSrc.includes('-webkit-overflow-scrolling: touch;'), 'Mobile web browser GPU smoothness (100lvh fixed backdrop & smooth sheet scrolling) must stay active');
});
t('v13 App-wide SFX navigation sounds + 9th S1 summer-credit Hypothetical Rank regression', () => {
  // 1. All SFX methods exist and core.js wires global feature navigation (#nav a, #tabbar a, .quick-tile, .brand) + toggles
  for (const m of ['unlock', 'nav', 'tap', 'toggle', 'close', 'good', 'bad', 'ring']) {
    assert.equal(typeof ctx.SFX[m], 'function', `SFX.${m} must be a function`);
  }
  const coreSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'core.js'), 'utf8');
  assert.ok(coreSrc.includes('#nav a, #tabbar a, .quick-tile, .brand') && coreSrc.includes('SFX.nav()') && coreSrc.includes('SFX.toggle('), 'Global feature navigation & toggle sound effects must be wired in core.js');

  // 2. Regression: 9th grader in S1 (Dec 31) with completed summer/accelerated 9th-grade Geometry Advanced (s1 & s2)
  //    MUST show "9th S1 [Now]" (NEVER "9th S2 [Now]"!), start projections at "9th S2", and match exact GPA.calc()!
  const dec31 = new Date('2026-12-31T18:00:00Z');
  const completedWithSummer9 = [
    { id: 'ms-alg', year: '2025-2026', gradeLevel: 8, code: 'MTH11200Y', name: 'Algebra I Advanced', s1: 96, s2: 98, credits: 0.5, tier: 2 },
    { id: 'ms-sp1', year: '2025-2026', gradeLevel: 8, code: 'FLG21100HY', name: 'Spanish I', s1: 96, s2: 98, credits: 0.5, tier: 1 },
    { id: 'ms-hlt', year: '2025-2026', gradeLevel: 8, code: 'HPE45100', name: 'Health', s1: 98, s2: null, credits: 0.5, tier: 1 },
    { id: 'sum-geo', year: '2026-2027', gradeLevel: 9, code: 'MTH21200Y', name: 'Geometry Advanced', s1: 96, s2: 100, credits: 0.5, tier: 2 },
  ];
  const active9S1 = [
    { id: 'a1', code: 'ELA11500Y', name: 'GT Humanities I', s1: 96, s2: null, credits: 0.5, tier: 2 },
    { id: 'a2', code: 'MTH12200Y', name: 'Algebra II Advanced', s1: 95, s2: null, credits: 0.5, tier: 2 },
    { id: 'a3', code: 'SCI11200Y', name: 'Biology Advanced', s1: 96, s2: null, credits: 0.5, tier: 2 },
    { id: 'a4', code: 'SST11500Y', name: 'AP Human Geography', s1: 92, s2: null, credits: 0.5, tier: 3 },
    { id: 'a5', code: 'TEC21200Y', name: 'Computer Science I Advanced', s1: 99, s2: null, credits: 0.5, tier: 2 },
    { id: 'a6', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', s1: 96, s2: null, credits: 0.5, tier: 1 },
    { id: 'a7', code: 'TEC22400Y', name: '3D Modeling & Animation', s1: 99, s2: null, credits: 0.5, tier: 1 },
    { id: 'a8', code: 'CATE11210Y', name: 'Survey of Business Marketing', s1: 97, s2: null, credits: 0.5, tier: 1 },
  ];
  const calc = GPA.calc([...completedWithSummer9, ...active9S1], 2030);
  const traj = GPA.buildTrajectory(completedWithSummer9, active9S1, {
    gradYear: 2030, grade: 9, profile: { grade: 9, gradYear: 2030 }, includeCurrent: true, currentSem: 's1', now: dec31,
  });
  const actuals = traj.points.filter(p => p.isActual);
  const projs = traj.points.filter(p => p.isProjected);
  const latest = traj.points.find(p => p.isLatestActual);
  assert.equal(traj.currentSem, 's1');
  assert.equal(latest.shortLabel, '9th S1', `Latest actual MUST be 9th S1 during S1, got ${latest.shortLabel}`);
  assert.ok(!actuals.some(p => p.shortLabel === '9th S2'), 'Must NEVER spawn an actual 9th S2 point during S1!');
  assert.equal(projs[0].shortLabel, '9th S2', `First projected semester must be 9th S2, got ${projs[0]?.shortLabel}`);
  assert.equal(Math.round(latest.cumWeighted * 1000), Math.round(calc.weighted * 1000), `9th S1 cumulative GPA (${latest.cumWeighted}) must equal GPA.calc() (${calc.weighted})`);

  // 3. Non-overlapping Top 10% SVG pill renders in Forecast card
  const vgSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-grades.js'), 'utf8');
  assert.ok(vgSrc.includes('traj-top10-pill'), 'Top 10% reference label must render in non-overlapping pill');
});

t('v14.3 Past transcript course tier detection (Pre-AP, PAP, H, WHAP, APUSH, historical FISD codes, semester suffixes) & zero logo glow', () => {
  // 1. Pre-AP / PAP / Honors H / truncated AD must map to Tier 2 (never Tier 1 on-level or Tier 3 AP!)
  for (const title of ['ENGLISH 1 PAP', 'Biology PAP', 'ALG II PAP', 'CHEMISTRY PAP', 'Pre-AP English I', 'Pre-AP Biology', 'ENGLISH 2 H', 'Spanish 3 H', 'GT HUM I/ENG I AD', 'ALGEBRA 2 HONORS', 'Pre-Calculus Adv']) {
    const g = ctx.FISD.guessCourse(title, '');
    assert.equal(g.tier, 2, `Expected Tier II for "${title}", got Tier ${g.tier} (${g.ruleSource})`);
  }
  // 2. Abbreviated AP names + CS III Adv must map to Tier 3
  for (const title of ['WHAP', 'APUSH', 'APHG', 'APHUG', 'APCSA', 'APCSP', 'APES', 'AP Bio', 'AP Chem', 'AP Calc BC', 'AP Stats', 'Computer Sci 3 Adv YR']) {
    const g = ctx.FISD.guessCourse(title, '');
    assert.equal(g.tier, 3, `Expected Tier III for "${title}", got Tier ${g.tier} (${g.ruleSource})`);
  }
  // 3. Historical FISD codes & semester/section code suffixes resolve accurately even with plain generic titles
  assert.equal(ctx.FISD.guessCourse('Pre-Calculus', 'MTH34200Y').tier, 2, 'Historical MTH34200Y must map to Tier II');
  assert.equal(ctx.FISD.guessCourse('World Geography', 'SST11200A').tier, 2, 'Historical SST11200A must map to Tier II');
  assert.equal(ctx.FISD.guessCourse('English I', 'ELA112001').tier, 2, 'Semester suffix ELA112001 must map to Tier II');
  assert.equal(ctx.FISD.guessCourse('Algebra II', 'MTH12200Y1').tier, 2, 'Semester suffix MTH12200Y1 must map to Tier II');
  assert.equal(ctx.FISD.guessCourse('Algebra I', 'MTH11200HY').tier, 2, 'MS suffix MTH11200HY must map to Tier II');
  assert.equal(ctx.FISD.guessCourse('AP World History', 'SST22300.1').tier, 3, 'Dot section suffix SST22300.1 must map to Tier III');
  assert.equal(ctx.FISD.guessCourse('Statistics 2Pd S1@UNT', '').dual, true, '@UNT Dual Credit marker must detect dual credit');
  assert.equal(ctx.FISD.guessCourse('Adv Quantitative Reason YR', '').tier, 1, 'AQR must remain Tier I on-level');
  assert.equal(ctx.FISD.guessCourse('Algebra 2 YR@VL', 'VMTH12100Y').tier, 1, 'VMTH12100Y is on-level Algebra II @VL');
  // 4. Clean class names strip ugly HAC trailing YR/HS YR suffixes and preserve FISD acronyms
  assert.equal(ctx.U.cleanClassName(ctx.U.titleCase('BIOLOGY ADV YR')), 'Biology Advanced');
  assert.equal(ctx.U.cleanClassName(ctx.U.titleCase('ALGEBRA 1 ADV HS YR')), 'Algebra 1 Advanced');
  assert.equal(ctx.U.titleCase('PRE-AP BIOLOGY'), 'Pre-AP Biology');
  assert.equal(ctx.U.titleCase('WHAP'), 'WHAP');
  assert.equal(ctx.U.titleCase('ISM 1'), 'ISM 1');
  // 5. Server parseTranscript parses "Course Code" headers and optional "Level" column
  const sampleTxHtml = `<td class="sg-transcript-group"><span id="lblYearValue">2024-2025</span><span id="lblGradeValue">09</span><table id="Courses"><thead><tr><th>Course Code</th><th>Course Title</th><th>Level</th><th>Sem 1</th><th>Sem 2</th><th>Credit</th></tr></thead><tbody><tr><td>ELA11200A</td><td>ENGLISH I</td><td>ADV</td><td>95</td><td>97</td><td>1.0</td></tr></tbody></table></td>`;
  const parsed = srv.parseTranscript(sampleTxHtml);
  assert.equal(parsed.years[0].courses[0].code, 'ELA11200A');
  assert.equal(parsed.years[0].courses[0].level, 'ADV');
  // 6. Sign-In logo squircle has zero glow/box-shadow
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  assert.ok(/\.lp-emblem-sq\s*\{[^}]*box-shadow:\s*none/i.test(cssSrc), 'Sign-In app logo must have zero glow/shadow behind it');
});

t('v14.3 Perfected Hypothetical Rank (senior 12th S2, includeCurrent=false zero-skip, code dedup, pace ordering, client/server parity & SCAN recovery)', () => {
  // 1. 12th S2 senior with single semester still produces valid Rank trajectory & client/server parity
  const srCourses = [
    { id: 'sr1', year: '2026-2027', gradeLevel: 12, code: 'ELA14300Y', name: 'AP English Literature', s1: 96, s2: 97, credits: 0.5, tier: 3 },
    { id: 'sr2', year: '2026-2027', gradeLevel: 12, code: 'MTH45305Y', name: 'AP Calculus BC', s1: 95, s2: 96, credits: 0.5, tier: 3 },
  ];
  const srTraj = GPA.buildTrajectory(srCourses, [], { gradYear: 2027, grade: 12, includeCurrent: false, currentSem: 's2', allowFutureS2: true });
  assert.ok(srTraj.points.length >= 2 && srTraj.remainingSemesters === 0, '12th S2 senior must have 0 remaining semesters and >= 2 actual points');
  const srClient = GPA.estimateRank({ gpa: 5.55, projectedGpa: 5.55, schoolName: 'Wakeland High School', grade: 12 });
  const srServer = srv.computeCohortRankEstimate({ gpa: 5.55, projectedGpa: 5.55, schoolName: 'Wakeland High School', grade: 12, peerGpas: [] });
  assert.equal(srClient.estimatedRank, srServer.estimatedRank, 'Client & server rank estimates must match identically');
  assert.equal(srClient.top10Cutoff, srServer.top10Cutoff, 'Client & server Top 10% cutoffs must match identically');
  assert.equal(srClient.gapToTop10, srServer.gapToTop10, 'Client & server gapToTop10 must match identically');

  // 2. includeCurrent=false for 10th grader with completed 9th S1/S2 must start projections at 10th S1 (never skip 10th S1!)
  const done9 = [
    { id: 'd1', year: '2025-2026', gradeLevel: 9, code: 'ELA11200Y', name: 'English I Advanced', s1: 94, s2: 96, credits: 0.5, tier: 2 },
    { id: 'd2', year: '2025-2026', gradeLevel: 9, code: 'SCI11200Y', name: 'Biology Advanced', s1: 95, s2: 97, credits: 0.5, tier: 2 },
  ];
  const noCurTraj = GPA.buildTrajectory(done9, [], { gradYear: 2029, grade: 10, includeCurrent: false, currentSem: 's1' });
  const firstProj = noCurTraj.points.find(p => p.isProjected);
  assert.equal(firstProj.shortLabel, '10th S1', `First projected semester when includeCurrent=false must be 10th S1, got ${firstProj?.shortLabel}`);

  // 3. Same class with ELA11200A on transcript & ELA11200Y in active classes must deduplicate cleanly (zero double-count!)
  const txDup = [{ id: 't1', year: '2026-2027', gradeLevel: 9, code: 'ELA11200A', name: 'English I Advanced', s1: 96, s2: null, credits: 0.5, tier: 2 }];
  const curDup = [{ id: 'c1', code: 'ELA11200Y', name: 'English I Advanced', s1: 96, s2: null, credits: 0.5, tier: 2 }];
  const dupTraj = GPA.buildTrajectory(txDup, curDup, { gradYear: 2030, grade: 9, includeCurrent: true, currentSem: 's1' });
  assert.equal(dupTraj.points[0].courseCount, 1, 'ELA11200A and ELA11200Y must deduplicate to 1 course, not 2');

  // 4. All 3 pace modes are monotonic: Steady < +APs and Steady < 96+ Avg even for high-average students
  const cur9 = [
    { id: 'k1', code: 'ELA11200Y', name: 'English I Advanced', s1: 93, s2: null, credits: 0.5, tier: 2 },
    { id: 'k2', code: 'SST11500Y', name: 'AP Human Geography', s1: 94, s2: null, credits: 0.5, tier: 3 },
  ];
  const tSteady = GPA.buildTrajectory([], cur9, { gradYear: 2030, grade: 9, includeCurrent: true, currentSem: 's1', paceMode: 'current' });
  const tBoost = GPA.buildTrajectory([], cur9, { gradYear: 2030, grade: 9, includeCurrent: true, currentSem: 's1', paceMode: 'boost' });
  const tHigh = GPA.buildTrajectory([], cur9, { gradYear: 2030, grade: 9, includeCurrent: true, currentSem: 's1', paceMode: 'high95' });
  assert.ok(tBoost.projectedFinal > tSteady.projectedFinal, '+APs pace must project higher final GPA than Steady');
  assert.ok(tHigh.projectedFinal > tSteady.projectedFinal, '96+ Avg pace must project higher final GPA than Steady');

  // 5. Server /api/admin/diagnostics uses cursor-based SCAN + account archive recovery
  const srvSrc = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.ok(srvSrc.includes("['SCAN', cursor, 'MATCH', 'deetwiz:*'") && srvSrc.includes('recoveredAccts'), 'Admin diagnostics must use cursor SCAN and archive account recovery');
});
t('v14.5 5s silent post-sign-in intro (with Rank & Replay), Study Folder UX, Occasion/Birthday Ring & Sculpted Inverted-L Calendar Card', () => {
  // 1. 5-second Intro module: exact 5000ms total, includes Hypothetical Rank, silent (no Audio/speechSynthesis)
  const introSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'intro.js'), 'utf8');
  assert.ok(!/speechSynthesis|new Audio\(/i.test(introSrc), 'Intro must stay completely silent');
  const introCtx = { window: {}, localStorage: { _m: {}, getItem(k) { return this._m[k] || null; }, setItem(k, v) { this._m[k] = String(v); } }, Store: { s: { auth: { accountId: 'new-stu' }, settings: {} }, save() {} } };
  introCtx.window = introCtx;
  vm.createContext(introCtx);
  vm.runInContext(introSrc, introCtx);
  assert.equal(introCtx.Intro.TOTAL_MS, 5000, 'Intro total duration must be exact 5000ms (5 seconds)');
  assert.equal(introCtx.Intro.SCENES.length, 5, 'Intro must have 5 concise 1-second beats');
  assert.ok(introCtx.Intro.SCENES.some(s => s.id === 'rank' && /Hypothetical Rank/i.test(s.title)), 'Intro must showcase Hypothetical Rank');
  assert.equal(introCtx.Intro.shouldPlay('new-stu'), true, 'Intro must play for brand-new user');
  introCtx.Intro.markSeen('new-stu');
  assert.equal(introCtx.Intro.shouldPlay('new-stu'), false, 'Intro must NOT replay automatically after seen');

  // 2. Occasion / Birthday / Christmas / End of School engine
  const { getActiveSeason, SEASONAL_THEMES } = ctx.window;
  assert.equal(getActiveSeason(new Date('2026-12-24T18:00:00Z')).id, 'christmas', 'Dec 24 must trigger Christmas occasion');
  assert.equal(getActiveSeason(new Date('2027-05-14T18:00:00Z')).id, 'endofschool', 'FISD Last Day (May 14, 2027) must trigger End of School occasion');
  assert.equal(getActiveSeason(new Date('2026-05-24T18:00:00Z')).id, 'endofschool', 'Late May graduation week must trigger End of School occasion');
  assert.equal(getActiveSeason(new Date('2026-10-12T18:00:00Z'), 'auto', '10-12').id, 'birthday', 'Matching MM-DD birthday must override regular season automatically');
  assert.equal(getActiveSeason(new Date('2026-10-12T18:00:00Z'), 'classic', '10-12').id, 'classic', 'Explicit user override still takes precedence');
  assert.ok(SEASONAL_THEMES.christmas.confettiShape === 'snowflake' && SEASONAL_THEMES.birthday.confettiShape === 'birthday' && SEASONAL_THEMES.valentines.confettiShape === 'heart', 'Occasion confetti shapes must adapt per holiday/occasion');

  // 3. Study Folder full-width layout + 1-tap Rename/Move/Delete pack controls + Search
  const vsSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-study.js'), 'utf8');
  assert.ok(vsSrc.includes('folder-hero-top') && vsSrc.includes('folder-hero-actions') && vsSrc.includes('folderPackSearch'), 'Study folder hero must stack cleanly and support live pack filtering');
  assert.ok(vsSrc.includes('data-a="renamePack"') && vsSrc.includes('data-a="movePack"') && vsSrc.includes('data-a="delPackRow"'), 'Study folder packs must expose 1-tap Rename, Move, and Delete controls');

  // 4. Calendar Sculpted Inverted-L (┐) Attendance Card
  assert.ok(vsSrc.includes('class="att-sculpt"') && vsSrc.includes('att-sculpt-svg') && vsSrc.includes('att-sculpt-tail') && vsSrc.includes('syncSculpt('), 'Calendar attendance hero must use sculpted inverted-L vector container');

  // 5. Account Settings Replay Intro + Birthday Picker & Today interactive occasion ring
  const vmSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-more.js'), 'utf8');
  assert.ok(vmSrc.includes('data-a="replayIntro"') && vmSrc.includes('id="bdayMonth"') && vmSrc.includes('id="bdayDay"'), 'Account Settings must expose Replay Intro and Birthday Celebration picker');
  const vgSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-grades.js'), 'utf8');
  assert.ok(vgSrc.includes('data-a="ringTap"') && vgSrc.includes('Happy Birthday') && vgSrc.includes('Merry Christmas'), 'Today hero must have interactive occasion-aware Daily Summary Ring & holiday greetings');
});
t('v14.5 FISD 2026-27 calendar includes 2027-04-30 holiday & U.schoolDaysSince() skips holidays', () => {
  const { FISD_DATA } = ctx.window;
  const apr30 = (FISD_DATA.CALENDAR || []).find(ev => ev.date === '2027-04-30');
  assert.ok(apr30 && apr30.type === 'holiday', 'FISD 2026-27 calendar must include 2027-04-30 as a holiday');
  const RealDate = ctx.Date || global.Date;
  class FakeDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(2027, 4, 3, 12, 0, 0);
      else super(...args);
    }
    static now() { return new RealDate(2027, 4, 3, 12, 0, 0).getTime(); }
  }
  try {
    ctx.Date = FakeDate;
    // Thu 2027-04-29 -> Fri 2027-04-30 (holiday) -> Sat/Sun (weekend) -> Mon 2027-05-03 = 1 school day
    assert.equal(U.schoolDaysSince('2027-04-29'), 1, 'U.schoolDaysSince() must skip FISD holidays as well as weekends');
  } finally {
    ctx.Date = RealDate;
  }
});
t('v14.5 campus roster slugs, absence URLs, underscore email & campus membership', () => {
  const { FISD_DATA } = ctx.window;
  const all = [...FISD_DATA.SCHOOLS, ...FISD_DATA.MIDDLE_SCHOOLS, ...FISD_DATA.ELEMENTARY_SCHOOLS];
  assert.ok(all.length >= 70, `Expected full FISD campus roster, got ${all.length}`);
  const underscoreEmails = [];
  for (const c of all) {
    assert.ok(/^https:\/\/www\.friscoisd\.org\/o\/[a-z0-9-]+$/.test(c.url), `Campus URL must use short /o/<slug>: ${c.name} -> ${c.url}`);
    assert.ok(!/-(high-school|middle-school|elementary)$/.test(c.slug), `Campus slug must be short (not suffixed): ${c.name} -> ${c.slug}`);
    assert.equal(c.attendanceUrl, `https://www.friscoisd.org/o/${c.slug}/page/report-an-absence`, `Campus attendanceUrl must match /o/<slug>/page/report-an-absence: ${c.name}`);
    if (c.email && c.email.includes('_')) underscoreEmails.push(c.email);
  }
  assert.deepEqual(underscoreEmails, ['FHS_Attendance@friscoisd.org'], 'Only FHS_Attendance@friscoisd.org should contain an underscore');
  const names = all.map(c => c.name);
  for (const required of ['Scott Elementary', 'Minett Elementary', 'Wortham Intermediate School', 'Bright Academy']) {
    assert.ok(names.includes(required), `Missing required campus: ${required}`);
  }
  assert.ok(FISD_DATA.getCampusInfo('Frisco Flex') && /\/o\/flex/.test(FISD_DATA.getCampusInfo('Frisco Flex').url), 'Frisco Flex must be present in campus directory');
  assert.ok(!names.some(nm => /staley/i.test(nm)), 'Closed Staley campus must not be in campus roster');
});
t('v14.5 course classifications (Multivariable Calc Tier 3, CS/Esports tech) & ACT TSI exemption', () => {
  const { FISD_DATA } = ctx.window;
  assert.equal(FISD_DATA.guessCourse('Multivariable Calculus').tier, 3, 'Multivariable Calculus must be Tier 3');
  for (const nm of ['AP Computer Science Principles', 'Computer Science III Advanced', 'Introduction to Esports']) {
    assert.equal(FISD_DATA.guessCourse(nm).subject, 'tech', `${nm} must classify as tech`);
  }
  const tsiFaq = (FISD_DATA.FAQ || []).find(f => /TSI/i.test(f.q || ''));
  assert.ok(tsiFaq && /\b22\+?\s*Math/i.test(tsiFaq.a) && /\b40\+?\s*combined\s*English\s*\+\s*Reading/i.test(tsiFaq.a), 'ACT TSI exemption FAQ must mention 22 Math and 40 combined English + Reading');
});
t('v14.5 security helpers: U.safeHref() blocks dangerous schemes & deepMerge() ignores __proto__', () => {
  assert.equal(U.safeHref('javascript:alert(1)'), '');
  assert.equal(U.safeHref('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(U.safeHref('https://www.friscoisd.org'), 'https://www.friscoisd.org/');
  assert.equal(U.safeHref('http://example.com'), 'http://example.com/');
  assert.equal(U.safeHref('/privacy'), '/privacy');
  assert.equal(U.safeHref('#/grades'), '#/grades');
  const prevPolluted = ({}).polluted;
  const savedSnap = Store.exportJSON();
  try {
    Store.importJSON('{"__proto__":{"polluted":"yes"},"profile":{"name":"Safe User"}}');
    assert.equal(({}).polluted, prevPolluted, 'deepMerge() must ignore __proto__ and never pollute Object.prototype');
    assert.equal(Store.s.profile.name, 'Safe User');
  } finally {
    delete Object.prototype.polluted;
    Store.importJSON(savedSnap);
  }
});
t('v14.5 cloud sync: deletedCardIds prevents resurrection, srsResetAt clears old SRS, xello:false stays false when newer', () => {
  // 1. Client Store.mergeFromCloud
  Store.startFreshForAccount('sync-v145-test', 'syncv145', 'tok-sync145');
  try {
    Store.s.packs = [{
      id: 'pk-sync-1', title: 'Bio Pack', folderId: 'f1', updatedAt: 5000, srsResetAt: 5000,
      deletedCardIds: { 'card-del': 5000 },
      cards: [{ id: 'card-keep', front: 'ATP', back: 'Energy', srs: { reps: 0, interval: 0, ease: 2.5, due: 0, last: 0 } }],
    }];
    Store.s.service = [{ id: 'svc-x1', hours: 4, xello: false, updatedAt: 5000 }];
    Store.mergeFromCloud({
      packs: [{
        id: 'pk-sync-1', title: 'Bio Pack', folderId: 'f1', updatedAt: 3000,
        cards: [
          { id: 'card-del', front: 'Deleted', back: 'Should not return' },
          { id: 'card-keep', front: 'ATP', back: 'Energy', srs: { reps: 5, interval: 14, ease: 2.6, due: 999999999, last: 2000 } },
        ],
      }],
      service: [{ id: 'svc-x1', hours: 4, xello: true, xelloAt: 2000, updatedAt: 2000 }],
    });
    const mergedPk = Store.s.packs.find(p => p.id === 'pk-sync-1');
    assert.ok(mergedPk && !mergedPk.cards.some(c => c.id === 'card-del'), 'Client sync deletedCardIds must prevent deleted card resurrection');
    const keepCard = mergedPk.cards.find(c => c.id === 'card-keep');
    assert.ok(keepCard && (!keepCard.srs || !keepCard.srs.reps), 'Client sync srsResetAt must clear stale SRS progress');
    const svc = Store.s.service.find(x => x.id === 'svc-x1');
    assert.equal(svc?.xello, false, 'Client sync must not resurrect xello:true over a newer xello:false');
  } finally {
    Store.removeAccount('sync-v145-test');
  }

  // 2. Server srv.mergeAccountStates
  const merged = srv.mergeAccountStates(
    {
      packs: [{
        id: 'pk-sync-1', title: 'Bio Pack', updatedAt: 3000,
        cards: [
          { id: 'card-del', front: 'Deleted', back: 'Should not return' },
          { id: 'card-keep', front: 'ATP', back: 'Energy', srs: { reps: 5, interval: 14, ease: 2.6, due: 999999999, last: 2000 } },
        ],
      }],
      service: [{ id: 'svc-x1', hours: 4, xello: true, xelloAt: 2000, updatedAt: 2000 }],
    },
    {
      packs: [{
        id: 'pk-sync-1', title: 'Bio Pack', updatedAt: 5000, srsResetAt: 5000,
        deletedCardIds: { 'card-del': 5000 },
        cards: [{ id: 'card-keep', front: 'ATP', back: 'Energy', srs: { reps: 0, interval: 0, ease: 2.5, due: 0, last: 0 } }],
      }],
      service: [{ id: 'svc-x1', hours: 4, xello: false, updatedAt: 5000 }],
    }
  );
  const srvPk = merged.packs.find(p => p.id === 'pk-sync-1');
  assert.ok(srvPk && !srvPk.cards.some(c => c.id === 'card-del'), 'Server sync deletedCardIds must prevent deleted card resurrection');
  const srvKeep = srvPk.cards.find(c => c.id === 'card-keep');
  assert.ok(srvKeep && (!srvKeep.srs || !srvKeep.srs.reps), 'Server sync srsResetAt must clear stale SRS progress');
  assert.equal(merged.service.find(x => x.id === 'svc-x1')?.xello, false, 'Server sync must not resurrect xello:true over a newer xello:false');
});
t('v14.6 extractAccountWeightedGpa recomputes from state (not frozen meta) & includes S2 (q3/q4)', () => {
  const s1Only = {
    meta: { weightedGpa: 3.111 },
    state: {
      profile: { grade: 10, gradYear: 2029 },
      transcript: [],
      classes: [
        { code: 'SCI12500Y', name: 'AP Chemistry', tier: 3, credits: 0.5, q: { q1: { avg: 90 }, q2: { avg: 90 } } },
      ],
    },
  };
  assert.equal(srv.extractAccountWeightedGpa(s1Only), 5.0, 'Must recompute from state instead of freezing on stale meta.weightedGpa');
  const withS2 = {
    meta: { weightedGpa: 3.111 },
    state: {
      profile: { grade: 10, gradYear: 2029 },
      transcript: [],
      classes: [
        { code: 'SCI12500Y', name: 'AP Chemistry', tier: 3, credits: 0.5, q: { q1: { avg: 90 }, q2: { avg: 90 }, q3: { avg: 100 }, q4: { avg: 100 } } },
      ],
    },
  };
  assert.equal(srv.extractAccountWeightedGpa(withS2), 5.5, 'Must include S2 (q3/q4) alongside S1 in weighted GPA');
});
t('v14.6 GPA.CAMPUSES parity with server FISD_CAMPUS_PROFILES, PHMS campus resolution & ILA class casing', () => {
  const srvKeys = Object.keys(srv.FISD_CAMPUS_PROFILES).sort();
  const cliKeys = Object.keys(GPA.CAMPUSES).sort();
  assert.equal(srvKeys.length, 12, 'Expected all 12 FISD high school campuses');
  assert.deepEqual(cliKeys, srvKeys, 'GPA.CAMPUSES keys must match server FISD_CAMPUS_PROFILES');
  for (const k of srvKeys) {
    assert.equal(GPA.CAMPUSES[k].size, srv.FISD_CAMPUS_PROFILES[k].size, `Campus size mismatch for ${k}`);
    assert.equal(GPA.CAMPUSES[k].name, srv.FISD_CAMPUS_PROFILES[k].name, `Campus name mismatch for ${k}`);
  }

  const { FISD_DATA } = ctx.window;
  const phms = FISD_DATA.getCampusInfo('Pioneer Heritage Middle School');
  assert.equal(phms.code, 'PHMS', 'Pioneer Heritage Middle School must resolve to PHMS, not Heritage HS');
  assert.equal(phms.email, 'PioneerAttendance@friscoisd.org');
  assert.equal(phms.level, 'middle');
  assert.equal(FISD_DATA.schoolByName('Pioneer Heritage Middle School')?.code, 'PHMS');
  assert.equal(FISD_DATA.getCampusInfo('Heritage High School').code, 'HHS');

  assert.equal(U.cleanClassName(U.titleCase('ILA 7 ADVANCED')), 'ILA 7 Advanced');
  assert.equal(U.cleanClassName(U.titleCase('ILA 7 ADV')), 'ILA 7 Advanced');
});
t('v14.6 Book.asgKeys disambiguates duplicate (date, name) assignments & mergeAccountStates clears gradeOverride/cbe and merges birthday', () => {
  const dupAsgs = [
    { date: '2026-10-15', name: 'Daily Practice', category: 'Minor', score: 80, total: 100 },
    { date: '2026-10-15', name: 'Daily Practice', category: 'Minor', score: 100, total: 100 },
    { date: '2026-10-15', name: 'Daily Practice', category: 'Minor', score: 90, total: 100 },
  ];
  assert.equal(typeof Book.asgKeys, 'function', 'Book.asgKeys must be exported');
  const keys = Book.asgKeys(dupAsgs);
  assert.equal(keys.length, 3);
  assert.equal(new Set(keys).size, 3, 'Duplicate (date, name) assignments must produce unique keys');
  assert.equal(keys[0], '2026-10-15|Daily Practice', 'First occurrence must keep backward-compatible key');
  const ov = Book.withOverlay(
    { categories: [{ name: 'Minor', weight: 100 }], assignments: dupAsgs },
    { added: [], edits: { [keys[1]]: 60 }, dropped: { [keys[2]]: true } }
  );
  assert.equal(ov.assignments[0].score, 80);
  assert.equal(ov.assignments[0].dropped, false);
  assert.equal(ov.assignments[1].score, 60);
  assert.equal(ov.assignments[1].edited, true);
  assert.equal(ov.assignments[2].dropped, true);

  // mergeAccountStates: gradeOverride: null clearing & profile.birthday sync
  const clearedInc = srv.mergeAccountStates(
    { profile: { grade: 11, gradeOverride: 11, gradYear: 2028, birthday: '04-15' }, meta: { updatedAt: 1000 } },
    { profile: { grade: 10, gradeOverride: null, gradYear: 2029 }, meta: { updatedAt: 2000 } }
  );
  assert.ok(!clearedInc.profile.gradeOverride, 'Newer incoming gradeOverride: null must clear existing gradeOverride');
  assert.equal(clearedInc.profile.birthday, '04-15', 'Existing profile.birthday must be preserved when incoming omits it');

  const clearedExt = srv.mergeAccountStates(
    { profile: { grade: 10, gradeOverride: null, gradYear: 2029, birthday: '05-20' }, meta: { updatedAt: 3000 } },
    { profile: { grade: 11, gradeOverride: 11, gradYear: 2028, birthday: '04-15' }, meta: { updatedAt: 2000 } }
  );
  assert.ok(!clearedExt.profile.gradeOverride, 'Newer existing gradeOverride: null must clear stale incoming gradeOverride');
  assert.equal(clearedExt.profile.birthday, '05-20', 'Newer existing profile.birthday must win over stale incoming birthday');

  // mergeAccountStates: cbe: false resets passfail: false on HAC transcript
  const cbeCleared = srv.mergeAccountStates(
    { transcript: [{ code: 'FLG21100Y', year: '2025-2026', name: 'Spanish I', cbe: false, passfail: false, updatedAt: 5000 }], meta: { updatedAt: 5000 } },
    { transcript: [{ code: 'FLG21100Y', year: '2025-2026', name: 'Spanish I', cbe: true, passfail: true, updatedAt: 2000 }], meta: { updatedAt: 2000 } }
  );
  const tx = cbeCleared.transcript.find(x => x.code === 'FLG21100Y');
  assert.ok(tx, 'Expected merged HAC transcript item');
  assert.equal(tx.cbe, false, 'Newer cbe: false must win over stale cbe: true');
  assert.equal(tx.passfail, false, 'Unmarking CBE (cbe: false) must reset passfail to false');
});
t('v14.6 UI.close(false) invokes onClose callback cleanly without double-firing', () => {
  let modalEl = null;
  const bodyClasses = new Set();
  const makeEl = () => {
    const el = {
      id: '', className: '', innerHTML: '', style: {}, isConnected: false, hidden: false,
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      setAttribute() {}, removeAttribute() {}, addEventListener() {}, focus() {},
      querySelector: () => makeEl(), querySelectorAll: () => [],
      remove() { el.isConnected = false; if (modalEl === el) modalEl = null; },
    };
    return el;
  };
  const uiCtx = {
    window: {}, URL, structuredClone, console,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    requestAnimationFrame: fn => fn(0),
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    matchMedia: () => ({ matches: true }),
    document: {
      activeElement: null,
      body: {
        appendChild(el) { if (el.id === 'modal') modalEl = el; el.isConnected = true; return el; },
        classList: {
          add: c => bodyClasses.add(c),
          remove: c => bodyClasses.delete(c),
          contains: c => bodyClasses.has(c),
        },
      },
      getElementById: id => (id === 'modal' && modalEl && modalEl.id === 'modal' ? modalEl : null),
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => makeEl(),
      addEventListener() {}, removeEventListener() {},
      contains: () => false,
    },
  };
  uiCtx.window = uiCtx;
  vm.createContext(uiCtx);
  for (const f of ['fisd-catalog.js', 'data.js', 'core.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), uiCtx);
  }
  let closedCount = 0;
  uiCtx.UI.modal('<p>Confirm action</p>', { onClose: () => { closedCount++; } });
  assert.ok(bodyClasses.has('modal-open'), 'Modal open should add body.modal-open');
  assert.equal(uiCtx.UI.close(false), true);
  assert.equal(closedCount, 1, 'UI.close(false) must invoke onClose callback once');
  assert.equal(uiCtx.UI.close(false), true);
  assert.equal(closedCount, 1, 'Repeated UI.close(false) must not double-fire onClose');
  let forcedCount = 0;
  uiCtx.UI.modal('<p>Forced</p>', { onClose: () => { forcedCount++; } });
  assert.equal(uiCtx.UI.close(true), true);
  assert.equal(forcedCount, 0, 'UI.close(true) forced close must not invoke onClose');
});
t('v14.7 Service maintenance sticky note (till Jan 6), 1-button -> 3-button Study creator, zero folder creator & Calendar wizardry cutout', () => {
  // 1. Service maintenance sticky note appears with natural tape & Jan 6 message (active strictly through Jan 5 11:59 PM CST)
  const vmSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-more.js'), 'utf8');
  assert.ok(vmSrc.includes('maintenanceSticky()') && vmSrc.includes('svc-sticky') && vmSrc.includes('svc-sticky-tape') && /under maintenance till January 6th/i.test(vmSrc) && vmSrc.includes('2027-01-05'), 'Service sticky note must show maintenance notice active through Jan 5 11:59 PM CST');
  const moreCtx = { window: {}, Intl, Date, FISD: ctx.FISD, U: ctx.U, Store: ctx.Store, UI: ctx.UI, Ico: ctx.Ico, SFX: ctx.SFX, Game: ctx.Game, Notif: ctx.Notif, App: ctx.App };
  moreCtx.window = moreCtx;
  vm.createContext(moreCtx);
  vm.runInContext(vmSrc, moreCtx);
  assert.equal(moreCtx.Views.service.isUnderMaintenance(new Date('2027-01-06T05:59:00Z')), true, 'Jan 5 11:59 PM CST (Jan 6 05:59 UTC) must still be under maintenance');
  assert.equal(moreCtx.Views.service.isUnderMaintenance(new Date('2027-01-06T06:00:00Z')), false, 'Jan 6 12:00 AM CST (Jan 6 06:00 UTC) must automatically unlock Service');

  // 2. Study Creator starts as single Create Study Pack button, expands into YouTube / File Drop / Notes buttons, and is REMOVED from folderView
  Views.study.Creator.open = false;
  Views.study.Creator.mode = null;
  const hubCreator = Views.study.Creator.html();
  assert.ok(hubCreator.includes('id="openCreator"') && hubCreator.includes('Create Study Pack'), 'Study Creator must render 1-tap Create Study Pack trigger');
  assert.ok(hubCreator.includes('id="creatorPanel" hidden') && hubCreator.includes('id="creatorBody" hidden'), 'Creator 3-button picker and input body must stay collapsed until clicked');
  assert.ok(hubCreator.includes('data-tab="youtube"') && hubCreator.includes('data-tab="file"') && hubCreator.includes('data-tab="text"'), 'Creator must expose YouTube, File Drop, and Notes buttons');
  const f = ctx.App.ensureFolder('english');
  const folderHtml = Views.study.folderView(f.id);
  assert.ok(!folderHtml.includes('id="creator"') && !folderHtml.includes('id="openCreator"'), 'Study folders must NOT render the Study Pack creator');

  // 3. Calendar inverted-L open cutout alcove includes transparent wizardry wand & sparkle background SVG
  const calHtml = Views.calendar.render([]);
  assert.ok(calHtml.includes('class="att-wiz-alcove"') && calHtml.includes('class="att-wiz-svg"') && calHtml.includes('att-wiz-wand'), 'Calendar inverted-L open background pocket must render wizardry wand & sparkles');
});
t('v14.8 Bigger Study Creator + no ready-to-study banner + compact 2-col folders, ~55% Service sticky overlay, interactive Calendar wand & tight bottom spacing', () => {
  // 1. Study Hub removes ready-to-study review-bar and renders prominent hero Create Study Pack + compact folder cards
  const hubHtml = Views.study.hub();
  assert.ok(!hubHtml.includes('review-bar'), 'Study Hub must remove the ready-to-study review-bar');
  assert.ok(hubHtml.includes('creator-launch-title') && hubHtml.includes('folder-card-top'), 'Study Hub must render prominent Create Study Pack hero and compact folder cards');

  // 2. Service big sticky note overlay covers upper Service stage cleanly
  const vmSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-more.js'), 'utf8');
  assert.ok(vmSrc.includes('svc-maint-stage') && vmSrc.includes('svc-sticky-big') && vmSrc.includes('Under maintenance till January 6th'), 'Service must render large overlaid sticky note till January 6th');

  // 3. Calendar wizardry cutout is interactive (button with data-a="castCalSpell" & floating spell whisper)
  const calHtml = Views.calendar.render([]);
  assert.ok(calHtml.includes('data-a="castCalSpell"') && calHtml.includes('id="attWizSpell"'), 'Calendar cutout wand must be interactive with castCalSpell action');
});
t('v14.18 Clean What-If (no playground), 0%-weight guard, keyboard tabbar hide, Elementary exempt from sticky note & Today Hero gradient only', () => {
  // 1. RubberBand engine provides smooth logarithmic damping
  assert.ok(ctx.window.RubberBand && typeof ctx.window.RubberBand.damp === 'function', 'window.RubberBand.damp must be defined');
  const d1 = ctx.window.RubberBand.damp(40, 60, 165);
  const d2 = ctx.window.RubberBand.damp(200, 60, 165);
  const dNeg = ctx.window.RubberBand.damp(-40, 60, 165);
  assert.ok(d1 > 0 && d2 > d1 && d2 < 60 && Math.abs(dNeg + d1) < 0.001, 'RubberBand.damp must be odd, monotonic, and asymptotically bounded');

  // 2. GPA Semesters view has ZERO formula/equation/Q1-Q2/pts clutter and includes Sem 1 / Sem 2 interactive switcher
  const prevClasses = ctx.Store.s.classes;
  ctx.Store.s.profile.schoolLevel = 'high';
  ctx.Store.s.profile.grade = 10;
  ctx.Store.s.profile.gradYear = 2029;
    ctx.Store.s.classes = [
    { id: 'c1', name: 'AP Chemistry', period: 1, tier: 3, credits: 0.5, subject: 'science', q: { q1: { avg: 95, categories: [{ name: 'Assessment of Learning', weight: 60 }, { name: 'Progress Check for Learning', weight: 40 }, { name: 'Outcomes Non-graded', weight: 0 }], assignments: [{ name: 'Unit 1 Test', category: 'Assessment of Learning', score: 95, total: 100 }, { name: 'Written Reflection', category: 'Outcomes Non-graded', score: 3, total: 4 }] }, q2: { avg: 97, categories: [], assignments: [] } } },
    { id: 'c2', name: 'Algebra II Adv', period: 2, tier: 2, credits: 0.5, subject: 'math', q: { q1: { avg: 88, categories: [], assignments: [] }, q2: { avg: 91, categories: [], assignments: [] } } },
  ];
  try {
    const gpaHtml = Views.gpa.render([]);
    assert.ok(!gpaHtml.includes('(Q1 + Q2) ÷ 2'), 'GPA Semesters must not display (Q1 + Q2) ÷ 2 equation');
    assert.ok(!gpaHtml.includes('FISD 6.0 ·'), 'GPA Hero must not display redundant FISD 6.0 · 5-decimal line');
    assert.ok(!gpaHtml.includes('4.0 Scale ·'), 'GPA Hero must not display redundant 4.0 Scale · credits line');
    assert.ok(!gpaHtml.includes('class="sem-meta"'), 'GPA Semester rows must not display Q1/Q2/pts sub-line');
    assert.ok(gpaHtml.includes('data-a="semPick"'), 'GPA Semesters must expose interactive Sem 1 / Sem 2 switcher');

    // 3. Grades list renders slim top bar (no sort bar) + visual grade cards & Detail renders prominent What-If bar + simplified assignment cards
    const gradesHtml = Views.grades.render([]);
    assert.ok(!gradesHtml.includes('data-a="sortGrades"') && gradesHtml.includes('grades-top-bar') && gradesHtml.includes('grade-cards-grid') && gradesHtml.includes('grade-card-score'), 'Grades tab must remove sort bar and render slim top bar + visual grade cards');
    const homeHtml = Views.home.render();
    assert.ok(homeHtml.includes('home-edit-btn') && !homeHtml.includes('<span>Customize</span>'), 'Today Customize button must be pen-icon only (no Customize text)');
    const detNormal = Views.grades.detail('c1', 'q1');
    assert.ok(detNormal.includes('whatif-cta-bar') && detNormal.includes('What-If Calculator'), 'Class Detail must render prominent What-If Calculator toggle bar');
    Views.grades.whatIf = true;
    const detHtml = Views.grades.detail('c1', 'q1');
    assert.ok(!detHtml.includes('id="goalRange"') && !detHtml.includes('Next Grade Playground'), 'Next Grade Playground must be completely removed from What-If');
    assert.ok(detHtml.includes('data-a="addAsg"') && detHtml.includes('name="score"') && detHtml.includes('autocomplete="off"') && !detHtml.includes('name="title"'), 'What-If Add form must be ultra-simple score-only with autocomplete="off" and zero name field');
    assert.ok(detHtml.includes('0% Weight') && !detHtml.includes('<option value="Outcomes Non-graded">'), '0%-weight non-graded categories must be marked read-only and excluded from What-If Add dropdown');
    assert.ok(detHtml.includes('asg-cards-grid') && detHtml.includes('asg-card'), 'Grades Detail must render compact visual assignment cards');
    Views.grades.whatIf = false;

    // 3b. Elementary Badges must NEVER show the Service maintenance sticky note (keep ONLY for Middle & High School)
    const vmSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-more.js'), 'utf8');
    assert.ok(vmSrc.includes("level !== 'elementary' && this.isUnderMaintenance()"), 'Elementary students must NOT see the Service maintenance sticky note');
  } finally {
    ctx.Store.s.classes = prevClasses;
  }
  // 4. Zero gradients across public CSS EXCEPT the explicitly restored Today Daily Summary & Ring hero (.hero-today)
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  const todayBlockMatch = cssSrc.match(/\/\* HERO-TODAY-GRADIENT-START \*\/[\s\S]*?\/\* HERO-TODAY-GRADIENT-END \*\//);
  assert.ok(todayBlockMatch && /radial-gradient\s*\(/i.test(todayBlockMatch[0]) && /linear-gradient\s*\(/i.test(todayBlockMatch[0]), 'Today Daily Summary & Ring hero (.hero-today) must restore its original radial + top-rim flare gradient');
  const cssOutsideTodayHero = cssSrc.replace(/\/\* HERO-TODAY-GRADIENT-START \*\/[\s\S]*?\/\* HERO-TODAY-GRADIENT-END \*\//, '');
  assert.ok(!/(?:linear|radial|conic)-gradient\s*\(/i.test(cssOutsideTodayHero), 'All CSS outside .hero-today must contain zero gradients');
});
t('v14.19 What-If off clears overlay, integrated hero pen, Apple jiggle-drag Today, customizable 3-ring data & iOS 26 tabbar', () => {
  // 1. Pen button lives inside Daily Summary & Ring hero (no extra bar above hero when hero visible), AND hero can be removed in jiggle mode
  Views.home.editing = false;
  Store.s.settings.homeLayout = { order: ['hero', 'absences', 'metrics', 'missing', 'classes', 'upcoming', 'announcements'], hidden: {} };
  const homeNormal = Views.home.render();
  assert.ok(homeNormal.includes('hero-pen-btn') && !homeNormal.includes('home-cust-fallback'), 'Pen button must sit inside Daily Summary & Ring hero without an extra bar above it');
  assert.ok(homeNormal.includes('ring-mini-legend'), 'Hero rings must display compact customizable ring legend');

  // 2. Apple jiggle-drag Edit Mode pins Daily Summary & Rings (NO delete button on hero!) + shows Customize button + delete badges on removable cards
  Views.home.editing = true;
  const homeEdit = Views.home.render();
  assert.ok(homeEdit.includes('home-edit-dock') && homeEdit.includes('home-jiggle-stage') && !homeEdit.includes('data-a="hideHome" data-k="hero"') && homeEdit.includes('data-a="hideHome" data-k="metrics"') && homeEdit.includes('data-a="editHero"'), 'Apple jiggle edit mode must permanently pin Daily Summary & Rings while letting users customize its internals and remove other cards');
  Views.home.editing = false;

  // 3. Customizable 3-Ring Data (Game.RING_OPTIONS + Game.rings().slots + cloud merge)
  assert.ok(Array.isArray(ctx.Game.RING_OPTIONS) && ctx.Game.RING_OPTIONS.length >= 6, 'Game.RING_OPTIONS must expose customizable ring metrics');
  Store.s.settings.ringConfig = ['gpa', 'service', 'attendance'];
  const customRings = ctx.Game.rings();
  assert.deepEqual(customRings.slots.map(x => x.id), ['gpa', 'service', 'attendance'], 'Game.rings().slots must follow user ringConfig');
  Store.s.settings.ringConfig = ['study', 'grades', 'streak'];

  // 4. Turning What-If OFF clears overlay so What-If grade goes away completely
  const vgSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-grades.js'), 'utf8');
  assert.ok(vgSrc.includes('if (!t.checked) App.clearWhatIf(k);'), 'Toggling What-If OFF must clear App.clearWhatIf(k) immediately');
  assert.ok(vgSrc.includes('const ov = this.whatIf ? rawOv : null;'), 'Class detail must not display simulated overlay when What-If mode is off');

  // 5. iOS 26 App Store floating Liquid Glass tabbar rules present
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  assert.ok(cssSrc.includes('.tabbar::before') && cssSrc.includes('.tabbar.lg-scrubbing > .lg-lens') && cssSrc.includes('.tabbar.lg-hopping > .lg-lens'), 'Stylesheet must include iOS 26 floating dock + crystal magnifying droplet tabbar animation');
});
t('v14.20 Grades Sort chip, centered Study Subjects + pack-count folders, 1-cat simple What-If, all-app Today widgets & zero stars behind GPA data', () => {
  const prevClasses = ctx.Store.s.classes;
  ctx.Store.s.profile.schoolLevel = 'high';
  ctx.Store.s.classes = [
    { id: 'c-single', name: 'AP Human Geo', period: 1, tier: 3, credits: 0.5, subject: 'social', q: { q1: { avg: 94, categories: [{ name: 'Assessment of Learning', weight: 100 }, { name: 'Outcomes Non-graded', weight: 0 }], assignments: [{ name: 'Unit 1 Exam', category: 'Assessment of Learning', score: 94, total: 100 }] } } },
    { id: 'c-two', name: 'Algebra II Adv', period: 2, tier: 2, credits: 0.5, subject: 'math', q: { q1: { avg: 98, categories: [{ name: 'Assessment', weight: 60 }, { name: 'Progress Check', weight: 40 }], assignments: [] } } },
  ];
  try {
    // 1. Grades Sort button replaces '8 A' filter chip and sorts cleanly
    Views.grades.q = 'q1';
    Views.grades.sortBy = 'high';
    const gHigh = Views.grades.render([]);
    assert.ok(gHigh.includes('data-a="openSort"') && !gHigh.includes('data-a="filterTone"'), 'Grades top summary must show Sort button instead of A/B filter chips');
    assert.ok(gHigh.indexOf('Algebra II Adv') < gHigh.indexOf('AP Human Geo'), 'Highest Grade First sort must place 98 before 94');
    Views.grades.sortBy = 'period';

    // 2. What-If hides category select when class only has 1 weighted category (Assessment 100%), and removes Name field
    Views.grades.lastClassId = '';
    Views.grades.detail('c-single', 'q1');
    Views.grades.whatIf = true;
    const detSingle = Views.grades.detail('c-single', 'q1');
    assert.ok(!detSingle.includes('<select name="category"') && detSingle.includes('type="hidden" name="category"') && !detSingle.includes('name="title"'), 'Single-category FISD class must hide category dropdown and name input in What-If');
    Views.grades.whatIf = false;

    // 3. Study Hub centers All | With Packs, removes class subtitle clutter, and shows pack count on right
    const hubHtml = Views.study.hub();
    assert.ok(hubHtml.includes('study-subj-hdr') && hubHtml.includes('folder-pack-count') && !hubHtml.includes('Algebra II Adv'), 'Study folders must show clean pack count without class-name subtitle clutter');

    // 4. Customize Today supports ALL app features (rank, gpa, credits, courses, study, calendar, service, email) + compact jiggle tiles
    const savedLay = Views.home.getLayout();
    Views.home.saveLayout({ order: ['hero', 'rank', 'credits', 'courses', 'study', 'calendar', 'service', 'email', 'gpa', 'classes'], hidden: {} });
    Views.home.editing = false;
    const allTodayHtml = Views.home.render();
    assert.ok(allTodayHtml.includes('Hypothetical Rank') && allTodayHtml.includes('Graduation Credits') && allTodayHtml.includes('Courses &amp; CBE') && allTodayHtml.includes('Email Teachers'), 'Added app feature widgets must render live on Today');
    Views.home.editing = true;
    const editHtml = Views.home.render();
    assert.ok(editHtml.includes('home-jiggle-body') && editHtml.includes('widget-rings-badge') && editHtml.includes('widget-del-badge') && !editHtml.includes('widget-compact-tile'), 'Customize mode must render real jiggling Today cards (authentic Apple Home Screen edit mode, never fake compact tiles)');
    Views.home.editing = false;
    Views.home.saveLayout(savedLay);

    // 5. Zero .hero-stars colliding behind GPA / Rank / Class Banner data
    const gpaHtml = Views.gpa.render([]);
    assert.ok(!gpaHtml.includes('class="hero-stars"'), 'GPA card must NOT render .hero-stars behind Unweighted label');
  } finally {
    ctx.Store.s.classes = prevClasses;
  }
});
t('v15 Dual-Edition (Daylight Studio Light vs Midnight Observatory Dark) synced graphics, 14-reel craft & Postel parsers', () => {
  // 1. Distinct Light ("daylight") vs Dark ("midnight") palettes dynamically synced for all JS graphics/FX
  const lightPal = ctx.Theme.palette(false);
  const darkPal = ctx.Theme.palette(true);
  assert.equal(lightPal.id, 'daylight');
  assert.equal(darkPal.id, 'midnight');
  assert.notEqual(lightPal.themeColor, darkPal.themeColor, 'Light & Dark editions must use distinct PWA theme-colors');
  assert.notEqual(lightPal.accent, darkPal.accent, 'Light & Dark editions must use calibrated distinct primary accents');
  assert.equal(lightPal.accent2, '#FFE11A', 'Blue & White focal accent2 must be Electric Yellow #FFE11A');
  assert.equal(darkPal.accent2, '#FFE11A', 'Midnight Blue focal accent2 must be Electric Yellow #FFE11A');
  assert.notEqual(lightPal.accent2Text, darkPal.accent2Text, 'Light & Dark editions must use distinct calibrated accent2Text (#9A6700 vs #FFE11A)');
  assert.equal(lightPal.accent2Text, '#C98200');
  assert.equal(darkPal.accent2Text, '#FFE11A');
  assert.ok(lightPal.spark.length >= 4 && darkPal.spark.length >= 4 && lightPal.confetti.length >= 5 && darkPal.confetti.length >= 5);

  // 2. Postel's Law What-If score parser handles numbers, decimals, percents, and fractions cleanly
  assert.deepEqual(Views.grades.parseWhatIfScore('95'), { score: 95, total: 100 });
  assert.deepEqual(Views.grades.parseWhatIfScore('94.5%'), { score: 94.5, total: 100 });
  assert.deepEqual(Views.grades.parseWhatIfScore('48/50'), { score: 48, total: 50 });
  assert.deepEqual(Views.grades.parseWhatIfScore(' 19.5 / 20 '), { score: 19.5, total: 20 });
  assert.equal(Views.grades.parseWhatIfScore('abc'), null);
  assert.equal(Views.grades.parseWhatIfScore('50/0'), null);

  // 3. UI & FX v15 high-craft primitives (btnMorph, skeleton, shake, flash) exist and work safely
  assert.equal(typeof ctx.UI.btnMorph, 'function');
  assert.equal(typeof ctx.UI.skeleton, 'function');
  assert.ok(ctx.UI.skeleton('rows', 3).includes('skel-row') && ctx.UI.skeleton('rank').includes('skel-box'));
  assert.equal(typeof ctx.FX.shake, 'function');
  assert.equal(typeof ctx.FX.flash, 'function');

  // 4. CSS includes Zero-CLS font fallback, Fibonacci spacing, Concentric radii, Golden Ratio grids & all 14-reel micro-interactions
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  assert.ok(cssSrc.includes('font-family: "Inter Fallback"') && cssSrc.includes('size-adjust: 107%'), 'Zero-CLS Inter Fallback font metrics must be defined');
  assert.ok(cssSrc.includes('--sp-1: 5px') && cssSrc.includes('--sp-5: 34px') && cssSrc.includes('--r-inner: max(calc(var(--r-card) * 0.5), calc(var(--r-card) - 1px - 14px))'), 'Fibonacci spacing & Ariakit 3-step concentric radius formula must be defined');
  assert.ok(cssSrc.includes('21fr 13fr'), 'Golden Ratio desktop split grids must be applied');
  assert.ok(cssSrc.includes('.switch.is-squashing') && cssSrc.includes('.btn-hold-fill') && cssSrc.includes('--modal-ox') && cssSrc.includes('.fx-shake') && cssSrc.includes('.fx-flash') && cssSrc.includes('.skel-box'), 'All high-craft micro-interaction CSS classes must exist');
  assert.ok(cssSrc.includes('[data-theme="light"] .att-wiz-moon') && cssSrc.includes('[data-theme="dark"] .att-wiz-sun'), 'Calendar alcove must swap Daylight Sun vs Midnight Crescent dynamically');

  // 5. Intro & Calendar SVGs use CSS theme vars instead of hardcoded dark hex
  const introSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'intro.js'), 'utf8');
  assert.ok(introSrc.includes('stroke="var(--accent)"') && introSrc.includes('stroke="var(--accent-2)"'), 'Intro sparkline must sync dynamically to active Light/Dark theme');
  const vsSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-study.js'), 'utf8');
  assert.ok(vsSrc.includes('att-wiz-sun') && vsSrc.includes('att-wiz-moon'), 'Calendar alcove SVG must include both Daylight Sun and Midnight Crescent layers');
});
t('v15.7 Pure Blue & White kinetic full & cut intro (spatial travel + fly-through), Spotlight Search & instant SW shell', () => {
  // 1. Every brand-new user starts on Light Mode ("Blue & White")
  assert.equal(Store.defaults().profile.appearance, 'light', 'New users must default to Light Mode (Blue & White)');
  assert.equal(typeof U.fmtDec, 'function', 'U.fmtDec must exist');
  assert.equal(U.fmtDec(4.811, 3), '4<span class="dec-dim">.811</span>');
  assert.equal(U.fmtDec(95.4, 1), '95<span class="dec-dim">.4</span>');
  assert.equal(U.fmtDec(100, 0), '100');
  assert.equal(U.fmtDec(null, 2), '—');
  assert.equal(U.fmtDec('', 1), '—');
  assert.equal(U.fmtDec('not-a-num', 1), '—');

  // 2. Theme.EDITIONS Blue & White + Midnight Blue Electric Yellow specs
  assert.ok(ctx.Theme.EDITIONS && ctx.Theme.EDITIONS.daylight && ctx.Theme.EDITIONS.midnight, 'Theme.EDITIONS must expose daylight & midnight');
  assert.equal(ctx.Theme.EDITIONS.daylight.name, 'Blue & White');
  assert.equal(ctx.Theme.EDITIONS.daylight.themeColor, '#EDF4FF');
  assert.equal(ctx.Theme.EDITIONS.daylight.accent, '#0066FF');
  assert.equal(ctx.Theme.EDITIONS.daylight.accent2, '#FFE11A');
  assert.equal(ctx.Theme.EDITIONS.daylight.accent2Text, '#C98200');
  assert.equal(ctx.Theme.EDITIONS.daylight.green, '#14D65C');
  assert.equal(ctx.Theme.EDITIONS.midnight.name, 'Midnight Blue');
  assert.equal(ctx.Theme.EDITIONS.midnight.themeColor, '#040C24');
  assert.equal(ctx.Theme.EDITIONS.midnight.accent, '#1A7BFF');
  assert.equal(ctx.Theme.EDITIONS.midnight.accent2, '#FFE11A');
  assert.equal(ctx.Theme.EDITIONS.midnight.accent2Text, '#FFE11A');
  assert.equal(ctx.Theme.EDITIONS.midnight.green, '#1CE064');
  assert.equal(typeof ctx.FX.clearConfetti, 'function', 'FX.clearConfetti must clear stale confetti across route switches');

  // 3. Zero warm-beige (#f4f1ea/#fffdf9) or purple (#bf5af2/#7c6cf0) leaks in styles.css, data.js, views-study.js
  const cssSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'css', 'styles.css'), 'utf8');
  const dataSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'data.js'), 'utf8');
  const studySrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-study.js'), 'utf8');
  const vgSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'views-grades.js'), 'utf8');
  for (const [fname, src] of [['styles.css', cssSrc], ['data.js', dataSrc], ['views-study.js', studySrc]]) {
    for (const badHex of ['#f4f1ea', '#fffdf9', '#bf5af2', '#7c6cf0']) {
      assert.ok(!new RegExp(badHex, 'i').test(src), `${fname} must not leak deprecated hex ${badHex}`);
    }
  }

  // 4. Hard-locked Hero outside sortable stage, separated FLIP/jiggle wrappers, race-free drag & full Hero customizer
  assert.ok(cssSrc.includes('--tier3-bg: rgba(0, 102, 255, 0.13);') && cssSrc.includes('--violet-soft: rgba(0, 102, 255, 0.13);'), 'Light edition must define valid --tier3-bg & --violet-soft');
  assert.ok(cssSrc.includes('--tier3-bg: rgba(102, 178, 255, 0.20);') && cssSrc.includes('--violet-soft: rgba(102, 178, 255, 0.20);'), 'Dark edition must define valid --tier3-bg & --violet-soft');
  assert.ok(cssSrc.includes('--pill-a: #14D65C;') && cssSrc.includes('--pill-a: #1CE064;'), 'Grades A pills must use vivid popping emerald green in Light & Dark');
  assert.ok(/\.dec-dim\s*\{\s*opacity:\s*1;/.test(cssSrc) && cssSrc.includes('.wg-grid {') && !cssSrc.includes('.widget-drag-pill') && cssSrc.includes('.home-hero-pinned') && cssSrc.includes('.home-jiggle-inner.jiggle-a') && cssSrc.includes('.courses-head'), 'Hero must be locked outside jiggle stage, jiggle separated from FLIP slot, and grabber pill removed');
  const coreSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'core.js'), 'utf8');
  const introSrc2 = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'intro.js'), 'utf8');
  const kwPath = path.join(__dirname, '..', '.github', 'workflows', 'keep-warm.yml');
  assert.ok(vgSrc.includes('tickAutoScroll') && vgSrc.includes('flushSettle') && vgSrc.includes('home-hero-pinned') && !vgSrc.includes('widget-drag-pill') && vgSrc.includes('customizeHeroModal'), 'Today drag must use race-free flushSettle + continuous rAF auto-scroll, lock Hero outside stage, and expose customizeHeroModal');
  assert.ok(coreSrc.includes('localRev === snapRev') && coreSrc.includes('if (!keepalive && cloudInFlight)'), 'Store.pushCloud must serialize writes and guard against stale echo responses overwriting rapid local edits');
  assert.ok(!cssSrc.includes('body.modal-open:not(.gate) .app') && cssSrc.includes('.modal-wrap.is-spotlight') && cssSrc.includes('.sp-scroll') && cssSrc.includes('.intro-boot-center') && cssSrc.includes('.app.intro-landing') && cssSrc.includes('.intro-scene.is-fly-out') && cssSrc.includes('@keyframes inSquircleGlide'), 'App must remove .app modal shrink bug, anchor Spotlight cleanly at top, and style Blue & White kinetic intro');
  assert.ok(introSrc2.includes('function playBoot(') && introSrc2.includes('triggerAppMorphIn') && introSrc2.includes('in-ribbons') && introSrc2.includes('in-lockup-glide') && introSrc2.includes('is-fly-out') && !/#FFE11A|#14D65C|#1CE064/i.test(introSrc2), 'Intro must be strictly Blue & White (zero yellow/green), expose playBoot cut intro with spatial travel + fly-through transitions');
  assert.ok(fs.existsSync(kwPath) && fs.readFileSync(kwPath, 'utf8').includes('/api/health'), 'Free school-hours Render keep-warm GitHub Actions workflow must exist');

  // 5. Hero content customization keeps School/Grade, Greeting & Daily Summary permanently locked while customizing metric, rings, legend & action buttons
  Store.startFreshForAccount('hero-cfg-154', '123456', 'tok-hc');
  try {
    Store.s.profile.firstName = 'Tejas';
    Store.s.profile.schoolName = 'Emerson High School';
    Store.s.profile.grade = 9;
    Views.home.saveHeroConfig({ metric: 'none', showDelta: false, showRings: false, showRingLegend: false, showActions: false, primaryAction: 'none', secondaryAction: 'none' });
    const minimalHero = Views.home.render();
    assert.ok(minimalHero.includes('Emerson') && minimalHero.includes('Grade 9') && minimalHero.includes('Tejas') && minimalHero.includes('hero-summary'), 'School name, grade level, greeting & daily summary message must ALWAYS stay permanently visible');
    assert.ok(!minimalHero.includes('hero-metric') && !minimalHero.includes('hero-rings-btn') && !minimalHero.includes('hero-actions'), 'Spotlight number, 3-ring tracker & action buttons must all hide cleanly when customized off');

    Views.home.saveHeroConfig({ metric: 'unweighted', showDelta: true, showRings: true, showRingLegend: false, showActions: true, primaryAction: 'grades', secondaryAction: 'calendar' });
    const customHero = Views.home.render();
    assert.ok(customHero.includes('Unweighted GPA') && customHero.includes('hero-rings-btn') && !customHero.includes('ring-mini-legend') && customHero.includes('href="#/grades"') && customHero.includes('href="#/calendar"'), 'Customized spotlight metric, rings without legend & custom primary/secondary buttons must render accurately');
  } finally {
    Store.removeAccount('hero-cfg-154');
  }

  // 5. #themeBtn NOT .hide-mob in index.html & #acctCountDot present
  const idxHtml = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const themeBtnTag = idxHtml.match(/<button[^>]*id="themeBtn"[^>]*>/)?.[0] || '';
  assert.ok(themeBtnTag && !themeBtnTag.includes('hide-mob'), `#themeBtn must stay visible on mobile (no .hide-mob): ${themeBtnTag}`);
  assert.ok(idxHtml.includes('id="acctCountDot"'), '#acctBtn must include #acctCountDot indicator');

  // 6. Desktop installGuide tab & App.isSyncing exported in app.js
  const appSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');
  assert.ok(appSrc.includes('data-plat="desktop"') && appSrc.includes("!isMobile() ? 'desktop'"), 'installGuide must include Desktop tab and auto-select it on desktop');
  assert.ok(/isSyncing\s*:\s*\(\)\s*=>\s*syncing/.test(appSrc), 'App.isSyncing must be exported from App');

  // 7. UI.toast supports 'ok' tone & single-fire Undo button
  const toastsAdded = [];
  const makeNode = tag => {
    const node = {
      tagName: tag.toUpperCase(), className: '', textContent: '', type: '', onclick: null, children: [],
      classList: { add() {}, remove() {}, contains: () => false },
      setAttribute() {},
      appendChild(ch) { this.children.push(ch); return ch; },
      remove() { node._removed = true; },
    };
    return node;
  };
  const toastHost = {
    children: [],
    get firstChild() { return this.children[0]; },
    appendChild(el) { this.children.push(el); toastsAdded.push(el); return el; },
  };
  const tCtx = {
    window: {}, URL, structuredClone, console,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    requestAnimationFrame: fn => fn(0),
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    document: {
      getElementById: id => (id === 'toasts' ? toastHost : null),
      createElement: makeNode,
      addEventListener() {}, removeEventListener() {},
      querySelector: () => null, querySelectorAll: () => [],
    },
  };
  tCtx.window = tCtx; vm.createContext(tCtx);
  for (const f of ['fisd-catalog.js', 'data.js', 'core.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), tCtx);
  let undoCalls = 0;
  tCtx.UI.toast('Reminder completed', 'ok', { undo: () => { undoCalls++; }, undoLabel: 'Undo' });
  assert.equal(toastsAdded.length, 1);
  assert.ok(toastsAdded[0].className.includes('toast-success') && toastsAdded[0].className.includes('has-undo'), 'UI.toast must map ok->toast-success and attach has-undo');
  const undoBtn = toastsAdded[0].children.find(ch => ch.className === 'toast-undo');
  assert.ok(undoBtn && undoBtn.textContent === 'Undo', 'UI.toast must create .toast-undo button');
  undoBtn.onclick({ stopPropagation() {} });
  undoBtn.onclick({ stopPropagation() {} });
  assert.equal(undoCalls, 1, 'UI.toast undo button must fire exactly once');

  // 8. 6-pair Timed Match unified across Mobile & Desktop
  assert.ok(studySrc.includes('const pick = U.shuffle(all).slice(0, 6);'), 'Timed Match must unify on 6 pairs (12 tiles) across mobile & desktop');

  // 9. What-If total fraction field + live checkmark + forgiving fraction parser
  const prevClasses = Store.s.classes;
  Store.s.classes = [{
    id: 'c-wi-151', name: 'AP Physics 1', period: 1, tier: 3, credits: 0.5, subject: 'science',
    q: { q2: { avg: 92, categories: [{ name: 'Major', weight: 60 }, { name: 'Minor', weight: 40 }], assignments: [{ name: 'Lab 1', category: 'Minor', score: 92, total: 100 }] } },
  }];
  try {
    Views.grades.lastClassId = 'c-wi-151:q2';
    Views.grades.whatIf = true;
    const detWi = Views.grades.detail('c-wi-151', 'q2');
    assert.ok(detWi.includes('name="total"') && detWi.includes('class="wi-tot-in"') && detWi.includes('id="wiScoreValid"'), 'What-If form must render / total denominator field and #wiScoreValid live checkmark');
    assert.deepEqual(Views.grades.parseWhatIfScore('48', '50'), { score: 48, total: 50 });
    assert.deepEqual(Views.grades.parseWhatIfScore('48/50', '100'), { score: 48, total: 50 });
  } finally {
    Views.grades.whatIf = false;
    Views.grades.lastClassId = '';
    Store.s.classes = prevClasses;
  }

  // 10. CRDT Undo regression: restoring a deleted GPA course or Calendar reminder with updatedAt > tombstone beats old tombstone across server & client cloud merge
  const srvAfterDel = srv.mergeAccountStates(
    { transcript: [{ id: 'undo-tx-1', source: 'manual', name: 'Speech CBE', updatedAt: 1000 }], events: [{ id: 'undo-ev-1', title: 'Quiz', date: '2027-01-10', updatedAt: 1000 }], deletedIds: { transcript: {}, events: {} } },
    { transcript: [], events: [], deletedIds: { transcript: { 'undo-tx-1': 2000 }, events: { 'undo-ev-1': 2000 } } }
  );
  assert.equal(srvAfterDel.transcript.length, 0, 'Deleted course must stay deleted before Undo');
  assert.equal(srvAfterDel.events.length, 0, 'Deleted event must stay deleted before Undo');
  const srvAfterUndo = srv.mergeAccountStates(
    srvAfterDel,
    { transcript: [{ id: 'undo-tx-1', source: 'manual', name: 'Speech CBE', updatedAt: 2005 }], events: [{ id: 'undo-ev-1', title: 'Quiz', date: '2027-01-10', updatedAt: 2005 }], deletedIds: { transcript: {}, events: {} } }
  );
  assert.equal(srvAfterUndo.transcript.some(x => x.id === 'undo-tx-1'), true, 'Server CRDT merge must keep Undo-restored course when updatedAt > tombstone');
  assert.equal(srvAfterUndo.events.some(x => x.id === 'undo-ev-1'), true, 'Server CRDT merge must keep Undo-restored reminder when updatedAt > tombstone');
  assert.equal(srvAfterUndo.deletedIds.transcript['undo-tx-1'], undefined, 'Server CRDT merge must prune obsolete tombstone after Undo');
  // Client mergeFromCloud also preserves Undo-restored item over stale cloud tombstone
  Store.startFreshForAccount('undo-crdt-151', '123456', 'tok-u151');
  try {
    Store.s.transcript = [{ id: 'undo-tx-1', source: 'manual', name: 'Speech CBE', updatedAt: 2005 }];
    Store.s.events = [{ id: 'undo-ev-1', title: 'Quiz', date: '2027-01-10', updatedAt: 2005 }];
    Store.mergeFromCloud({ transcript: [], events: [], deletedIds: { transcript: { 'undo-tx-1': 2000 }, events: { 'undo-ev-1': 2000 } } });
    assert.equal(Store.s.transcript.some(x => x.id === 'undo-tx-1'), true, 'Client mergeFromCloud must keep Undo-restored course when updatedAt > tombstone');
    assert.equal(Store.s.events.some(x => x.id === 'undo-ev-1'), true, 'Client mergeFromCloud must keep Undo-restored reminder when updatedAt > tombstone');
  } finally {
    Store.removeAccount('undo-crdt-151');
  }
});
(async () => {
  try {
    for (const [name, fn] of tests) { await fn(); n++; console.log('  ✓', name); }
    console.log(`\n  ${n} tests passed\n`);
  } finally {
    try { fs.rmSync(UNIT_DATA_DIR, { recursive: true, force: true }); } catch { }
  }
})().catch(err => { console.error(err); process.exit(1); });
