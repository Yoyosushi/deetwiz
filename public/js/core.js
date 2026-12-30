/* =========================================================================
   DeetWiz v3 — core: SF-style icons, utilities, Cloud Account storage,
   FISD GPA engine, Gradebook, Goal Coach, SRS, Apple Activity Rings, UI
   ========================================================================= */

/* Crisp Apple SF-Symbol-inspired SVG icons */
window.Ico = (() => {
  const s = (d, fill = false) => `<svg class="ico" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return {
    home: () => s('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.5"/>'),
    grades: () => s('<rect x="3" y="12" width="4" height="9" rx="1.2"/><rect x="10" y="7" width="4" height="14" rx="1.2"/><rect x="17" y="3" width="4" height="18" rx="1.2"/>'),
    gpa: () => s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
    study: () => s('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'),
    calendar: () => s('<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    service: () => s('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>'),
    sync: () => s('<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>'),
    sun: () => s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    moon: () => s('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
    flame: () => s('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
    plus: () => s('<path d="M12 5v14M5 12h14"/>'),
    chev: () => s('<path d="m9 18 6-6-6-6"/>'),
    back: () => s('<path d="m15 18-6-6 6-6"/>'),
    check: () => s('<path d="M20 6 9 17l-5-5"/>'),
    ext: () => s('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
    video: () => s('<rect x="2" y="5" width="20" height="14" rx="3"/><polygon points="10 9 15 12 10 15" fill="currentColor" stroke="none"/>'),
    file: () => s('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'),
    note: () => s('<path d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>'),
    folder: () => s('<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>'),
    trash: () => s('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
    copy: () => s('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    bell: () => s('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    spark: () => s('<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>'),
    alert: () => s('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
    lock: () => s('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    phone: () => s('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10.5 18.5h3"/>'),
    share: () => s('<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
    download: () => s('<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>'),
  };
})();

/* ------------------------------ Utilities ------------------------------ */
window.U = (() => {
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDate = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const daysBetween = (a, b) => Math.round((parseDate(dateKey(b)) - parseDate(dateKey(a))) / 86400000);
  const fmtDate = (s, opts = { month: 'short', day: 'numeric' }) => (typeof s === 'string' ? parseDate(s) : s).toLocaleDateString(undefined, opts);
  const relDay = s => {
    const n = daysBetween(new Date(), parseDate(s));
    if (n === 0) return 'Today'; if (n === 1) return 'Tomorrow'; if (n === -1) return 'Yesterday';
    if (n < 0) return `${-n}d ago`; if (n < 7) return parseDate(s).toLocaleDateString(undefined, { weekday: 'short' });
    return fmtDate(s);
  };
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'Just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const fix = (v, d = 2) => (v == null || isNaN(v)) ? '—' : Number(v).toFixed(d);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sum = a => a.reduce((x, y) => x + y, 0);
  const letter = g => g == null ? '—' : g >= 90 ? 'A' : g >= 80 ? 'B' : g >= 70 ? 'C' : 'F';
  const gradeClass = g => g == null ? 'g-none' : g >= 90 ? 'g-a' : g >= 80 ? 'g-b' : g >= 70 ? 'g-c' : 'g-f';
  const hashStr = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const normalize = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\b(the|a|an)\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  function similarity(a, b) {
    a = normalize(a); b = normalize(b);
    if (!a && !b) return 1; if (!a || !b) return 0;
    const m = a.length, n = b.length, dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
    for (let j = 1; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - dp[m][n] / Math.max(m, n);
  }
  const titleCase = s => String(s || '').toLowerCase().replace(/\b[\w']+/g, w => /^(ap|ib|ii|iii|iv|gt|dc|cte|pltw|us|ctec|ab|bc|hl|sl|pe)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).replace(/\bAdv\b/, 'Advanced');
  const cleanClassName = s => String(s || '').replace(/\s*(?:\b[sS][12]\s*)?@[A-Za-z0-9_-]+\s*$/g, '').replace(/\s+/g, ' ').trim();
  const firstName = full => { const s = String(full || '').trim(); const f = s.includes(',') ? s.split(',')[1].trim().split(/\s+/)[0] : (s.split(/\s+/)[0] || ''); return f ? titleCase(f) : ''; };
  const fullName = raw => { const s = String(raw || '').trim(); if (s.includes(',')) { const [l, f] = s.split(',').map(x => x.trim()); return titleCase(`${f} ${l}`.trim()); } return titleCase(s); };
  const schoolYear = (d = new Date()) => { const y = d.getFullYear(); return d.getMonth() >= 6 ? `${y}-${y + 1}` : `${y - 1}-${y}`; };
  return { uid, esc, pad, dateKey, parseDate, daysBetween, fmtDate, relDay, ago, clamp, round, fix, shuffle, sum, letter, gradeClass, hashStr, normalize, similarity, titleCase, cleanClassName, firstName, fullName, schoolYear };
})();

/* ------------------- Cloud-backed DeetWiz Account Store ------------------- */
window.Store = (() => {
  const KEY = 'deetwiz-v3';
  const defaults = () => ({
    version: 3,
    profile: { name: '', firstName: '', school: '', schoolName: '', gradYear: null, grade: null, counselor: '', onboarded: false, appearance: 'auto' },
    auth: { token: null, accountId: null, user: '', lastSync: 0, cloudSavedAt: 0 },
    hac: { currentQuarter: null, gpa: {}, eocs: {}, testScores: [], attendance: { absences: 0, tardies: 0 }, fetchedAt: null },
    canvas: { connected: false, method: null, message: '', courses: [], items: [], announcements: [], missing: [], fetchedAt: null },
    classes: [], transcript: [], folders: [], packs: [], events: [], service: [], rankCutoffs: {},
    goals: { gpa: null },
    settings: { currentQuarter: null, newPerDay: 15, includeCurrent: true, sound: true },
    ring: { date: null, cardsToday: 0, checksToday: 0 },
    game: { xp: 0, streak: 0, bestStreak: 0, lastActive: null, freezes: 1, activity: {}, stats: { cards: 0, correct: 0, sessions: 0, packs: 0, ringsClosed: 0 } },
  });
  let state;
  function deepMerge(base, over) {
    for (const k in over) {
      if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) deepMerge(base[k], over[k]);
      else base[k] = over[k];
    }
    return base;
  }
  function load() {
    try { const raw = localStorage.getItem(KEY); state = raw ? deepMerge(defaults(), JSON.parse(raw)) : defaults(); }
    catch { state = defaults(); }
    try { localStorage.removeItem('ascend-fisd-v1'); localStorage.removeItem('deetwiz-v2'); } catch { }
    return state;
  }
  function cloudPayload() {
    const c = structuredClone(state);
    delete c.auth; // never store auth token inside cloud account blob
    return c;
  }
  let localT, cloudT;
  function save() {
    clearTimeout(localT); localT = setTimeout(saveLocal, 120);
    if (state.auth?.token && state.profile?.onboarded) {
      clearTimeout(cloudT); cloudT = setTimeout(pushCloud, 1400);
    }
  }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { } }
  function saveNow() { saveLocal(); if (state.auth?.token && state.profile?.onboarded) pushCloud(); }
  async function pushCloud() {
    if (!state.auth?.token || location.protocol === 'file:') return;
    try {
      const r = await fetch('/api/account/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: state.auth.token, state: cloudPayload() }) });
      if (r.ok) { const d = await r.json(); state.auth.cloudSavedAt = d.savedAt; saveLocal(); }
    } catch { }
  }
  function hydrateFromCloud(cloudState) {
    if (!cloudState || typeof cloudState !== 'object') return;
    const keepAuth = structuredClone(state.auth);
    state = deepMerge(defaults(), cloudState);
    state.auth = keepAuth;
    saveLocal();
  }
  function reset() { localStorage.removeItem(KEY); load(); }
  function exportJSON() { return JSON.stringify(cloudPayload(), null, 2); }
  function importJSON(txt) { const keepAuth = state.auth; state = deepMerge(defaults(), JSON.parse(txt)); state.auth = keepAuth; saveNow(); }
  return { load, save, saveNow, pushCloud, hydrateFromCloud, reset, exportJSON, importJSON, get s() { return state; }, defaults };
})();

/* --------------------------- FISD GPA engine --------------------------- */
window.GPA = (() => {
  const TIER_MAX = { 1: 5.0, 2: 5.5, 3: 6.0 };
  function effectiveTier(course, gradYear) {
    if (course.dual && Number(gradYear) >= 2030) return 3;
    return Number(course.tier) || 1;
  }
  function weightedPoints(grade, tier) {
    if (grade == null || grade === '' || isNaN(grade)) return null;
    const g = Math.min(100, Math.round(Number(grade)));
    if (g < 70) return 0;
    return U.round(TIER_MAX[tier] - (100 - g) * 0.1, 1);
  }
  function unweightedPoints(grade) {
    if (grade == null || grade === '' || isNaN(grade)) return null;
    const g = Math.round(Number(grade));
    return g >= 90 ? 4 : g >= 80 ? 3 : g >= 70 ? 2 : 0;
  }
  function entries(courses, gradYear) {
    const out = [];
    for (const c of courses) for (const sem of ['s1', 's2']) {
      const g = c[sem];
      if (g == null || g === '' || isNaN(g)) continue;
      const tier = effectiveTier(c, gradYear);
      const mult = Math.max(1, Math.round((Number(c.credits) || 0.5) / 0.5));
      out.push({ course: c, sem, grade: Number(g), tier, mult, inWeighted: !c.passfail && !c.cbe && !c.optOut, inUnweighted: !c.passfail && !c.cbe, wp: weightedPoints(g, tier), up: unweightedPoints(g) });
    }
    return out;
  }
  function calc(courses, gradYear) {
    const es = entries(courses, gradYear);
    let wSum = 0, wN = 0, uSum = 0, uN = 0, credits = 0;
    for (const e of es) {
      if (e.inWeighted) { wSum += e.wp * e.mult; wN += e.mult; }
      if (e.inUnweighted) { uSum += e.up * e.mult; uN += e.mult; }
      if (e.grade >= 70) credits += e.mult * 0.5;
    }
    return { weighted: wN ? wSum / wN : null, unweighted: uN ? uSum / uN : null, semesters: wN, credits, wSum, wN, entries: es };
  }
  function gradeForPoints(points, tier) { const g = 100 - (TIER_MAX[tier] - points) / 0.1; return g < 70 ? 70 : g; }
  function averagePass(s1, s2) { return s1 != null && s2 != null && s1 !== '' && s2 !== '' && (Number(s1) + Number(s2)) / 2 >= 70; }
  function avgQuarters(a, b) {
    const vals = [a, b].filter(v => v != null && v !== '' && !isNaN(v)).map(v => Math.round(Number(v)));
    return vals.length ? Math.round(U.sum(vals) / vals.length) : null;
  }
  return { TIER_MAX, effectiveTier, weightedPoints, unweightedPoints, entries, calc, gradeForPoints, averagePass, avgQuarters };
})();

/* --------------------------- Gradebook engine --------------------------- */
window.Book = (() => {
  const QUARTERS = [
    { key: 'q1', name: 'Q1', long: 'Quarter 1', start: '2026-08-12', end: '2026-10-08' },
    { key: 'q2', name: 'Q2', long: 'Quarter 2', start: '2026-10-14', end: '2026-12-18' },
    { key: 'q3', name: 'Q3', long: 'Quarter 3', start: '2027-01-05', end: '2027-03-12' },
    { key: 'q4', name: 'Q4', long: 'Quarter 4', start: '2027-03-22', end: '2027-05-14' },
  ];
  const qIndex = q => Number(String(q).slice(1));
  function currentQuarter() {
    const s = Store.s; if (s.settings.currentQuarter) return s.settings.currentQuarter;
    if (s.hac.currentQuarter) return s.hac.currentQuarter;
    const t = U.dateKey(); for (let i = QUARTERS.length - 1; i >= 0; i--) if (t >= QUARTERS[i].start) return QUARTERS[i].key;
    return 'q1';
  }
  const semOf = q => qIndex(q) <= 2 ? 's1' : 's2';
  const mainCategory = cats => (cats || []).slice().sort((a, b) => (b.weight || 0) - (a.weight || 0))[0]?.name || 'Assessment of Learning';
  function average(data) {
    if (!data) return { avg: null, breakdown: [] };
    const cats = (data.categories || []).filter(c => c.weight > 0);
    const by = {};
    for (const a of data.assignments || []) {
      if (a.dropped || a.score == null || a.score === '' || isNaN(a.score)) continue;
      const w = Number(a.weight) || 1, k = a.category || 'Other';
      (by[k] ||= { earned: 0, total: 0, n: 0 });
      by[k].earned += Number(a.score) * w; by[k].total += Number(a.total || 100) * w; by[k].n++;
    }
    if (!cats.length) {
      const e = U.sum(Object.values(by).map(x => x.earned)), t = U.sum(Object.values(by).map(x => x.total));
      return { avg: t ? e / t * 100 : null, breakdown: Object.entries(by).map(([name, d]) => ({ name, weight: 0, pct: d.total ? d.earned / d.total * 100 : null, n: d.n })) };
    }
    let num = 0, den = 0; const breakdown = [];
    for (const c of cats) {
      const d = by[c.name]; const pct = d && d.total > 0 ? d.earned / d.total * 100 : null;
      breakdown.push({ name: c.name, weight: c.weight, pct, n: d?.n || 0 });
      if (pct != null) { num += pct * c.weight; den += c.weight; }
    }
    return { avg: den ? num / den : null, breakdown };
  }
  function withOverlay(data, ov) {
    if (!data) data = { assignments: [], categories: [] };
    if (!ov) return data;
    const d = structuredClone(data);
    d.assignments = d.assignments.map((a, i) => ({ ...a, score: ov.edits?.[i] !== undefined ? ov.edits[i] : a.score, dropped: !!ov.dropped?.[i], edited: ov.edits?.[i] !== undefined }));
    d.assignments.push(...(ov.added || []).map(a => ({ ...a, hypo: true })));
    return d;
  }
  const hasOverlay = ov => !!ov && ((ov.added?.length) || Object.keys(ov.edits || {}).length || Object.values(ov.dropped || {}).some(Boolean));
  const qData = (cls, q) => cls.q?.[q] || null;
  function quarterGrade(cls, q, ov) {
    if (hasOverlay(ov)) return average(withOverlay(qData(cls, q), ov)).avg;
    if (cls.rc?.[q] != null) return cls.rc[q];
    const d = qData(cls, q); if (!d) return null;
    return d.avg ?? average(d).avg;
  }
  function assignmentImpact(data, index) {
    if (!data || !Array.isArray(data.assignments)) return null;
    const target = data.assignments[index];
    if (!target || target.dropped || target.score == null || target.score === '' || isNaN(target.score)) return null;
    const avgWith = average(data).avg;
    if (avgWith == null) return null;
    const without = { ...data, assignments: data.assignments.filter((_, i) => i !== index) };
    const avgWithout = average(without).avg;
    if (avgWithout == null) return null;
    const diff = U.round(avgWith - avgWithout, 1);
    return Object.is(diff, -0) ? 0 : diff;
  }
  function latestImpact(cls, q) {
    const data = qData(cls, q);
    if (!data?.assignments?.length) return null;
    const weightedCats = (data.categories || []).filter(c => c.weight > 0).map(c => c.name);
    const catSet = weightedCats.length ? new Set(weightedCats) : null;
    const graded = data.assignments
      .map((a, i) => ({ a, i }))
      .filter(({ a }) => !a.dropped && a.score != null && a.score !== '' && !isNaN(a.score));
    if (graded.length < 2) return null;
    const pool = catSet ? graded.filter(({ a }) => catSet.has(a.category)) : graded;
    const list = (pool.length ? pool : graded).slice().sort((x, y) => {
      const d = (y.a.date || '').localeCompare(x.a.date || '');
      return d !== 0 ? d : (y.i - x.i);
    });
    for (const item of list) {
      const delta = assignmentImpact(data, item.i);
      if (delta != null) return { delta, name: item.a.name };
    }
    return null;
  }
  function gradeDelta(cls, q) {
    const d = cls?.delta?.[q];
    const at = cls?.deltaAt?.[q];
    const fresh = !at || (Date.now() - at <= 7 * 864e5);
    if (typeof d === 'number' && !isNaN(d) && Math.abs(d) >= 0.05 && fresh) {
      return { delta: U.round(d, 1), label: 'since last sync' };
    }
    return latestImpact(cls, q);
  }
  function semesterBreakdown(cls, sem) {
    const [a, b] = sem === 's1' ? ['q1', 'q2'] : ['q3', 'q4'];
    const qa = quarterGrade(cls, a), qb = quarterGrade(cls, b);
    const official = cls.rc?.[sem] != null ? cls.rc[sem] : null;
    const computed = GPA.avgQuarters(qa, qb);
    return { a, b, qa: qa != null ? Math.round(qa) : null, qb: qb != null ? Math.round(qb) : null, grade: official ?? computed, official: official != null };
  }
  const semesterGrade = (cls, sem) => semesterBreakdown(cls, sem).grade;
  return { QUARTERS, qIndex, currentQuarter, semOf, mainCategory, average, withOverlay, hasOverlay, qData, quarterGrade, assignmentImpact, latestImpact, gradeDelta, classDelta: gradeDelta, semesterGrade, semesterBreakdown };
})();

/* ------------------------------ Goal Coach ------------------------------ */
window.Coach = (() => {
  function upcoming(cls) {
    const list = (cls.upcoming || []).filter(u => !u.done);
    if (list.length) return list;
    const cats = Book.qData(cls, Book.currentQuarter())?.categories || [];
    return [{ id: 'assumed', name: 'Next Test', category: Book.mainCategory(cats), total: 100, assumed: true }];
  }
  const avgWith = (base, items, pcts) => Book.average({ ...base, assignments: [...(base.assignments || []), ...items.map((it, i) => ({ name: it.name, category: it.category, total: it.total, score: it.total * pcts[i] / 100 }))] }).avg;
  function uniformNeed(base, items, goal) {
    if (!items.length) return null;
    const at = p => avgWith(base, items, items.map(() => p));
    if (at(0) >= goal) return { pct: 0, already: true, possible: true };
    if (at(200) < goal) return { pct: Infinity, possible: false };
    let lo = 0, hi = 200; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (at(m) >= goal) hi = m; else lo = m; }
    return { pct: hi, possible: hi <= 100, already: false };
  }
  function planClass(cls, goal, base) {
    const q = Book.currentQuarter();
    base = base || Book.qData(cls, q) || { assignments: [], categories: [] };
    const items = upcoming(cls), cur = Book.average(base).avg, need = uniformNeed(base, items, goal), first = items[0];
    const rest = items.length > 1 ? items.slice(1) : [{ name: 'the following test', category: first.category, total: 100, assumed: true }];
    const scenarios = [];
    if (need && isFinite(need.pct)) {
      const n = Math.round(Math.min(100, Math.max(need.pct, 60)));
      const pts = [...new Set([100, n, n - 5, n - 10, n - 15, n - 20, 70].filter(x => x >= 50 && x <= 100))].sort((a, b) => b - a).slice(0, 6);
      for (const p of pts) {
        const after = { ...base, assignments: [...(base.assignments || []), { name: first.name, category: first.category, total: first.total, score: first.total * p / 100 }] };
        scenarios.push({ score: p, avgAfter: Book.average(after).avg, next: uniformNeed(after, rest, goal) });
      }
    }
    return { q, goal, cur, items, need, first, rest, scenarios };
  }
  function semesterQuarterNeed(cls, goal) {
    const q = Book.currentQuarter(), i = Book.qIndex(q);
    if (i % 2 === 1) return null;
    const prev = Book.quarterGrade(cls, `q${i - 1}`); if (prev == null) return null;
    return { prev, need: 2 * goal - prev, prevQ: `Q${i - 1}`, curQ: `Q${i}` };
  }
  function gpaPlan(target) {
    const s = Store.s, yr = s.profile.gradYear;
    const done = GPA.calc(App.completedCourses(), yr);
    const cur = App.currentAsCourses().filter(c => !c.passfail && !c.optOut);
    const sem = Book.semOf(Book.currentQuarter());
    const curEntries = cur.map(c => ({ c, tier: GPA.effectiveTier(c, yr), mult: Math.max(1, Math.round((c.credits || 0.5) / 0.5)) }));
    const nCur = U.sum(curEntries.map(e => e.mult));
    const completedSems = Math.max(0, ((Number(s.profile.grade) || 9) - 9) * 2 + (sem === 's2' ? 1 : 0));
    const remainingSems = Math.max(1, 8 - completedSems), perSem = nCur || 7;
    const needThis = nCur ? (target * (done.wN + nCur) - done.wSum) / nCur : null;
    const needGrad = (target * (done.wN + perSem * remainingSems) - done.wSum) / (perSem * remainingSems);
    const maxPtsThis = nCur ? U.sum(curEntries.map(e => GPA.TIER_MAX[e.tier] * e.mult)) / nCur : 6;
    const maxGpaThis = nCur ? (done.wSum + maxPtsThis * nCur) / (done.wN + nCur) : null;
    const reachableThis = needThis != null && needThis <= maxPtsThis + 1e-6;
    let uniformGrade = null;
    if (nCur && reachableThis) {
      if (needThis <= 0) uniformGrade = 70;
      else {
        const avgAt = g => U.sum(curEntries.map(e => GPA.weightedPoints(g, e.tier) * e.mult)) / nCur;
        for (let g = 70; g <= 100; g++) { if (avgAt(g) >= needThis - 1e-6) { uniformGrade = g; break; } }
      }
    }
    const perClass = needThis == null ? [] : curEntries.map(e => {
      const targetGrade = uniformGrade != null ? uniformGrade : (needThis > GPA.TIER_MAX[e.tier] ? 100 : Math.ceil(GPA.gradeForPoints(needThis, e.tier)));
      return { name: e.c.name, id: e.c.id, tier: e.tier, need: targetGrade, ptsAtNeed: GPA.weightedPoints(targetGrade, e.tier), proj: e.c[sem] };
    });
    const projPts = (() => {
      const scored = curEntries.filter(e => e.c[sem] != null);
      if (!scored.length) return null;
      return U.sum(scored.map(e => GPA.weightedPoints(e.c[sem], e.tier) * e.mult)) / U.sum(scored.map(e => e.mult));
    })();
    const ladder = [];
    if (nCur && remainingSems > 1) {
      const base = U.clamp(reachableThis ? needThis : maxPtsThis, 2.5, maxPtsThis);
      const pts = [...new Set([maxPtsThis, base, base - 0.25, base - 0.5, base - 0.8].map(x => U.round(U.clamp(x, 2, maxPtsThis), 2)))].sort((a, b) => b - a);
      const later = perSem * (remainingSems - 1);
      for (const got of pts) ladder.push({ got, gpaAfter: (done.wSum + got * nCur) / (done.wN + nCur), later: (target * (done.wN + nCur + later) - done.wSum - got * nCur) / later });
    }
    return { target, done, needThis, needGrad, maxPtsThis, maxGpaThis, reachableThis, uniformGrade, projPts, perClass, ladder, remainingSems, perSem, sem, nCur };
  }
  return { upcoming, uniformNeed, planClass, semesterQuarterNeed, gpaPlan };
})();

/* ------------------- Spaced Repetition (SM-2 + Ladder) ------------------- */
window.SRS = (() => {
  const DAY = 86400000;
  const fresh = () => ({ stage: 0, due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0, last: null, seen: false });
  const ensure = c => (c.srs ||= fresh());
  const isNew = c => !ensure(c).seen;
  const isLearning = c => ensure(c).seen && c.srs.stage < 2;
  const isDue = (c, now = Date.now()) => ensure(c).stage >= 2 && c.srs.due <= now;
  function mastery(c) { const s = ensure(c); if (!s.seen) return 'new'; if (s.stage < 2) return 'learning'; return s.interval >= 21 ? 'mastered' : 'reviewing'; }
  function rate(c, q) {
    const s = ensure(c); s.seen = true; s.last = Date.now();
    if (s.stage < 2) { s.stage = 2; s.interval = q >= 4 ? 3 : 1; s.reps = 1; }
    else if (q === 1) { s.lapses++; s.interval = 0; s.reps = 0; s.ease = Math.max(1.3, s.ease - 0.2); s.stage = 1; }
    else {
      s.reps++;
      if (q === 2) { s.interval = Math.max(1, Math.round(s.interval * 1.2)); s.ease = Math.max(1.3, s.ease - 0.15); }
      else if (q === 3) s.interval = s.reps === 1 ? 1 : s.reps === 2 ? 3 : Math.round(s.interval * s.ease);
      else { s.interval = s.reps === 1 ? 4 : Math.round(s.interval * s.ease * 1.3); s.ease += 0.15; }
    }
    s.due = Date.now() + (s.interval || 0) * DAY - 3600000;
  }
  function preview(c, q) { const t = structuredClone(c); rate(t, q); const d = t.srs.interval; return d === 0 ? '<10m' : d === 1 ? '1d' : d < 30 ? `${d}d` : d < 365 ? `${Math.round(d / 30)}mo` : `${U.round(d / 365, 1)}y`; }
  function step(c, correct) {
    const s = ensure(c); s.seen = true; s.last = Date.now();
    if (correct) { if (s.stage === 0) s.stage = 1; else if (s.stage === 1) { s.stage = 2; s.interval = 1; s.reps = 1; s.due = Date.now() + DAY - 3600000; } }
    else s.stage = 0;
  }
  function stats(cards) {
    const st = { new: 0, learning: 0, reviewing: 0, mastered: 0, due: 0, total: cards.length };
    for (const c of cards) { st[mastery(c)]++; if (isDue(c) || isLearning(c)) st.due++; }
    st.pct = st.total ? Math.round(((st.mastered + st.reviewing * 0.6 + st.learning * 0.25) / st.total) * 100) : 0;
    return st;
  }
  const allCards = () => Store.s.packs.flatMap(p => p.cards);
  const dueCount = () => allCards().filter(c => isDue(c) || isLearning(c)).length;
  const newCount = () => allCards().filter(isNew).length;
  return { fresh, ensure, isNew, isLearning, isDue, mastery, rate, preview, step, stats, dueCount, newCount };
})();

/* ------------------- Subtle Apple-style tactile audio ------------------- */
window.SFX = (() => {
  let ctx;
  const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, dur = 0.07, vol = 0.045, delay = 0) {
    if (!Store.s?.settings?.sound) return;
    try {
      const a = ac(); if (a.state === 'suspended') a.resume();
      const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch { }
  }
  return {
    tap: () => tone(640, 0.032, 0.022),
    good: () => { tone(587.3, 0.07, 0.04, 0); tone(880, 0.11, 0.045, 0.055); },
    bad: () => tone(260, 0.1, 0.04),
    ring: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.16, 0.045, i * 0.065)),
  };
})();

/* ------------------------------ UI primitives ------------------------------ */
window.UI = (() => {
  function toast(msg, type = 'info', ms = 3000) {
    const host = document.getElementById('toasts'); if (!host) return;
    const t = document.createElement('div'); t.className = `toast toast-${type}`; t.innerHTML = msg; t.setAttribute('role', 'status');
    host.appendChild(t); requestAnimationFrame(() => t.classList.add('show'));
    while (host.children.length > 2) host.firstChild.remove();
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 280); }, ms);
  }
  function modal(html, { wide = false, onClose } = {}) {
    close();
    const wrap = document.createElement('div'); wrap.className = 'modal-wrap'; wrap.id = 'modal';
    wrap.innerHTML = `<div class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true"><div class="sheet-grabber"></div><button class="modal-x" data-close aria-label="Close">✕</button>${html}</div>`;
    let downOnBackdrop = false;
    wrap.addEventListener('pointerdown', e => { downOnBackdrop = e.target === wrap; });
    wrap.addEventListener('click', e => { if ((downOnBackdrop && e.target === wrap) || e.target.closest('[data-close]')) { close(); onClose?.(); } });
    document.body.appendChild(wrap); document.body.classList.add('modal-open');
    requestAnimationFrame(() => wrap.classList.add('show'));
    setTimeout(() => wrap.querySelector('input:not([type=checkbox]):not([type=file]),select,textarea')?.focus(), 60);
    return wrap.querySelector('.modal');
  }
  function close() { document.getElementById('modal')?.remove(); document.body.classList.remove('modal-open'); }
  function ring(pct, size = 112, stroke = 9, color = 'var(--accent)', inner = '') {
    const r = (size - stroke) / 2, C = 2 * Math.PI * r, off = C * (1 - U.clamp(pct || 0, 0, 100) / 100);
    return `<div class="ring" style="--size:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--ring-track)" stroke-width="${stroke}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-fg"/></svg><div class="ring-inner">${inner}</div></div>`;
  }
  /** Apple Watch–style concentric Activity Rings (Study · Goals · Momentum) */
  function activityRings(p1, p2, p3, size = 128) {
    const sw = 11, gap = 3;
    const rings = [
      { p: p1, r: size / 2 - sw / 2 - 2, c: 'var(--ring-study)', bg: 'var(--ring-study-bg)' },
      { p: p2, r: size / 2 - sw * 1.5 - gap - 2, c: 'var(--ring-goals)', bg: 'var(--ring-goals-bg)' },
      { p: p3, r: size / 2 - sw * 2.5 - gap * 2 - 2, c: 'var(--ring-move)', bg: 'var(--ring-move-bg)' },
    ];
    return `<svg class="act-rings" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${rings.map(x => {
      const C = 2 * Math.PI * x.r, off = C * (1 - U.clamp(x.p || 0, 2, 100) / 100);
      return `<circle cx="${size / 2}" cy="${size / 2}" r="${x.r}" stroke="${x.bg}" stroke-width="${sw}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${x.r}" stroke="${x.c}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-fg"/>`;
    }).join('')}</svg>`;
  }
  const bar = (pct, color = 'var(--accent)') => `<div class="bar"><div class="bar-fill" style="width:${U.clamp(pct || 0, 0, 100)}%;background:${color}"></div></div>`;
  const empty = (icon, title, sub, btn = '') => `<div class="empty"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${sub}</p>${btn}</div>`;
  function sparkline(values, w = 260, h = 52, color = 'var(--green)') {
    const v = values.filter(x => x != null); if (v.length < 2) return '';
    const min = Math.min(...v) - 0.05, max = Math.max(...v) + 0.05, y = val => h - ((val - min) / (max - min || 1)) * h;
    return `<svg class="spark" viewBox="-2 -4 ${w + 4} ${h + 8}" preserveAspectRatio="none"><polyline points="${v.map((val, i) => `${(i / (v.length - 1)) * w},${y(val)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  return { toast, modal, close, ring, activityRings, bar, empty, sparkline };
})();

/* ------------------- Apple Activity Rings & Quiet Streaks ------------------- */
window.Game = (() => {
  function ensureToday() {
    const r = Store.s.ring, today = U.dateKey();
    if (r.date !== today) Store.s.ring = { date: today, cardsToday: 0, checksToday: 0, closed: false };
    return Store.s.ring;
  }
  function rings() {
    const s = Store.s, r = ensureToday(), cq = Book.currentQuarter();
    const studyGoal = 15;
    const studyPct = Math.min(100, Math.round(r.cardsToday / studyGoal * 100));
    const withGoals = s.classes.filter(c => c.goal);
    const hitGoals = withGoals.filter(c => (Book.quarterGrade(c, cq) ?? 0) >= c.goal).length;
    const goalsPct = withGoals.length ? Math.round(hitGoals / withGoals.length * 100) : (s.classes.length ? 50 : 0);
    const movePct = Math.min(100, Math.round(((r.cardsToday > 0 ? 40 : 0) + (r.checksToday > 0 ? 35 : 0) + (s.game.lastActive === U.dateKey() ? 25 : 0))));
    return {
      study: { pct: studyPct, label: `${r.cardsToday}/${studyGoal} cards` },
      goals: { pct: goalsPct, label: withGoals.length ? `${hitGoals}/${withGoals.length} on goal` : 'Set class goals' },
      move: { pct: movePct, label: `${s.game.streak || 0}-day streak` },
    };
  }
  function markActive() {
    const g = Store.s.game, today = U.dateKey();
    g.activity[today] = (g.activity[today] || 0) + 1;
    if (g.lastActive === today) return;
    const gap = g.lastActive ? U.daysBetween(U.parseDate(g.lastActive), new Date()) : null;
    if (gap === 1) g.streak++;
    else if (gap === 2 && g.freezes > 0) { g.freezes--; g.streak++; UI.toast('Streak Freeze kept your streak alive.', 'info'); }
    else g.streak = 1;
    g.lastActive = today;
    if (g.streak % 7 === 0 && g.freezes < 2) g.freezes++;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
  }
  function logCard(n = 1) {
    const r = ensureToday(); r.cardsToday += n;
    markActive();
    if (!r.closed && r.cardsToday >= 15) {
      r.closed = true; Store.s.game.stats.ringsClosed++; SFX.ring();
      UI.toast('Study Ring closed for today.', 'success', 3800);
    }
    Store.save();
  }
  function logCheck() { ensureToday().checksToday++; markActive(); Store.save(); }
  function addXP(n) { Store.s.game.xp += n; Store.save(); App.updateChrome?.(); }
  const LINES = [
    'Steady progress beats cramming.', 'One focused session changes the whole week.', 'Consistency compounds.',
    'Small reps today protect your GPA tomorrow.', 'Keep closing your rings.', 'Every quarter builds the transcript.',
  ];
  return { rings, markActive, logCard, logCheck, addXP, LINES };
})();
