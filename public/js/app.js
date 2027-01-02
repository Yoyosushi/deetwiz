/* =========================================================================
   DeetWiz v14.18 — Adaptive K-12 Shell, Seasonal Theme Bridge, Multi-User
   Account Switcher, Global Background Study Pill (#bgJobPill), STAAR/EOC
   Sync, Spotlight (⌘K), Pull-to-Sync & Auto-Connect HAC/Canvas
   ========================================================================= */
window.Views = window.Views || {};

window.App = (() => {
  const BASE_TABS = [
    { id: 'home', icon: 'home', label: 'Today' },
    { id: 'grades', icon: 'grades', label: 'Grades' },
    { id: 'gpa', icon: 'gpa', label: 'GPA' },
    { id: 'study', icon: 'study', label: 'Study' },
    { id: 'calendar', icon: 'calendar', label: 'Calendar' },
    { id: 'service', icon: 'service', label: 'Service' },
  ];
  const LEVEL_LABELS = {
    high: { home: 'Today', grades: 'Grades', gpa: 'GPA', study: 'Study', calendar: 'Calendar', service: 'Service' },
    middle: { home: 'Today', grades: 'Grades', gpa: 'Progress', study: 'Study', calendar: 'Calendar', service: 'Service' },
    elementary: { home: 'Today', grades: 'Classes', gpa: 'Progress', study: 'Study', calendar: 'Calendar', service: 'Badges' },
  };
  function schoolLevel(s = Store.s) {
    const F = window.FISD_DATA || window.FISD || {};
    const grade = s?.student?.grade ?? s?.profile?.grade;
    const campus = s?.student?.campus ?? s?.profile?.schoolName;
    const override = s?.settings?.schoolLevelOverride || 'auto';
    if (typeof F.getSchoolLevel === 'function') return F.getSchoolLevel(grade, campus, override);
    if (['elementary', 'middle', 'high'].includes(override)) return override;
    const gStr = String(grade ?? '').trim().toUpperCase();
    if (/^(PK|K|KG|0)$/.test(gStr)) return 'elementary';
    const gNum = Number(gStr);
    if (!isNaN(gNum) && gStr !== '') return gNum <= 5 ? 'elementary' : gNum <= 8 ? 'middle' : 'high';
    const cStr = String(campus || '').toLowerCase();
    if (/elem|primary/.test(cStr)) return 'elementary';
    if (/middle|\bms\b|junior/.test(cStr)) return 'middle';
    return 'high';
  }
  function getTabs(level = schoolLevel()) {
    const map = LEVEL_LABELS[level] || LEVEL_LABELS.high;
    return BASE_TABS.map(t => ({ ...t, label: map[t.id] || t.label }));
  }
  function getAllRoutes(level = schoolLevel()) {
    return [...getTabs(level), { id: 'account', icon: 'home', label: 'Account' }];
  }
  const ALIAS = { planner: 'calendar', grad: 'gpa', college: 'gpa', resources: 'gpa', roadmap: 'gpa', progress: 'gpa', classes: 'grades', badges: 'service', activities: 'service', me: 'account', focus: 'study' };

  const SUBJECT_META = {
    science: { name: 'Science', color: '#14D65C' }, math: { name: 'Math', color: '#0066FF' },
    english: { name: 'English', color: '#FFB800' }, social: { name: 'Social Studies', color: '#FF3B30' },
    lote: { name: 'World Language', color: '#00A3FF' }, tech: { name: 'Tech & Engineering', color: '#00C4B4' },
    finearts: { name: 'Fine Arts', color: '#FF2D55' }, other: { name: 'Other', color: '#4B6698' },
  };
  const folderKey = subject => SUBJECT_META[subject] ? subject : 'other';
  const COLORS = ['#0066FF', '#14D65C', '#00A3FF', '#FFB800', '#FF3B30', '#00C4B4', '#2B86FF'];
  let current = 'home', params = [], lastKey = '', prevView = null, lastNavLevel = '', lastBaseSub = '';
  let deferredInstall = null, syncEpoch = 0;
  let appConfig = { contactEmail: '', version: '', studyEta: null };
  const appVersion = () => window.DEETWIZ_VERSION || appConfig.version || 'v15.7';
  const studyEtaConfig = () => appConfig.studyEta || null;
  function syncSidebarLegal() {
    const ver = appVersion();
    const legalEl = document.querySelector('#sidebar .legal');
    if (legalEl) legalEl.textContent = `DeetWiz™ · © 2026 Tejas · All Rights Reserved · Independent & not affiliated with Frisco ISD · ${ver}`;
    const barCopy = document.querySelector('#appCopyrightBar .app-legal-copy');
    if (barCopy) barCopy.textContent = `© 2026 Tejas · DeetWiz™ · All Rights Reserved · ${ver}`;
  }

  /* Shared session What-If overlays so What-If propagates to Grades, Semesters & What-If GPA! */
  let whatIfMap = {};
  const getWhatIf = key => whatIfMap[key] || null;
  const ensureWhatIf = key => (whatIfMap[key] ||= { added: [], edits: {}, dropped: {} });
  const clearWhatIf = key => { if (key) delete whatIfMap[key]; else whatIfMap = {}; };
  const hasAnyWhatIf = () => Object.values(whatIfMap).some(ov => Book.hasOverlay(ov));

  const isMac = () => /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
  const isIOS = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSChrome = () => /CriOS/i.test(navigator.userAgent);
  const isAndroid = () => /Android/i.test(navigator.userAgent);
  const isMobile = () => /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent) || ((navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches) && innerWidth <= 860);
  const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function resetViewsState() {
    whatIfMap = {};
    lastKey = '';
    if (Views.grades) { Views.grades.q = null; Views.grades.tab = 'asg'; Views.grades.whatIf = false; }
    if (Views.gpa) { Views.gpa.tab = 'overview'; Views.gpa.compareActual = false; Views.gpa.paceMode = 'current'; Views.gpa.selectedPtId = null; Views.gpa.campusOverride = ''; Views.gpa.rankCache = {}; Views.gpa.rankFetching = ''; }
    if (Views.calendar) { Views.calendar.month = null; Views.calendar.selected = null; Views.calendar._lastAbsenceParam = null; }
    if (Views.study?.cleanup) Views.study.cleanup();
  }

  /* ---------------- Native-App Replace-State Routing (Zero Web Back-Swipe Stack!) ---------------- */
  function navigate(hash) {
    const clean = String(hash || '#/home').startsWith('#') ? String(hash) : `#/${String(hash).replace(/^\/+/, '')}`;
    if (location.hash !== clean) {
      try { history.replaceState(null, '', clean); }
      catch { location.hash = clean; return; }
    }
    route();
  }
  function route() {
    UI.close();
    let [id, ...rest] = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
    if (id === 'privacy') {
      if (!Store.s.auth.token || !Store.s.profile.onboarded) welcome();
      else { current = 'home'; render(false); }
      privacyModal();
      return;
    }
    if (ALIAS[id]) id = ALIAS[id];
    const allRoutes = getAllRoutes();
    current = allRoutes.find(r => r.id === id) ? id : 'home';
    params = rest.map(p => { try { return decodeURIComponent(p); } catch { return p; } });
    const key = `${current}/${params.join('/')}`;
    render(key !== lastKey);
    if (key !== lastKey) scrollTo({ top: 0, behavior: 'instant' });
    lastKey = key;
  }
  function render(animate = false) {
    if (animate) window.FX?.clearConfetti?.();
    if (prevView && Views[prevView]?.cleanup) Views[prevView].cleanup();
    if (!Store.s.auth.token || !Store.s.profile.onboarded) { prevView = null; syncBgJobPill(); return welcome(); }
    document.body.classList.remove('gate');
    const level = schoolLevel();
    if (level !== lastNavLevel) buildNav(level);
    const view = document.getElementById('view'), r = getAllRoutes(level).find(x => x.id === current) || getAllRoutes(level)[0];
    view.onclick = view.onchange = view.oninput = view.onsubmit = view.ondragover = view.ondragleave = view.ondrop = null;
    view.classList.remove('page-drop');
    const narrowSub = innerWidth <= 860;
    const subMap = {
      home: new Date().toLocaleDateString(undefined, { weekday: narrowSub ? 'short' : 'long', month: 'short', day: 'numeric' }).toUpperCase(),
      grades: `${Book.currentQuarter().toUpperCase()} · ${U.schoolYear()}`,
      gpa: level === 'elementary' ? 'MY PROGRESS & GOALS' : level === 'middle' ? 'PROGRESS & HS CREDITS' : 'FRISCO ISD',
      study: 'SMART STUDY',
      calendar: new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' }).toUpperCase(),
      service: level === 'elementary' ? 'STARS & BADGES' : level === 'middle' ? 'NJHS · 20H GOAL' : 'GRADUATION CORD · 100H',
      account: 'SETTINGS & SYNC',
    };
    lastBaseSub = subMap[current] || '';
    syncPageSub();
    document.getElementById('pageTitle').textContent = r.label;
    document.title = `${r.label} — DeetWiz`;
    document.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === current));
    const scopeKey = `${current}/${params[0] || ''}`;
    if (!animate) window.LiquidGlass?.snapshotLenses(scopeKey);
    view.classList.remove('enter');
    prevView = current;
    try { view.innerHTML = Views[current].render(params); Views[current].bind?.(view, params); }
    catch (e) { console.error(e); view.innerHTML = `<div class="card"><h3>Unable to display this view</h3><p class="muted">${U.esc(e.message)}</p></div>`; }
    if (animate) { void view.offsetWidth; view.classList.add('enter'); window.LiquidGlass?.animateEntry(view); }
    updateChrome();
    window.LiquidGlass?.syncLenses(false, scopeKey);
    window.StudyJobs?.syncView();
    syncBgJobPill();
    // Auto-pull cross-device cloud updates (service hours, packs, CBE courses) smoothly on navigation
    if (animate && ['home', 'service', 'study', 'gpa', 'account'].includes(current)) {
      Store.pullCloud().then(changed => { if (changed) { backfillDetectedGrade(Store.s); reconcileOfficialCourses(Store.s); migrateFolders(Store.s); applyTheme(); refreshWhenIdle(); } });
    }
  }
  let deferredRefresh = false, deferredBlurEl = null;
  function isEditingInView() {
    if (document.body.classList.contains('home-dragging') || (current === 'home' && Views.home?.editing)) return true;
    const el = document.activeElement;
    const view = document.getElementById('view');
    if (!el || !view || !view.contains(el)) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (tag === 'INPUT') {
      const type = String(el.type || 'text').toLowerCase();
      return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file', 'hidden'].includes(type) && !el.readOnly && !el.disabled;
    }
    return false;
  }
  function refreshWhenIdle() {
    if (!isEditingInView()) { refresh(); return; }
    if (document.body.classList.contains('home-dragging') || (current === 'home' && Views.home?.editing)) return;
    const el = document.activeElement;
    if (deferredRefresh && deferredBlurEl === el) return;
    deferredRefresh = true;
    deferredBlurEl = el;
    el.addEventListener('blur', () => {
      if (!deferredRefresh) return;
      deferredRefresh = false;
      deferredBlurEl = null;
      setTimeout(() => { if (!isEditingInView()) refresh(); else refreshWhenIdle(); }, 40);
    }, { once: true });
  }
  function refresh() {
    const view = document.getElementById('view');
    const y = scrollY, prevH = view ? view.offsetHeight : 0;
    const explicitDetailsKey = d => d.id ? `id:${d.id}` : (d.dataset?.detailsId ? `did:${d.dataset.detailsId}` : '');
    const collectDetails = root => {
      if (!root) return [];
      const list = [...root.querySelectorAll('details')];
      const sumCounts = Object.create(null);
      const sumTexts = list.map(d => {
        if (explicitDetailsKey(d)) return '';
        const sumEl = [...(d.children || [])].find(ch => ch.tagName === 'SUMMARY');
        const txt = sumEl?.textContent?.trim().replace(/\s+/g, ' ').slice(0, 60) || '';
        if (txt) sumCounts[txt] = (sumCounts[txt] || 0) + 1;
        return txt;
      });
      return list.map((d, i) => ({
        el: d,
        key: explicitDetailsKey(d) || (sumTexts[i] && sumCounts[sumTexts[i]] === 1 ? `sum:${sumTexts[i]}` : ''),
      }));
    };
    const detailsState = new Map();
    for (const item of collectDetails(view)) {
      if (item.key) detailsState.set(item.key, !!item.el.open);
    }
    if (view && prevH) view.style.minHeight = prevH + 'px';
    render(false);
    if (view && detailsState.size) {
      for (const item of collectDetails(view)) {
        if (item.key && detailsState.has(item.key)) item.el.open = detailsState.get(item.key);
      }
    }
    if (scrollY !== y) scrollTo({ top: y, behavior: 'instant' });
    requestAnimationFrame(() => {
      if (view) view.style.minHeight = '';
      if (Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: 'instant' });
    });
  }

  function syncPageSub() {
    const subEl = document.getElementById('pageSub');
    if (!subEl) return;
    let base = lastBaseSub;
    if (current === 'home') {
      base = new Date().toLocaleDateString(undefined, { weekday: innerWidth <= 860 ? 'short' : 'long', month: 'short', day: 'numeric' }).toUpperCase();
    } else if (current === 'grades') {
      base = innerWidth <= 860 ? Book.currentQuarter().toUpperCase() : `${Book.currentQuarter().toUpperCase()} · ${U.schoolYear()}`;
    }
    if (innerWidth <= 860) {
      const s = Store.s;
      const syncTag = syncing ? 'SYNCING…' : (s?.auth?.lastSync ? U.ago(s.auth.lastSync).toUpperCase() : '');
      subEl.textContent = syncTag ? (base ? `${base} · ${syncTag}` : syncTag) : base;
    } else {
      subEl.textContent = base;
    }
  }

  function syncInstallBar() {
    document.body.classList.toggle('is-standalone', isStandalone());
    const bar = document.getElementById('installBar');
    if (bar) {
      const inApp = !!U.detectInAppBrowser(navigator.userAgent, isStandalone());
      const onGate = document.body.classList.contains('gate');
      const show = isMobile() && !isStandalone() && !inApp && !onGate;
      bar.hidden = !show;
      document.body.classList.toggle('has-install-bar', show);
    }
    // Desktop PWA 1-click install affordance in sidebar when browser supports native install
    const sbBot = document.querySelector('#sidebar .sidebar-bottom');
    if (sbBot && typeof document.createElement === 'function') {
      let dBtn = document.getElementById('sidebarInstallBtn');
      const showDesk = !isMobile() && !isStandalone() && !!deferredInstall && !document.body.classList.contains('gate');
      if (showDesk && !dBtn) {
        dBtn = document.createElement('button');
        dBtn.type = 'button';
        dBtn.id = 'sidebarInstallBtn';
        dBtn.className = 'btn btn-secondary btn-sm btn-block';
        dBtn.style.marginBottom = '8px';
        dBtn.innerHTML = `${Ico.phone()} <span>Install Desktop App</span>`;
        dBtn.onclick = () => { SFX.tap(); installGuide({ manual: true, enforceWait: false }); };
        sbBot.prepend?.(dBtn);
      } else if (!showDesk && dBtn) {
        dBtn.remove();
      }
    }
  }

  function updateChrome() {
    syncSidebarLegal();
    syncInstallBar();
    syncPageSub();
    const level = schoolLevel();
    if (level !== lastNavLevel) {
      buildNav(level);
      document.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === current));
      window.LiquidGlass?.syncLenses(true);
    }
    const s = Store.s, mono = U.initials(s.profile.name || s.profile.firstName || 'DW');
    const accts = Store.listAccounts();
    const acctBtn = document.getElementById('acctBtn');
    if (acctBtn) {
      const countDot = accts.length > 1
        ? `<span class="acct-count-dot" id="acctCountDot">${accts.length > 9 ? '9+' : accts.length}</span>`
        : `<span class="acct-count-dot" id="acctCountDot" hidden></span>`;
      acctBtn.innerHTML = `<span class="acct-mono">${U.esc(mono)}</span>${countDot}`;
      acctBtn.title = accts.length > 1 ? `Switch account (${accts.length} accounts)` : 'Account & Switch User';
    }
    document.getElementById('sidebarAcct').innerHTML = `<span class="avatar-sm">${U.esc(mono)}</span><div class="grow"><b class="ellipsis block">${U.esc(s.profile.name || 'Account')}</b><small class="muted block">${accts.length > 1 ? `${accts.length} accounts · Switch` : U.esc(s.profile.schoolName || 'Frisco ISD')}</small></div>${Ico.chev()}`;
    const dark = isDark();
    document.getElementById('themeBtn').innerHTML = dark ? Ico.sun() : Ico.moon();
    document.getElementById('searchBtn').innerHTML = Ico.search();
    const unread = Notif.unreadCount();
    document.getElementById('notifBtn').innerHTML = `${Ico.bell()}${unread ? `<span class="badge-dot">${unread > 9 ? '9+' : unread}</span>` : ''}`;
    const due = SRS.dueCount();
    document.querySelectorAll('[data-route="study"] .badge-dot').forEach(b => { b.textContent = due; b.hidden = !due; });
    const unrep = Notif.unreportedAbsences().length;
    document.querySelectorAll('[data-route="calendar"] .badge-dot').forEach(b => { b.textContent = unrep; b.hidden = !unrep; });
    const sb = document.getElementById('syncBtn');
    sb.innerHTML = `<span class="${syncing ? 'spin' : ''}">${Ico.sync()}</span><span class="hide-sm">${syncing ? 'Syncing' : s.auth.lastSync ? U.ago(s.auth.lastSync) : 'Sync'}</span>`;
    sb.title = isMac() ? 'Sync HAC & Canvas (⌥S)' : 'Sync HAC & Canvas (Alt+S)';
    sb.classList.toggle('busy', syncing);
    syncBgJobPill();
  }
  function buildNav(level = schoolLevel()) {
    lastNavLevel = level;
    const tabs = getTabs(level);
    const badge = id => (id === 'study' || id === 'calendar') ? '<span class="badge-dot" hidden></span>' : '';
    const item = r => `<a href="#/${r.id}" data-route="${r.id}">${Ico[r.icon]()}<span>${r.label}</span>${badge(r.id)}</a>`;
    document.getElementById('nav').innerHTML = tabs.map(item).join('');
    document.getElementById('tabbar').innerHTML = tabs.map(r => `<a href="#/${r.id}" data-route="${r.id}" draggable="false"><span class="tb-ico">${Ico[r.icon]()}${badge(r.id)}</span><small>${r.label}</small></a>`).join('');
  }
  function isDark() { return document.documentElement.dataset.theme === 'dark'; }
  function applyTheme() {
    let saved = '';
    try { saved = localStorage.getItem('deetwiz-appearance') || ''; } catch { }
    const a = Store.s.profile.appearance || saved || 'light';
    try { if (Store.s.profile.appearance) localStorage.setItem('deetwiz-appearance', Store.s.profile.appearance); } catch { }
    const dark = a === 'dark' || (a === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    const pal = window.Theme?.palette?.(dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.edition = pal?.id || (dark ? 'midnight' : 'daylight');
    const hr = new Date().getHours();
    document.documentElement.dataset.tod = hr >= 5 && hr < 12 ? 'morning' : hr >= 12 && hr < 17 ? 'afternoon' : hr >= 17 && hr < 21 ? 'evening' : 'night';
    const col = pal?.themeColor || (dark ? '#040C24' : '#EDF4FF');
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', col));
    const tb = document.getElementById('themeBtn');
    if (tb) tb.innerHTML = dark ? Ico.sun() : Ico.moon();
    const lpTb = document.getElementById('lpThemeBtn');
    if (lpTb) lpTb.innerHTML = dark ? Ico.sun() : Ico.moon();
    window.Theme?.applySeason?.(Store.s?.settings?.seasonOverride || 'auto');
  }

  /* ---------------- Global Floating Background Study Progress Pill (#bgJobPill) ---------------- */
  function syncBgJobPill() {
    if (typeof document === 'undefined') return;
    let host = document.getElementById('bgJobPill');
    const signedIn = !!(Store.s?.auth?.token && Store.s?.profile?.onboarded);
    const onStudy = current === 'study' || location.hash.startsWith('#/study');
    const job = Store.s?.activeStudyJob || window.BgStudy?.getJob?.() || null;
    const isRunning = !!(job && job.status === 'running');
    const lastDone = !isRunning ? (window.BgStudy?.getLastCompleted?.() || null) : null;

    if (onStudy && lastDone && !isRunning) {
      window.BgStudy?.clearLastCompleted?.();
    }
    if (!signedIn || onStudy || (!isRunning && !lastDone)) {
      if (host) host.remove();
      return;
    }
    if (!host) {
      host = document.createElement('div');
      host.id = 'bgJobPill';
      host.className = 'bg-job-pill';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    if (isRunning) {
      const pct = Math.max(5, Math.min(99, Math.round(Number(job.progress) || 12)));
      const stage = job.stage || 'Building flashcards & quizzes…';
      const titleTxt = `Building Study Pack · ${pct}%`;
      const etaTxt = job.etaSec ? `~${Math.max(1, Math.round(job.etaSec))}s` : 'Live';
      host.classList.remove('is-done');
      if (host.dataset.mode !== 'running') {
        host.dataset.mode = 'running';
        delete host.dataset.packId;
        host.innerHTML = `<a href="#/study" class="bg-job-link" style="display:flex;flex-direction:column;gap:4px;width:100%;color:inherit">
          <div class="row-between" style="gap:10px">
            <b class="ellipsis row gap" style="font-size:13px;gap:6px">${Ico.wand()}<span data-role="title">${titleTxt}</span></b>
            <small class="muted nowrap" data-role="eta">${etaTxt}</small>
          </div>
          <div class="gen-bar"><div class="gen-bar-fill" data-role="fill" style="width:${pct}%"></div></div>
          <small class="tiny muted ellipsis" data-role="stage">${U.esc(stage)}</small>
        </a>`;
      } else {
        const tEl = host.querySelector('[data-role="title"]'); if (tEl && tEl.textContent !== titleTxt) tEl.textContent = titleTxt;
        const eEl = host.querySelector('[data-role="eta"]'); if (eEl && eEl.textContent !== etaTxt) eEl.textContent = etaTxt;
        const fEl = host.querySelector('[data-role="fill"]'); if (fEl) fEl.style.width = `${pct}%`;
        const sEl = host.querySelector('[data-role="stage"]'); if (sEl && sEl.textContent !== stage) sEl.textContent = stage;
      }
    } else if (lastDone && lastDone.packId) {
      host.classList.add('is-done');
      if (host.dataset.mode !== 'done' || host.dataset.packId !== String(lastDone.packId)) {
        host.dataset.mode = 'done';
        host.dataset.packId = String(lastDone.packId);
        host.innerHTML = `<div class="row gap" style="width:100%;align-items:center">
          <span class="sp-done" aria-hidden="true">${Ico.check()}</span>
          <a href="#/study/pack/${U.esc(lastDone.packId)}" id="bgJobOpen" class="grow" style="min-width:0;color:inherit">
            <b class="block ellipsis" style="font-size:13px">Study Pack Ready</b>
            <small class="tiny muted block ellipsis">${U.esc(lastDone.title || 'Tap to start studying')}</small>
          </a>
          <button type="button" class="icon-btn sm" id="bgJobDismiss" aria-label="Dismiss study pack notice">✕</button>
        </div>`;
        host.querySelector('#bgJobOpen')?.addEventListener('click', () => { window.BgStudy?.clearLastCompleted?.(); syncBgJobPill(); });
        host.querySelector('#bgJobDismiss')?.addEventListener('click', e => { e.stopPropagation(); window.BgStudy?.clearLastCompleted?.(); syncBgJobPill(); });
      }
    }
  }

  /* ---------------- Merge HAC + Canvas Data & Track One-Time Deltas ---------------- */
  const codeOf = x => String(x || '').split(/\s/)[0].toUpperCase();
  function applySyncedData(hac, canvas) {
    const s = Store.s, notes = [];
    if (hac) {
      if (hac.student?.name) { s.profile.name = U.fullName(hac.student.name); s.profile.firstName = U.firstName(hac.student.name); }
      if (hac.student?.grade != null && hac.student.grade !== '') {
        const rawG = hac.student.grade, numG = Number(rawG);
        const parsedHacGrade = (!isNaN(numG) && String(rawG).trim() !== '') ? numG : String(rawG).trim();
        s.profile.hacGrade = parsedHacGrade;
        if (!s.profile.gradeOverride) {
          s.profile.grade = parsedHacGrade;
          const endYear = Number(U.schoolYear().split('-')[1]);
          s.profile.gradYear = (!isNaN(numG) && numG >= 1 && numG <= 12) ? (endYear + (12 - numG)) : null;
        }
      }
      if (hac.student?.building) {
        s.profile.schoolName = hac.student.building;
        const F = window.FISD_DATA || FISD;
        const sc = (F.getCampusInfo ? F.getCampusInfo(hac.student.building) : null) || FISD.schoolByName(hac.student.building);
        if (sc?.code) s.profile.school = sc.code;
      }
      if (hac.student?.homeroom) s.profile.homeroom = hac.student.homeroom;
      if (hac.student?.locker) s.profile.locker = hac.student.locker;
      if (hac.student?.birthday && /^\d{2}-\d{2}$/.test(hac.student.birthday) && !s.profile.birthday) {
        s.profile.birthday = hac.student.birthday;
      }
      s.student = {
        ...(s.student || {}),
        name: s.profile.name,
        firstName: s.profile.firstName,
        grade: s.profile.grade,
        campus: s.profile.schoolName,
        schoolLevel: schoolLevel(s),
      };
      s.hac.currentQuarter = hac.currentQuarter || s.hac.currentQuarter;
      s.hac.gpa = hac.transcript?.gpa || s.hac.gpa || {};
      if (hac.testScores && typeof hac.testScores === 'object') {
        s.hac.eocs = hac.testScores.eocs || s.hac.eocs || {};
        s.hac.testScores = hac.testScores.standardized || (Array.isArray(hac.testScores.scores) ? hac.testScores.scores : s.hac.testScores || []);
        s.testScores = {
          syncedAt: hac.testScores.syncedAt || hac.fetchedAt || new Date().toISOString(),
          portalUrl: hac.testScores.portalUrl || s.testScores?.portalUrl || 'https://www.texasassessment.gov/',
          portalLinkFound: !!hac.testScores.portalLinkFound,
          hacPath: hac.testScores.hacPath || 'HAC → Grades → Texas Test Scores → "Click here to go to the Texas Student Portal (English version)"',
          accessCode: hac.testScores.accessCode || s.testScores?.accessCode || '',
          years: Array.isArray(hac.testScores.years) ? hac.testScores.years : (s.testScores?.years || []),
          scores: Array.isArray(hac.testScores.scores) ? hac.testScores.scores : (s.testScores?.scores || []),
          eocs: hac.testScores.eocs || s.testScores?.eocs || {},
          standardized: Array.isArray(hac.testScores.standardized) ? hac.testScores.standardized : (s.testScores?.standardized || []),
          portalScraped: !!hac.testScores.portalScraped,
        };
      }
      if (Array.isArray(hac.ipr)) s.hac.ipr = hac.ipr;
      if (hac.attendance) {
        s.hac.attendance = {
          absences: hac.attendance.absences || 0,
          excused: hac.attendance.excused || 0,
          unexcused: hac.attendance.unexcused || 0,
          tardies: hac.attendance.tardies || 0,
          records: Array.isArray(hac.attendance.records) ? hac.attendance.records : [],
        };
      }
      s.hac.fetchedAt = hac.fetchedAt;

      const seen = new Set(), byKey = new Map(s.classes.map(c => [c.key, c]));
      for (const [q, list] of Object.entries(hac.quarters || {})) for (const hc of list) {
        const key = (hc.code || U.normalize(hc.title)).toUpperCase(); seen.add(key);
        let c = byKey.get(key);
        const isBrandNewClass = !c;
        const cleanName = U.cleanClassName(U.titleCase(hc.title));
        const g = FISD.guessCourse(cleanName, hc.code);
        if (!c) {
          c = {
            id: U.uid(), key, code: hc.code, name: cleanName,
            tier: g.tier, defaultTier: g.tier, ruleSource: g.ruleSource,
            dual: g.dual, subject: g.subject, credits: g.credits ?? 0.5,
            isWaiver: !!g.isWaiver, waiverSatisfies: g.waiverSatisfies || null,
            passfail: !!g.passfail, optOutEligible: !!g.optOutEligible, techWaiverEligible: !!g.techWaiverEligible,
            color: COLORS[s.classes.length % COLORS.length], q: {}, rc: {}, unseenDelta: {}, upcoming: [],
          };
          s.classes.push(c); byKey.set(key, c);
        } else {
          c.name = cleanName;
          c.code = hc.code || c.code;
          c.defaultTier = g.tier;
          c.ruleSource = g.ruleSource;
          c.isWaiver = !!g.isWaiver;
          c.waiverSatisfies = g.waiverSatisfies || null;
          c.optOutEligible = !!g.optOutEligible;
          c.techWaiverEligible = !!g.techWaiverEligible;
          if (!c.tierSet) { c.tier = g.tier; c.dual = g.dual; c.credits = g.credits ?? 0.5; c.passfail = !!g.passfail; }
          if (!c.subjectSet) c.subject = g.subject;
        }
        const hadPrior = !isBrandNewClass && !!c.q?.[q];
        const prevAvg = hadPrior ? Book.quarterGrade(c, q) : null;
        c.rawTitle = hc.title;
        c.q[q] = { avg: hc.average, rawAvg: hc.rawAverage ?? hc.average, assignments: hc.assignments, categories: hc.categories };
        const nextAvg = Book.quarterGrade(c, q);
        c.unseenDelta ||= {};
        if (hadPrior && typeof prevAvg === 'number' && typeof nextAvg === 'number' && !isNaN(prevAvg) && !isNaN(nextAvg) && Math.abs(nextAvg - prevAvg) >= 0.05) {
          const diff = U.round(nextAvg - prevAvg, 1);
          c.unseenDelta[q] = { delta: diff, label: 'New grade', at: Date.now(), seen: false, sessionId: null };
          const sign = diff > 0 ? '+' : '';
          Notif.push({
            key: `grade:${c.key}:${q}:${nextAvg}`,
            kind: diff > 0 ? 'grade-up' : 'grade-down',
            title: `${c.name} (${sign}${U.fix(diff, 1)})`,
            body: `${q.toUpperCase()} average moved to ${U.fix(nextAvg, 1)}.`,
            route: `#/grades/${c.id}/${q}`,
            os: true,
          });
          notes.push(`${c.name}: ${sign}${U.fix(diff, 1)} → ${U.fix(nextAvg, 1)}`);
        } else if (!hadPrior && !c.unseenDelta[q]) {
          // First time ever seeing this class/quarter: seed one-time delta from newest graded assignment impact
          const imp = Book.latestImpact(c, q);
          if (imp && Math.abs(imp.delta) >= 0.05) {
            c.unseenDelta[q] = { delta: imp.delta, label: imp.name, at: Date.now(), seen: false, sessionId: null };
          }
        }
      }
      if (seen.size) s.classes = s.classes.filter(c => seen.has(c.key));
      const findByRef = (code, title) => {
        const ck = code ? codeOf(code) : '';
        if (ck && byKey.has(ck)) return byKey.get(ck);
        const nk = title ? U.normalize(title).toUpperCase() : '';
        if (nk && byKey.has(nk)) return byKey.get(nk);
        if (nk) {
          const exactNorm = s.classes.find(x => U.normalize(x.rawTitle || x.name).toUpperCase() === nk || U.normalize(x.name).toUpperCase() === nk);
          if (exactNorm) return exactNorm;
        }
        return title ? s.classes.find(x => U.similarity(x.name, title) >= 0.72) : null;
      };
      for (const sc of hac.schedule || []) { const c = findByRef(sc.code, sc.title || sc.course); if (c) { c.period = sc.period ?? c.period; c.teacher = sc.teacher ? U.fullName(sc.teacher) : c.teacher; if (sc.teacherEmail) c.teacherEmail = sc.teacherEmail; c.room = sc.room; } }
      for (const ip of hac.ipr || []) { const c = findByRef(ip.code, ip.title); if (c) { c.ipr = { mark: ip.mark, comment: ip.comment }; } }
      const isHighSchool = schoolLevel(s) === 'high';
      for (const r of hac.reportCard || []) {
        const c = findByRef(r.code, r.title || r.course);
        if (!c) continue;
        c.rc = {};
        c.rcRaw = r.rawMarks || r.raw || {};
        for (const k of ['q1', 'q2', 'q3', 'q4', 's1', 's2', 'ex1', 'ex2']) if (r[k] != null) c.rc[k] = r[k];
        if (!c.period && r.period) c.period = r.period;
        const namedWaiver = /\bwaiver\b/i.test(c.name || '');
        if (r.credit === 0 && !c.tierSet) {
          c.credits = 0;
          if (isHighSchool || namedWaiver) { c.isWaiver = true; c.passfail = true; }
          else { c.isWaiver = false; c.passfail = false; }
        } else if (r.credit >= 2 && !c.tierSet) {
          c.credits = 1;
        }
      }
      s.classes.sort((a, b) => (a.period ?? 99) - (b.period ?? 99));

      const cq = hac.currentQuarter || Book.currentQuarter(), soon = U.dateKey(new Date(Date.now() - 14 * 864e5)), todayIso = U.dateKey();
      for (const c of s.classes) {
        c.upcoming ||= [];
        for (const a of (c.q[cq]?.assignments || []).filter(a => a.score == null && !a.status && (!a.date || a.date >= soon))) {
          if (!c.upcoming.some(u => U.similarity(u.name, a.name) >= 0.8)) c.upcoming.push({ id: U.uid(), name: a.name, category: a.category, total: a.total || 100, date: a.date, source: 'hac' });
        }
        c.upcoming = c.upcoming.filter(u => !u.done && (!u.date || (u.source === 'canvas' ? u.date >= todayIso : u.date >= soon)));
      }

      if (hac.transcript?.years?.length) {
        const rows = [];
        for (const y of hac.transcript.years) for (const tc of y.courses) {
          const raw1 = String(tc.s1 || '').trim(), raw2 = String(tc.s2 || '').trim();
          const n1 = /^\d/.test(raw1) ? Number(raw1) : null, n2 = /^\d/.test(raw2) ? Number(raw2) : null;
          const sems = [n1, n2].filter(v => v != null).length || 1;
          const rawTitle = String(tc.title || '').trim();
          const titleWithLevel = tc.level && !rawTitle.toLowerCase().includes(tc.level.toLowerCase()) ? `${rawTitle} ${tc.level}` : rawTitle;
          const name = U.cleanClassName(U.titleCase(rawTitle));
          const g = FISD.guessCourse(titleWithLevel, tc.code);
          const normNm = U.normalize(name);
          const prev = s.transcript.find(t => t.source === 'hac' && t.year === y.year && (tc.code ? t.code === tc.code : U.normalize(t.name) === normNm));
          const isCbeMark = /^(?:CBE|EA|TX|CR)$/i.test(raw1) || /^(?:CBE|EA|TX|CR)$/i.test(raw2) || /\bcbe\b|credit\s*by\s*exam/i.test(`${rawTitle} ${tc.code}`);
          const isPfMark = /^(?:P|PASS|S|CR|CBE|EA|TX)$/i.test(raw1) || /^(?:P|PASS|S|CR|CBE|EA|TX)$/i.test(raw2);
          const isCbe = prev?.cbe !== undefined ? !!prev.cbe : isCbeMark;
          const isPf = isCbe || isPfMark || g.passfail;
          const earnedCredits = tc.credit > 0 ? Number(tc.credit) : null;
          rows.push({ id: prev?.id || U.uid(), source: 'hac', code: tc.code, year: y.year, name, rawTitle: titleWithLevel, gradeLevel: y.grade || null, s1: n1, s2: n2,
            rawS1: raw1, rawS2: raw2,
            credits: g.isWaiver || tc.credit === 0 ? 0 : (tc.credit ? Math.max(0.5, tc.credit / (isCbe && !n1 && !n2 ? (tc.credit >= 1 ? 2 : 1) : sems)) : 0.5),
            earnedCredits: isCbe || isPf ? (earnedCredits || (n1 != null && n2 != null ? 1 : 0.5)) : earnedCredits,
            fullYear: earnedCredits != null ? earnedCredits >= 1 : (n1 != null && n2 != null),
            isWaiver: !!g.isWaiver || tc.credit === 0,
            tier: prev?.tierSet ? prev.tier : g.tier, defaultTier: g.tier, tierSet: prev?.tierSet,
            dual: prev?.tierSet ? prev.dual : g.dual, subject: prev?.subjectSet ? prev.subject : g.subject, subjectSet: !!prev?.subjectSet, optOutEligible: !!g.optOutEligible,
            cbe: isCbe, passfail: isPf, optOut: prev?.optOut || false, updatedAt: prev?.updatedAt || 0, status: 'completed' });
        }
        s.transcript = [...rows, ...s.transcript.filter(t => t.source !== 'hac')];
      }
    }

    if (canvas) {
      if (canvas.connected || !s.canvas?.connected) {
        s.canvas = {
          connected: !!canvas.connected, method: canvas.method || null, message: canvas.message || '',
          courses: canvas.courses || [], items: canvas.items || [], announcements: canvas.announcements || [], missing: canvas.missing || [],
          fetchedAt: canvas.fetchedAt || null,
          ...(canvas.connected ? { updatedAt: Date.now(), lastSync: Date.now() } : {}),
        };
      }
      if (canvas.connected) {
        const today = U.dateKey();
        for (const c of s.classes) {
          c.upcoming = (c.upcoming || []).filter(u => !u.done && !(u.source === 'canvas' && u.date && u.date < today));
          const match = (s.canvas.courses || []).find(cv => (c.code && cv.code && codeOf(cv.code) === codeOf(c.code)) || U.similarity(c.name, cv.name) >= 0.65);
          if (match) {
            c.canvasUrl = match.url; c.canvasId = match.id;
            for (const it of (s.canvas.items || []).filter(i => i.courseId === match.id && !i.submitted && i.due && i.due >= today)) {
              if (!c.upcoming.some(u => U.similarity(u.name, it.title) >= 0.78)) {
                c.upcoming.push({ id: U.uid(), name: it.title, category: 'Canvas', total: it.points || 100, date: it.due, source: 'canvas', url: it.url });
              }
            }
          }
        }
      }
    }

    for (const c of s.classes) if (!c.isWaiver) ensureFolder(folderKey(c.subject));
    ensureFolder('other');
    migrateFolders(s);
    // Rename legacy "Computer Science" auto-folder cleanly to "Tech & Engineering"
    const tf = s.folders.find(f => f.key === 'tech' && f.name === 'Computer Science');
    if (tf) tf.name = 'Tech & Engineering';
    backfillDetectedGrade(s);
    reconcileOfficialCourses(s);
    s.auth.lastSync = Date.now();
    s.profile.onboarded = true;
    Notif.evaluate();
    Store.saveNow();
    return notes;
  }
  /** Auto-reconcile saved classes & HAC transcript rows against Frisco ISD's official 576-course catalog (preserving manual user overrides!) */
  function reconcileOfficialCourses(s = Store.s) {
    if (!s || typeof FISD?.guessCourse !== 'function') return false;
    let changed = false;
    for (const c of s.classes || []) {
      if (!c) continue;
      const g = FISD.guessCourse(c.name, c.code);
      if (!g) continue;
      if (!c.subjectSet && g.subject && c.subject !== g.subject) { c.subject = g.subject; changed = true; }
      if (g.totalCredits != null && c.totalCredits !== g.totalCredits && !c.isWaiver) { c.totalCredits = g.totalCredits; changed = true; }
      if (!!g.techWaiverEligible !== !!c.techWaiverEligible) { c.techWaiverEligible = !!g.techWaiverEligible; changed = true; }
      if (!!g.peWaiverEligible !== !!c.peWaiverEligible) { c.peWaiverEligible = !!g.peWaiverEligible; changed = true; }
      if (!!g.loteSubEligible !== !!c.loteSubEligible) { c.loteSubEligible = !!g.loteSubEligible; changed = true; }
      if (!!g.socialDual !== !!c.socialDual) { c.socialDual = !!g.socialDual; changed = true; }
      if (!!g.fineArtsDual !== !!c.fineArtsDual) { c.fineArtsDual = !!g.fineArtsDual; changed = true; }
      if (!!g.mathDual !== !!c.mathDual) { c.mathDual = !!g.mathDual; changed = true; }
      if (!!g.optOutEligible !== !!c.optOutEligible) { c.optOutEligible = !!g.optOutEligible; changed = true; }
      if (g.ruleSource && c.ruleSource !== g.ruleSource) { c.ruleSource = g.ruleSource; changed = true; }
      if (!c.tierSet && !c.isWaiver) {
        if (c.tier !== g.tier) { c.tier = g.tier; c.defaultTier = g.tier; changed = true; }
        if (!!c.dual !== !!g.dual) { c.dual = !!g.dual; changed = true; }
        if (g.credits != null && c.credits !== g.credits) { c.credits = g.credits; changed = true; }
      }
    }
    for (const t of s.transcript || []) {
      if (!t) continue;
      const g = FISD.guessCourse(t.rawTitle || t.name, t.code);
      if (!g) continue;
      if (t.source !== 'manual' && t.name) {
        const cleaned = U.cleanClassName(U.titleCase(t.name));
        if (cleaned && cleaned !== t.name) { t.name = cleaned; changed = true; }
      }
      if (t.source === 'manual') {
        // Auto-upgrade legacy manual/CBE courses stuck on 'elective' (including old Health CBE preset that wrote subjectSet:true!)
        if (!t.creditAreaEdited && g.subject && g.subject !== 'elective' && (t.subject === 'elective' || (!t.subjectSet && t.subject !== g.subject))) {
          t.subject = g.subject;
          t.subjectSet = false;
          changed = true;
        }
        continue;
      }
      if (!t.subjectSet && g.subject && t.subject !== g.subject) { t.subject = g.subject; changed = true; }
      if (g.totalCredits != null && t.totalCredits !== g.totalCredits && !t.isWaiver) { t.totalCredits = g.totalCredits; changed = true; }
      if (!!g.techWaiverEligible !== !!t.techWaiverEligible) { t.techWaiverEligible = !!g.techWaiverEligible; changed = true; }
      if (!!g.peWaiverEligible !== !!t.peWaiverEligible) { t.peWaiverEligible = !!g.peWaiverEligible; changed = true; }
      if (!!g.socialDual !== !!t.socialDual) { t.socialDual = !!g.socialDual; changed = true; }
      if (!!g.fineArtsDual !== !!t.fineArtsDual) { t.fineArtsDual = !!g.fineArtsDual; changed = true; }
      if (!!g.mathDual !== !!t.mathDual) { t.mathDual = !!g.mathDual; changed = true; }
      if (!t.tierSet && !t.cbe && !t.isWaiver) {
        if (t.tier !== g.tier) { t.tier = g.tier; t.defaultTier = g.tier; changed = true; }
        if (!!t.dual !== !!g.dual) { t.dual = !!g.dual; changed = true; }
      }
    }
    return changed;
  }

  function backfillDetectedGrade(s = Store.s) {
    if (!s?.profile) return false;
    const hasGrade = s.profile.grade != null && String(s.profile.grade).trim() !== '';
    const manual = Number(s.profile.gradeOverride);
    let changed = false;
    if (Number.isFinite(manual) && manual >= 9 && manual <= 12) {
      if (s.profile.grade !== manual) { s.profile.grade = manual; changed = true; }
    } else {
      if (hasGrade && s.profile.hacGrade == null && !s.profile.gradeAutoDetected) {
        s.profile.hacGrade = s.profile.grade;
        changed = true;
      } else if (!hasGrade && s.profile.hacGrade != null && String(s.profile.hacGrade).trim() !== '') {
        s.profile.grade = s.profile.hacGrade;
        changed = true;
      } else if (!hasGrade && ((s.classes && s.classes.length) || (s.transcript && s.transcript.length))) {
        const inferred = GPA.inferGradeFromSchedule(s.classes, s.transcript);
        if (inferred >= 9 && inferred <= 12) {
          s.profile.grade = inferred;
          s.profile.gradeAutoDetected = true;
          changed = true;
        }
      }
    }
    const gNum = Number(String(s.profile.grade ?? '').match(/\d+/)?.[0]);
    if (Number.isFinite(gNum) && gNum >= 1 && gNum <= 12) {
      const endYear = Number(U.schoolYear().split('-')[1]);
      const expectedGrad = endYear + (12 - gNum);
      if (!s.profile.gradYear || s.profile.gradeAutoDetected || (Number.isFinite(manual) && s.profile.gradYear !== expectedGrad)) {
        if (s.profile.gradYear !== expectedGrad) { s.profile.gradYear = expectedGrad; changed = true; }
      }
    }
    s.student = {
      ...(s.student || {}),
      name: s.profile.name,
      firstName: s.profile.firstName,
      grade: s.profile.grade,
      campus: s.profile.schoolName,
      schoolLevel: schoolLevel(s),
    };
    return changed;
  }
  function migrateFolders(s = Store.s) {
    let changed = false;
    for (const f of s?.folders || []) {
      if (!f) continue;
      const lc = String(f.color || '').toLowerCase();
      if (f.key === 'math' && (lc === '#f5f5f7' || lc === '#0a84ff' || lc === '#1d4ed8')) {
        f.color = '#0066FF';
        changed = true;
      } else if (f.key === 'lote' && (lc === '#bf5af2' || lc === '#5e5ce6' || lc === '#0284c7')) {
        f.color = '#00A3FF';
        changed = true;
      } else if (f.key === 'science' && (lc === '#15803d' || lc === '#16a34a')) {
        f.color = '#14D65C';
        changed = true;
      } else if (f.key === 'social' && (lc === '#fa243c' || lc === '#dc2626')) {
        f.color = '#FF3B30';
        changed = true;
      }
    }
    return changed;
  }
  function ensureFolder(key) {
    const s = Store.s; let f = s.folders.find(x => x.key === key);
    if (!f) { const m = SUBJECT_META[key] || SUBJECT_META.other; f = { id: U.uid(), key, name: m.name, color: m.color }; s.folders.push(f); }
    else if (f.key === 'math' && ['#f5f5f7', '#0a84ff', '#1d4ed8'].includes(String(f.color || '').toLowerCase())) { f.color = '#0066FF'; }
    return f;
  }
  const folderClasses = f => Store.s.classes.filter(c => !c.isWaiver && folderKey(c.subject) === f.key).map(c => c.name);

  /* ---------------- Auth, Multi-User Switching & Sync API ---------------- */
  let syncing = false;
  async function api(path, body, { signal, timeoutMs } = {}) {
    const ms = timeoutMs || (path.includes('/study/generate') ? 95000 : 35000);
    const ctrl = new AbortController();
    let timedOut = false;
    const to = setTimeout(() => { timedOut = true; ctrl.abort(); }, ms);
    const onCallerAbort = () => ctrl.abort();
    if (signal) {
      if (signal.aborted) { clearTimeout(to); throw new DOMException('Aborted', 'AbortError'); }
      signal.addEventListener('abort', onCallerAbort, { once: true });
    }
    let res;
    const headers = { 'Content-Type': 'application/json' };
    if (path.includes('/api/study/')) {
      const tok = body?.token || Store.s?.auth?.token;
      if (tok) headers.Authorization = `Bearer ${tok}`;
    }
    try { res = await fetch(path, { method: 'POST', headers, body: JSON.stringify(body), signal: ctrl.signal }); }
    catch (err) {
      if (timedOut) throw new Error('Request timed out — HAC or the server took too long. Please try again.');
      if (err?.name === 'AbortError') throw err;
      throw new Error('Unable to connect to DeetWiz. Check your connection.');
    } finally {
      clearTimeout(to);
      if (signal) signal.removeEventListener('abort', onCallerAbort);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || `Error ${res.status}`), { relogin: data.relogin, status: res.status });
    return data;
  }
  async function signIn(username, password) {
    const myEpoch = ++syncEpoch;
    syncing = false;
    const r = await api('/api/auth/login', { username, password });
    if (myEpoch !== syncEpoch) return { isNew: false, restored: false, canvasConnected: false, notes: [] };
    resetViewsState();
    window.SESSION_ID = U.uid();
    Store.startFreshForAccount(r.accountId, username, r.token);
    if (r.account) { Store.hydrateFromCloud(r.account); applyTheme(); }
    const notes = applySyncedData(r.data, r.canvas);
    Telemetry.ping('heartbeat');
    return { isNew: r.isNew, restored: !!r.account, canvasConnected: !!r.canvas?.connected, notes };
  }
  async function sync({ quiet = false } = {}) {
    if (syncing || !Store.s.auth.token) return;
    const myEpoch = syncEpoch, targetAcct = Store.s.auth.accountId;
    syncing = true; updateChrome();
    try {
      const r = await api('/api/sync', { token: Store.s.auth.token });
      if (myEpoch !== syncEpoch || Store.s.auth.accountId !== targetAcct) { syncing = false; updateChrome(); return; }
      if (r.account) { Store.mergeFromCloud(r.account); applyTheme(); }
      const notes = applySyncedData(r.data, r.canvas);
      notes.forEach(n => UI.toast(U.esc(n), 'success', 4000));
      if (!quiet) { SFX.good(); UI.toast(r.canvas?.connected ? 'Synced HAC, Canvas & Cloud.' : 'Synced HAC & Cloud.', 'success'); }
      syncing = false; refresh();
    } catch (e) {
      if (myEpoch !== syncEpoch || Store.s.auth.accountId !== targetAcct) { syncing = false; return; }
      syncing = false; updateChrome();
      if (e.relogin) reloginModal(e.message); else if (!quiet) UI.toast(U.esc(e.message), 'error', 4500);
    }
  }
  async function refreshTestScores() {
    if (!Store.s.auth.token) return null;
    try {
      const r = await api('/api/hac/test-scores', { token: Store.s.auth.token });
      const ts = r.testScores || r;
      if (ts && typeof ts === 'object') {
        const s = Store.s;
        s.testScores = {
          syncedAt: ts.syncedAt || new Date().toISOString(),
          portalUrl: ts.portalUrl || s.testScores?.portalUrl || 'https://www.texasassessment.gov/',
          portalLinkFound: !!ts.portalLinkFound,
          hacPath: ts.hacPath || 'HAC → Grades → Texas Test Scores → "Click here to go to the Texas Student Portal (English version)"',
          accessCode: ts.accessCode || s.testScores?.accessCode || '',
          years: Array.isArray(ts.years) ? ts.years : [],
          scores: Array.isArray(ts.scores) ? ts.scores : [],
          eocs: ts.eocs || s.hac.eocs || {},
          standardized: Array.isArray(ts.standardized) ? ts.standardized : [],
          portalScraped: !!ts.portalScraped,
        };
        if (ts.eocs) s.hac.eocs = ts.eocs;
        if (Array.isArray(ts.standardized)) s.hac.testScores = ts.standardized;
        Store.saveNow();
        SFX.good();
        const cnt = s.testScores.scores.length;
        UI.toast(cnt ? `Synced ${cnt} STAAR / EOC score${cnt === 1 ? '' : 's'} from HAC.` : 'Checked HAC Texas Test Scores — open the Texas Student Portal link to view all years.', 'success', 3800);
        return s.testScores;
      }
    } catch (e) {
      if (e.relogin) reloginModal(e.message);
      else UI.toast(U.esc(e.message || 'Could not refresh Texas Test Scores.'), 'error', 4200);
    }
    return null;
  }
  function switchUser(accountId) {
    if (!accountId || accountId === Store.s.auth.accountId) { UI.close(); return; }
    syncEpoch++;
    syncing = false;
    resetViewsState();
    window.SESSION_ID = U.uid();
    if (!Store.switchAccount(accountId)) { UI.toast('Could not switch account.', 'error'); return; }
    if (migrateFolders(Store.s)) Store.save();
    applyTheme(); UI.close(); SFX.good();
    UI.toast(`Switched to ${U.esc(Store.s.profile.firstName || Store.s.auth.user)}.`, 'success');
    const target = '#/home';
    navigate(target);
    updateChrome();
    const switchedEpoch = syncEpoch;
    setTimeout(() => { if (switchedEpoch === syncEpoch) sync({ quiet: true }); }, 450);
  }
  function isValidStudentId(raw) {
    const norm = normalizeStudentId(raw);
    return /^\d{5,10}$/.test(norm) || /^[a-zA-Z][a-zA-Z0-9._-]{3,}$/.test(norm);
  }
  function addAccountModal() {
    const m = UI.modal(`<h2>Add Student Account</h2>
      <p class="muted small">Sign in with another Frisco ISD HAC account to switch between students anytime.</p>
      <form id="addAcctF" style="display:flex;flex-direction:column;gap:12px;margin-top:12px">
        <div class="gate-field">
          <label for="aa-u">FISD Student ID</label>
          <div class="lp-in-wrap"><input id="aa-u" name="u" placeholder="e.g. 654321" autocomplete="username" required /><span class="in-valid-mark" id="aaUOk" aria-hidden="true" hidden>${Ico.check()}</span></div>
        </div>
        <div class="gate-field">
          <label for="aa-p">HAC Password</label>
          <div class="pw-wrap"><input id="aa-p" name="p" type="password" placeholder="Enter HAC password" autocomplete="current-password" required /><span class="in-valid-mark" id="aaPOk" aria-hidden="true" hidden>${Ico.check()}</span><button type="button" class="pw-btn" id="aaEye" aria-label="Show password"><span class="lp-eye-ico">${Ico.eye()}</span><span class="lp-eye-lbl">Show</span></button></div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="aaGo">Sign In & Switch</button>
        <p class="tiny danger center" id="aaMsg" role="alert"></p>
      </form>`);
    const uIn = m.querySelector('#aa-u'), pIn = m.querySelector('#aa-p');
    const syncValid = () => {
      const uOk = m.querySelector('#aaUOk'), pOk = m.querySelector('#aaPOk');
      if (uOk && uIn) uOk.hidden = !isValidStudentId(uIn.value);
      if (pOk && pIn) pOk.hidden = !pIn.value.length;
    };
    uIn?.addEventListener('input', syncValid);
    pIn?.addEventListener('input', syncValid);
    m.querySelector('#aaEye').onclick = () => {
      const btn = m.querySelector('#aaEye');
      const show = pIn.type === 'password';
      pIn.type = show ? 'text' : 'password';
      btn.querySelector('.lp-eye-ico').innerHTML = show ? Ico.eyeOff() : Ico.eye();
      btn.querySelector('.lp-eye-lbl').textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };
    m.querySelector('#addAcctF').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), b = m.querySelector('#aaGo'), msg = m.querySelector('#aaMsg');
      msg.textContent = '';
      UI.btnMorph(b, 'loading', 'Connecting HAC & Canvas…');
      try {
        const res = await signIn(normalizeStudentId(f.get('u')), f.get('p'));
        UI.btnMorph(b, 'done', 'Signed in');
        Game.markActive(); SFX.ring(); UI.close();
        UI.toast(`Signed in as ${U.esc(Store.s.profile.firstName)}.`, 'success');
        navigate('#/home');
        if (res.isNew && window.Intro?.shouldPlay?.(Store.s.auth.accountId)) {
          setTimeout(() => window.Intro.play(), 360);
        }
      } catch (err) {
        SFX.bad();
        FX.shake?.(m);
        msg.textContent = err.message;
        UI.btnMorph(b, 'idle', 'Sign In & Switch');
      }
    };
  }
  function accountSwitcher() {
    const accts = Store.listAccounts(), activeId = Store.s.auth.accountId;
    const appear = Store.s.profile.appearance || 'light';
    const m = UI.modal(`<h2>Accounts</h2>
      <div class="inset-list" style="margin:10px 0 14px">${accts.map(a => `
        <div class="list-row ${a.accountId === activeId ? 'acct-active' : ''}" data-sw="${a.accountId}" style="cursor:pointer">
          <span class="avatar-sm">${U.esc(U.initials(a.name || a.firstName || 'DW'))}</span>
          <div class="grow"><b class="block ellipsis">${U.esc(a.name)}</b><small class="muted block">${U.esc(a.schoolName || 'Frisco ISD')}${a.grade ? ` · Grade ${U.esc(a.grade)}` : ''}</small></div>
          ${a.accountId === activeId ? '<span class="tag tag-blue">Active</span>' : '<span class="text-link small">Switch</span>'}
        </div>`).join('')}</div>
      <div class="segmented full sm" style="margin-bottom:14px">
        ${[['auto', 'System'], ['light', 'Daylight'], ['dark', 'Midnight']].map(([k, l]) => `<button type="button" data-sw-app="${k}" class="${appear === k ? 'active' : ''}">${l}</button>`).join('')}
      </div>
      <div class="sheet-actions">
        <button type="button" class="btn btn-primary btn-block" id="swAdd">${Ico.plus()} Add Student</button>
        <a class="btn btn-secondary btn-block" href="#/account" id="swSettings">Account Settings</a>
      </div>`);
    m.querySelectorAll('[data-sw]').forEach(el => el.onclick = () => switchUser(el.dataset.sw));
    m.querySelectorAll('[data-sw-app]').forEach(b => b.onclick = () => {
      Store.s.profile.appearance = b.dataset.swApp;
      SFX.tap(); Store.saveNow(); applyTheme(); updateChrome();
      m.querySelectorAll('[data-sw-app]').forEach(x => x.classList.toggle('active', x === b));
      window.LiquidGlass?.syncLenses(false);
    });
    m.querySelector('#swAdd').onclick = () => addAccountModal();
    m.querySelector('#swSettings').onclick = () => UI.close();
    window.LiquidGlass?.syncLenses(true);
  }
  function reloginModal(msg) {
    const m = UI.modal(`<h2>Sign in to HAC</h2><p class="muted">${U.esc(msg || 'Confirm your Frisco ISD credentials to continue syncing.')}</p>
      <form id="rl" style="display:flex;flex-direction:column;gap:12px;margin-top:12px">
        <label>Student ID<input name="u" autocomplete="username" value="${U.esc(Store.s.auth.user)}" required/></label>
        <label>Password<div class="pw-wrap"><input id="rl-p" name="p" type="password" autocomplete="current-password" required/><button type="button" class="pw-btn" id="rlEye" aria-label="Show password"><span class="lp-eye-ico">${Ico.eye()}</span><span class="lp-eye-lbl">Show</span></button></div></label>
        <button class="btn btn-primary btn-lg btn-block" id="rlGo">Continue</button>
        <p class="tiny danger center" id="rl-msg" role="alert"></p>
      </form>`);
    const pIn = m.querySelector('#rl-p');
    m.querySelector('#rlEye').onclick = () => {
      const btn = m.querySelector('#rlEye');
      const show = pIn.type === 'password';
      pIn.type = show ? 'text' : 'password';
      btn.querySelector('.lp-eye-ico').innerHTML = show ? Ico.eyeOff() : Ico.eye();
      btn.querySelector('.lp-eye-lbl').textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };
    m.querySelector('#rl').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), b = m.querySelector('#rlGo'), errEl = m.querySelector('#rl-msg');
      errEl.textContent = '';
      UI.btnMorph(b, 'loading', 'Signing in…');
      try {
        await signIn(normalizeStudentId(f.get('u')), f.get('p'));
        UI.btnMorph(b, 'done', 'Reconnected');
        UI.close(); SFX.good(); UI.toast('Reconnected.', 'success'); refresh();
      } catch (err) {
        SFX.bad();
        FX.shake?.(m);
        errEl.textContent = err.message;
        UI.btnMorph(b, 'idle', 'Continue');
      }
    };
  }

  /* ---------------- In-App Notification Center Sheet ---------------- */
  function openNotifications() {
    const list = Store.s.notifications || [], perm = Notif.permission();
    const m = UI.modal(`<div class="row-between" style="padding-right:44px;margin-bottom:8px"><h2>Notifications</h2>${list.length ? '<button type="button" class="text-link small" id="nClear">Clear All</button>' : ''}</div>
      ${perm !== 'granted' && perm !== 'unsupported' ? `<div class="notif-banner"><div class="grow"><b class="block">Phone Notification Bar Alerts</b><small class="muted block">Get instant alerts for new grades, Canvas work, and unreported absences.</small></div><button type="button" class="btn btn-sm btn-primary" id="nEnable">Enable</button></div>` : ''}
      ${list.length ? `<div class="inset-list" style="margin-top:10px">${list.map(n => `
        <div class="list-row notif-row ${n.read ? '' : 'unread'}">
          <button type="button" class="notif-open grow" data-nid="${n.id}" data-route-to="${U.esc(n.route || '#/home')}">
            <span class="dot" style="background:${n.kind === 'absence' || n.kind === 'grade-down' ? 'var(--red)' : n.kind === 'grade-up' ? 'var(--green)' : n.kind === 'canvas' ? 'var(--orange)' : 'var(--blue)'}"></span>
            <div class="grow"><b class="block">${U.esc(n.title)}</b><small class="muted block">${U.esc(n.body)}</small><small class="tiny muted">${U.ago(n.at)}</small></div>
          </button>
          <button type="button" class="icon-btn sm" data-ndis="${n.id}" aria-label="Dismiss notification" title="Dismiss">✕</button>
        </div>`).join('')}</div>`
      : `<div class="empty" style="padding:24px 8px"><h3>All caught up</h3><p>New grades, unreported absences, and Canvas deadlines appear here.</p></div>`}`, { wide: true });
    Notif.markAllRead();
    m.querySelector('#nEnable')?.addEventListener('click', async () => { await Notif.request(); openNotifications(); });
    m.querySelector('#nClear')?.addEventListener('click', () => { Notif.clearAll(); SFX.tap(); UI.toast('Notifications cleared.', 'info', 2200); openNotifications(); });
    m.querySelectorAll('[data-ndis]').forEach(b => b.onclick = e => {
      e.stopPropagation(); SFX.tap(); Notif.dismiss(b.dataset.ndis); openNotifications();
    });
    m.querySelectorAll('[data-nid]').forEach(b => b.onclick = () => {
      Notif.markRead(b.dataset.nid); UI.close();
      navigate(b.dataset.routeTo);
    });
  }

  /* ---------------- Apple Spotlight Quick Search (⌘K · Reel 11 Recognition over Recall) ---------------- */
  const SP_RECENT_KEY = 'deetwiz-sp-recent';
  function getRecentSp() {
    try {
      const a = JSON.parse(localStorage.getItem(SP_RECENT_KEY) || '[]');
      return Array.isArray(a) ? a.filter(x => typeof x === 'string' && x.trim()).slice(0, 4) : [];
    } catch { return []; }
  }
  function pushRecentSp(q) {
    const clean = String(q || '').trim();
    if (clean.length < 2) return;
    try {
      const next = [clean, ...getRecentSp().filter(x => x.toLowerCase() !== clean.toLowerCase())].slice(0, 4);
      localStorage.setItem(SP_RECENT_KEY, JSON.stringify(next));
    } catch { }
  }
  function openSpotlight() {
    const s = Store.s;
    const isCoarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const m = UI.modal(`<div class="sp-head">
        <h2>Quick Search</h2>
        <div class="spotlight-in">${Ico.search()}<input id="spQ" type="search" inputmode="search" enterkeyhint="search" placeholder="Classes, assignments, packs…" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"/></div>
      </div>
      <div class="sp-scroll">
        <div id="spQuick"></div>
        <div id="spRes" class="inset-list" style="margin-top:10px"></div>
      </div>`, { wide: true, modalClass: 'modal-spotlight', autofocus: !isCoarse && innerWidth > 640 });
    const spIn = m.querySelector('#spQ');
    if (spIn && !isCoarse && innerWidth > 640) { try { spIn.focus({ preventScroll: true }); } catch { } }

    const runAction = actId => {
      UI.close();
      if (actId === 'sync') { sync(); }
      else if (actId === 'theme') {
        Store.s.profile.appearance = isDark() ? 'light' : 'dark';
        Store.save(); applyTheme(); updateChrome(); SFX.tap();
      } else if (actId === 'newpack') {
        navigate('#/study');
        const openBtn = document.getElementById('openCreator');
        if (openBtn) openBtn.click();
        else if (Views.study?.Creator) { Views.study.Creator.open = true; refresh(); }
      } else if (actId === 'absence') {
        const unrep = Notif.unreportedAbsences()[0];
        navigate(unrep?.date ? `#/calendar/absence/${unrep.date}` : '#/calendar');
      } else if (actId === 'customize') {
        if (Views.home) Views.home.editing = true;
        navigate('#/home');
      } else if (actId === 'grades') {
        navigate('#/grades');
      } else if (actId === 'rank') {
        navigate('#/gpa/rank');
      }
    };

    const QUICK_ACTIONS = [
      { id: 'sync', title: 'Sync HAC & Canvas', sub: 'Refresh live grades, attendance & cloud', kw: 'sync hac refresh update grades canvas', tag: 'Action' },
      { id: 'theme', title: isDark() ? 'Switch to Blue & White' : 'Switch to Midnight Blue', sub: 'Toggle Light / Dark appearance', kw: 'switch theme dark light blue white midnight appearance mode', tag: 'Action' },
      { id: 'newpack', title: 'New Study Pack', sub: 'Turn YouTube, files, or notes into flashcards', kw: 'new study pack create flashcards quiz notes', tag: 'Action' },
      { id: 'absence', title: 'Report Absence', sub: 'Submit Frisco ISD attendance note in 1 tap', kw: 'report absence attendance note calendar', tag: 'Action' },
      { id: 'customize', title: 'Customize Today', sub: 'Reorder or toggle widgets on Today', kw: 'customize today edit home widgets layout rings', tag: 'Action' },
    ];

    let spDebT = null, activeIdx = -1;
    const syncActiveRow = () => {
      const items = [...m.querySelectorAll('#spRes [data-sp-go], #spRes [data-sp-act]')];
      items.forEach((a, idx) => a.classList.toggle('sp-focus', idx === activeIdx));
    };

    const renderQuickBar = isEmpty => {
      const host = m.querySelector('#spQuick');
      if (!host) return;
      if (!isEmpty) { host.innerHTML = ''; return; }
      const chips = [
        { act: 'grades', label: 'Grades' },
        { act: 'rank', label: 'Rank' },
        { act: 'newpack', label: 'New Pack' },
        { act: 'absence', label: 'Absence' },
        { act: 'sync', label: 'Sync' },
        { act: 'theme', label: 'Toggle Theme' },
      ];
      const rec = getRecentSp();
      host.innerHTML = `
        <div class="sp-chips">${chips.map(c => `<button type="button" class="sp-chip" data-chip-act="${c.act}">${U.esc(c.label)}</button>`).join('')}</div>
        ${rec.length ? `<div class="sp-recent-head"><span>Recent</span><button type="button" class="text-link tiny" id="spClearRec">Clear</button></div>
          <div class="sp-chips">${rec.map(q => `<button type="button" class="sp-chip" data-chip-q="${U.esc(q)}">${U.esc(q)}</button>`).join('')}</div>` : ''}`;
      host.querySelectorAll('[data-chip-act]').forEach(b => b.onclick = () => { SFX.tap(); runAction(b.dataset.chipAct); });
      host.querySelectorAll('[data-chip-q]').forEach(b => b.onclick = () => {
        SFX.tap();
        spIn.value = b.dataset.chipQ;
        renderRes(spIn.value);
        spIn.focus({ preventScroll: true });
      });
      host.querySelector('#spClearRec')?.addEventListener('click', () => {
        SFX.tap();
        try { localStorage.removeItem(SP_RECENT_KEY); } catch { }
        renderQuickBar(true);
      });
    };

    const renderRes = q => {
      const rawQ = String(q || '').trim();
      const term = rawQ.toLowerCase(), rows = [];
      const F = window.FISD_DATA || FISD;
      const cq = Book.currentQuarter();
      renderQuickBar(!term);

      if (term) {
        for (const qa of QUICK_ACTIONS) {
          if (qa.title.toLowerCase().includes(term) || qa.kw.includes(term)) {
            rows.push({ title: qa.title, sub: qa.sub, act: qa.id, tag: qa.tag });
          }
        }
      }
      for (const c of s.classes) if (!term || c.name.toLowerCase().includes(term) || (c.teacher || '').toLowerCase().includes(term)) {
        const rawG = Book.quarterGrade(c, cq) ?? c.rc?.[cq] ?? c.q?.[cq]?.rawAvg ?? c.q?.[cq]?.avg;
        const disp = F.formatGradeMark ? F.formatGradeMark(rawG, s.profile?.schoolLevel || s.student?.schoolLevel).display : U.fix(rawG, 1);
        rows.push({ title: c.name, sub: `Class · ${disp}`, href: `#/grades/${c.id}`, tag: 'Class' });
      }
      if (term.length >= 2) {
        let asgHits = 0;
        for (const c of s.classes) {
          if (asgHits >= 5) break;
          const list = c.q?.[cq]?.assignments || [];
          for (const a of list) {
            if (asgHits >= 5) break;
            if ((a.name || '').toLowerCase().includes(term) || (a.category || '').toLowerCase().includes(term)) {
              const scDisp = a.score != null ? `${a.score}/${a.total || 100}` : (a.status || 'Ungraded');
              rows.push({ title: a.name, sub: `${c.name} · ${scDisp}`, href: `#/grades/${c.id}/${cq}`, tag: 'Assignment' });
              asgHits++;
            }
          }
        }
      }
      for (const p of s.packs) if (!term || p.title.toLowerCase().includes(term))
        rows.push({ title: p.title, sub: `Study Pack · ${p.cards.length} cards`, href: `#/study/pack/${p.id}`, tag: 'Study' });
      for (const ab of Notif.unreportedAbsences()) if (!term || 'absence report'.includes(term) || (ab.date || '').includes(term))
        rows.push({ title: `Report Absence · ${ab.date ? U.fmtDate(ab.date) : ''}`, sub: ab.label, href: ab.date ? `#/calendar/absence/${ab.date}` : '#/calendar', tag: 'Action' });
      if (term.length >= 2) {
        for (const f of FISD.FAQ) if ((f.q + f.a).toLowerCase().includes(term))
          rows.push({ title: f.q, sub: f.a.slice(0, 90) + '…', href: '#/account', tag: 'FISD' });
      }
      activeIdx = rows.length ? 0 : -1;
      m.querySelector('#spRes').innerHTML = rows.slice(0, 9).map(r => r.act
        ? `<button type="button" class="list-row" data-sp-act="${U.esc(r.act)}" style="width:100%;text-align:left"><div class="grow"><b class="block ellipsis">${U.esc(r.title)}</b><small class="muted block ellipsis">${U.esc(r.sub)}</small></div><span class="tag">${r.tag}</span>${Ico.chev()}</button>`
        : `<a class="list-row" href="${U.esc(U.safeHref(r.href))}" data-sp-go><div class="grow"><b class="block ellipsis">${U.esc(r.title)}</b><small class="muted block ellipsis">${U.esc(r.sub)}</small></div><span class="tag">${r.tag}</span>${Ico.chev()}</a>`).join('')
        || '<p class="muted small center" style="padding:16px">No matching items.</p>';
      m.querySelectorAll('[data-sp-go]').forEach(a => a.onclick = () => { if (rawQ) pushRecentSp(rawQ); UI.close(); });
      m.querySelectorAll('[data-sp-act]').forEach(b => b.onclick = () => { if (rawQ) pushRecentSp(rawQ); SFX.tap(); runAction(b.dataset.spAct); });
      syncActiveRow();
    };
    renderRes('');
    spIn.oninput = e => {
      clearTimeout(spDebT);
      const val = e.target.value;
      spDebT = setTimeout(() => renderRes(val), val ? 180 : 0);
    };
    spIn.onkeydown = e => {
      const items = [...m.querySelectorAll('#spRes [data-sp-go], #spRes [data-sp-act]')];
      if (!items.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIdx = (activeIdx + 1) % items.length; syncActiveRow(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIdx = (activeIdx - 1 + items.length) % items.length; syncActiveRow(); }
      else if (e.key === 'Enter' && activeIdx >= 0 && items[activeIdx]) { e.preventDefault(); items[activeIdx].click(); }
    };
  }

  function privacyModal() {
    const emailHtml = appConfig.contactEmail
      ? `<p class="tiny muted" style="margin-top:10px">Questions or privacy requests? Contact <a class="text-link" href="mailto:${U.esc(appConfig.contactEmail)}">${U.esc(appConfig.contactEmail)}</a>.</p>`
      : '';
    UI.modal(`<h2>DeetWiz™ Privacy Policy</h2>
      <p class="muted small">Effective December 31, 2026 · Built by <b>Tejas, a Frisco ISD student</b>. <b>DeetWiz™</b> is an independent student project and is <b>not affiliated with or endorsed by Frisco ISD</b>.</p>
      <div class="sec-flow" aria-label="How DeetWiz handles your credentials">
        <span>Your Device</span><i aria-hidden="true">→</i><span>AES-256-GCM Token</span><i aria-hidden="true">→</i><span>FISD HAC</span>
      </div>
      <div class="pp-summary-grid">
        <div class="pp-pill-card"><b>Passwords Never Saved</b><small>Sealed only inside your device’s AES-256-GCM session token — never stored in any database.</small></div>
        <div class="pp-pill-card"><b>Zero Ads or Trackers</b><small>No third-party ad scripts, no behavioral tracking, and zero selling of student data.</small></div>
        <div class="pp-pill-card"><b>1-Tap Deletion</b><small>Export or permanently erase your entire cloud account anytime in Account Settings.</small></div>
      </div>
      <div class="pp-sec">
        <h4>1. What Information DeetWiz™ Uses</h4>
        <ul class="bullet-list small muted">
          <li><b>HAC Credentials (Session-Only):</b> Sent over HTTPS and sealed into an encrypted session token on your device solely to fetch your live classes, grades, schedule, transcript, and attendance from Frisco ISD HAC. Never written to a database or log.</li>
          <li><b>Encrypted Cloud Account:</b> Study packs, flashcards, service hours, reminders, GPA overrides, and preferences are stored encrypted (AES-256-GCM) under a hashed Student ID so they sync across your phone and laptop.</li>
          <li><b>Optional Canvas Sync:</b> If you connect Canvas (<code>fisd.instructure.com</code>), your token or calendar link is stored encrypted solely to display your upcoming assignments.</li>
          <li><b>Anonymous Aggregates:</b> Active session counts, PWA installs, and anonymized same-campus/same-grade GPA distributions for Hypothetical Rank — never exposing individual names, IDs, or personal grades to other students.</li>
        </ul>
      </div>
      <div class="pp-sec">
        <h4>2. Protection, AI Study Packs &amp; Your Control</h4>
        <ul class="bullet-list small muted">
          <li><b>Read-Only School Access:</b> DeetWiz™ never alters official HAC grades, attendance, or Canvas work. Absence notes and Xello links open official Frisco ISD forms directly for you.</li>
          <li><b>AI Study Packs:</b> Only the notes, files, or YouTube links you choose to submit for a study pack are processed by the AI generator — your HAC credentials and grades are never sent to AI.</li>
          <li><b>Your Rights (K–12 &amp; Parents):</b> Export your JSON data or permanently delete your encrypted cloud account anytime via <b>Account → More Settings → Delete Cloud Data</b> (never touches your real FISD HAC account).</li>
        </ul>
      </div>
      ${emailHtml}
      <p class="tiny muted" style="margin-top:10px">Full standalone page: <a class="text-link" href="/privacy" target="_blank" rel="noopener">deetwiz.onrender.com/privacy</a> · Copyright © 2026 Tejas · All Rights Reserved.</p>
      <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" data-close>Done</button>`, { wide: true });
  }

  function termsModal() {
    UI.modal(`<h2>Terms &amp; Intellectual Property</h2>
      <p class="muted small"><b>DeetWiz™</b> — Copyright © 2026 Tejas. <b>All Rights Reserved.</b></p>
      <ul class="bullet-list small muted" style="margin-top:10px">
        <li><b>Ownership &amp; Trademark:</b> The DeetWiz™ name, wizard-hat logo, source code, UI designs, catalog mappings, and promotional media are the exclusive property of Tejas.</li>
        <li><b>No Unauthorized Copying:</b> Copying, cloning, scraping, mirroring, framing, rebranding, or redistributing DeetWiz™ code, branding, or assets without prior written permission is strictly prohibited.</li>
        <li><b>Independent Educational Tool:</b> DeetWiz™ is 100% free for Frisco ISD students and is independent of and not endorsed by Frisco ISD. Official grades, transcripts, and class rank are always determined solely by Frisco ISD.</li>
      </ul>
      <button type="button" class="btn btn-primary btn-block" style="margin-top:14px" data-close>Got It</button>`, { wide: true });
  }

  async function deleteCloudAccount() {
    const ok = await UI.confirm({
      title: 'Delete Cloud Account Permanently?',
      message: 'This permanently erases your encrypted DeetWiz cloud account (study packs, service logs, settings, and Canvas token) from our server and removes it from this device. Your real Frisco ISD HAC account is never touched.',
      confirmText: 'Delete Permanently',
      danger: true,
      holdConfirm: true,
    });
    if (!ok) return;
    try {
      await api('/api/account/delete', { token: Store.s.auth.token });
      syncEpoch++; syncing = false; resetViewsState();
      Store.reset();
      UI.toast('Your DeetWiz cloud account was permanently deleted.', 'success', 4200);
      location.hash = '#/home';
      route();
    } catch (e) {
      UI.toast(U.esc(e.message || 'Could not delete cloud account.'), 'error', 4500);
    }
  }

  /* ---------------- Glassmorphic Kinetic Sign-In Screen (Optical Alignment + 2x2 Bento + HAC Sign-In) ---------------- */
  function normalizeStudentId(raw) {
    const s = String(raw || '').trim();
    const m = s.match(/^(\d{4,10})@(?:k12\.)?friscoisd\.org$/i);
    return m ? m[1] : s.replace(/\s+/g, '');
  }
  function welcome() {
    document.body.classList.add('gate');
    syncInstallBar();
    document.title = 'DeetWiz™ — Frisco ISD Grades & 6.0 GPA';
    const view = document.getElementById('view');
    const ver = appVersion();
    const showInstallBtn = !isStandalone() && !U.detectInAppBrowser(navigator.userAgent, isStandalone()) && (isMobile() || !!deferredInstall);
    let lastUid = '';
    try { lastUid = localStorage.getItem('deetwiz-last-uid') || ''; } catch { }

    view.innerHTML = `
      <div class="lp-wrap">
        <header class="lp-nav">
          <a class="lp-brand" href="#top" id="lpTop">
            <span class="brand-mark lp-nav-sq"><img src="logo.jpg" alt="DeetWiz" class="brand-logo" /></span>
            <b>DeetWiz</b>
          </a>
          <div class="lp-nav-cta">
            ${showInstallBtn ? `<button type="button" class="btn btn-sm btn-primary lp-install-pill" id="lpInstallBtn">Install App</button>` : ''}
            <button type="button" class="text-link lp-nav-link" id="lpNavPriv">Privacy</button>
            <button type="button" class="lp-theme-btn" id="lpThemeBtn" title="Switch appearance" aria-label="Switch appearance">${isDark() ? Ico.sun() : Ico.moon()}</button>
          </div>
        </header>

        <section class="lp-stage" id="signin">
          <div class="lp-pitch" id="why">
            <div class="lp-emblem-wrap" aria-hidden="true">
              <span class="lp-emblem-sq"><img src="logo.jpg" alt="" class="lp-emblem-img" /></span>
            </div>

            <h1 class="lp-kinetic">
              <span class="kt-line"><span class="kt-w" style="--wi:0">Your</span> <span class="kt-w" style="--wi:1">FISD</span> <span class="kt-w lp-hang-punc" style="--wi:2">grades,</span></span>
              <span class="kt-line"><span class="kt-w lp-accent" style="--wi:3">without</span> <span class="kt-w lp-accent lp-hang-punc" style="--wi:4">HAC.</span></span>
            </h1>

            <p class="lp-lead">Live grades, exact 6.0 GPA, service hours, and attendance in one fast app.</p>

            <div class="lp-bento" aria-label="DeetWiz features">
              <div class="lp-bcard" style="--bi:0">
                <span class="lp-bcard-lbl">${Ico.grades()}<span>Rank</span></span>
                <b class="lp-bcard-val">Top 2%</b>
                <small class="lp-bcard-sub">Campus Estimate</small>
              </div>
              <div class="lp-bcard" style="--bi:1">
                <span class="lp-bcard-lbl">${Ico.cap()}<span>Exact 6.0 GPA</span></span>
                <b class="lp-bcard-val">6.00 GPA</b>
                <small class="lp-bcard-sub">FISD 6.0 Scale</small>
              </div>
              <div class="lp-bcard" style="--bi:2">
                <span class="lp-bcard-lbl">${Ico.clock()}<span>Service Hours</span></span>
                <b class="lp-bcard-val">Log Hours</b>
                <small class="lp-bcard-sub">Xello-Ready Log</small>
              </div>
              <div class="lp-bcard" style="--bi:3">
                <span class="lp-bcard-lbl">${Ico.calendar()}<span>Absences</span></span>
                <b class="lp-bcard-val">Auto Alerts</b>
                <small class="lp-bcard-sub">3-Day FISD Rule</small>
              </div>
            </div>
          </div>

          <form class="card gate-card lp-signin-card" id="hacForm">
            <div class="lp-form-head">
              <h2>Sign in with HAC</h2>
              <p class="muted small">Same login as Frisco ISD Home Access Center</p>
            </div>
            <div class="gate-field">
              <div class="row-between" style="gap:8px">
                <label for="hac-u">Student ID</label>
                ${lastUid ? `<button type="button" class="lp-last-used" id="lpLastUid" title="Fill last used ID">Last used · ${U.esc(lastUid)}</button>` : ''}
              </div>
              <div class="lp-in-wrap" id="hacUWrap">
                <span class="lp-in-ico" aria-hidden="true">${Ico.idCard()}</span>
                <input id="hac-u" name="u" placeholder="e.g. 123456" autocomplete="username" inputmode="text" required />
                <span class="in-valid-mark" id="hacUOk" aria-hidden="true" hidden>${Ico.check()}</span>
              </div>
            </div>
            <div class="gate-field">
              <label for="hac-p">HAC Password</label>
              <div class="lp-in-wrap lp-pw-wrap" id="hacPWrap">
                <span class="lp-in-ico" aria-hidden="true">${Ico.key()}</span>
                <input id="hac-p" name="p" type="password" placeholder="Enter HAC password" autocomplete="current-password" required />
                <span class="in-valid-mark" id="hacPOk" aria-hidden="true" hidden>${Ico.check()}</span>
                <button type="button" class="lp-pw-btn" id="pwEye" aria-label="Show password"><span class="lp-eye-ico">${Ico.eye()}</span><span class="lp-eye-lbl">Show</span></button>
              </div>
            </div>
            <button class="btn btn-primary btn-lg btn-block lp-go-btn" id="hacGo">
              <span class="lp-go-sp" aria-hidden="true"></span>
              <span class="lp-go-txt">Continue with HAC</span>
              <span class="lp-go-arr" aria-hidden="true">${Ico.arrowRight()}</span>
            </button>
            <div class="labor-stepper" id="hacStepper" hidden aria-live="polite">
              <div class="labor-step" data-step="0"><span class="ls-ico" aria-hidden="true"></span><span>Checking Student ID</span></div>
              <div class="labor-step" data-step="1"><span class="ls-ico" aria-hidden="true"></span><span>Connecting to Frisco ISD HAC…</span></div>
              <div class="labor-step" data-step="2"><span class="ls-ico" aria-hidden="true"></span><span>Syncing classes, GPA &amp; attendance…</span></div>
            </div>
            <p class="tiny danger center" id="hacMsg" role="alert" hidden></p>
            <p class="tiny muted center gate-note" id="security">${Ico.lock()} Password never saved · 100% Free · <button type="button" class="text-link tiny" id="privBtn" style="font-size:12px">Privacy Policy</button></p>
          </form>
        </section>

        <footer class="lp-foot">
          <small class="muted">Built by Tejas, a Frisco ISD student · Independent &amp; not affiliated with Frisco ISD · ${U.esc(ver)}</small>
          <div class="lp-foot-links">
            <small class="muted">© 2026 Tejas · DeetWiz™ · All Rights Reserved</small>
            <span class="lp-foot-pair"><button type="button" class="text-link tiny" id="lpFootPriv">Privacy</button><span class="app-legal-sep" aria-hidden="true">·</span><button type="button" class="text-link tiny" id="lpFootTerms">Terms</button></span>
          </div>
        </footer>
      </div>`;

    view.querySelector('#lpTop').onclick = e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); };
    view.querySelector('#lpInstallBtn')?.addEventListener('click', () => installGuide({ manual: true, enforceWait: false }));
    const lpTheme = view.querySelector('#lpThemeBtn');
    if (lpTheme) lpTheme.onclick = () => {
      Store.s.profile.appearance = isDark() ? 'light' : 'dark';
      Store.save(); applyTheme(); SFX.tap();
      lpTheme.innerHTML = isDark() ? Ico.sun() : Ico.moon();
      lpTheme.classList.remove('theme-spin'); void lpTheme.offsetWidth; lpTheme.classList.add('theme-spin');
      setTimeout(() => lpTheme.classList.remove('theme-spin'), 560);
    };
    const uIn = view.querySelector('#hac-u'), pIn = view.querySelector('#hac-p');
    const syncFieldValid = () => {
      const uOk = view.querySelector('#hacUOk'), pOk = view.querySelector('#hacPOk');
      const uValid = !!uIn && isValidStudentId(uIn.value);
      const pValid = !!pIn && pIn.value.length > 0;
      if (uOk) uOk.hidden = !uValid;
      if (pOk) pOk.hidden = !pValid;
      view.querySelector('#hacUWrap')?.classList.toggle('is-valid', uValid);
      view.querySelector('#hacPWrap')?.classList.toggle('is-valid', pValid);
    };
    uIn?.addEventListener('input', syncFieldValid);
    pIn?.addEventListener('input', syncFieldValid);
    view.querySelector('#lpLastUid')?.addEventListener('click', () => {
      SFX.tap();
      if (uIn && lastUid) { uIn.value = lastUid; syncFieldValid(); pIn?.focus(); }
    });
    [view.querySelector('#privBtn'), view.querySelector('#lpNavPriv'), view.querySelector('#lpFootPriv')].forEach(b => {
      if (b) b.onclick = () => privacyModal();
    });
    const termsBtn = view.querySelector('#lpFootTerms');
    if (termsBtn) termsBtn.onclick = () => termsModal();
    view.querySelector('#pwEye').onclick = () => {
      const i = view.querySelector('#hac-p'), btn = view.querySelector('#pwEye');
      const show = i.type === 'password';
      i.type = show ? 'text' : 'password';
      btn.querySelector('.lp-eye-ico').innerHTML = show ? Ico.eyeOff() : Ico.eye();
      btn.querySelector('.lp-eye-lbl').textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    };
    view.querySelector('#hacForm').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), btn = view.querySelector('#hacGo'), msg = view.querySelector('#hacMsg');
      const stepper = view.querySelector('#hacStepper');
      const setStepState = (activeIdx) => {
        if (!stepper) return;
        stepper.hidden = false;
        stepper.querySelectorAll('.labor-step').forEach((el, idx) => {
          const isDone = idx < activeIdx;
          const isAct = idx === activeIdx;
          el.classList.toggle('done', isDone);
          el.classList.toggle('active', isAct);
          const ico = el.querySelector('.ls-ico');
          if (ico) ico.innerHTML = isDone ? Ico.check() : (isAct ? '<span class="btn-spin" aria-hidden="true"></span>' : '◌');
        });
      };
      const uid = normalizeStudentId(f.get('u'));
      msg.hidden = true; msg.textContent = '';
      UI.btnMorph(btn, 'loading', 'Connecting HAC…');
      setStepState(1);
      const stepT = setTimeout(() => setStepState(2), 750);
      try {
        const res = await signIn(uid, f.get('p'));
        clearTimeout(stepT);
        setStepState(3);
        try { if (uid) localStorage.setItem('deetwiz-last-uid', uid); } catch { }
        UI.btnMorph(btn, 'done', 'Signed in');
        Game.markActive(); SFX.good();
        UI.toast(`Welcome${res.restored ? ' back' : ''}, ${U.esc(Store.s.profile.firstName)}.`, 'success');
        const shouldShowIntro = (res.isNew || !res.restored) && !!window.Intro?.shouldPlay?.(Store.s.auth.accountId);
        navigate('#/home');
        if (shouldAutoInstallGuide()) {
          setTimeout(() => installGuide({
            manual: false,
            enforceWait: false,
            onDone: () => { if (shouldShowIntro && window.Intro) setTimeout(() => window.Intro.play(), 240); },
          }), 500);
        } else if (shouldShowIntro && window.Intro) {
          setTimeout(() => window.Intro.play(), 360);
        }
      } catch (err) {
        clearTimeout(stepT);
        if (stepper) stepper.hidden = true;
        SFX.bad();
        FX.shake?.(view.querySelector('#hacForm'));
        msg.textContent = err.message; msg.hidden = false;
        UI.btnMorph(btn, 'idle', 'Continue with HAC');
      }
    };
  }

  /* ---------------- GPA (with Live What-If!) & Expandable Credit Breakdown ---------------- */
  const normSchoolYr = y => String(y || '').replace(/\s+/g, '').replace(/[–—]/g, '-');
  const baseCodeOf = x => String(x || '').trim().split(/[\s\-._/]/)[0].toUpperCase()
    .replace(/(?:Y[12]|YR|HY|HA|HB|SM|[SF][12]|[AB][12]|[YSABHP12])$/, '');
  const sameCourseRef = (a, b) => {
    const ca = baseCodeOf(a?.code), cb = baseCodeOf(b?.code);
    if (ca && cb && ca === cb) return true;
    const na = U.normalize(U.cleanClassName(a?.name || '')), nb = U.normalize(U.cleanClassName(b?.name || ''));
    return !!(na && nb && na === nb);
  };
  const completedCourses = () => Store.s.transcript.filter(c => c.status !== 'planned');
  function currentAsCourses({ useWhatIf = false } = {}) {
    const s = Store.s, yrNorm = normSchoolYr(U.schoolYear());
    const tx = s.transcript.filter(t => t.source === 'hac' && normSchoolYr(t.year) === yrNorm);
    const ovMap = useWhatIf ? whatIfMap : null;
    const cal = typeof FISD?.calendarPeriod === 'function' ? FISD.calendarPeriod() : { s2Started: true };
    return s.classes.filter(c => !c.isWaiver && Number(c.credits) !== 0).map(c => {
      const t = tx.find(t => sameCourseRef(t, c));
      const b1 = Book.semesterBreakdown(c, 's1', ovMap), b2 = Book.semesterBreakdown(c, 's2', ovMap);
      const s1 = t?.s1 != null && !b1.simulated ? null : b1.grade;
      const s2has = ['q3', 'q4'].some(q => Book.quarterGrade(c, q, ovMap?.[`${c.id}:${q}`]) != null) || (cal.s2Started && c.rc?.s2 != null);
      const s2 = t?.s2 != null && !b2.simulated ? null : (s2has ? b2.grade : null);
      return { id: c.id, code: c.code, name: c.name, tier: c.tier, dual: c.dual, credits: c.credits ?? 0.5, totalCredits: c.totalCredits ?? null, subject: c.subject, passfail: c.passfail, optOut: c.optOut, s1, s2, b1, b2, simulated: b1.simulated || b2.simulated, current: true, gradeLevel: s.profile.grade };
    });
  }
  function gpaNow(opts = {}) {
    const incl = opts.includeCurrent ?? Store.s.settings.includeCurrent;
    const useWhatIf = opts.useWhatIf ?? hasAnyWhatIf();
    const done = completedCourses();
    if (!incl) return GPA.calc(done, Store.s.profile.gradYear);
    const cur = currentAsCourses({ useWhatIf });
    const yrNorm = normSchoolYr(U.schoolYear());
    const simCourses = cur.filter(c => c.b1?.simulated || c.b2?.simulated);
    const filteredDone = simCourses.length ? done.map(t => {
      if (t.source !== 'hac' || normSchoolYr(t.year) !== yrNorm) return t;
      const match = simCourses.find(c => sameCourseRef(t, c));
      if (!match) return t;
      const copy = { ...t };
      if (match.b1?.simulated && match.s1 != null) copy.s1 = null;
      if (match.b2?.simulated && match.s2 != null) copy.s2 = null;
      if (copy.s1 == null && copy.s2 == null && (t.s1 != null || t.s2 != null)) return null;
      return copy;
    }).filter(Boolean) : done;
    return GPA.calc([...filteredDone, ...cur], Store.s.profile.gradYear);
  }
  function creditSummary() {
    const s = Store.s, bySub = {};
    Object.keys(FISD.SUBJECTS).forEach(k => bySub[k] = { earned: 0, prog: 0, items: [], waivedBy: [] });
    const addTo = (subKey, c, kind, amt, note = '', srcKind = '') => {
      if (!amt || amt <= 0) return;
      const bucket = bySub[subKey] || bySub.elective;
      bucket[kind] = U.round(bucket[kind] + amt, 2);
      bucket.items.push({ id: c.id || '', srcKind, subject: subKey, name: U.cleanClassName(c.name), code: c.code || '', credits: U.round(amt, 2), status: kind, note });
    };
    const addCredit = (c, kind, amt, note, srcKind) => {
      if (!amt || amt <= 0) return;
      if (c.socialDual && amt >= 1) {
        addTo('english', c, kind, amt / 2, note, srcKind);
        addTo('social', c, kind, amt / 2, note, srcKind);
      } else if (c.mathDual && amt >= 1) {
        addTo('social', c, kind, amt / 2, note, srcKind);
        addTo('math', c, kind, amt / 2, note, srcKind);
      } else if (c.fineArtsDual && amt >= 1) {
        addTo('speech', c, kind, amt / 2, note, srcKind);
        addTo('finearts', c, kind, amt / 2, note, srcKind);
      } else {
        addTo(c.subject, c, kind, amt, note, srcKind);
      }
    };
    const addWaivers = c => {
      const cname = U.cleanClassName(c.name);
      if (c.techWaiverEligible && bySub.tech && !bySub.tech.waivedBy.some(w => w.includes(cname))) {
        bySub.tech.waivedBy.push(`${cname} (satisfies Tech Apps)`);
      }
      if (c.peWaiverEligible && bySub.pe && !bySub.pe.waivedBy.some(w => w.includes(cname))) {
        const isBand = /\bband\b/i.test(cname);
        bySub.pe.waivedBy.push(isBand ? `${cname} (0.5 cr fall PE waiver)` : `${cname} (satisfies PE substitution)`);
      }
    };
    const yr = U.schoolYear();
    const earnedThisYear = [];
    for (const c of completedCourses()) {
      if (c.isWaiver || Number(c.credits) === 0) {
        if (c.waiverSatisfies && bySub[c.waiverSatisfies]) bySub[c.waiverSatisfies].waivedBy.push(U.cleanClassName(c.name));
        continue;
      }
      const per = Number(c.credits) || 0.5, ap = GPA.averagePass(c.s1, c.s2);
      let amt = 0, hasNumGrade = false;
      for (const sem of ['s1', 's2']) { const g = c[sem]; if (g == null || g === '' || isNaN(Number(g))) continue; hasNumGrade = true; if (Number(g) >= 70 || ap) amt += per; }
      if (amt === 0 && !hasNumGrade && (c.cbe || c.passfail)) {
        const hasS1 = (c.s1 != null && c.s1 !== '') || (c.rawS1 != null && String(c.rawS1).trim() !== '');
        const hasS2 = (c.s2 != null && c.s2 !== '') || (c.rawS2 != null && String(c.rawS2).trim() !== '');
        const onlyOneSem = hasS1 !== hasS2;
        const mult = (c.fullYear === false || onlyOneSem) ? 1 : 2;
        amt = Number(c.earnedCredits) > 0 ? Number(c.earnedCredits) : (Number(c.totalCredits) > 0 ? Number(c.totalCredits) : (per * mult));
      }
      if (amt > 0) {
        if (c.year === yr) earnedThisYear.push({ code: c.code ? codeOf(c.code) : '', norm: U.normalize(c.name), amt });
        addCredit(c, 'earned', amt, c.cbe ? 'CBE' : (c.year || ''), 'transcript');
        addWaivers(c);
      }
    }
    for (const c of s.classes) {
      if (c.isWaiver || Number(c.credits) === 0) {
        if (c.waiverSatisfies && bySub[c.waiverSatisfies]) bySub[c.waiverSatisfies].waivedBy.push(U.cleanClassName(c.name));
        continue;
      }
      const yrCr = Number(c.totalCredits) > 0 ? Number(c.totalCredits) : ((Number(c.credits) || 0.5) * 2);
      const ck = c.code ? codeOf(c.code) : '', cn = U.normalize(c.name);
      const alreadyEarned = U.sum(earnedThisYear.filter(e => (ck && e.code && e.code === ck) || e.norm === cn).map(e => e.amt));
      const remCr = U.round(Math.max(0, yrCr - alreadyEarned), 2);
      if (remCr > 0) addCredit(c, 'prog', remCr, 'In progress', 'class');
      addWaivers(c);
    }
    const out = {}, spill = { earned: 0, prog: 0, items: [] };
    for (const r of FISD.GRAD_REQS) {
      if (r.key === 'elective') continue;
      const b = bySub[r.key]; let room = r.need; const o = { items: [...b.items], waivedBy: [...b.waivedBy] };
      for (const k of ['earned', 'prog']) {
        const take = Math.min(room, b[k]); o[k] = U.round(take, 2); room = U.round(room - take, 2);
        if (b[k] - take > 0.001) { spill[k] = U.round(spill[k] + (b[k] - take), 2); spill.items.push({ name: `Overflow from ${FISD.SUBJECTS[r.key]}`, code: '', credits: U.round(b[k] - take, 2), status: k, note: 'Counts toward electives' }); }
      }
      out[r.key] = o;
    }
    out.elective = { earned: U.round(bySub.elective.earned + spill.earned, 2), prog: U.round(bySub.elective.prog + spill.prog, 2), items: [...bySub.elective.items, ...spill.items], waivedBy: [] };
    const total = { earned: U.round(U.sum(Object.values(bySub).map(x => x.earned)), 2), prog: U.round(U.sum(Object.values(bySub).map(x => x.prog)), 2) };
    return { out, total };
  }

  /* ---------------- Visual "Add to Home Screen" Install Guide (Safari · Chrome · Android · Desktop) ---------------- */
  function installGuide({ manual = false, enforceWait = false, onDone } = {}) {
    let plat = !isMobile() ? 'desktop' : (isAndroid() ? 'android' : (isIOSChrome() ? 'chrome' : 'safari'));
    const waitSec = enforceWait ? 5 : 0;
    const mockAddToHomeRow = `
      <div class="mock-frame" aria-hidden="true">
        <svg viewBox="0 0 320 56" class="mock-svg">
          <rect x="6" y="4" width="308" height="48" rx="14" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.8"/>
          <text x="22" y="33" fill="var(--text)" font-size="13.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">Add to Home Screen</text>
          <rect x="276" y="15" width="24" height="24" rx="6" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
          <path d="M288 21v12M282 27h12" stroke="var(--blue)" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>`;
    const mockTapAddCard = `
      <div class="mock-frame" aria-hidden="true">
        <div class="mock-confirm">
          <div class="mock-confirm-bar">
            <span class="muted tiny">Cancel</span>
            <b style="font-size:12px">Add to Home Screen</b>
            <span class="mock-add-pill">Add</span>
          </div>
          <div class="mock-app-preview">
            <img src="logo.jpg" alt="" class="mock-app-icon" />
            <div><b style="font-size:13px;display:block">DeetWiz</b><small class="tiny muted">deetwiz.onrender.com</small></div>
          </div>
        </div>
      </div>`;
    const iosSafariSteps = () => `
      <div class="install-steps">
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="step-meta-txt"><b>Tap Share</b><span class="step-desc">Tap the Share button at the bottom of Safari.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 64" class="mock-svg">
              <rect x="6" y="6" width="308" height="52" rx="16" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <path d="M36 26l-7 6 7 6M78 26l7 6-7 6" stroke="var(--muted)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
              <rect x="136" y="12" width="48" height="40" rx="12" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
              <g transform="translate(148 20)" stroke="var(--blue)" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 14V2"/><path d="M8 6l4-4 4 4"/><path d="M5 10v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10"/>
              </g>
              <rect x="234" y="23" width="16" height="18" rx="3" fill="none" stroke="var(--muted)" stroke-width="1.8" opacity="0.55"/>
              <rect x="276" y="24" width="14" height="14" rx="3" fill="none" stroke="var(--muted)" stroke-width="1.8" opacity="0.55"/>
            </svg>
          </div>
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="step-meta-txt"><b>Tap More (⋯)</b><span class="step-desc">If you don’t see it right away, swipe right or scroll down and tap More.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 66" class="mock-svg">
              <rect x="6" y="4" width="308" height="58" rx="15" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <rect x="22" y="14" width="34" height="34" rx="9" fill="var(--surface-2)" stroke="var(--sep)" stroke-width="1"/>
              <rect x="74" y="14" width="34" height="34" rx="9" fill="var(--surface-2)" stroke="var(--sep)" stroke-width="1"/>
              <rect x="126" y="14" width="34" height="34" rx="9" fill="var(--surface-2)" stroke="var(--sep)" stroke-width="1"/>
              <rect x="178" y="14" width="34" height="34" rx="9" fill="var(--surface-2)" stroke="var(--sep)" stroke-width="1"/>
              <rect x="234" y="10" width="68" height="46" rx="12" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
              <circle cx="256" cy="27" r="2.8" fill="var(--blue)"/><circle cx="268" cy="27" r="2.8" fill="var(--blue)"/><circle cx="280" cy="27" r="2.8" fill="var(--blue)"/>
              <text x="268" y="48" text-anchor="middle" fill="var(--blue)" font-size="10.5" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">More</text>
            </svg>
          </div>
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">3</span><div class="step-meta-txt"><b>Tap Add to Home Screen</b><span class="step-desc">Look for the square ＋ icon and tap Add to Home Screen.</span></div></div>
          ${mockAddToHomeRow}
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">4</span><div class="step-meta-txt"><b>Tap Add (top right)</b><span class="step-desc">Done! Open DeetWiz straight from your Home Screen like a real app.</span></div></div>
          ${mockTapAddCard}
        </div>
      </div>`;
    const iosChromeSteps = () => `
      <div class="install-steps">
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="step-meta-txt"><b>Tap Share (top right)</b><span class="step-desc">Tap the Share button inside the Chrome address bar.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 58" class="mock-svg">
              <rect x="6" y="6" width="308" height="46" rx="23" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <text x="26" y="33.5" fill="var(--muted)" font-size="12" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">deetwiz.onrender.com</text>
              <rect x="262" y="10" width="46" height="38" rx="19" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
              <g transform="translate(273 17)" stroke="var(--blue)" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 14V2"/><path d="M8 6l4-4 4 4"/><path d="M5 10v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10"/>
              </g>
            </svg>
          </div>
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="step-meta-txt"><b>Tap Add to Home Screen</b><span class="step-desc">Scroll down in the Share menu and tap Add to Home Screen.</span></div></div>
          ${mockAddToHomeRow}
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">3</span><div class="step-meta-txt"><b>Tap Add (top right)</b><span class="step-desc">DeetWiz now lives right on your Home Screen!</span></div></div>
          ${mockTapAddCard}
        </div>
      </div>`;
    const androidSteps = () => `
      <div class="install-steps">
        ${deferredInstall ? '<button type="button" class="btn btn-primary btn-lg btn-block" id="nativeInstallBtn">Install DeetWiz App Now</button>' : ''}
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="step-meta-txt"><b>Tap Menu (⋮)</b><span class="step-desc">Tap the 3-dot menu button at the top right of Chrome.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 56" class="mock-svg">
              <rect x="6" y="6" width="308" height="44" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <rect x="18" y="13" width="234" height="30" rx="15" fill="var(--surface-2)"/>
              <text x="34" y="32" fill="var(--muted)" font-size="11.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">deetwiz.onrender.com</text>
              <rect x="266" y="10" width="40" height="36" rx="11" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
              <circle cx="286" cy="20" r="2.3" fill="var(--blue)"/><circle cx="286" cy="28" r="2.3" fill="var(--blue)"/><circle cx="286" cy="36" r="2.3" fill="var(--blue)"/>
            </svg>
          </div>
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="step-meta-txt"><b>Tap Install App</b><span class="step-desc">Tap Install app (or Add to Home screen) and confirm Add.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 56" class="mock-svg">
              <rect x="6" y="4" width="308" height="48" rx="14" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.8"/>
              <rect x="20" y="16" width="16" height="24" rx="3.5" fill="none" stroke="var(--blue)" stroke-width="1.9"/>
              <path d="M28 21v9M24.5 26.5L28 30l3.5-3.5" stroke="var(--blue)" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              <text x="48" y="33" fill="var(--text)" font-size="13.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">Install app</text>
              <text x="298" y="32" text-anchor="end" fill="var(--blue)" font-size="11.5" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">Add</text>
            </svg>
          </div>
        </div>
      </div>`;
    const desktopSteps = () => `
      <div class="install-steps">
        ${deferredInstall ? '<button type="button" class="btn btn-primary btn-lg btn-block" id="nativeInstallBtn">Install DeetWiz App Now</button>' : ''}
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="step-meta-txt"><b>Chrome or Edge: Click Install in the Address Bar</b><span class="step-desc">Click the desktop install icon on the right side of the address bar, then click Install.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 56" class="mock-svg">
              <rect x="6" y="6" width="308" height="44" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <rect x="18" y="13" width="236" height="30" rx="15" fill="var(--surface-2)"/>
              <text x="34" y="32" fill="var(--muted)" font-size="11.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">deetwiz.onrender.com</text>
              <rect x="262" y="11" width="42" height="34" rx="10" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
              <rect x="273" y="19" width="20" height="14" rx="2.5" fill="none" stroke="var(--blue)" stroke-width="1.8"/>
              <path d="M283 22v7M279.5 26.5L283 29.5l3.5-3" stroke="var(--blue)" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M278 37h10" stroke="var(--blue)" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </div>
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="step-meta-txt"><b>macOS Safari: File → Add to Dock…</b><span class="step-desc">In Safari on Mac, open the File menu (or Share) and click Add to Dock to run DeetWiz as a standalone Mac app.</span></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 56" class="mock-svg">
              <rect x="6" y="4" width="308" height="48" rx="14" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.8"/>
              <rect x="18" y="15" width="34" height="26" rx="7" fill="var(--surface-2)"/>
              <text x="35" y="32" text-anchor="middle" fill="var(--muted)" font-size="11" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">File</text>
              <path d="M58 28h12M66 24l4 4-4 4" stroke="var(--muted)" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
              <text x="80" y="32.5" fill="var(--text)" font-size="13" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">Add to Dock…</text>
              <rect x="274" y="15" width="26" height="26" rx="7" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.6"/>
              <path d="M287 22v12M281 28h12" stroke="var(--blue)" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
        </div>
      </div>`;
    const paneFor = p => p === 'safari' ? iosSafariSteps() : p === 'chrome' ? iosChromeSteps() : p === 'desktop' ? desktopSteps() : androidSteps();
    const renderBody = () => `
      <div class="install-head">
        <img src="logo.jpg" alt="DeetWiz" class="install-logo" />
        <div class="grow"><h2>Add DeetWiz as an App</h2><p class="muted small">Full-screen app · Alerts · 100% Free</p></div>
      </div>
      <div class="install-why-pill">No App Store needed — install right from your browser</div>
      <div class="segmented full sm" style="margin:12px 0">
        <button type="button" data-plat="safari" class="${plat === 'safari' ? 'active' : ''}">Safari</button>
        <button type="button" data-plat="chrome" class="${plat === 'chrome' ? 'active' : ''}">Chrome</button>
        <button type="button" data-plat="android" class="${plat === 'android' ? 'active' : ''}">Android</button>
        <button type="button" data-plat="desktop" class="${plat === 'desktop' ? 'active' : ''}">Desktop</button>
      </div>
      <div id="instPane">${paneFor(plat)}</div>
      <div class="install-actions">
        ${waitSec ? '<div class="inst-lock-bar"><i id="instProg"></i></div>' : ''}
        <button type="button" class="btn ${waitSec ? 'btn-secondary' : 'btn-primary'} btn-lg btn-block" id="instOk" ${waitSec ? 'disabled' : ''}>${waitSec ? `Read the steps above (${waitSec}s)` : (manual ? 'Got it' : 'Continue in Browser')}</button>
      </div>`;

    let countdownIv = null, finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      if (countdownIv) { clearInterval(countdownIv); countdownIv = null; }
      try { sessionStorage.setItem('deetwiz-install-seen', '1'); } catch { }
      UI.close(true);
      onDone?.();
    };
    const m = UI.modal(renderBody(), {
      wide: true,
      locked: waitSec > 0,
      onClose: done,
      onCleanup: () => { if (countdownIv) { clearInterval(countdownIv); countdownIv = null; } },
    });
    const okBtn = m.querySelector('#instOk');

    if (waitSec > 0) {
      let rem = waitSec;
      const prog = m.querySelector('#instProg');
      if (prog) {
        requestAnimationFrame(() => {
          prog.style.transition = `width ${waitSec * 1000}ms linear`;
          prog.style.width = '100%';
        });
      }
      countdownIv = setInterval(() => {
        rem--;
        if (rem > 0) {
          okBtn.textContent = `Read the steps above (${rem}s)`;
        } else {
          clearInterval(countdownIv); countdownIv = null;
          m._unlock?.();
          okBtn.disabled = false;
          okBtn.textContent = 'Continue in Browser for Now';
          m.querySelector('.inst-lock-bar')?.remove();
        }
      }, 1000);
    }

    const wireNative = () => {
      m.querySelector('#nativeInstallBtn')?.addEventListener('click', async () => {
        if (!deferredInstall) return;
        deferredInstall.prompt();
        const choice = await deferredInstall.userChoice.catch(() => null);
        if (choice?.outcome === 'accepted') {
          try { sessionStorage.setItem('deetwiz-install-seen', '1'); } catch { }
          syncInstallBar();
          done();
        }
        deferredInstall = null;
      });
    };
    m.querySelectorAll('[data-plat]').forEach(b => b.onclick = () => {
      SFX.tap(); plat = b.dataset.plat;
      m.querySelectorAll('[data-plat]').forEach(x => x.classList.toggle('active', x === b));
      m.querySelector('#instPane').innerHTML = paneFor(plat);
      window.LiquidGlass?.syncLenses(false);
      wireNative();
    });
    window.LiquidGlass?.syncLenses(true);
    okBtn.onclick = () => {
      if (okBtn.disabled) return;
      try { sessionStorage.setItem('deetwiz-install-seen', '1'); } catch { }
      done();
    };
    wireNative();
  }
  function shouldAutoInstallGuide() {
    if (!isMobile() || isStandalone()) return false;
    if (U.detectInAppBrowser(navigator.userAgent, isStandalone())) return false;
    try { if (sessionStorage.getItem('deetwiz-install-seen') === '1') return false; } catch { }
    return true;
  }

  /* ---------------- Social In-App Browser Breakout (Ultra-Simple Apple Flow) ---------------- */
  function inAppBrowserGate(iab, onContinue, isPreview = false) {
    const cleanUrl = (() => {
      try { const u = new URL(location.href); u.searchParams.delete('iab'); return u.toString(); } catch { return location.href; }
    })();
    const displayHost = (() => {
      try { return new URL(cleanUrl).host; } catch { return 'deetwiz.onrender.com'; }
    })();
    const android = isAndroid();
    const browserLabel = android ? 'Browser' : 'Browser / Safari';
    const menuAction = 'Open in Browser / Safari';
    const cornerTxt = iab.corner === 'bottom-right' ? 'bottom-right' : 'top-right';
    const intentUrl = U.externalBrowserUrl(cleanUrl, 'Android');

    // On Android, automatically jump straight into Chrome / default browser once per session
    if (android && !isPreview) {
      let tried = false;
      try { tried = sessionStorage.getItem('deetwiz-iab-tried') === '1'; } catch { }
      if (!tried && intentUrl.startsWith('intent://')) {
        try { sessionStorage.setItem('deetwiz-iab-tried', '1'); } catch { }
        setTimeout(() => { location.href = intentUrl; }, 120);
      }
    }

    const prevIab = document.getElementById('iab-gate');
    if (prevIab?._cleanup) prevIab._cleanup();
    prevIab?.remove();
    const prevFocus = document.activeElement;
    const bgEls = [document.querySelector('.app'), document.querySelector('.tabbar')].filter(Boolean);
    bgEls.forEach(el => el.setAttribute('inert', ''));
    const wrap = document.createElement('div');
    wrap.id = 'iab-gate';
    wrap.className = 'iab-overlay';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', `Open DeetWiz in ${browserLabel}`);

    const primaryAction = android
      ? `<a class="btn btn-primary btn-lg btn-block" id="iabAndroidBtn" href="${U.esc(intentUrl)}" target="_top">Open in Browser ${Ico.ext()}</a>`
      : `<button type="button" class="btn btn-primary btn-lg btn-block" id="iabCopyBtn">${Ico.copy()} Copy Link</button>`;

    wrap.innerHTML = `
      <div class="iab-pointer ${iab.corner === 'bottom-right' ? 'bottom' : ''}" aria-hidden="true">
        <span class="iab-ptr-pill">Tap <b>${U.esc(iab.menuIcon)}</b> ${iab.corner === 'bottom-right' ? 'below' : 'above'}</span>
        <svg class="iab-ptr-arrow" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 28 L27 9"/><path d="M14 9 H27 V22"/>
        </svg>
      </div>
      <div class="iab-shell">
        <div class="iab-card card center">
          <img src="logo.jpg" alt="DeetWiz" class="iab-logo-lg" />
          <h2 style="margin-top:12px">Open in ${browserLabel}</h2>
          <p class="muted small" style="margin:6px auto 16px;max-width:300px">Tap <b>${U.esc(iab.menuIcon)}</b> in the ${cornerTxt}, then tap <b>“${U.esc(menuAction)}”</b> to install DeetWiz.</p>

          <div class="iab-visual" aria-hidden="true">
            <svg viewBox="0 0 320 102" class="mock-svg">
              <rect x="4" y="4" width="312" height="38" rx="12" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <text x="18" y="27" fill="var(--muted)" font-size="11" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">✕</text>
              <text x="160" y="27" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(displayHost)}</text>
              <rect x="272" y="9" width="38" height="28" rx="9" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.8"/>
              <circle cx="284" cy="23" r="2.1" fill="var(--blue)"/><circle cx="291" cy="23" r="2.1" fill="var(--blue)"/><circle cx="298" cy="23" r="2.1" fill="var(--blue)"/>
              <path d="M291 41 V54" stroke="var(--blue)" stroke-width="1.8" stroke-dasharray="3 3"/>
              <rect x="4" y="56" width="312" height="42" rx="13" fill="var(--surface)" stroke="var(--blue)" stroke-width="1.8"/>
              <text x="20" y="81.5" fill="var(--text)" font-size="13.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(menuAction)}</text>
              <g transform="translate(280 68)" stroke="var(--blue)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 2h6v6"/><path d="M7 11 16 2"/><path d="M14 10v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>
              </g>
            </svg>
          </div>

          <div class="sheet-actions" style="margin-top:16px">
            ${primaryAction}
            <button type="button" class="btn btn-text btn-block" id="iabSkipBtn" style="color:var(--muted);font-size:13px;min-height:34px">Continue anyway</button>
          </div>
        </div>
      </div>`;

    document.body.appendChild(wrap);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      wrap.classList.add('show');
      (wrap.querySelector('#iabCopyBtn') || wrap.querySelector('#iabAndroidBtn') || wrap.querySelector('#iabSkipBtn'))?.focus({ preventScroll: true });
    });

    let closed = false;
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); dismiss(); }
    };
    const cleanup = () => {
      removeEventListener('keydown', onKey);
      bgEls.forEach(el => { if (!document.getElementById('modal') && !document.getElementById('deetwiz-intro')) el.removeAttribute('inert'); });
    };
    wrap._cleanup = cleanup;
    addEventListener('keydown', onKey);

    const dismiss = () => {
      if (closed) return;
      closed = true;
      cleanup();
      wrap.classList.remove('show');
      setTimeout(() => {
        wrap.remove();
        if (!document.getElementById('modal') && !document.getElementById('deetwiz-intro')) document.body.classList.remove('modal-open');
        if (prevFocus && document.contains(prevFocus) && typeof prevFocus.focus === 'function') {
          try { prevFocus.focus({ preventScroll: true }); } catch { }
        }
        onContinue?.();
      }, 220);
    };

    wrap.querySelector('#iabCopyBtn')?.addEventListener('click', async () => {
      SFX.good();
      let copied = false;
      try { await navigator.clipboard.writeText(cleanUrl); copied = true; }
      catch {
        const ta = document.createElement('textarea');
        ta.value = cleanUrl; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px';
        document.body.appendChild(ta); ta.focus(); ta.select();
        try { copied = document.execCommand('copy'); } catch { }
        ta.remove();
      }
      const b = wrap.querySelector('#iabCopyBtn');
      b.classList.remove('btn-primary');
      b.classList.add('btn-good');
      b.innerHTML = `${Ico.check()} Copied — Paste in ${browserLabel}`;
      UI.toast(copied ? `Copied! Open ${browserLabel} and paste.` : `Open ${browserLabel} and go to ${displayHost}`, 'success', 3800);
    });

    wrap.querySelector('#iabSkipBtn').onclick = () => {
      try { sessionStorage.setItem('deetwiz-iab-dismissed', '1'); } catch { }
      dismiss();
    };
  }

  function isTextInputEl(el) {
    if (!el || !el.tagName) return false;
    if (el.tagName === 'TEXTAREA') return !el.readOnly && !el.disabled;
    if (el.tagName === 'INPUT') {
      const t = String(el.type || 'text').toLowerCase();
      return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file', 'hidden'].includes(t) && !el.readOnly && !el.disabled;
    }
    return false;
  }
  function syncViewport(focusedEl = null) {
    if (typeof document === 'undefined') return;
    const vv = window.visualViewport;
    const w = Math.round(vv?.width || innerWidth || 390);
    const h = Math.round(vv?.height || innerHeight || 844);
    const top = Math.max(0, Math.round(vv?.offsetTop || 0));
    const vvKb = !!(vv && innerHeight - vv.height > 110);
    const activeEl = focusedEl || document.activeElement;
    const focusKb = !!((isMobile() || w <= 860) && isTextInputEl(activeEl));
    const kbOpen = vvKb || focusKb;
    const rootStyle = document.documentElement.style;
    if (vvKb) {
      rootStyle.setProperty('--vvh', `${h}px`);
      rootStyle.setProperty('--vv-top', `${top}px`);
    } else {
      rootStyle.setProperty('--vvh', '100dvh');
      rootStyle.setProperty('--vv-top', '0px');
    }
    rootStyle.setProperty('--vv-w', `${w}px`);
    document.body.classList.toggle('kb-open', kbOpen);
    document.body.classList.toggle('disp-narrow', w <= 375);
    document.body.classList.toggle('disp-phone', w > 375 && w <= 640);
    document.body.classList.toggle('disp-tablet', w > 640 && w <= 1024);
    document.body.classList.toggle('disp-desktop', w > 1024);
  }

  function setupMobileAppGuards() {
    // 1. Live Adaptive Viewport & iOS Keyboard Sync (prevents modal cutoff, floating tabbar overlap & zoom drift!)
    syncViewport();
    if (window.visualViewport) {
      let vvRaf = 0;
      const schedVv = () => { if (!vvRaf) vvRaf = requestAnimationFrame(() => { vvRaf = 0; syncViewport(); }); };
      window.visualViewport.addEventListener('resize', schedVv, { passive: true });
      window.visualViewport.addEventListener('scroll', schedVv, { passive: true });
    }
    document.addEventListener('focusin', e => {
      if (isTextInputEl(e.target)) syncViewport(e.target);
    }, { passive: true });
    document.addEventListener('focusout', () => {
      const fixAfterBlur = () => {
        syncViewport();
        if (!document.body.classList.contains('modal-open') && scrollX !== 0) scrollTo(0, scrollY);
      };
      setTimeout(fixAfterBlur, 90);
      setTimeout(fixAfterBlur, 320);
    }, { passive: true });

    // 2. Kill iOS Safari's Native Back/Forward Edge-Swipe Preview ("past swipe") + Pinch Zoom
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
    document.addEventListener('click', e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target?.closest?.('a[href^="#/"]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      e.preventDefault();
      navigate(a.getAttribute('href'));
    });
    document.addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || document.body.classList.contains('home-editing')) return;
      const x = e.touches[0].clientX;
      if ((x <= 22 || x >= innerWidth - 22) && !e.target?.closest?.('button, a, input, textarea, select')) {
        e.preventDefault();
      }
    }, { passive: false });

    // 3. Apple-style gentle Pull-to-Sync on mobile when scrolled to top (ignores horizontal swipes & modals)
    let startY = null, startX = null, pulling = false;
    const pill = document.getElementById('pullSync');
    document.addEventListener('touchstart', e => {
      if (scrollY <= 0 && e.touches.length === 1 && !document.body.classList.contains('modal-open') && !document.body.classList.contains('home-editing') && Store.s?.auth?.token && !e.target.closest('.modal,.flipper,.table-wrap,.segmented,.home-jiggle-stage,.home-edit-dock')) {
        startY = e.touches[0].clientY; startX = e.touches[0].clientX; pulling = false;
      } else { startY = null; startX = null; }
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (startY == null) return;
      const dy = e.touches[0].clientY - startY;
      const dx = Math.abs(e.touches[0].clientX - startX);
      if (dx > 20 && dx > dy * 0.7) { startY = null; pulling = false; if (pill) pill.classList.remove('show'); return; }
      if (dy > 28 && scrollY <= 0) {
        pulling = dy > 76;
        const lastTxt = Store.s?.auth?.lastSync ? ` · Last synced ${U.ago(Store.s.auth.lastSync)}` : '';
        if (pill) { pill.classList.add('show'); pill.textContent = pulling ? 'Release to sync HAC & Canvas' : `Pull down to sync${lastTxt}`; }
      } else if (pill && dy <= 10) pill.classList.remove('show');
    }, { passive: true });
    document.addEventListener('touchend', () => {
      if (pill) pill.classList.remove('show');
      if (pulling && !syncing) sync();
      startY = null; startX = null; pulling = false;
    }, { passive: true });
  }

  async function signOut() {
    const ok = await UI.confirm({
      title: 'Sign Out?',
      message: 'Your DeetWiz cloud account stays saved whenever you sign back in with HAC.',
      confirmText: 'Sign Out',
      danger: true,
    });
    if (!ok) return;
    syncEpoch++; syncing = false; resetViewsState();
    Store.reset(); location.hash = '#/home'; location.reload();
  }

  function autoEnableStandaloneNotifications() {
    if (!isStandalone() || typeof Notification === 'undefined') return;
    Store.s.settings.notifications = true;
    if (Notification.permission !== 'default') return;
    try { if (localStorage.getItem('deetwiz-notif-auto-asked') === '1') return; } catch { }
    const trigger = async () => {
      try { localStorage.setItem('deetwiz-notif-auto-asked', '1'); } catch { }
      try {
        const res = await Notification.requestPermission();
        if (res === 'granted') {
          Store.s.settings.notifications = true;
          Store.save();
          Notif.evaluate();
          updateChrome();
          UI.toast('Notifications active for grades & absences.', 'success');
        }
      } catch { }
    };
    // iOS Safari PWA strictly requires a click gesture (never bare load or pointerdown)
    if (isIOS()) {
      document.addEventListener('click', trigger, { once: true, capture: true });
      return;
    }
    try {
      const p = Notification.requestPermission();
      if (p && typeof p.then === 'function') {
        p.then(res => {
          if (res === 'granted') {
            try { localStorage.setItem('deetwiz-notif-auto-asked', '1'); } catch { }
            Store.s.settings.notifications = true; Store.save(); Notif.evaluate(); updateChrome();
          } else if (res === 'default') {
            document.addEventListener('click', trigger, { once: true, capture: true });
          }
        }).catch(() => document.addEventListener('click', trigger, { once: true, capture: true }));
      }
    } catch {
      document.addEventListener('click', trigger, { once: true, capture: true });
    }
  }

  /* ---------------- Lightweight Live Presence & PWA Install Telemetry ---------------- */
  const Telemetry = (() => {
    const DEV_KEY = 'deetwiz-device-id';
    const SRC_KEY = 'deetwiz-ref-src';
    let sid = null, started = false, lastRoutePing = 0;

    function deviceId() {
      try {
        let id = localStorage.getItem(DEV_KEY);
        if (!id) { id = 'd_' + U.uid() + Math.random().toString(36).slice(2, 6); localStorage.setItem(DEV_KEY, id); }
        return id;
      } catch { return 'd_' + U.uid(); }
    }
    function detectSource() {
      try {
        const iab = U.detectInAppBrowser(navigator.userAgent, isStandalone());
        const ref = String(document.referrer || '').toLowerCase();
        let src = iab?.id || '';
        if (!src) {
          if (ref.includes('snapchat')) src = 'snapchat';
          else if (ref.includes('instagram')) src = 'instagram';
          else if (ref.includes('tiktok')) src = 'tiktok';
          else if (ref.includes('facebook') || ref.includes('fb.com')) src = 'facebook';
          else if (ref.includes('t.co') || ref.includes('twitter') || ref.includes('x.com')) src = 'x';
          else if (ref.includes('discord')) src = 'discord';
          else if (ref && !ref.includes(location.host)) src = 'other';
        }
        const saved = localStorage.getItem(SRC_KEY);
        if (src && (!saved || saved === 'direct')) { localStorage.setItem(SRC_KEY, src); return src; }
        if (saved) return saved;
        localStorage.setItem(SRC_KEY, 'direct');
        return 'direct';
      } catch { return 'direct'; }
    }
    function detectBrowser() {
      const ua = navigator.userAgent || '';
      if (U.detectInAppBrowser(ua, isStandalone())) return 'inapp';
      if (/Edg|EdgiOS/i.test(ua)) return 'edge';
      if (/CriOS|Chrome/i.test(ua)) return 'chrome';
      if (/FxiOS|Firefox/i.test(ua)) return 'firefox';
      if (/Safari/i.test(ua)) return 'safari';
      return 'other';
    }
    function payload(event) {
      return {
        event,
        sid: sid || (sid = 's_' + U.uid()),
        deviceId: deviceId(),
        platform: isIOS() ? 'ios' : isAndroid() ? 'android' : 'desktop',
        browser: detectBrowser(),
        source: detectSource(),
        standalone: isStandalone(),
        notif: typeof Notification !== 'undefined' && Notification.permission === 'granted',
        route: current || 'home',
        token: Store.s?.auth?.token || null,
      };
    }
    function ping(event = 'heartbeat', useBeacon = false) {
      if (typeof location !== 'undefined' && location.protocol === 'file:') return;
      const body = JSON.stringify(payload(event));
      try {
        if (useBeacon && navigator.sendBeacon) {
          navigator.sendBeacon('/api/telemetry/ping', new Blob([body], { type: 'application/json' }));
          return;
        }
        fetch('/api/telemetry/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: useBeacon }).catch(() => {});
      } catch { }
    }
    function start() {
      if (started) return;
      started = true;
      ping('open');
      setInterval(() => { if (document.visibilityState === 'visible') ping('heartbeat'); }, 30000);
      addEventListener('appinstalled', () => ping('install'));
      addEventListener('hashchange', () => {
        const now = Date.now();
        if (now - lastRoutePing > 4000) { lastRoutePing = now; ping('route'); }
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') ping('heartbeat');
      });
      addEventListener('pagehide', () => ping('leave', true));
    }
    return { start, ping };
  })();

  function init() {
    Store.load();
    const gChg = backfillDetectedGrade(Store.s);
    const cChg = reconcileOfficialCourses(Store.s);
    const fChg = migrateFolders(Store.s);
    if (gChg || cChg || fChg) Store.save();
    applyTheme(); buildNav(); syncSidebarLegal(); setupMobileAppGuards(); window.LiquidGlass?.init(); Telemetry.start();
    let wasScrolled = false, scrollRaf = 0;
    const syncScroll = () => {
      scrollRaf = 0;
      const next = wasScrolled ? scrollY > 4 : scrollY > 18;
      if (next !== wasScrolled) { wasScrolled = next; document.body.classList.toggle('scrolled', next); }
    };
    addEventListener('scroll', () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(syncScroll); }, { passive: true });
    syncScroll();
    const kbd = isMac() ? '⌘K' : 'Ctrl+K';
    const kEl = document.getElementById('spKbd'); if (kEl) kEl.textContent = kbd;
    const sBtn = document.getElementById('searchBtn'); if (sBtn) sBtn.title = `Search (${kbd})`;
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
      navigator.serviceWorker.addEventListener('message', e => {
        if (e.data?.type === 'deetwiz-open' && e.data.url) {
          const hash = e.data.url.includes('#') ? e.data.url.slice(e.data.url.indexOf('#')) : '#/home';
          location.hash = hash;
        }
      });
    }
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; syncInstallBar(); });
    addEventListener('appinstalled', () => { deferredInstall = null; syncInstallBar(); });
    let lastWinW = innerWidth;
    const bpOf = w => (w <= 520 ? 'narrow' : w <= 860 ? 'mob' : 'desk');
    let lastBp = bpOf(innerWidth), resizeDeb = 0;
    addEventListener('resize', () => {
      syncViewport();
      if (innerWidth !== lastWinW) {
        const nextBp = bpOf(innerWidth);
        const crossed = nextBp !== lastBp;
        lastWinW = innerWidth;
        lastBp = nextBp;
        syncInstallBar();
        syncPageSub();
        if (crossed) {
          clearTimeout(resizeDeb);
          resizeDeb = setTimeout(() => {
            syncViewport();
            window.LiquidGlass?.syncLenses?.(true);
            if ((current === 'gpa' || current === 'study') && !isEditingInView() && !document.body.classList.contains('modal-open')) {
              refresh();
            }
          }, 90);
        }
      }
    }, { passive: true });
    addEventListener('orientationchange', () => setTimeout(() => { syncViewport(); syncInstallBar(); syncPageSub(); window.LiquidGlass?.syncLenses?.(true); }, 150), { passive: true });
    try { matchMedia('(display-mode: standalone)').addEventListener?.('change', syncInstallBar); } catch { }
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); updateChrome(); });
    document.getElementById('themeBtn').onclick = () => {
      Store.s.profile.appearance = isDark() ? 'light' : 'dark';
      Store.save(); applyTheme(); updateChrome(); SFX.tap();
      const tb = document.getElementById('themeBtn');
      if (tb) { tb.classList.remove('theme-spin'); void tb.offsetWidth; tb.classList.add('theme-spin'); setTimeout(() => tb.classList.remove('theme-spin'), 560); }
    };
    document.getElementById('syncBtn').onclick = () => sync();
    document.getElementById('notifBtn').onclick = () => { SFX.tap(); openNotifications(); };
    document.getElementById('searchBtn').onclick = () => { SFX.tap(); openSpotlight(); };
    document.getElementById('sidebarSearch')?.addEventListener('click', () => { SFX.tap(); openSpotlight(); });
    document.getElementById('acctBtn').onclick = () => { SFX.tap(); accountSwitcher(); };
    document.getElementById('sidebarAcct').onclick = () => { SFX.tap(); accountSwitcher(); };
    document.getElementById('appPrivacyLink')?.addEventListener('click', () => { SFX.tap(); privacyModal(); });
    document.getElementById('appLegalLink')?.addEventListener('click', () => { SFX.tap(); termsModal(); });
    document.getElementById('installBarBtn')?.addEventListener('click', () => { SFX.tap(); installGuide({ manual: true, enforceWait: false }); });
    if (location.protocol !== 'file:') {
      // Immediately ping /api/health at t=0ms so sleeping Render wakes up invisibly behind the cached shell & cut boot intro
      fetch('/api/health', { cache: 'no-store' }).catch(() => {});
      fetch('/api/config').then(r => r.ok ? r.json() : null).then(cfg => {
        if (!cfg) return;
        const changed = (cfg.contactEmail || '') !== appConfig.contactEmail || (cfg.version || '') !== appConfig.version;
        appConfig = { contactEmail: cfg.contactEmail || '', version: cfg.version || appConfig.version, studyEta: cfg.studyEta || appConfig.studyEta };
        syncSidebarLegal();
        const typing = document.getElementById('hac-u')?.value || document.getElementById('hac-p')?.value;
        if (changed && !typing && document.body.classList.contains('gate')) welcome();
      }).catch(() => {});
    }
    addEventListener('hashchange', route);
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && !UI.isLocked()) UI.close();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && Store.s.auth.token && !UI.isLocked()) { e.preventDefault(); openSpotlight(); }
      if (e.altKey && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === 's' && Store.s.auth.token && !UI.isLocked() && !isTextInputEl(document.activeElement)) { e.preventDefault(); sync(); }
    });
    addEventListener('beforeunload', () => Store.flushCloudOnHide());
    addEventListener('pagehide', () => Store.flushCloudOnHide());
    window.BgStudy?.onUpdate?.(() => syncBgJobPill());
    addEventListener('deetwiz:study-job', () => syncBgJobPill());
    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState === 'hidden') {
        Store.flushCloudOnHide();
      } else if (document.visibilityState === 'visible' && Store.s.auth.token && Store.s.profile.onboarded) {
        window.BgStudy?.resume?.();
        window.StudyJobs?.resume?.();
        syncBgJobPill();
        const changed = await Store.pullCloud();
        if (changed) { backfillDetectedGrade(Store.s); reconcileOfficialCourses(Store.s); migrateFolders(Store.s); applyTheme(); refreshWhenIdle(); }
        if (Date.now() - Store.s.auth.lastSync > 15 * 60000) sync({ quiet: true });
      }
    });
    route();
    syncInstallBar();

    // Seamless Cut Launch Intro on fresh signed-in app boot (hides cold-start lag & morphs straight into Today!)
    const canBootSplash = !!(Store.s.auth.token && Store.s.profile.onboarded && !window.Intro?.shouldPlay?.());

    // Social Story Breakout: Detect Snapchat/Instagram/TikTok in-app browser FIRST so users jump to Safari/Chrome cleanly,
    // then immediately auto-open the 5s visual Safari/Chrome/Android Install Guide on mobile web!
    const previewIab = (() => { try { return new URLSearchParams(location.search).get('iab') || ''; } catch { return ''; } })();
    const iabDismissed = (() => { try { return sessionStorage.getItem('deetwiz-iab-dismissed') === '1'; } catch { return false; } })();
    const iab = previewIab ? U.detectInAppBrowser(previewIab, false) : (!iabDismissed ? U.detectInAppBrowser(navigator.userAgent, isStandalone()) : null);
    if (iab) {
      inAppBrowserGate(iab, () => { syncInstallBar(); if (shouldAutoInstallGuide()) installGuide({ manual: false, enforceWait: false }); }, !!previewIab);
    } else if (shouldAutoInstallGuide()) {
      installGuide({ manual: false, enforceWait: false });
    } else if (canBootSplash) {
      window.Intro?.playBoot?.();
    }

    if (Store.s.auth.token && Store.s.profile.onboarded) {
      window.BgStudy?.resume?.();
      window.StudyJobs?.resume?.();
      syncBgJobPill();
      Notif.evaluate(); updateChrome();
      autoEnableStandaloneNotifications();
      // Pull cross-device packs/folders/service/events immediately (or re-register account if server container restarted)
      Store.pullCloud().then(changed => { if (changed) { backfillDetectedGrade(Store.s); reconcileOfficialCourses(Store.s); migrateFolders(Store.s); applyTheme(); refreshWhenIdle(); } });
      // Keep phone & computer in sync automatically every 90s while active
      setInterval(async () => {
        if (document.visibilityState === 'visible' && Store.s.auth.token) {
          const changed = await Store.pullCloud();
          if (changed) { backfillDetectedGrade(Store.s); reconcileOfficialCourses(Store.s); migrateFolders(Store.s); applyTheme(); refreshWhenIdle(); }
        }
      }, 90000);
      if (Date.now() - Store.s.auth.lastSync > 10 * 60000) setTimeout(() => sync({ quiet: true }), 500);
    }
  }

  function replayIntro() { return window.Intro?.play?.({ force: true }) || false; }

  return { init, render, refresh, refreshWhenIdle, navigate, syncViewport, normalizeStudentId, welcome, appVersion, studyEtaConfig, schoolLevel, syncBgJobPill, syncInstallBar, refreshTestScores, updateChrome, gpaNow, currentAsCourses, completedCourses, creditSummary, getWhatIf, ensureWhatIf, clearWhatIf, hasAnyWhatIf, get whatIfMap() { return whatIfMap; }, sync, isSyncing: () => syncing, signOut, deleteCloudAccount, reloginModal, switchUser, addAccountModal, accountSwitcher, openNotifications, openSpotlight, privacyModal, termsModal, installGuide, replayIntro, api, ensureFolder, folderClasses, folderKey, SUBJECT_META, applyTheme, COLORS, get params() { return params; } };
})();

document.addEventListener('DOMContentLoaded', App.init);
