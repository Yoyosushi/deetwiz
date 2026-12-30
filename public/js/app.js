/* =========================================================================
   DeetWiz v3 — app shell: Apple navigation, DeetWiz Cloud Accounts via HAC,
   Canvas integration, auto-computed graduation/EOCs
   ========================================================================= */
window.Views = window.Views || {};

window.App = (() => {
  const TABS = [
    { id: 'home', icon: 'home', label: 'Home' },
    { id: 'grades', icon: 'grades', label: 'Grades' },
    { id: 'gpa', icon: 'gpa', label: 'GPA' },
    { id: 'study', icon: 'study', label: 'Study' },
    { id: 'calendar', icon: 'calendar', label: 'Calendar' },
  ];
  const EXTRA = [
    { id: 'service', icon: 'service', label: 'Service' },
  ];
  const ALL = [...TABS, ...EXTRA, { id: 'account', icon: 'home', label: 'Account' }];
  const ALIAS = { planner: 'calendar', grad: 'gpa', college: 'gpa', resources: 'gpa', roadmap: 'gpa', me: 'account', focus: 'study' };

  const SUBJECT_META = {
    science: { name: 'Science', color: '#10b981' }, math: { name: 'Math', color: '#7c5cff' },
    english: { name: 'English', color: '#f59e0b' }, social: { name: 'Social Studies', color: '#f43f5e' },
    lote: { name: 'World Language', color: '#a855f7' }, tech: { name: 'Computer Science', color: '#0ea5e9' },
    finearts: { name: 'Fine Arts', color: '#ec4899' }, other: { name: 'Other', color: '#8e8e93' },
  };
  const folderKey = subject => SUBJECT_META[subject] ? subject : 'other';
  const COLORS = ['#7c5cff', '#10b981', '#0ea5e9', '#f59e0b', '#f43f5e', '#a855f7', '#6366f1', '#14b8a6'];
  let current = 'home', prevView = null, params = [], lastKey = '';
  let deferredInstall = null;

  const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = () => /Android/i.test(navigator.userAgent);
  const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && innerWidth <= 860);
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  /* ---------------- Routing ---------------- */
  function route() {
    UI.close();
    let [id, ...rest] = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    if (ALIAS[id]) id = ALIAS[id];
    current = ALL.find(r => r.id === id) ? id : 'home';
    params = rest.map(decodeURIComponent);
    const key = `${current}/${params.join('/')}`;
    render(key !== lastKey);
    if (key !== lastKey) scrollTo({ top: 0, behavior: 'instant' });
    lastKey = key;
  }
  function render(animate = false) {
    if (prevView && Views[prevView]?.cleanup) Views[prevView].cleanup();
    if (!Store.s.auth.token || !Store.s.profile.onboarded) { prevView = null; return welcome(); }
    document.body.classList.remove('gate');
    const view = document.getElementById('view'), r = ALL.find(x => x.id === current);
    view.onclick = view.onchange = view.oninput = view.onsubmit = view.ondragover = view.ondragleave = view.ondrop = null;
    view.classList.remove('page-drop');
    document.getElementById('pageTitle').textContent = r.label;
    document.title = `${r.label} — DeetWiz`;
    document.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === current));
    prevView = current;
    try { view.innerHTML = Views[current].render(params); Views[current].bind?.(view, params); }
    catch (e) { console.error(e); view.innerHTML = `<div class="card"><h3>Unable to display this view</h3><p class="muted">${U.esc(e.message)}</p></div>`; }
    if (animate) { view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter'); }
    updateChrome();
  }
  function refresh() {
    const view = document.getElementById('view');
    const y = scrollY;
    const prevH = view ? view.offsetHeight : 0;
    if (view && prevH) view.style.minHeight = prevH + 'px';
    render(false);
    scrollTo({ top: y, behavior: 'instant' });
    requestAnimationFrame(() => {
      scrollTo({ top: y, behavior: 'instant' });
      if (view) view.style.minHeight = '';
    });
  }

  function updateChrome() {
    const s = Store.s, initial = (s.profile.firstName || '?')[0].toUpperCase();
    document.getElementById('streakBtn').innerHTML = `${Ico.flame()}<span>${s.game.streak}</span>`;
    document.getElementById('acctBtn').textContent = initial;
    document.getElementById('sidebarAcct').innerHTML = `<span class="avatar-sm">${U.esc(initial)}</span><div class="grow"><b class="ellipsis block">${U.esc(s.profile.name || 'Account')}</b><small class="muted block">${U.esc(s.profile.schoolName || 'Frisco ISD')}</small></div>${Ico.chev()}`;
    const dark = isDark();
    document.getElementById('themeBtn').innerHTML = dark ? Ico.sun() : Ico.moon();
    const due = SRS.dueCount();
    document.querySelectorAll('[data-route="study"] .badge-dot').forEach(b => { b.textContent = due; b.hidden = !due; });
    const sb = document.getElementById('syncBtn');
    sb.innerHTML = `<span class="${syncing ? 'spin' : ''}">${Ico.sync()}</span><span class="hide-sm">${syncing ? 'Syncing' : s.auth.lastSync ? U.ago(s.auth.lastSync) : 'Sync'}</span>`;
    sb.classList.toggle('busy', syncing);
  }
  function buildNav() {
    const item = r => `<a href="#/${r.id}" data-route="${r.id}">${Ico[r.icon]()}<span>${r.label}</span>${r.id === 'study' ? '<span class="badge-dot" hidden></span>' : ''}</a>`;
    document.getElementById('nav').innerHTML = TABS.map(item).join('') + '<div class="nav-div"></div>' + EXTRA.map(item).join('');
    document.getElementById('tabbar').innerHTML = TABS.map(r => `<a href="#/${r.id}" data-route="${r.id}"><span class="tb-ico">${Ico[r.icon]()}${r.id === 'study' ? '<span class="badge-dot" hidden></span>' : ''}</span><small>${r.label}</small></a>`).join('');
  }
  function isDark() {
    return document.documentElement.dataset.theme === 'dark';
  }
  function applyTheme() {
    const a = Store.s.profile.appearance || 'auto';
    const dark = a === 'dark' || (a === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const col = dark ? '#000000' : '#f5f5f7';
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.content = col; });
  }

  /* ---------------- Merge HAC + Canvas data into DeetWiz Account ---------------- */
  const codeOf = x => String(x || '').split(/\s/)[0].toUpperCase();
  function applySyncedData(hac, canvas) {
    const s = Store.s, notes = [];
    if (hac) {
      if (hac.student?.name) { s.profile.name = U.fullName(hac.student.name); s.profile.firstName = U.firstName(hac.student.name); }
      if (hac.student?.grade) {
        s.profile.grade = hac.student.grade;
        const endYear = Number(U.schoolYear().split('-')[1]);
        s.profile.gradYear = endYear + (12 - Math.min(12, Math.max(6, hac.student.grade)));
      }
      if (hac.student?.building) { s.profile.schoolName = hac.student.building; const sc = FISD.SCHOOLS.find(x => U.normalize(hac.student.building).includes(U.normalize(x.name.replace(' High School', '')))); if (sc) s.profile.school = sc.code; }
      if (hac.student?.counselor) s.profile.counselor = hac.student.counselor;
      s.hac.currentQuarter = hac.currentQuarter || s.hac.currentQuarter;
      s.hac.gpa = hac.transcript?.gpa || s.hac.gpa || {};
      s.hac.eocs = hac.testScores?.eocs || s.hac.eocs || {};
      s.hac.testScores = hac.testScores?.scores || s.hac.testScores || [];
      s.hac.attendance = hac.attendance || s.hac.attendance || { absences: 0, tardies: 0 };
      s.hac.fetchedAt = hac.fetchedAt;

      const seen = new Set(), byKey = new Map(s.classes.map(c => [c.key, c]));
      for (const [q, list] of Object.entries(hac.quarters || {})) for (const hc of list) {
        const key = (hc.code || U.normalize(hc.title)).toUpperCase(); seen.add(key);
        let c = byKey.get(key);
        const cleanName = U.cleanClassName(U.titleCase(hc.title));
        if (!c) {
          const g = FISD.guessCourse(cleanName);
          c = { id: U.uid(), key, code: hc.code, name: cleanName, tier: g.tier, dual: g.dual, subject: g.subject, credits: g.credits || 0.5, color: COLORS[s.classes.length % COLORS.length], q: {}, rc: {}, delta: {}, deltaAt: {}, goal: null, upcoming: [] };
          s.classes.push(c); byKey.set(key, c);
        } else {
          c.name = U.cleanClassName(c.name || cleanName);
        }
        c.rawTitle = hc.title;
        const prev = Book.quarterGrade(c, q);
        c.q[q] = { avg: hc.average, assignments: hc.assignments, categories: hc.categories };
        const next = Book.quarterGrade(c, q);
        if (prev != null && next != null && Math.abs(next - prev) >= 0.05) {
          c.delta ||= {}; c.deltaAt ||= {};
          c.delta[q] = U.round(next - prev, 1);
          c.deltaAt[q] = Date.now();
        }
      }
      if (seen.size) s.classes = s.classes.filter(c => seen.has(c.key));
      for (const sc of hac.schedule || []) { const c = byKey.get(codeOf(sc.code)); if (c) { c.period = sc.period ?? c.period; c.teacher = sc.teacher ? U.fullName(sc.teacher) : c.teacher; c.room = sc.room; } }
      for (const r of hac.reportCard || []) { const c = byKey.get(codeOf(r.code)); if (!c) continue; c.rc = {}; for (const k of ['q1', 'q2', 'q3', 'q4', 's1', 's2', 'ex1', 'ex2']) if (r[k] != null) c.rc[k] = r[k]; if (!c.period && r.period) c.period = r.period; if (r.credit >= 2) c.credits = 1; }
      s.classes.sort((a, b) => (a.period ?? 99) - (b.period ?? 99));

      const cq = hac.currentQuarter || Book.currentQuarter(), soon = U.dateKey(new Date(Date.now() - 14 * 864e5));
      for (const c of s.classes) {
        c.upcoming ||= [];
        const graded = (c.q[cq]?.assignments || []).filter(a => a.score != null);
        for (const u of c.upcoming.filter(u => !u.done)) {
          const hit = graded.find(a => U.similarity(a.name, u.name) >= 0.7);
          if (hit) { u.done = true; u.result = hit.score / hit.total * 100; notes.push(`${c.name}: “${hit.name}” graded (${U.fix(u.result, 0)}%)`); }
        }
        for (const a of (c.q[cq]?.assignments || []).filter(a => a.score == null && !a.status && (!a.date || a.date >= soon))) {
          if (!c.upcoming.some(u => U.similarity(u.name, a.name) >= 0.8)) c.upcoming.push({ id: U.uid(), name: a.name, category: a.category, total: a.total || 100, date: a.date, source: 'hac' });
        }
        c.upcoming = c.upcoming.filter(u => !u.done || (u.resolvedAt ||= Date.now()) > Date.now() - 30 * 864e5);
      }

      if (hac.transcript?.years?.length) {
        const rows = [];
        for (const y of hac.transcript.years) for (const tc of y.courses) {
          const n1 = /^\d/.test(tc.s1) ? Number(tc.s1) : null, n2 = /^\d/.test(tc.s2) ? Number(tc.s2) : null;
          const sems = [n1, n2].filter(v => v != null).length || 1;
          const name = U.cleanClassName(U.titleCase(tc.title)), g = FISD.guessCourse(name);
          const prev = s.transcript.find(t => t.source === 'hac' && t.code === tc.code && t.year === y.year);
          rows.push({ id: prev?.id || U.uid(), source: 'hac', code: tc.code, year: y.year, name, gradeLevel: y.grade || null, s1: n1, s2: n2,
            credits: tc.credit ? Math.max(0.5, tc.credit / sems) : 0.5, tier: prev?.tierSet ? prev.tier : g.tier, tierSet: prev?.tierSet, dual: prev?.tierSet ? prev.dual : g.dual, subject: g.subject,
            passfail: /^P$/i.test(tc.s1) || /^P$/i.test(tc.s2) || g.passfail, optOut: prev?.optOut || false, status: 'completed' });
        }
        s.transcript = [...rows, ...s.transcript.filter(t => t.source !== 'hac')];
      }
    }

    if (canvas) {
      s.canvas = {
        connected: !!canvas.connected, method: canvas.method || null, message: canvas.message || '',
        courses: canvas.courses || [], items: canvas.items || [], announcements: canvas.announcements || [], missing: canvas.missing || [],
        fetchedAt: canvas.fetchedAt || null,
      };
      // Match Canvas courses & upcoming assignments into HAC classes automatically!
      for (const c of s.classes) {
        const match = (s.canvas.courses || []).find(cv => (c.code && cv.code && codeOf(cv.code) === codeOf(c.code)) || U.similarity(c.name, cv.name) >= 0.65);
        if (match) {
          c.canvasUrl = match.url; c.canvasId = match.id;
          const today = U.dateKey();
          for (const it of (s.canvas.items || []).filter(i => i.courseId === match.id && !i.submitted && i.due && i.due >= today)) {
            if (!c.upcoming.some(u => U.similarity(u.name, it.title) >= 0.78)) {
              const cats = Book.qData(c, Book.currentQuarter())?.categories || [];
              c.upcoming.push({ id: U.uid(), name: it.title, category: /test|exam|quiz|essay|project/i.test(it.title) ? Book.mainCategory(cats) : (cats[1]?.name || Book.mainCategory(cats)), total: it.points || 100, date: it.due, source: 'canvas', url: it.url });
            }
          }
        }
      }
    }

    for (const c of s.classes) ensureFolder(folderKey(c.subject));
    ensureFolder('other');
    s.auth.lastSync = Date.now();
    Store.saveNow();
    return notes;
  }
  function ensureFolder(key) {
    const s = Store.s; let f = s.folders.find(x => x.key === key);
    if (!f) { const m = SUBJECT_META[key] || SUBJECT_META.other; f = { id: U.uid(), key, name: m.name, color: m.color }; s.folders.push(f); }
    return f;
  }
  const folderClasses = f => Store.s.classes.filter(c => folderKey(c.subject) === f.key).map(c => c.name);

  /* ---------------- Auth & Cloud Sync API ---------------- */
  let syncing = false;
  async function api(path, body, { signal } = {}) {
    let res;
    try { res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal }); }
    catch (err) {
      if (err?.name === 'AbortError') throw err;
      throw new Error('Unable to connect to DeetWiz. Check your connection.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || `Error ${res.status}`), { relogin: data.relogin, status: res.status });
    return data;
  }
  async function signIn(username, password) {
    const r = await api('/api/auth/login', { username, password });
    Store.s.auth.token = r.token; Store.s.auth.accountId = r.accountId; Store.s.auth.user = username;
    if (r.account) { Store.hydrateFromCloud(r.account); applyTheme(); }
    const notes = applySyncedData(r.data, r.canvas);
    return { isNew: r.isNew, restored: !!r.account, canvasConnected: !!r.canvas?.connected, notes };
  }
  async function sync({ quiet = false } = {}) {
    if (syncing || !Store.s.auth.token) return;
    syncing = true; updateChrome();
    try {
      const r = await api('/api/sync', { token: Store.s.auth.token });
      const notes = applySyncedData(r.data, r.canvas);
      notes.forEach(n => UI.toast(U.esc(n), 'success', 4500));
      if (!quiet) { SFX.good(); UI.toast(r.canvas?.connected ? 'Synced HAC, Canvas & DeetWiz Cloud.' : 'Synced HAC & DeetWiz Cloud.', 'success'); }
      syncing = false; refresh();
    } catch (e) {
      syncing = false; updateChrome();
      if (e.relogin) reloginModal(e.message); else if (!quiet) UI.toast(U.esc(e.message), 'error', 4500);
    }
  }
  function reloginModal(msg) {
    const m = UI.modal(`<h2>Sign in to HAC</h2><p class="muted">${U.esc(msg || 'Confirm your Frisco ISD credentials to continue syncing.')}</p>
      <form id="rl"><label>Student ID<input name="u" autocomplete="username" value="${U.esc(Store.s.auth.user)}" required/></label>
      <label>Password<input name="p" type="password" autocomplete="current-password" required/></label>
      <button class="btn btn-primary btn-block">Continue</button><p class="tiny danger" id="rl-msg"></p></form>`);
    m.querySelector('#rl').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'Signing in…';
      try { await signIn(f.get('u').trim(), f.get('p')); UI.close(); SFX.good(); UI.toast('Reconnected.', 'success'); refresh(); }
      catch (err) { m.querySelector('#rl-msg').textContent = err.message; b.disabled = false; b.textContent = 'Continue'; }
    };
  }

  /* ---------------- Apple-style Sign-In & Goal Setup ---------------- */
  function welcome() {
    document.body.classList.add('gate');
    const view = document.getElementById('view'), s = Store.s;
    if (s.auth.token && !s.profile.onboarded) return goalsStep();
    view.innerHTML = `
      <div class="gate-wrap">
        <div class="gate-head">
          <div class="app-icon"><img src="logo.jpg" alt="DeetWiz" class="brand-logo" /></div>
          <h1>DeetWiz</h1>
          <p class="muted">Grades, Canvas, FISD GPA, and Smart Study — built for Frisco ISD.</p>
        </div>
        <form class="card gate-card" id="hacForm">
          <div class="inset-fields">
            <input name="u" placeholder="FISD Student ID" autocomplete="username" inputmode="text" required autofocus />
            <div class="pw"><input name="p" type="password" placeholder="HAC Password" autocomplete="current-password" required /><button type="button" class="pw-btn" id="pwEye">Show</button></div>
          </div>
          <button class="btn btn-primary btn-lg btn-block" id="hacGo">Sign In with HAC</button>
          <p class="tiny danger center" id="hacMsg" role="alert"></p>
          <p class="tiny muted center gate-note">${Ico.lock()} Creates your encrypted DeetWiz account automatically using your Frisco ISD HAC & Canvas login. Saved on this device.</p>
        </form>
      </div>`;
    view.querySelector('#pwEye').onclick = e => { const i = view.querySelector('input[name=p]'); const show = i.type === 'password'; i.type = show ? 'text' : 'password'; e.target.textContent = show ? 'Hide' : 'Show'; };
    view.querySelector('#hacForm').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), btn = view.querySelector('#hacGo'), msg = view.querySelector('#hacMsg');
      btn.disabled = true; msg.textContent = ''; btn.textContent = 'Connecting HAC & Canvas…';
      try {
        const res = await signIn(f.get('u').trim(), f.get('p'));
        Game.markActive(); SFX.good();
        if (res.restored && Store.s.profile.onboarded) {
          UI.toast(`Welcome back, ${U.esc(Store.s.profile.firstName)}. Your DeetWiz account is synced.`, 'success');
          location.hash = '#/home'; route();
        } else goalsStep(res.canvasConnected);
      } catch (err) { SFX.bad(); msg.textContent = err.message; btn.disabled = false; btn.textContent = 'Sign In with HAC'; }
    };
  }
  function goalsStep(canvasOk) {
    const s = Store.s, view = document.getElementById('view'), cq = Book.currentQuarter(), gpa = gpaNow();
    view.innerHTML = `
      <div class="gate-wrap wide">
        <div class="gate-head">
          <p class="eyebrow">DeetWiz Account Created</p>
          <h1>Welcome, ${U.esc(s.profile.firstName || 'there')}.</h1>
          <p class="muted">Synced ${s.classes.length} classes from HAC${canvasOk ? ' and connected Canvas' : ''}. Set the averages you’re aiming for.</p>
        </div>
        <form class="card gate-card wide" id="goalForm">
          <div class="inset-list">${s.classes.map(c => { const g = Book.quarterGrade(c, cq); return `
            <div class="list-row"><span class="dot" style="background:var(--accent)"></span><div class="grow"><b class="ellipsis block">${U.esc(U.cleanClassName(c.name))}</b><small class="muted">Current ${U.fix(g, 1)}</small></div>
            <div class="stepper"><button type="button" data-d="-1" aria-label="Lower">−</button><input type="number" name="g-${c.id}" value="${c.goal || (g != null && g >= 90 ? Math.min(100, Math.ceil(g / 5) * 5 > g ? Math.ceil(g / 5) * 5 : 95) : 90)}" min="50" max="100" step="1"/><button type="button" data-d="1" aria-label="Higher">+</button></div></div>`; }).join('')}
            <div class="list-row"><span class="dot" style="background:var(--accent)"></span><div class="grow"><b class="block">FISD Weighted GPA</b><small class="muted">Current ${U.fix(gpa.weighted, 3)}</small></div>
            <div class="stepper"><button type="button" data-d="-0.05">−</button><input type="number" name="gpa" value="${s.goals.gpa || (gpa.weighted ? Math.min(6, U.round(Math.ceil(gpa.weighted * 10 + 0.5) / 10, 1)) : 5)}" step="0.05" min="2" max="6"/><button type="button" data-d="0.05">+</button></div></div>
          </div>
          <div class="gate-actions">
            <button class="btn btn-primary btn-lg btn-block">Continue to DeetWiz</button>
            <button type="button" class="btn btn-text btn-block" id="skipGoals">Set up later</button>
          </div>
        </form>
      </div>`;
    view.querySelectorAll('.stepper button').forEach(b => b.onclick = () => { SFX.tap(); const i = b.parentElement.querySelector('input'); i.value = U.round(U.clamp(Number(i.value) + Number(b.dataset.d), Number(i.min), Number(i.max)), 2); });
    const finish = save => {
      if (save) { const f = new FormData(view.querySelector('#goalForm')); for (const c of s.classes) { const v = Number(f.get(`g-${c.id}`)); if (v) c.goal = v; } s.goals.gpa = Number(f.get('gpa')) || null; }
      s.profile.onboarded = true; Store.saveNow(); SFX.ring();
      location.hash = '#/home'; route();
    };
    view.querySelector('#goalForm').onsubmit = e => { e.preventDefault(); finish(true); };
    view.querySelector('#skipGoals').onclick = () => finish(false);
  }

  /* ---------------- GPA & Auto-Graduation Helpers ---------------- */
  const completedCourses = () => Store.s.transcript.filter(c => c.status !== 'planned');
  function currentAsCourses() {
    const s = Store.s, yr = U.schoolYear();
    const tx = s.transcript.filter(t => t.source === 'hac' && t.year === yr);
    return s.classes.map(c => {
      const t = tx.find(t => (t.code && c.code && codeOf(t.code) === codeOf(c.code)) || U.normalize(t.name) === U.normalize(c.name));
      const b1 = Book.semesterBreakdown(c, 's1'), b2 = Book.semesterBreakdown(c, 's2');
      const s1 = t?.s1 != null ? null : b1.grade;
      const s2has = ['q3', 'q4'].some(q => Book.quarterGrade(c, q) != null) || c.rc?.s2 != null;
      const s2 = t?.s2 != null ? null : (s2has ? b2.grade : null);
      return { id: c.id, name: c.name, tier: c.tier, dual: c.dual, credits: c.credits || 0.5, subject: c.subject, passfail: c.passfail, optOut: c.optOut, s1, s2, b1, b2, current: true, gradeLevel: s.profile.grade };
    });
  }
  function gpaNow(opts = {}) {
    const incl = opts.includeCurrent ?? Store.s.settings.includeCurrent;
    return GPA.calc(incl ? [...completedCourses(), ...currentAsCourses()] : completedCourses(), Store.s.profile.gradYear);
  }
  /** 100% auto-computed credit progress from HAC transcript + current classes + manually added courses */
  function creditSummary() {
    const s = Store.s, bySub = {};
    Object.keys(FISD.SUBJECTS).forEach(k => bySub[k] = { earned: 0, prog: 0 });
    const add = (c, kind, amt) => { (bySub[c.subject] || bySub.elective)[kind] += amt; };
    for (const c of completedCourses()) {
      const per = Number(c.credits) || 0.5, ap = GPA.averagePass(c.s1, c.s2);
      for (const sem of ['s1', 's2']) { const g = c[sem]; if (g == null || g === '') continue; if (Number(g) >= 70 || ap) add(c, 'earned', per); }
    }
    for (const c of currentAsCourses()) add(c, 'prog', (Number(c.credits) || 0.5) * 2);
    const out = {}, spill = { earned: 0, prog: 0 };
    for (const r of FISD.GRAD_REQS) {
      if (r.key === 'elective') continue;
      const b = bySub[r.key]; let room = r.need; const o = {};
      for (const k of ['earned', 'prog']) { const take = Math.min(room, b[k]); o[k] = take; room -= take; spill[k] += b[k] - take; }
      out[r.key] = o;
    }
    out.elective = { earned: bySub.elective.earned + spill.earned, prog: bySub.elective.prog + spill.prog };
    const total = { earned: U.sum(Object.values(bySub).map(x => x.earned)), prog: U.sum(Object.values(bySub).map(x => x.prog)) };
    return { out, total };
  }

  /* ---------------- Visual "Add to Home Screen" Install Guide ---------------- */
  function installGuide({ manual = false } = {}) {
    let plat = isAndroid() ? 'android' : 'ios';
    const iosSteps = () => `
      <div class="install-steps">
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="grow"><b>Tap the Share button</b><small class="muted block">In Safari’s bottom toolbar</small></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 68" class="mock-svg">
              <rect x="6" y="8" width="308" height="52" rx="16" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <path d="M40 34l8-8m-8 8l8 8" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/>
              <path d="M98 26l8 8-8 8" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>
              <rect x="136" y="14" width="48" height="40" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
              <g transform="translate(148 22)" stroke="var(--accent)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 14V2"/><path d="M8 6l4-4 4 4"/><path d="M5 10v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10"/>
              </g>
              <g transform="translate(212 24)" stroke="var(--muted)" stroke-width="1.8" fill="none" opacity="0.55">
                <path d="M2 4h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H2V4z"/><path d="M22 4h-7a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h8V4z"/>
              </g>
              <g transform="translate(268 25)" stroke="var(--muted)" stroke-width="1.8" fill="none" opacity="0.55">
                <rect x="2" y="2" width="12" height="12" rx="2.5"/><path d="M16 6h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-2"/>
              </g>
            </svg>
          </div>
        </div>

        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="grow"><b>Tap “Add to Home Screen”</b><small class="muted block">Scroll down slightly in the Share sheet</small></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 96" class="mock-svg">
              <rect x="12" y="6" width="296" height="84" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <line x1="26" y1="34" x2="294" y2="34" stroke="var(--sep)" stroke-width="1"/>
              <line x1="26" y1="64" x2="294" y2="64" stroke="var(--sep)" stroke-width="1"/>
              <text x="26" y="24" fill="var(--muted)" font-size="11.5" font-family="-apple-system,Inter,sans-serif" opacity="0.65">Copy Link</text>
              <rect x="16" y="36" width="288" height="27" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
              <text x="28" y="54" fill="var(--accent)" font-size="12.5" font-weight="600" font-family="-apple-system,Inter,sans-serif">Add to Home Screen</text>
              <g transform="translate(274 41)" stroke="var(--accent)" stroke-width="1.9" fill="none" stroke-linecap="round">
                <rect x="0.5" y="0.5" width="16" height="16" rx="4"/><path d="M8.5 4.5v8M4.5 8.5h8"/>
              </g>
              <text x="26" y="81" fill="var(--muted)" font-size="11.5" font-family="-apple-system,Inter,sans-serif" opacity="0.65">Add Bookmark</text>
            </svg>
          </div>
        </div>

        <div class="install-step">
          <div class="step-meta"><span class="step-num">3</span><div class="grow"><b>Tap “Add” in the top right</b><small class="muted block">DeetWiz opens full-screen from your Home Screen</small></div></div>
          <div class="mock-confirm" aria-hidden="true">
            <div class="mock-confirm-bar">
              <span class="muted tiny">Cancel</span>
              <b class="tiny">Add to Home Screen</b>
              <span class="mock-add-pill">Add</span>
            </div>
            <div class="mock-confirm-row">
              <span class="mock-app-ico"><img src="logo.jpg" alt="" class="brand-logo" /></span>
              <div class="grow">
                <b class="block small">DeetWiz</b>
                <small class="muted tiny">deetwiz.onrender.com</small>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    const androidSteps = () => `
      ${deferredInstall ? `<button type="button" class="btn btn-primary btn-lg btn-block" id="instNative" style="margin-bottom:12px">${Ico.download()} Install DeetWiz Now</button>` : ''}
      <div class="install-steps">
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="grow"><b>Tap the 3-dot menu (⋮)</b><small class="muted block">Top-right corner of Chrome</small></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 56" class="mock-svg">
              <rect x="6" y="6" width="308" height="44" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <rect x="18" y="14" width="236" height="28" rx="14" fill="var(--surface-2)"/>
              <text x="34" y="32" fill="var(--muted)" font-size="11.5" font-family="-apple-system,Inter,sans-serif">deetwiz.onrender.com</text>
              <rect x="266" y="11" width="38" height="34" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
              <circle cx="285" cy="21" r="2.1" fill="var(--accent)"/>
              <circle cx="285" cy="28" r="2.1" fill="var(--accent)"/>
              <circle cx="285" cy="35" r="2.1" fill="var(--accent)"/>
            </svg>
          </div>
        </div>

        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="grow"><b>Tap “Install app”</b><small class="muted block">Or “Add to Home screen”</small></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 84" class="mock-svg">
              <rect x="12" y="6" width="296" height="72" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <text x="26" y="25" fill="var(--muted)" font-size="11.5" font-family="-apple-system,Inter,sans-serif" opacity="0.65">Share…</text>
              <rect x="16" y="33" width="288" height="30" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
              <g transform="translate(26 39)" stroke="var(--accent)" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <rect x="4" y="1" width="10" height="16" rx="2"/><path d="M9 5v6m-2.5-2.5L9 11l2.5-2.5"/>
              </g>
              <text x="52" y="52" fill="var(--accent)" font-size="12.5" font-weight="600" font-family="-apple-system,Inter,sans-serif">Install app</text>
            </svg>
          </div>
        </div>

        <div class="install-step">
          <div class="step-meta"><span class="step-num">3</span><div class="grow"><b>Tap “Install” to confirm</b><small class="muted block">Adds DeetWiz right to your Home Screen</small></div></div>
          <div class="mock-confirm" aria-hidden="true">
            <div class="mock-confirm-row">
              <span class="mock-app-ico"><img src="logo.jpg" alt="" class="brand-logo" /></span>
              <div class="grow">
                <b class="block small">Install DeetWiz?</b>
                <small class="muted tiny">deetwiz.onrender.com</small>
              </div>
              <span class="mock-add-pill">Install</span>
            </div>
          </div>
        </div>
      </div>`;

    const m = UI.modal(`
      <div class="install-head">
        <div class="install-icon"><img src="logo.jpg" alt="DeetWiz" class="brand-logo" /></div>
        <div class="grow">
          <h2>Add DeetWiz to Your Home Screen</h2>
          <p class="muted small">Full-screen native feel, instant open, zero browser clutter.</p>
        </div>
      </div>
      <div class="segmented sm full" id="instTabs" style="margin:12px 0">
        <button type="button" data-plat="ios" class="${plat === 'ios' ? 'active' : ''}">iPhone / iPad</button>
        <button type="button" data-plat="android" class="${plat === 'android' ? 'active' : ''}">Android</button>
      </div>
      <div id="instBody"></div>
      <div class="install-actions">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="instOk">Got it</button>
        ${manual ? '' : '<button type="button" class="btn btn-text btn-block" id="instNever">Don’t show again</button>'}
      </div>`, { wide: true });

    const drawBody = () => {
      m.querySelector('#instBody').innerHTML = plat === 'android' ? androidSteps() : iosSteps();
      const nat = m.querySelector('#instNative');
      if (nat) nat.onclick = async () => {
        if (!deferredInstall) return;
        deferredInstall.prompt();
        const choice = await deferredInstall.userChoice.catch(() => ({}));
        deferredInstall = null;
        if (choice.outcome === 'accepted') { SFX.ring(); UI.toast('DeetWiz is installing!', 'success'); UI.close(); }
        else drawBody();
      };
    };
    drawBody();
    m.querySelectorAll('#instTabs button').forEach(b => b.onclick = () => {
      SFX.tap(); plat = b.dataset.plat;
      m.querySelectorAll('#instTabs button').forEach(x => x.classList.toggle('active', x === b));
      drawBody();
    });
    m.querySelector('#instOk').onclick = () => { SFX.tap(); try { sessionStorage.setItem('deetwiz-install-seen', '1'); } catch { } UI.close(); };
    m.querySelector('#instNever')?.addEventListener('click', () => { SFX.tap(); try { localStorage.setItem('deetwiz-install-dismissed', '1'); } catch { } UI.close(); });
  }

  function signOut() {
    if (!confirm('Sign out of DeetWiz on this device? Your cloud account stays saved when you sign back in with HAC.')) return;
    Store.reset(); location.hash = '#/home'; location.reload();
  }

  function init() {
    Store.load(); applyTheme(); buildNav();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
    document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
    document.addEventListener('gestureend', e => e.preventDefault(), { passive: false });
    document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
    let lastTouchEnd = 0;
    document.addEventListener('touchend', e => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300 && !e.target.closest('a, button, input, textarea, select, label, .flipper, .c-day, .tile, .mc-opt, summary')) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    }, { passive: false });

    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); updateChrome(); });
    document.getElementById('themeBtn').onclick = () => {
      Store.s.profile.appearance = isDark() ? 'light' : 'dark';
      Store.save(); applyTheme(); updateChrome(); SFX.tap();
    };
    document.getElementById('syncBtn').onclick = () => sync();
    addEventListener('hashchange', route);
    addEventListener('keydown', e => { if (e.key === 'Escape') UI.close(); });
    addEventListener('beforeunload', () => Store.saveLocal());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Store.s.auth.token && Date.now() - Store.s.auth.lastSync > 15 * 60000) sync({ quiet: true }); });
    route();
    if (Store.s.auth.token && Store.s.profile.onboarded) {
      if (Date.now() - Store.s.auth.lastSync > 10 * 60000) setTimeout(() => sync({ quiet: true }), 500);
    }
    if (isMobile() && !isStandalone() && !localStorage.getItem('deetwiz-install-dismissed') && !sessionStorage.getItem('deetwiz-install-seen')) {
      setTimeout(() => { if (!document.getElementById('modal')) installGuide(); }, 900);
    }
  }

  return { init, render, refresh, updateChrome, gpaNow, currentAsCourses, completedCourses, creditSummary, sync, signOut, reloginModal, api, ensureFolder, folderClasses, folderKey, SUBJECT_META, applyTheme, installGuide, isMobile, isStandalone, COLORS, get params() { return params; } };
})();

document.addEventListener('DOMContentLoaded', App.init);
