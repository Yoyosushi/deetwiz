/* Unit tests for DeetWiz: FISD GPA, Gradebook, Goal Coach, SRS, HAC parsers & token sealing.
   Run: npm test */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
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
for (const f of ['data.js', 'core.js', 'views-grades.js', 'views-study.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), ctx);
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
  assert.equal(srv.unseal(tok.slice(0, -2) + 'XX'), null);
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
t('Live Demo sandbox (Store.enterDemo / exitDemo) stays strictly isolated from real accounts', () => {
  Store.startFreshForAccount('real-student-iso', '271359', 'tok-real');
  Store.s.profile.name = 'Real Student';
  Store.s.profile.onboarded = true;
  Store.saveLocal();
  assert.equal(Store.isDemo(), false);
  // Enter Demo Mode
  Store.enterDemo();
  assert.equal(Store.isDemo(), true);
  assert.equal(Store.s.profile.firstName, 'Maya');
  assert.ok(Store.s.classes.length >= 6, 'Demo must include realistic FISD schedule');
  assert.ok(Store.s.packs.length >= 1, 'Demo must include a playable study pack');
  assert.equal(Store.s.classes.find(c => c.code === 'CATE03742Y')?.tier, 1, 'Demo PLTW IED follows strict FISD Tier I');
  // Mutating demo & calling saveNow() must NOT overwrite real localStorage account
  Store.s.profile.name = 'Demo Edited';
  Store.saveNow();
  // Exit Demo Mode restores the real student cleanly
  Store.exitDemo();
  assert.equal(Store.isDemo(), false);
  assert.equal(Store.s.profile.name, 'Real Student');
  Store.removeAccount('real-student-iso');
});
t('Self-serve account deletion removes account from storage cleanly', async () => {
  const aid = srv.acctId('self-delete-student');
  await srv.saveAccount(aid, { createdAt: Date.now(), meta: { username: 'self-delete-student', name: 'Delete Me' }, state: { profile: { name: 'Delete Me' }, packs: [] } });
  assert.ok(await srv.loadAccount(aid), 'Account should exist before deletion');
  assert.equal(await srv.deleteAccount(aid), true);
  assert.equal(await srv.loadAccount(aid), null, 'Account must be permanently deleted');
});
t('v12 version markers match across server, client, package.json & service worker', () => {
  assert.equal(srv.APP_VERSION, 'v12');
  assert.equal(ctx.window.DEETWIZ_VERSION, 'v12');
  assert.equal(typeof ctx.Ico.pen, 'function');
  assert.ok(ctx.Ico.pen().includes('<svg'));
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  assert.equal(pkg.version, '12.0.0');
  const swSrc = fs.readFileSync(path.join(__dirname, '..', 'public', 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("CACHE = 'deetwiz-v12.0'"), 'Service worker cache must be bumped to deetwiz-v12.0');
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
  // Customize order & hide hero + metrics
  Views.home.saveLayout({
    order: ['classes', 'metrics', 'hero', 'absences', 'missing', 'upcoming', 'announcements'],
    hidden: { hero: true, metrics: true },
  });
  assert.equal(Store.s.settings.homeLayout.order[0], 'classes');
  assert.equal(Store.s.settings.homeLayout.hidden.hero, true);
  assert.equal(Store.s.settings.homeLayout.hidden.metrics, true);
  // Reloading from localStorage preserves exact order and hidden map
  Store.load();
  const loaded = Views.home.getLayout();
  assert.equal(loaded.order[0], 'classes');
  assert.equal(loaded.hidden.hero, true);
  assert.equal(loaded.hidden.metrics, true);
  // Rendered Home respects hidden hero & metrics while keeping Customize pen button accessible
  const html = Views.home.render();
  assert.ok(html.includes('data-a="editHome"'), 'Customize Today pen button must remain accessible even when hero is hidden');
  assert.ok(!html.includes('hero-apple'), 'Hidden hero widget must not render in normal view');
  assert.ok(!html.includes('apple-metrics'), 'Hidden metrics widget must not render in normal view');
  assert.ok(html.includes('AP Chemistry'), 'Visible classes widget must render');
  // Cloud merge with newer timestamp updates homeLayout (including unhiding widgets)
  Store.mergeFromCloud({
    meta: { updatedAt: Date.now() + 5000 },
    settings: {
      homeLayout: {
        order: ['metrics', 'classes', 'hero', 'absences', 'missing', 'upcoming', 'announcements'],
        hidden: { hero: false },
      },
    },
  });
  const afterCloud = Views.home.getLayout();
  assert.equal(afterCloud.order[0], 'metrics');
  assert.equal(afterCloud.hidden.hero, undefined, 'Unhiding a widget on another device must clear hidden flag');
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
  assert.ok(!unlockedHtml.includes('hero-stars'), 'Creator must not contain .hero-stars AI sparkles');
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
t('Shortened v12 Landing Page removes .hero-stars AI sparkles & retains Tejas credit, #lpDemoBtn, #hacForm & #privBtn', () => {
  const makeEl = () => ({
    innerHTML: '', textContent: '', hidden: false, value: '', type: 'password', style: {}, dataset: {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute() {}, getAttribute: () => null, addEventListener() {}, focus() {}, scrollIntoView() {},
    querySelector: () => makeEl(), querySelectorAll: () => [],
  });
  const viewEl = makeEl();
  const els = { view: viewEl, demoBar: makeEl() };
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
  for (const f of ['data.js', 'core.js', 'views-grades.js', 'views-study.js', 'views-more.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'public', 'js', f), 'utf8'), appCtx);
  }
  appCtx.Store.load();
  appCtx.App.welcome();
  const lp = viewEl.innerHTML;
  assert.ok(!lp.includes('hero-stars'), 'Landing page must not include .hero-stars AI sparkles');
  assert.ok(!lp.includes('lp-pillar') && !lp.includes('lp-sec-grid'), 'Landing page middle section must be shortened (no multi-card pillars or 4-box security grid)');
  assert.ok(lp.includes('Built by Tejas, a Frisco ISD student'), 'Landing page must retain exact Tejas founder credit');
  assert.ok(lp.includes('id="lpDemoBtn"'), 'Landing page must retain #lpDemoBtn');
  assert.ok(lp.includes('id="hacForm"'), 'Landing page must retain #hacForm');
  assert.ok(lp.includes('id="privBtn"'), 'Landing page must retain #privBtn');
  assert.ok(lp.includes('id="why"') && lp.includes('id="security"') && lp.includes('id="signin"'), 'Landing page must retain #why, #security, and #signin anchors');
  assert.ok(lp.includes('v12'), 'Landing page footer must display v12');
  assert.equal(typeof appCtx.LiquidGlass?.init, 'function');
  assert.equal(typeof appCtx.LiquidGlass?.syncLenses, 'function');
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
(async () => {
  for (const [name, fn] of tests) { await fn(); n++; console.log('  ✓', name); }
  console.log(`\n  ${n} tests passed\n`);
})().catch(err => { console.error(err); process.exit(1); });
