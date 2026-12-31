/* =========================================================================
   DeetWiz v12 — core: SF-style icons, utilities, Multi-Account Cloud Store,
   FISD GPA engine, Gradebook (with one-time unseen deltas), Notifications
   (in-app + mobile OS notification bar), SRS, Apple Activity Rings, UI,
   iOS 26 Press-and-Drag Liquid Glass Scrubbing
   ========================================================================= */

window.DEETWIZ_VERSION = 'v12';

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
    pen: () => s('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    folder: () => s('<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>'),
    trash: () => s('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
    copy: () => s('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    bell: () => s('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
    spark: () => s('<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>'),
    alert: () => s('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
    lock: () => s('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    search: () => s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    users: () => s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    mail: () => s('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
    phone: () => s('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/>'),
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
  const ago = t => {
    const ts = typeof t === 'number' ? t : Date.parse(t);
    if (!ts || isNaN(ts)) return '—';
    const m = Math.round((Date.now() - ts) / 60000);
    return m < 1 ? 'Just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const fix = (v, d = 2) => (v == null || isNaN(v)) ? '—' : Number(v).toFixed(d);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sum = a => a.reduce((x, y) => x + y, 0);
  const letter = g => g == null ? '—' : g >= 90 ? 'A' : g >= 80 ? 'B' : g >= 70 ? 'C' : 'F';
  const gradeClass = g => g == null ? 'g-none' : g >= 90 ? 'g-a' : g >= 80 ? 'g-b' : g >= 70 ? 'g-c' : 'g-f';
  const gradeColor = g => g == null ? 'var(--sep-strong)' : g >= 90 ? 'var(--green)' : g >= 80 ? 'var(--blue)' : g >= 70 ? 'var(--orange)' : 'var(--red)';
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
  const titleCase = s => String(s || '').toLowerCase().replace(/\b[\w']+/g, w => /^(ap|ib|ii|iii|iv|gt|dc|cte|pltw|us|ctec)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).replace(/\bAdv\b/, 'Advanced');
  const cleanClassName = s => {
    const cleaned = String(s || '')
      .replace(/\s*\b[SF]\d+\s*@[A-Za-z0-9_-]+\b/gi, '')
      .replace(/\s*@[A-Za-z0-9_-]+\b/g, '')
      .replace(/\s+\bS[12]\b(?=\s*$)/i, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return cleaned || String(s || '').trim();
  };
  const firstName = full => { const s = String(full || '').trim(); const f = s.includes(',') ? s.split(',')[1].trim().split(/\s+/)[0] : (s.split(/\s+/)[0] || ''); return f ? titleCase(f) : ''; };
  const fullName = raw => { const s = String(raw || '').trim(); if (s.includes(',')) { const [l, f] = s.split(',').map(x => x.trim()); return titleCase(`${f} ${l}`.trim()); } return titleCase(s); };
  const initials = raw => {
    const parts = fullName(raw).split(/\s+/).filter(Boolean);
    if (!parts.length) return 'DW';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };
  const schoolYear = (d = new Date()) => { const y = d.getFullYear(); return d.getMonth() >= 6 ? `${y}-${y + 1}` : `${y - 1}-${y}`; };
  /** Count weekdays (Mon-Fri) elapsed between past ISO date and today */
  function schoolDaysSince(iso) {
    if (!iso) return 0;
    const start = parseDate(iso), today = parseDate(dateKey());
    if (start >= today) return 0;
    let n = 0; const cur = new Date(start);
    while (cur < today) { cur.setDate(cur.getDate() + 1); const d = cur.getDay(); if (d !== 0 && d !== 6) n++; }
    return n;
  }
  /** Detect social in-app browsers (Snapchat, Instagram, TikTok, etc.) that block PWA installation */
  function detectInAppBrowser(ua = (typeof navigator !== 'undefined' ? navigator.userAgent : ''), standalone = false) {
    if (standalone) return null;
    const s = String(ua || '');
    if (/Snapchat/i.test(s)) return { id: 'snapchat', name: 'Snapchat', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'top-right' };
    if (/Instagram/i.test(s)) return { id: 'instagram', name: 'Instagram', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'top-right' };
    if (/TikTok|musical_ly|BytedanceWebview|ByteLocale|Trill/i.test(s)) return { id: 'tiktok', name: 'TikTok', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'top-right' };
    if (/FBAN|FBAV|FB_IAB|Messenger/i.test(s)) return { id: 'facebook', name: 'Facebook', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'bottom-right' };
    if (/Twitter/i.test(s)) return { id: 'twitter', name: 'X', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'bottom-right' };
    if (/Discord|LinkedInApp|Line\/|MicroMessenger/i.test(s)) return { id: 'inapp', name: 'this app', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'top-right' };
    if (/(iPhone|iPad|iPod)/i.test(s) && /AppleWebKit/i.test(s) && !/Safari/i.test(s) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(s)) {
      return { id: 'inapp', name: 'this app', menuIcon: '⋯', menuLabel: 'Open in Browser / Safari', androidLabel: 'Open in Browser / Safari', corner: 'top-right' };
    }
    return null;
  }
  /** Build an OS breakout URL (Android intent:// or iOS x-safari-https://) stripped of preview params */
  function externalBrowserUrl(href, ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '')) {
    try {
      const u = new URL(href);
      u.searchParams.delete('iab');
      const clean = u.toString();
      const noProto = clean.replace(/^https?:\/\//i, '');
      const scheme = u.protocol === 'http:' ? 'http' : 'https';
      if (/Android/i.test(String(ua || ''))) {
        return `intent://${noProto}#Intent;scheme=${scheme};action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${encodeURIComponent(clean)};end`;
      }
      if (/(iPhone|iPad|iPod)/i.test(String(ua || ''))) {
        return `x-safari-${scheme}://${noProto}`;
      }
      return clean;
    } catch { return String(href || ''); }
  }
  /** Build an iOS Google Chrome custom-scheme URL (opens Chrome directly if installed) */
  function chromeIOSUrl(href) {
    try {
      const u = new URL(href);
      u.searchParams.delete('iab');
      const clean = u.toString();
      const noProto = clean.replace(/^https?:\/\//i, '');
      return `${u.protocol === 'http:' ? 'googlechrome' : 'googlechromes'}://${noProto}`;
    } catch { return String(href || ''); }
  }
  return { uid, esc, pad, dateKey, parseDate, daysBetween, fmtDate, relDay, ago, clamp, round, fix, shuffle, sum, letter, gradeClass, gradeColor, hashStr, normalize, similarity, titleCase, cleanClassName, firstName, fullName, initials, schoolYear, schoolDaysSince, detectInAppBrowser, externalBrowserUrl, chromeIOSUrl };
})();

window.SESSION_ID = U.uid();

/* ------------------- Multi-Account Cloud-Backed Store ------------------- */
window.Store = (() => {
  const LEGACY_KEY = 'deetwiz-v3';
  const REG_KEY = 'deetwiz-accounts-v1';
  const ACTIVE_KEY = 'deetwiz-active-acct';
  const acctKey = id => `deetwiz-v5:${id}`;

  const defaults = () => ({
    version: 5,
    profile: { name: '', firstName: '', school: '', schoolName: '', schoolEmail: '', homeroom: '', locker: '', gradYear: null, grade: null, onboarded: false, appearance: 'auto' },
    auth: { token: null, accountId: null, user: '', lastSync: 0, cloudSavedAt: 0 },
    hac: { currentQuarter: null, gpa: {}, eocs: {}, testScores: [], ipr: [], attendance: { absences: 0, excused: 0, unexcused: 0, tardies: 0, records: [] }, fetchedAt: null },
    canvas: { connected: false, method: null, message: '', courses: [], items: [], announcements: [], missing: [], fetchedAt: null },
    classes: [], transcript: [], folders: [], packs: [], events: [], service: [],
    deletedIds: { packs: {}, folders: {}, service: {}, events: {}, transcript: {} },
    meta: { updatedAt: 0 },
    reportedAbsences: {},
    notifications: [],
    dismissedNotifs: {},
    rankCutoffs: {},
    settings: {
      currentQuarter: null,
      newPerDay: 15,
      includeCurrent: true,
      sound: true,
      notifications: true,
      homeLayout: { order: ['hero', 'absences', 'metrics', 'missing', 'classes', 'upcoming', 'announcements'], hidden: {} },
    },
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

  function listAccounts() {
    try { const a = JSON.parse(localStorage.getItem(REG_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch { return []; }
  }
  function saveRegistry(list) { try { localStorage.setItem(REG_KEY, JSON.stringify(list)); } catch { } }
  function upsertRegistry(s = state) {
    if (!s?.auth?.accountId || !s?.auth?.token) return;
    const list = listAccounts().filter(x => x.accountId !== s.auth.accountId);
    list.unshift({
      accountId: s.auth.accountId,
      user: s.auth.user,
      name: s.profile.name || s.auth.user,
      firstName: s.profile.firstName || s.auth.user,
      schoolName: s.profile.schoolName || 'Frisco ISD',
      grade: s.profile.grade || null,
      token: s.auth.token,
      lastSync: s.auth.lastSync || Date.now(),
    });
    saveRegistry(list);
    try { localStorage.setItem(ACTIVE_KEY, s.auth.accountId); } catch { }
  }

  function load() {
    // Migrate single-account v3 state if present
    try {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy && !localStorage.getItem(ACTIVE_KEY)) {
        const parsed = JSON.parse(legacy);
        if (parsed?.auth?.accountId) {
          localStorage.setItem(acctKey(parsed.auth.accountId), legacy);
          localStorage.setItem(ACTIVE_KEY, parsed.auth.accountId);
          state = deepMerge(defaults(), parsed);
          upsertRegistry(state);
          localStorage.removeItem(LEGACY_KEY);
          return state;
        }
      }
    } catch { }
    try {
      const active = localStorage.getItem(ACTIVE_KEY);
      if (active) {
        const raw = localStorage.getItem(acctKey(active));
        if (raw) { state = deepMerge(defaults(), JSON.parse(raw)); upsertRegistry(state); return state; }
      }
      const list = listAccounts();
      if (list.length) {
        const raw = localStorage.getItem(acctKey(list[0].accountId));
        if (raw) { state = deepMerge(defaults(), JSON.parse(raw)); localStorage.setItem(ACTIVE_KEY, list[0].accountId); return state; }
      }
    } catch { }
    state = defaults();
    return state;
  }

  function markDeleted(bucket, id) {
    if (!id) return;
    state.deletedIds ||= { packs: {}, folders: {}, service: {}, events: {}, transcript: {} };
    state.deletedIds[bucket] ||= {};
    state.deletedIds[bucket][id] = Date.now();
    state.meta = { ...(state.meta || {}), updatedAt: Date.now() };
  }
  function cloudPayload() {
    const c = structuredClone(state);
    delete c.auth;
    return c;
  }
  let localT, cloudT, cloudDirty = false, cloudInFlight = false, demoMode = false;
  function cancelTimers() { clearTimeout(localT); clearTimeout(cloudT); cloudDirty = false; }
  function isDemo() { return demoMode; }
  function save() {
    if (demoMode) return;
    state.meta = { ...(state.meta || {}), updatedAt: Date.now() };
    clearTimeout(localT); localT = setTimeout(saveLocal, 100);
    if (state.auth?.token && state.profile?.onboarded) {
      cloudDirty = true;
      clearTimeout(cloudT); cloudT = setTimeout(pushCloud, 900);
    }
  }
  function saveLocal() {
    if (demoMode || !state?.auth?.accountId) return;
    try { localStorage.setItem(acctKey(state.auth.accountId), JSON.stringify(state)); upsertRegistry(state); } catch { }
  }
  function saveNow() {
    if (demoMode) return;
    state.meta = { ...(state.meta || {}), updatedAt: Date.now() };
    cancelTimers(); saveLocal();
    if (state.auth?.token && state.profile?.onboarded) { cloudDirty = true; pushCloud(); }
  }
  async function pushCloud({ keepalive = false } = {}) {
    if (demoMode || !state?.auth?.token || (typeof location !== 'undefined' && location.protocol === 'file:')) return false;
    const snapId = state.auth.accountId, snapTok = state.auth.token, snapPayload = cloudPayload();
    const body = JSON.stringify({ token: snapTok, state: snapPayload });
    cloudDirty = false;
    if (!keepalive) cloudInFlight = true;
    // Browsers cap fetch keepalive payloads at 64 KB; only use keepalive when comfortably under limit
    const useKA = keepalive && body.length < 58000;
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch('/api/account/save', { method: 'POST', signal: useKA ? undefined : ctrl.signal, keepalive: useKA, headers: { 'Content-Type': 'application/json' }, body });
      if (r.ok && state?.auth?.accountId === snapId) { const d = await r.json(); state.auth.cloudSavedAt = d.savedAt; saveLocal(); return true; }
    } catch { cloudDirty = true; }
    finally { clearTimeout(to); if (!keepalive) cloudInFlight = false; }
    return false;
  }
  function flushCloudOnHide() {
    if (demoMode) return;
    saveLocal();
    if ((cloudDirty || cloudInFlight) && state?.auth?.token && state?.profile?.onboarded) {
      clearTimeout(cloudT);
      pushCloud({ keepalive: true });
    }
  }
  function mergeCardSrs(localCards = [], cloudCards = []) {
    const byId = new Map();
    for (const c of localCards) if (c?.id) byId.set(c.id, structuredClone(c));
    for (const cc of cloudCards) {
      if (!cc?.id) continue;
      const lc = byId.get(cc.id);
      if (!lc) { byId.set(cc.id, structuredClone(cc)); continue; }
      const lLast = lc.srs?.last || 0, cLast = cc.srs?.last || 0;
      if (cLast > lLast) lc.srs = structuredClone(cc.srs);
    }
    return [...byId.values()];
  }
  function mergeFromCloud(cloudState) {
    if (!cloudState || typeof cloudState !== 'object') return false;
    const beforeSig = JSON.stringify({
      packs: (state.packs || []).map(p => [p.id, p.title, p.folderId, p.cards?.length, p.lastStudied, p.updatedAt]),
      folders: (state.folders || []).map(f => [f.id, f.key, f.name]),
      service: (state.service || []).map(x => [x.id, x.hours, x.xello]),
      events: (state.events || []).map(e => [e.id, e.done, e.title]),
      manualTx: (state.transcript || []).filter(t => t.source === 'manual').map(t => [t.id, t.s1, t.s2]),
      dismissed: Object.keys(state.dismissedNotifs || {}).sort(),
      notifs: (state.notifications || []).map(n => [n.key, n.read]),
      canvas: !!state.canvas?.connected,
      email: state.profile?.schoolEmail || '',
      homeLayout: state.settings?.homeLayout || null,
      teacherEmails: (state.classes || []).map(c => [c.key, c.teacherEmail || '']),
    });

    // 1. Merge deletion tombstones & dismissed notification keys so clears/deletes sync across phone <-> computer
    const buckets = ['packs', 'folders', 'service', 'events', 'transcript'];
    state.deletedIds ||= { packs: {}, folders: {}, service: {}, events: {}, transcript: {} };
    for (const b of buckets) {
      state.deletedIds[b] = { ...(state.deletedIds[b] || {}), ...(cloudState.deletedIds?.[b] || {}) };
    }
    const del = state.deletedIds;

    const cutoff90d = Date.now() - 90 * 864e5;
    state.dismissedNotifs = { ...(cloudState.dismissedNotifs || {}), ...(state.dismissedNotifs || {}) };
    for (const [k, ts] of Object.entries(state.dismissedNotifs)) {
      if (typeof ts === 'number' && ts < cutoff90d) delete state.dismissedNotifs[k];
    }
    // Merge notifications (never resurrect dismissed keys; preserve read: true)
    const notifByKey = new Map();
    for (const n of [...(state.notifications || []), ...(cloudState.notifications || [])]) {
      if (!n?.key || state.dismissedNotifs[n.key]) continue;
      const cur = notifByKey.get(n.key);
      if (!cur) notifByKey.set(n.key, structuredClone(n));
      else {
        cur.read = !!(cur.read || n.read);
        if ((n.at || 0) > (cur.at || 0)) { cur.title = n.title; cur.body = n.body; cur.at = n.at; }
      }
    }
    state.notifications = [...notifByKey.values()].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 40);

    // 2. Merge Folders (deduplicate built-in subject folders by key, keep latest rename & remap incoming pack folderIds)
    const folderIdMap = new Map();
    const mergedFolders = [];
    const byFId = new Map(), byFKey = new Map();
    const addFolder = (f, fromCloud) => {
      if (!f?.id || del.folders[f.id]) return;
      if (byFId.has(f.id)) {
        const keep = byFId.get(f.id);
        if ((f.updatedAt || 0) > (keep.updatedAt || 0)) { keep.name = f.name; keep.color = f.color || keep.color; keep.updatedAt = f.updatedAt; }
        return;
      }
      if (f.key && !String(f.key).startsWith('custom-') && byFKey.has(f.key)) {
        const keep = byFKey.get(f.key);
        if ((f.updatedAt || 0) > (keep.updatedAt || 0)) { keep.name = f.name; keep.updatedAt = f.updatedAt; }
        if (fromCloud) folderIdMap.set(f.id, keep.id);
        return;
      }
      const copy = structuredClone(f);
      mergedFolders.push(copy);
      byFId.set(copy.id, copy);
      if (copy.key) byFKey.set(copy.key, copy);
    };
    for (const f of state.folders || []) addFolder(f, false);
    for (const f of cloudState.folders || []) addFolder(f, true);
    state.folders = mergedFolders;

    // 3. Merge Study Packs (union by id + card SRS merge + folder remap!)
    const packById = new Map();
    for (const p of state.packs || []) if (p?.id && !del.packs[p.id]) packById.set(p.id, structuredClone(p));
    for (const cp of cloudState.packs || []) {
      if (!cp?.id || del.packs[cp.id]) continue;
      const mappedFolder = folderIdMap.get(cp.folderId) || cp.folderId;
      const lp = packById.get(cp.id);
      if (!lp) {
        packById.set(cp.id, { ...structuredClone(cp), folderId: mappedFolder });
      } else {
        const lTime = lp.updatedAt || lp.lastStudied || lp.created || 0;
        const cTime = cp.updatedAt || cp.lastStudied || cp.created || 0;
        const winner = cTime > lTime ? structuredClone(cp) : lp;
        const other = cTime > lTime ? lp : cp;
        winner.folderId = folderIdMap.get(winner.folderId) || winner.folderId;
        winner.cards = mergeCardSrs(winner.cards, other.cards);
        winner.lastStudied = Math.max(lp.lastStudied || 0, cp.lastStudied || 0) || undefined;
        winner.matchBest = (lp.matchBest && cp.matchBest) ? Math.min(lp.matchBest, cp.matchBest) : (lp.matchBest || cp.matchBest);
        packById.set(cp.id, winner);
      }
    }
    state.packs = [...packById.values()];

    // 4. Merge Service Hours, Calendar Reminders, Manual Courses, Reported Absences
    const mergeById = (loc = [], cld = [], delMap = {}) => {
      const m = new Map();
      for (const x of loc) if (x?.id && !delMap[x.id]) m.set(x.id, structuredClone(x));
      for (const x of cld) {
        if (!x?.id || delMap[x.id]) continue;
        const cur = m.get(x.id);
        if (!cur) m.set(x.id, structuredClone(x));
        else if ((x.updatedAt || x.xelloAt || 0) > (cur.updatedAt || cur.xelloAt || 0) || (x.xello && !cur.xello)) m.set(x.id, structuredClone(x));
      }
      return [...m.values()];
    };
    state.service = mergeById(state.service, cloudState.service, del.service);
    state.events = mergeById(state.events, cloudState.events, del.events);
    const localHacTx = (state.transcript || []).filter(t => t.source !== 'manual');
    const cloudHacTx = (cloudState.transcript || []).filter(t => t.source !== 'manual');
    const mergedManual = mergeById((state.transcript || []).filter(t => t.source === 'manual'), (cloudState.transcript || []).filter(t => t.source === 'manual'), del.transcript);
    state.transcript = [...(localHacTx.length ? localHacTx : cloudHacTx), ...mergedManual];

    state.reportedAbsences = { ...(cloudState.reportedAbsences || {}), ...(state.reportedAbsences || {}) };
    for (const [k, v] of Object.entries(cloudState.reportedAbsences || {})) {
      if ((v?.at || 0) > (state.reportedAbsences[k]?.at || 0)) state.reportedAbsences[k] = v;
    }

    // 5. Merge Activity Rings & Streak/Stats (keep highest progress)
    if (cloudState.ring?.date) {
      if (!state.ring?.date || cloudState.ring.date > state.ring.date) state.ring = structuredClone(cloudState.ring);
      else if (cloudState.ring.date === state.ring.date) {
        state.ring.cardsToday = Math.max(state.ring.cardsToday || 0, cloudState.ring.cardsToday || 0);
        state.ring.checksToday = Math.max(state.ring.checksToday || 0, cloudState.ring.checksToday || 0);
        state.ring.closed = !!(state.ring.closed || cloudState.ring.closed);
      }
    }
    if (cloudState.game) {
      state.game.streak = Math.max(state.game.streak || 0, cloudState.game.streak || 0);
      state.game.bestStreak = Math.max(state.game.bestStreak || 0, cloudState.game.bestStreak || 0);
      if (cloudState.game.lastActive && (!state.game.lastActive || cloudState.game.lastActive > state.game.lastActive)) state.game.lastActive = cloudState.game.lastActive;
      state.game.activity = { ...(cloudState.game.activity || {}), ...(state.game.activity || {}) };
      for (const [d, n] of Object.entries(cloudState.game.activity || {})) state.game.activity[d] = Math.max(state.game.activity[d] || 0, n || 0);
      for (const k of ['cards', 'correct', 'sessions', 'packs', 'ringsClosed']) {
        state.game.stats[k] = Math.max(state.game.stats?.[k] || 0, cloudState.game.stats?.[k] || 0);
      }
    }

    // 6. Adopt cloud profile, Canvas connection, class overrides & settings cleanly
    if (!state.classes?.length && cloudState.classes?.length) {
      state.classes = structuredClone(cloudState.classes);
    } else if (state.classes?.length && cloudState.classes?.length) {
      const cByKey = new Map(cloudState.classes.map(c => [c.key, c]));
      for (const lc of state.classes) {
        const cc = cByKey.get(lc.key);
        if (!cc) continue;
        if (!lc.teacherEmail && cc.teacherEmail) lc.teacherEmail = cc.teacherEmail;
        if ((cc.updatedAt || 0) > (lc.updatedAt || 0)) {
          if (cc.tierSet) { lc.tier = cc.tier; lc.tierSet = true; lc.dual = cc.dual; lc.credits = cc.credits; lc.isWaiver = !!cc.isWaiver; }
          if (cc.subjectSet) { lc.subject = cc.subject; lc.subjectSet = true; }
          if (cc.teacherEmail !== undefined) lc.teacherEmail = cc.teacherEmail;
          lc.optOut = !!cc.optOut;
          lc.updatedAt = cc.updatedAt;
        }
      }
    }
    if (cloudState.canvas?.connected && (!state.canvas?.connected || (cloudState.canvas.fetchedAt || 0) > (state.canvas.fetchedAt || 0))) {
      state.canvas = structuredClone(cloudState.canvas);
    }
    if (!state.profile?.name && cloudState.profile?.name) state.profile = deepMerge(structuredClone(state.profile), cloudState.profile);
    if (!state.profile?.schoolEmail && cloudState.profile?.schoolEmail) state.profile.schoolEmail = cloudState.profile.schoolEmail;
    const localUp = state.meta?.updatedAt || 0, cloudUp = cloudState.meta?.updatedAt || 0;
    if (cloudUp > localUp) {
      if (cloudState.profile?.appearance) state.profile.appearance = cloudState.profile.appearance;
      if (cloudState.profile?.schoolEmail) state.profile.schoolEmail = cloudState.profile.schoolEmail;
      if (cloudState.settings) {
        state.settings = deepMerge(structuredClone(state.settings), cloudState.settings);
        if (cloudState.settings.homeLayout) {
          state.settings.homeLayout = {
            order: Array.isArray(cloudState.settings.homeLayout.order) ? [...cloudState.settings.homeLayout.order] : defaults().settings.homeLayout.order,
            hidden: { ...(cloudState.settings.homeLayout.hidden || {}) },
          };
        }
      }
      state.meta = { ...(state.meta || {}), updatedAt: cloudUp };
    }
    saveLocal();
    const afterSig = JSON.stringify({
      packs: (state.packs || []).map(p => [p.id, p.title, p.folderId, p.cards?.length, p.lastStudied, p.updatedAt]),
      folders: (state.folders || []).map(f => [f.id, f.key, f.name]),
      service: (state.service || []).map(x => [x.id, x.hours, x.xello]),
      events: (state.events || []).map(e => [e.id, e.done, e.title]),
      manualTx: (state.transcript || []).filter(t => t.source === 'manual').map(t => [t.id, t.s1, t.s2]),
      dismissed: Object.keys(state.dismissedNotifs || {}).sort(),
      notifs: (state.notifications || []).map(n => [n.key, n.read]),
      canvas: !!state.canvas?.connected,
      email: state.profile?.schoolEmail || '',
      homeLayout: state.settings?.homeLayout || null,
      teacherEmails: (state.classes || []).map(c => [c.key, c.teacherEmail || '']),
    });
    return beforeSig !== afterSig;
  }
  function hydrateFromCloud(cloudState) {
    if (!cloudState || typeof cloudState !== 'object') return;
    cancelTimers();
    mergeFromCloud(cloudState);
  }
  let pulling = false;
  async function pullCloud() {
    if (demoMode || pulling || !state?.auth?.token || !state?.profile?.onboarded || (typeof location !== 'undefined' && location.protocol === 'file:')) return false;
    const snapId = state.auth.accountId, snapTok = state.auth.token;
    pulling = true;
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch('/api/account/pull', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: snapTok }) });
      if (!r.ok || state?.auth?.accountId !== snapId) return false;
      const d = await r.json();
      if (!d.exists || !d.account) {
        // Server has no copy yet (e.g. fresh container restart) — immediately re-sync local account up to cloud!
        await pushCloud();
        return false;
      }
      const changed = mergeFromCloud(d.account);
      // If local device also has items/clears cloud didn't have, push the unified merge back cleanly
      const cloudPackCount = (d.account.packs || []).length, cloudSvcCount = (d.account.service || []).length;
      const cloudEvCount = (d.account.events || []).length, cloudDisCount = Object.keys(d.account.dismissedNotifs || {}).length;
      const cloudRepCount = Object.keys(d.account.reportedAbsences || {}).length, cloudFldCount = (d.account.folders || []).length;
      if ((state.packs?.length || 0) > cloudPackCount || (state.service?.length || 0) > cloudSvcCount
        || (state.events?.length || 0) > cloudEvCount || Object.keys(state.dismissedNotifs || {}).length > cloudDisCount
        || Object.keys(state.reportedAbsences || {}).length > cloudRepCount || (state.folders?.length || 0) > cloudFldCount
        || (state.meta?.updatedAt || 0) > (d.account.meta?.updatedAt || 0)) {
        pushCloud();
      }
      return changed;
    } catch { return false; }
    finally { clearTimeout(to); pulling = false; }
  }
  function startFreshForAccount(accountId, user, token) {
    demoMode = false;
    cancelTimers();
    saveLocal();
    state = defaults();
    state.auth = { token, accountId, user, lastSync: 0, cloudSavedAt: 0 };
    try {
      const cached = localStorage.getItem(acctKey(accountId));
      if (cached) {
        const parsed = JSON.parse(cached);
        state = deepMerge(defaults(), parsed);
        state.auth = { ...state.auth, token, accountId, user };
      }
    } catch { }
    saveLocal();
  }
  function switchAccount(accountId) {
    cancelTimers();
    saveLocal();
    const list = listAccounts(), target = list.find(x => x.accountId === accountId);
    if (!target) return false;
    try {
      const raw = localStorage.getItem(acctKey(accountId));
      state = raw ? deepMerge(defaults(), JSON.parse(raw)) : defaults();
      state.auth = { ...state.auth, accountId: target.accountId, user: target.user, token: target.token };
      localStorage.setItem(ACTIVE_KEY, accountId);
      upsertRegistry(state);
      return true;
    } catch { return false; }
  }
  function removeAccount(accountId) {
    cancelTimers();
    const list = listAccounts().filter(x => x.accountId !== accountId);
    saveRegistry(list);
    try { localStorage.removeItem(acctKey(accountId)); } catch { }
    if (state?.auth?.accountId === accountId) {
      if (list.length) switchAccount(list[0].accountId);
      else { try { localStorage.removeItem(ACTIVE_KEY); } catch { } state = defaults(); }
    }
  }
  function reset() {
    cancelTimers();
    if (state?.auth?.accountId) removeAccount(state.auth.accountId);
    else { try { localStorage.removeItem(ACTIVE_KEY); localStorage.removeItem(LEGACY_KEY); } catch { } state = defaults(); }
  }
  function buildDemoState() {
    const today = U.dateKey(), ago2 = U.dateKey(new Date(Date.now() - 2 * 864e5)), ago14 = U.dateKey(new Date(Date.now() - 14 * 864e5));
    const in1 = U.dateKey(new Date(Date.now() + 864e5)), in3 = U.dateKey(new Date(Date.now() + 3 * 864e5)), in5 = U.dateKey(new Date(Date.now() + 5 * 864e5));
    const cats = [{ name: 'Assessment of Learning', weight: 60 }, { name: 'Progress Check for Learning', weight: 40 }];
    const mkAsg = (rows) => rows.map(([name, category, score, total, date]) => ({ name, category, score, total, weight: 1, date }));
    const d = defaults();
    d.profile = { name: 'Maya Patel', firstName: 'Maya', school: 'WHS', schoolName: 'Wakeland High School', schoolEmail: '', homeroom: 'B214', locker: '', gradYear: 2029, grade: 10, onboarded: true, appearance: 'dark' };
    d.auth = { token: 'demo-session', accountId: 'demo', user: 'Demo Student', lastSync: Date.now() - 180000, cloudSavedAt: 0 };
    d.hac = {
      currentQuarter: 'q2',
      gpa: { weighted: 5.24, unweighted: 3.92 },
      eocs: { eng1: { status: 'Masters', score: 4510 }, alg1: { status: 'Masters', score: 4680 }, bio: { status: 'Masters', score: 4490 } },
      testScores: [{ name: 'PSAT/NMSQT', date: 'Oct 2026', score: 1380, level: '98th percentile' }],
      ipr: [],
      attendance: {
        absences: 2, excused: 1, unexcused: 1, tardies: 1,
        records: [
          { date: ago2, kind: 'absence', excused: false, code: 'U', label: 'Unexcused Absence (Periods 1–2)' },
          { date: ago14, kind: 'absence', excused: true, code: 'E', label: 'Medical Appointment (Excused)' },
          { date: ago14, kind: 'tardy', excused: false, code: 'T', label: 'Tardy · Period 1' },
        ],
      },
      fetchedAt: new Date().toISOString(),
    };
    d.canvas = {
      connected: true, method: 'demo', message: '',
      courses: [
        { id: 101, name: 'AP Chemistry', code: 'SCI12500Y', url: 'https://fisd.instructure.com' },
        { id: 102, name: 'Algebra II Advanced', code: 'MTH12200Y', url: 'https://fisd.instructure.com' },
        { id: 103, name: 'AP World History', code: 'SST12500Y', url: 'https://fisd.instructure.com' },
      ],
      items: [
        { id: 'demo-cv-1', title: 'Stoichiometry Lab Report', due: in1, type: 'assignment', courseId: 101, courseName: 'AP Chemistry', points: 100, submitted: false },
        { id: 'demo-cv-2', title: 'Polynomials Quiz Review', due: in3, type: 'quiz', courseId: 102, courseName: 'Algebra II Advanced', points: 50, submitted: false },
        { id: 'demo-cv-3', title: 'Unit 4 DBQ Outline', due: in5, type: 'assignment', courseId: 103, courseName: 'AP World History', points: 100, submitted: false },
      ],
      announcements: [], missing: [], fetchedAt: new Date().toISOString(),
    };
    d.classes = [
      { id: 'demo-c1', key: 'SCI12500Y', code: 'SCI12500Y', name: 'AP Chemistry', period: 1, teacher: 'Anika Patel', room: 'C204', tier: 3, defaultTier: 3, ruleSource: 'FISD AP Tier III', dual: false, subject: 'science', credits: 0.5, color: '#30d158', rc: { q1: 94 }, unseenDelta: { q2: { delta: 1.6, label: 'Thermodynamics Quiz', at: Date.now(), seen: false, sessionId: null } }, q: { q1: { avg: 94, categories: cats, assignments: [] }, q2: { avg: 92.8, categories: cats, assignments: mkAsg([['Unit 3 Exam: Reactions', 'Assessment of Learning', 91, 100, ago14], ['Stoichiometry Test', 'Assessment of Learning', 95, 100, ago2], ['Gas Laws Lab', 'Progress Check for Learning', 96, 100, ago14], ['Thermodynamics Quiz', 'Progress Check for Learning', 89, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c2', key: 'MTH12200Y', code: 'MTH12200Y', name: 'Algebra II Advanced', period: 2, teacher: 'Minh Nguyen', room: 'A118', tier: 2, defaultTier: 2, ruleSource: 'FISD Advanced Tier II', dual: false, subject: 'math', credits: 0.5, color: '#4c8dff', rc: { q1: 96 }, unseenDelta: {}, q: { q1: { avg: 96, categories: cats, assignments: [] }, q2: { avg: 95.4, categories: cats, assignments: mkAsg([['Quadratics Test', 'Assessment of Learning', 96, 100, ago14], ['Polynomials Check', 'Progress Check for Learning', 94, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c3', key: 'ELA12200Y', code: 'ELA12200Y', name: 'English II Advanced', period: 3, teacher: 'Dana Brooks', room: 'B105', tier: 2, defaultTier: 2, ruleSource: 'FISD Advanced Tier II', dual: false, subject: 'english', credits: 0.5, color: '#ff9f0a', rc: { q1: 91 }, unseenDelta: {}, q: { q1: { avg: 91, categories: cats, assignments: [] }, q2: { avg: 88.6, categories: cats, assignments: mkAsg([['Rhetorical Essay', 'Assessment of Learning', 87, 100, ago14], ['Socratic Seminar', 'Progress Check for Learning', 91, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c4', key: 'SST12500Y', code: 'SST12500Y', name: 'AP World History', period: 4, teacher: 'Luis Garcia', room: 'B212', tier: 3, defaultTier: 3, ruleSource: 'FISD AP Tier III', dual: false, subject: 'social', credits: 0.5, color: '#bf5af2', rc: { q1: 95 }, unseenDelta: { q2: { delta: -1.4, label: 'SAQ Timed Write', at: Date.now(), seen: false, sessionId: null } }, q: { q1: { avg: 95, categories: cats, assignments: [] }, q2: { avg: 93.2, categories: cats, assignments: mkAsg([['Unit 3 MCQ Exam', 'Assessment of Learning', 95, 100, ago14], ['SAQ Timed Write', 'Progress Check for Learning', 90, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c5', key: 'CATE03742Y', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', period: 5, teacher: 'Jordan Ellis', room: 'D108', tier: 1, defaultTier: 1, ruleSource: '2026-27 FISD Catalog (Tier I)', dual: false, subject: 'tech', credits: 0.5, color: '#64d2ff', rc: { q1: 98 }, unseenDelta: {}, q: { q1: { avg: 98, categories: cats, assignments: [] }, q2: { avg: 98.5, categories: cats, assignments: mkAsg([['CAD Assembly Project', 'Assessment of Learning', 99, 100, ago14], ['Isometric Sketching', 'Progress Check for Learning', 98, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c6', key: 'TEC21200Y', code: 'TEC21200Y', name: 'Computer Science 1 Advanced', period: 6, teacher: 'Rachel Kim', room: 'D204', tier: 2, defaultTier: 2, ruleSource: 'FISD Advanced Tier II', dual: false, subject: 'tech', credits: 0.5, color: '#30d158', rc: { q1: 97 }, unseenDelta: {}, q: { q1: { avg: 97, categories: cats, assignments: [] }, q2: { avg: 96.8, categories: cats, assignments: mkAsg([['Java Loops Lab', 'Assessment of Learning', 97, 100, ago14], ['Arrays Quiz', 'Progress Check for Learning', 96, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c7', key: 'WLG22100Y', code: 'WLG22100Y', name: 'Spanish II', period: 7, teacher: 'Elena Ruiz', room: 'A209', tier: 1, defaultTier: 1, ruleSource: 'FISD Tier I', dual: false, subject: 'lote', credits: 0.5, color: '#ff375f', rc: { q1: 93 }, unseenDelta: {}, q: { q1: { avg: 93, categories: cats, assignments: [] }, q2: { avg: 94.0, categories: cats, assignments: mkAsg([['Preterite Oral Check', 'Assessment of Learning', 94, 100, ago14], ['Vocab Quiz 4', 'Progress Check for Learning', 94, 100, ago2]]) } }, upcoming: [] },
    ];
    d.transcript = [
      { id: 'dt1', source: 'hac', code: 'ELA11200Y', year: '2025-2026', gradeLevel: 9, name: 'English I Advanced', s1: 94, s2: 95, credits: 0.5, tier: 2, subject: 'english', status: 'completed' },
      { id: 'dt2', source: 'hac', code: 'MTH11200Y', year: '2025-2026', gradeLevel: 9, name: 'Geometry Advanced', s1: 96, s2: 97, credits: 0.5, tier: 2, subject: 'math', status: 'completed' },
      { id: 'dt3', source: 'hac', code: 'SCI11200Y', year: '2025-2026', gradeLevel: 9, name: 'Biology Advanced', s1: 95, s2: 96, credits: 0.5, tier: 2, subject: 'science', status: 'completed' },
      { id: 'dt4', source: 'hac', code: 'SST11500Y', year: '2025-2026', gradeLevel: 9, name: 'AP Human Geography', s1: 93, s2: 95, credits: 0.5, tier: 3, subject: 'social', status: 'completed' },
      { id: 'dt5', source: 'hac', code: 'WLG12100Y', year: '2025-2026', gradeLevel: 9, name: 'Spanish I', s1: 95, s2: 94, credits: 0.5, tier: 1, subject: 'lote', status: 'completed' },
      { id: 'dt6', source: 'hac', code: 'ART11100Y', year: '2025-2026', gradeLevel: 9, name: 'Art I', s1: 98, s2: 99, credits: 0.5, tier: 1, subject: 'finearts', status: 'completed' },
    ];
    d.folders = [
      { id: 'df-sci', key: 'science', name: 'Science', color: '#30d158' },
      { id: 'df-math', key: 'math', name: 'Math', color: '#4c8dff' },
      { id: 'df-soc', key: 'social', name: 'Social Studies', color: '#bf5af2' },
      { id: 'df-tech', key: 'tech', name: 'Tech & Engineering', color: '#64d2ff' },
    ];
    d.packs = [{
      id: 'demo-pack-1', folderId: 'df-sci', title: 'Chemical Bonding & IMF',
      summary: 'Intermolecular forces determine boiling point, vapor pressure, and solubility. Hydrogen bonding is the strongest dipole attraction among small molecules, while London dispersion forces strengthen with larger electron clouds.',
      keyPoints: ['London dispersion forces occur in all molecules and grow with polarizability', 'Hydrogen bonding requires H bonded directly to N, O, or F', 'Stronger IMFs lead to higher boiling points and lower vapor pressure', 'Ionic bonds are electrostatic attractions between oppositely charged ions'],
      conceptMap: { center: 'Bonding & IMFs', branches: [{ label: 'Ionic Bonds', detail: 'Electrostatic attraction · lattice energy' }, { label: 'Hydrogen Bonding', detail: 'H bonded to N, O, or F' }, { label: 'Dipole-Dipole', detail: 'Polar molecules align partial charges' }, { label: 'London Dispersion', detail: 'Temporary dipoles · grows with electrons' }] },
      source: { type: 'text', label: 'AP Chem Unit 3 Notes' }, created: Date.now() - 864e5, updatedAt: Date.now() - 864e5,
      cards: [
        { id: 'dc1', front: 'London Dispersion Forces', back: 'Temporary dipoles present in all molecules; stronger with larger electron clouds' },
        { id: 'dc2', front: 'Hydrogen Bonding', back: 'Strong dipole attraction when H is covalently bonded to N, O, or F' },
        { id: 'dc3', front: 'Lattice Energy', back: 'Energy needed to separate an ionic solid into gaseous ions; rises with charge' },
        { id: 'dc4', front: 'Vapor Pressure', back: 'Pressure of vapor in equilibrium with liquid; lower when IMFs are strong' },
        { id: 'dc5', front: 'Polarizability', back: 'How easily an electron cloud distorts to create an instantaneous dipole' },
        { id: 'dc6', front: 'Hybridization (sp³)', back: 'Four electron domains arranged in a tetrahedral geometry (~109.5°)' },
      ],
      questions: [
        { q: 'Why does H₂O boil much higher than H₂S?', choices: ['Water forms hydrogen bonds between molecules', 'Water has a larger molar mass', 'H₂S is an ionic solid', 'Water has only London dispersion forces'], answer: 0, explain: 'Oxygen is small and highly electronegative, allowing strong intermolecular hydrogen bonds between H₂O molecules.', wrongReasons: ['', 'H₂S actually has a larger molar mass (34 g/mol vs 18 g/mol).', 'H₂S is a covalent molecular gas, not an ionic compound.', 'Water has dispersion, dipole-dipole, and hydrogen bonding — not dispersion alone.'], sourceQuote: 'Hydrogen bonding requires H bonded directly to N, O, or F.' },
        { q: 'As intermolecular forces increase, vapor pressure at a given temperature:', choices: ['Increases rapidly', 'Decreases', 'Stays constant', 'Becomes identical to atmospheric pressure'], answer: 1, explain: 'Stronger IMFs hold liquid molecules together more tightly, so fewer escape into the gas phase.', wrongReasons: ['Stronger attractions prevent molecules from vaporizing, lowering vapor pressure.', '', 'Vapor pressure directly depends on IMF strength and temperature.', 'Boiling occurs when vapor pressure equals atmospheric pressure, regardless of IMF.'], sourceQuote: 'Stronger IMFs lead to higher boiling points and lower vapor pressure.' },
      ],
    }];
    d.service = [
      { id: 'ds1', org: 'Frisco Family Services', activity: 'Food Pantry Volunteer', hours: 14.5, date: ago14, supervisor: 'M. Torres', contact: '', desc: 'Sorted and stocked pantry shelves.', xello: true, xelloAt: Date.now() - 864e5 },
      { id: 'ds2', org: 'Frisco Public Library', activity: 'Teen Tech Helper', hours: 10, date: ago2, supervisor: 'L. Chen', contact: '', desc: 'Assisted seniors with iPads and laptops.', xello: false },
    ];
    d.ring = { date: today, cardsToday: 9, checksToday: 2, closed: false };
    d.game = { xp: 240, streak: 6, bestStreak: 11, lastActive: today, freezes: 1, activity: { [today]: 2 }, stats: { cards: 84, correct: 76, sessions: 7, packs: 1, ringsClosed: 4 } };
    return d;
  }
  function enterDemo() {
    cancelTimers();
    demoMode = true;
    state = buildDemoState();
    return state;
  }
  function exitDemo() {
    if (!demoMode) return;
    demoMode = false;
    load();
  }
  function exportJSON() { return JSON.stringify(cloudPayload(), null, 2); }
  function importJSON(txt) { if (demoMode) return; const keepAuth = state.auth; state = deepMerge(defaults(), JSON.parse(txt)); state.auth = keepAuth; saveNow(); }
  return { load, save, saveLocal, saveNow, pushCloud, flushCloudOnHide, pullCloud, mergeFromCloud, hydrateFromCloud, markDeleted, startFreshForAccount, listAccounts, switchAccount, removeAccount, reset, enterDemo, exitDemo, isDemo, exportJSON, importJSON, get s() { return state; }, defaults };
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
    for (const c of courses) {
      if (c.isWaiver || Number(c.credits) === 0) continue;
      for (const sem of ['s1', 's2']) {
        const g = c[sem];
        if (g == null || g === '' || isNaN(g)) continue;
        const tier = effectiveTier(c, gradYear);
        const mult = Math.max(1, Math.round((Number(c.credits) || 0.5) / 0.5));
        out.push({ course: c, sem, grade: Number(g), tier, mult, inWeighted: !c.passfail && !c.cbe && !c.optOut, inUnweighted: !c.passfail && !c.cbe, wp: weightedPoints(g, tier), up: unweightedPoints(g) });
      }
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
  function averagePass(s1, s2) { return s1 != null && s2 != null && s1 !== '' && s2 !== '' && (Number(s1) + Number(s2)) / 2 >= 70; }
  function avgQuarters(a, b) {
    const vals = [a, b].filter(v => v != null && v !== '' && !isNaN(v)).map(v => Math.round(Number(v)));
    return vals.length ? Math.round(U.sum(vals) / vals.length) : null;
  }
  return { TIER_MAX, effectiveTier, weightedPoints, unweightedPoints, entries, calc, averagePass, avgQuarters };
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
    if (!data?.assignments?.length) return null;
    const a = data.assignments[index];
    if (!a || a.dropped || a.score == null || a.score === '' || isNaN(a.score)) return null;
    const withAvg = average(data).avg;
    if (withAvg == null) return null;
    const withoutAvg = average({ ...data, assignments: data.assignments.filter((_, i) => i !== index) }).avg;
    if (withoutAvg == null) return null;
    return U.round(withAvg - withoutAvg, 1);
  }
  function latestImpact(cls, q) {
    const d = qData(cls, q);
    if (!d?.assignments?.length) return null;
    const graded = d.assignments.map((a, i) => ({ a, i })).filter(({ a }) => !a.dropped && a.score != null && a.score !== '' && !isNaN(a.score));
    if (graded.length < 2) return null;
    graded.sort((x, y) => {
      const dx = x.a.date || '', dy = y.a.date || '';
      if (dx !== dy) return dy.localeCompare(dx);
      return y.i - x.i;
    });
    const newest = graded[0], delta = assignmentImpact(d, newest.i);
    if (delta == null) return null;
    return { delta, name: newest.a.name };
  }
  /** One-time visible delta: shown ONLY during the first session a new grade changes the class avg; disappears on next open */
  function visibleDelta(cls, q) {
    const u = cls?.unseenDelta?.[q];
    if (!u || typeof u.delta !== 'number' || Math.abs(u.delta) < 0.05) return null;
    if (u.seen && u.sessionId !== window.SESSION_ID) return null;
    if (!u.seen) {
      u.seen = true;
      u.sessionId = window.SESSION_ID;
      Store.save();
    }
    return { delta: U.round(u.delta, 1), label: u.label || 'New grade' };
  }
  function semesterBreakdown(cls, sem, ovMap = null) {
    const [a, b] = sem === 's1' ? ['q1', 'q2'] : ['q3', 'q4'];
    const ova = ovMap ? ovMap[`${cls.id}:${a}`] : null, ovb = ovMap ? ovMap[`${cls.id}:${b}`] : null;
    const simA = hasOverlay(ova), simB = hasOverlay(ovb), simulated = simA || simB;
    const qaReal = quarterGrade(cls, a), qbReal = quarterGrade(cls, b);
    const qa = simA ? quarterGrade(cls, a, ova) : qaReal;
    const qb = simB ? quarterGrade(cls, b, ovb) : qbReal;
    const official = cls.rc?.[sem] != null ? cls.rc[sem] : null;
    const actualGrade = official ?? GPA.avgQuarters(qaReal, qbReal);
    const grade = simulated ? GPA.avgQuarters(qa, qb) : actualGrade;
    return {
      a, b,
      qa: qa != null ? Math.round(qa) : null,
      qb: qb != null ? Math.round(qb) : null,
      qaActual: qaReal != null ? Math.round(qaReal) : null,
      qbActual: qbReal != null ? Math.round(qbReal) : null,
      simA, simB, simulated,
      grade, actualGrade,
      official: !simulated && official != null,
    };
  }
  const semesterGrade = (cls, sem, ovMap = null) => semesterBreakdown(cls, sem, ovMap).grade;
  return { QUARTERS, qIndex, currentQuarter, semOf, average, withOverlay, hasOverlay, qData, quarterGrade, assignmentImpact, latestImpact, visibleDelta, semesterGrade, semesterBreakdown };
})();

/* ------------------- Notifications (In-App + Mobile OS Bar) ------------------- */
window.Notif = (() => {
  function permission() {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  }
  async function sendOS(title, body, route = '#/home', tag = 'deetwiz') {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
    if (!Store.s?.settings?.notifications) return false;
    const url = '/' + (route.startsWith('#') ? route : '#' + route);
    const opts = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag, renotify: false, data: { url } };
    try {
      if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        const reg = await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 900))]);
        if (reg && reg.showNotification) { await reg.showNotification(title, opts); return true; }
      }
      new Notification(title, opts);
      return true;
    } catch { return false; }
  }
  async function request() {
    if (typeof Notification === 'undefined') { UI.toast('Notifications aren’t supported in this browser.', 'error'); return 'unsupported'; }
    const p = await Notification.requestPermission();
    if (p === 'granted') {
      Store.s.settings.notifications = true; Store.save();
      await sendOS('DeetWiz Notifications Enabled', 'You’ll get alerts for new grades, Canvas due dates, and unreported absences.', '#/home', 'deetwiz-enabled');
      SFX.good(); UI.toast('Notifications enabled.', 'success');
    } else if (p === 'denied') {
      UI.toast('Notifications blocked in browser/iOS settings.', 'error');
    }
    return p;
  }
  function isDismissed(key) {
    return !!(key && Store.s?.dismissedNotifs?.[key]);
  }
  function rememberDismissed(key) {
    if (!key) return;
    Store.s.dismissedNotifs ||= {};
    Store.s.dismissedNotifs[key] = Date.now();
  }
  function push({ key, kind = 'info', title, body, route = '#/home', date = null, os = true }) {
    const list = (Store.s.notifications ||= []);
    if (key && (isDismissed(key) || list.some(n => n.key === key))) return false;
    const item = { id: U.uid(), key: key || U.uid(), kind, title, body, route, date, at: Date.now(), read: false };
    list.unshift(item);
    if (list.length > 40) list.length = 40;
    Store.save();
    if (os) sendOS(title, body, route, item.key);
    App?.updateChrome?.();
    return true;
  }
  function unreadCount() { return (Store.s?.notifications || []).filter(n => !n.read).length; }
  function markRead(id) {
    const n = (Store.s.notifications || []).find(x => x.id === id);
    if (n) { n.read = true; Store.save(); App?.updateChrome?.(); }
  }
  function markAllRead() {
    let changed = false;
    (Store.s.notifications || []).forEach(n => { if (!n.read) { n.read = true; changed = true; } });
    if (changed) { Store.saveNow(); App?.updateChrome?.(); }
  }
  function dismiss(id) {
    const list = Store.s.notifications || [];
    const target = list.find(n => n.id === id);
    if (target?.key) rememberDismissed(target.key);
    Store.s.notifications = list.filter(n => n.id !== id);
    Store.saveNow();
    App?.updateChrome?.();
  }
  function clearAll() {
    for (const n of Store.s.notifications || []) if (n?.key) rememberDismissed(n.key);
    Store.s.notifications = [];
    Store.saveNow();
    App?.updateChrome?.();
  }
  function unreportedAbsences() {
    const recs = Store.s?.hac?.attendance?.records || [];
    const rep = Store.s?.reportedAbsences || {};
    return recs.filter(r => r.kind === 'absence' && !r.excused && !rep[r.date]);
  }
  /** Inspect synced absences, Canvas missing/due work, and due study cards */
  function evaluate() {
    const s = Store.s; if (!s?.auth?.token) return;
    const school = FISD.schoolByName(s.profile.schoolName);
    const schoolLbl = school ? school.name : (s.profile.schoolName || 'your school');
    // 1. Unreported absences (FISD 3-school-day rule!)
    for (const ab of unreportedAbsences()) {
      const daysAgo = ab.date ? U.schoolDaysSince(ab.date) : 0;
      const left = Math.max(0, 3 - daysAgo);
      const when = ab.date ? U.fmtDate(ab.date) : 'recently';
      const detail = left > 0
        ? `Report within ${left} school day${left === 1 ? '' : 's'} on ${schoolLbl}’s website so it doesn’t stay unexcused. Tap to report.`
        : `Submit an absence note on ${schoolLbl}’s website right away (FISD 3-school-day window). Tap to report.`;
      push({
        key: `unrep-abs:${ab.date || ab.label}`,
        kind: 'absence',
        title: `Unreported Absence · ${when}`,
        body: detail,
        route: ab.date ? `#/calendar/absence/${ab.date}` : '#/calendar',
        date: ab.date,
        os: true,
      });
    }
    // 2. Canvas missing assignments
    for (const m of (s.canvas?.missing || []).slice(0, 3)) {
      push({
        key: `cv-miss:${m.id}`,
        kind: 'canvas',
        title: `Missing in Canvas · ${m.course || 'Course'}`,
        body: `${m.title}${m.due ? ` (was due ${U.fmtDate(m.due)})` : ''}`,
        route: '#/home',
        os: true,
      });
    }
    // 3. Canvas items due today or tomorrow
    const today = U.dateKey(), tmrw = U.dateKey(new Date(Date.now() + 864e5));
    for (const it of (s.canvas?.items || []).filter(i => !i.submitted && (i.due === today || i.due === tmrw)).slice(0, 3)) {
      push({
        key: `cv-due:${it.id}:${it.due}`,
        kind: 'calendar',
        title: `Due ${it.due === today ? 'Today' : 'Tomorrow'} · ${it.courseName || 'Canvas'}`,
        body: it.title,
        route: '#/calendar',
        os: true,
      });
    }
    // 4. Smart Study review reminder (once per day)
    const dueCards = SRS.dueCount();
    if (dueCards >= 5) {
      push({
        key: `study-due:${today}`,
        kind: 'study',
        title: `${dueCards} Cards Ready for Review`,
        body: 'Quick Smart Study session keeps your recall sharp.',
        route: '#/study/smart/all',
        os: false,
      });
    }
  }
  return { permission, request, sendOS, push, unreadCount, markRead, markAllRead, dismiss, clearAll, isDismissed, unreportedAbsences, evaluate };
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
  let modalLocked = false;
  function modal(html, { wide = false, locked = false, onClose } = {}) {
    document.querySelectorAll('#modal, #modal-closing').forEach(x => x.remove());
    modalLocked = !!locked;
    const wrap = document.createElement('div'); wrap.className = 'modal-wrap'; wrap.id = 'modal';
    wrap.innerHTML = `<div class="modal ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true"><div class="sheet-grabber"></div><button class="modal-x" data-close aria-label="Close" ${modalLocked ? 'hidden' : ''}>✕</button>${html}</div>`;
    let downOnBackdrop = false;
    wrap.addEventListener('pointerdown', e => { downOnBackdrop = (e.target === wrap); });
    wrap.addEventListener('click', e => {
      if (modalLocked) return;
      if ((e.target === wrap && downOnBackdrop) || e.target.closest('[data-close]')) { close(false); onClose?.(); }
      downOnBackdrop = false;
    });
    document.body.appendChild(wrap); document.body.classList.add('modal-open');
    requestAnimationFrame(() => wrap.classList.add('show'));
    setTimeout(() => { if (wrap.isConnected) wrap.querySelector('input:not([type=checkbox]),select,textarea')?.focus(); }, 60);
    const el = wrap.querySelector('.modal');
    el._unlock = () => {
      modalLocked = false;
      const x = el.querySelector('.modal-x');
      if (x) x.hidden = false;
    };
    return el;
  }
  function isLocked() { return modalLocked; }
  function close(force = false) {
    if (modalLocked && !force) return false;
    modalLocked = false;
    const wrap = document.getElementById('modal');
    if (wrap) {
      wrap.style.pointerEvents = 'none';
      if (force) wrap.remove();
      else {
        wrap.id = 'modal-closing';
        wrap.classList.remove('show');
        setTimeout(() => wrap.remove(), 210);
      }
    }
    if (force) document.querySelectorAll('#modal-closing').forEach(x => x.remove());
    document.body.classList.remove('modal-open');
    return true;
  }
  function confirmSheet({ title = 'Confirm', message = '', confirmText = 'Confirm', cancelText = 'Cancel', danger = false } = {}) {
    return new Promise(resolve => {
      let settled = false;
      const done = v => { if (settled) return; settled = true; close(true); resolve(v); };
      const m = modal(`<h2>${U.esc(title)}</h2>${message ? `<p class="muted small" style="margin-bottom:16px">${U.esc(message)}</p>` : ''}
        <div class="sheet-actions">
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-lg btn-block" id="cfYes">${U.esc(confirmText)}</button>
          <button type="button" class="btn btn-secondary btn-lg btn-block" id="cfNo">${U.esc(cancelText)}</button>
        </div>`, { onClose: () => done(false) });
      m.querySelector('#cfYes').onclick = () => done(true);
      m.querySelector('#cfNo').onclick = () => done(false);
    });
  }
  function promptSheet({ title = 'Enter value', message = '', value = '', placeholder = '', confirmText = 'Save' } = {}) {
    return new Promise(resolve => {
      let settled = false;
      const done = v => { if (settled) return; settled = true; close(true); resolve(v); };
      const m = modal(`<h2>${U.esc(title)}</h2>${message ? `<p class="muted small">${U.esc(message)}</p>` : ''}
        <form id="pf" style="margin-top:12px">
          <input id="pfIn" value="${U.esc(value)}" placeholder="${U.esc(placeholder)}" required autocomplete="off" style="margin-bottom:12px"/>
          <div class="sheet-actions">
            <button type="submit" class="btn btn-primary btn-lg btn-block">${U.esc(confirmText)}</button>
            <button type="button" class="btn btn-secondary btn-lg btn-block" id="pfNo">Cancel</button>
          </div>
        </form>`, { onClose: () => done(null) });
      const inp = m.querySelector('#pfIn');
      setTimeout(() => { inp?.focus(); inp?.select(); }, 70);
      m.querySelector('#pfNo').onclick = () => done(null);
      m.querySelector('#pf').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (v) done(v); };
    });
  }
  function ring(pct, size = 112, stroke = 9, color = 'var(--blue)', inner = '') {
    const r = (size - stroke) / 2, C = 2 * Math.PI * r, off = C * (1 - U.clamp(pct || 0, 0, 100) / 100);
    return `<div class="ring" style="--size:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="var(--ring-track)" stroke-width="${stroke}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" data-full="${C.toFixed(2)}" data-target="${off.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-fg"/></svg><div class="ring-inner">${inner}</div></div>`;
  }
  function activityRings(p1, p2, p3, size = 128) {
    const sw = 11, gap = 3;
    const rings = [
      { p: p1, r: size / 2 - sw / 2 - 2, c: 'var(--ring-study)', bg: 'var(--ring-study-bg)' },
      { p: p2, r: size / 2 - sw * 1.5 - gap - 2, c: 'var(--ring-goals)', bg: 'var(--ring-goals-bg)' },
      { p: p3, r: size / 2 - sw * 2.5 - gap * 2 - 2, c: 'var(--ring-move)', bg: 'var(--ring-move-bg)' },
    ];
    return `<svg class="act-rings" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${rings.map((x, idx) => {
      const C = 2 * Math.PI * x.r, off = C * (1 - U.clamp(x.p || 0, 2, 100) / 100);
      return `<circle cx="${size / 2}" cy="${size / 2}" r="${x.r}" stroke="${x.bg}" stroke-width="${sw}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${x.r}" stroke="${x.c}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" data-full="${C.toFixed(2)}" data-target="${off.toFixed(2)}" data-ring-i="${idx}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-fg"/>`;
    }).join('')}</svg>`;
  }
  const appIcon = (icoKey, tone = 'blue', size = '') => `<span class="ios-ico ios-${tone}${size ? ` ${size}` : ''}" aria-hidden="true">${Ico[icoKey] ? Ico[icoKey]() : ''}</span>`;
  const bar = (pct, color = 'var(--blue)') => `<div class="bar"><div class="bar-fill" style="width:${U.clamp(pct || 0, 0, 100)}%;background:${color}"></div></div>`;
  const empty = (icon, title, sub, btn = '') => `<div class="empty"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${sub}</p>${btn}</div>`;
  function sparkline(values, w = 260, h = 52, color = 'var(--green)') {
    const v = values.filter(x => x != null); if (v.length < 2) return '';
    const min = Math.min(...v) - 0.05, max = Math.max(...v) + 0.05, y = val => h - ((val - min) / (max - min || 1)) * h;
    return `<svg class="spark" viewBox="-2 -4 ${w + 4} ${h + 8}" preserveAspectRatio="none"><polyline points="${v.map((val, i) => `${(i / (v.length - 1)) * w},${y(val)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  return { toast, modal, close, isLocked, confirm: confirmSheet, prompt: promptSheet, ring, activityRings, appIcon, bar, empty, sparkline };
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
    const avgs = s.classes.map(c => Book.quarterGrade(c, cq)).filter(v => v != null);
    const strong = avgs.filter(v => v >= 90).length;
    const standPct = avgs.length ? Math.round(U.sum(avgs) / avgs.length) : 0;
    const movePct = Math.min(100, Math.round(((r.cardsToday > 0 ? 40 : 0) + (r.checksToday > 0 ? 35 : 0) + (s.game.lastActive === U.dateKey() ? 25 : 0))));
    return {
      study: { pct: studyPct, label: `${r.cardsToday}/${studyGoal} cards` },
      standing: { pct: standPct, label: avgs.length ? `${strong}/${avgs.length} A’s` : 'No grades yet' },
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
    'Take it one class at a time today.',
    'Ten quiet minutes of review goes further than a midnight cram.',
    'You’ve got this — small wins add up fast.',
    'Check what’s due, close a ring, and enjoy the rest of your day.',
    'A calm plan beats last-minute stress every time.',
    'Every quarter adds another brick to your transcript.',
  ];
  function dailyLine(todayKey, activeBreak) {
    if (activeBreak) return 'Enjoy the break — your classes and GPA will be right here when you’re back.';
    return LINES[U.hashStr(todayKey) % LINES.length];
  }
  return { rings, markActive, logCard, logCheck, addXP, LINES, dailyLine };
})();

/* ------------------- Silky 120fps GPU Liquid Glass Engine -------------------
   - Desktop Mouse: Pure GPU translate3d() inertial glint (ZERO transform
     transition fighting, ZERO gradient repaint, locked 120fps!)
   - Mobile Touch: Crisp self-cleaning 440ms Liquid Glass ripple on tap
     (NEVER sticks after tapping!)
   - Sliding Elastic Glass Lens (.lg-lens) on #tabbar & .segmented controls
     (remembers previous tab geometry across App.refresh() for seamless glides!)
   - iOS 26 Press-and-Drag Liquid Glass Scrubbing across #tabbar & .segmented
   --------------------------------------------------------------------------- */
window.LiquidGlass = (() => {
  const MOUSE_TARGETS = '.card, .btn, .icon-btn, .pill-btn, .avatar-btn, .mc-opt, .tile';
  const TOUCH_TARGETS = '.card, .btn, .icon-btn, .pill-btn, .avatar-btn, .list-row, .mc-opt, .tile, .c-day';
  const SCRUB_CONTAINERS = '#tabbar, .segmented';
  const SCRUB_ITEMS = ':scope > a:not([hidden]):not(.disabled), :scope > button:not(:disabled):not([hidden])';
  let initialized = false;
  let activeEl = null, activeOrb = null, tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  let scrub = null, suppressClickUntil = 0, activatingScrub = false;
  const segCache = new Map();

  function ensureOrb(el) {
    let orb = el.querySelector(':scope > .lg-glint');
    if (!orb) {
      orb = document.createElement('span');
      orb.className = 'lg-glint';
      orb.setAttribute('aria-hidden', 'true');
      el.prepend(orb);
    }
    return orb;
  }

  function tick() {
    if (!activeEl || !activeOrb || !activeEl.isConnected) { activeEl = null; activeOrb = null; raf = 0; return; }
    cx += (tx - cx) * 0.28;
    cy += (ty - cy) * 0.28;
    activeOrb.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(tx - cx) > 0.35 || Math.abs(ty - cy) > 0.35) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = 0;
    }
  }

  function clearMouseGlint() {
    if (activeOrb) activeOrb.style.opacity = '0';
    activeEl = null; activeOrb = null;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  function spawnTouchRipple(el, clientX, clientY) {
    if (!el || !el.isConnected) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = clientX - r.left, y = clientY - r.top;
    const size = Math.min(260, Math.max(r.width, r.height) * 1.15);
    const rip = document.createElement('span');
    rip.className = 'lg-ripple';
    rip.setAttribute('aria-hidden', 'true');
    rip.style.width = `${size}px`;
    rip.style.height = `${size}px`;
    rip.style.left = `${x - size / 2}px`;
    rip.style.top = `${y - size / 2}px`;
    el.appendChild(rip);
    setTimeout(() => rip.remove(), 460);
  }

  function snapshotLenses(scopeKey = '') {
    if (typeof document === 'undefined' || !scopeKey) return;
    document.querySelectorAll('#view .segmented').forEach((seg, idx) => {
      const act = seg.querySelector('.active');
      if (!act || !act.offsetWidth || !act.offsetHeight) return;
      const lens = seg.querySelector(':scope > .lg-lens');
      const lx = lens?.dataset?.x != null ? Number(lens.dataset.x) : NaN;
      segCache.set(`${scopeKey}:${idx}`, {
        x: !isNaN(lx) ? lx : act.offsetLeft,
        y: act.offsetTop,
        w: (lens && lens.offsetWidth) ? lens.offsetWidth : act.offsetWidth,
        h: (lens && lens.offsetHeight) ? lens.offsetHeight : act.offsetHeight,
        scrubbed: lens?.dataset?.scrubbed === '1',
      });
    });
  }

  function positionLens(container, instant = false, cacheKey = '') {
    if (!container || container.classList.contains('lg-scrubbing')) return;
    const active = container.querySelector('.active');
    let lens = container.querySelector(':scope > .lg-lens');
    if (!active) { if (lens) lens.style.opacity = '0'; return; }
    const x = active.offsetLeft, y = active.offsetTop, w = active.offsetWidth, h = active.offsetHeight;
    if (!w || !h) return;
    const cached = (!lens && !instant && cacheKey) ? segCache.get(cacheKey) : null;
    if (!lens) {
      lens = document.createElement('span');
      lens.className = 'lg-lens';
      lens.setAttribute('aria-hidden', 'true');
      container.prepend(lens);
      if (cached && (Math.abs(cached.x - x) > 1 || cached.scrubbed)) {
        lens.classList.add('no-anim');
        lens.style.opacity = '1';
        lens.style.width = `${cached.w}px`;
        lens.style.height = `${cached.h}px`;
        lens.style.transform = `translate3d(${cached.x}px, ${cached.y}px, 0)${cached.scrubbed ? ' scale(1.06)' : ''}`;
        lens.dataset.x = String(cached.x);
        void lens.offsetWidth;
        lens.classList.remove('no-anim');
      } else {
        instant = true;
      }
    }
    const prevX = Number(lens.dataset.x);
    const wasScrubbed = lens.dataset.scrubbed === '1';
    delete lens.dataset.scrubbed;
    const moved = !instant && ((!isNaN(prevX) && Math.abs(prevX - x) > 1.5) || wasScrubbed);
    if (instant) lens.classList.add('no-anim');
    lens.style.opacity = '1';
    lens.style.width = `${w}px`;
    lens.style.height = `${h}px`;
    lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    lens.dataset.x = String(x);
    if (cacheKey) segCache.set(cacheKey, { x, y, w, h, scrubbed: false });
    if (instant) { void lens.offsetWidth; lens.classList.remove('no-anim'); }
    else if (moved) {
      lens.classList.remove('lg-morph');
      void lens.offsetWidth;
      lens.classList.add('lg-morph');
    }
  }

  function syncLenses(instant = false, scopeKey = '') {
    if (typeof document === 'undefined') return;
    requestAnimationFrame(() => {
      positionLens(document.getElementById('tabbar'), instant);
      const viewSegs = [...document.querySelectorAll('#view .segmented')];
      document.querySelectorAll('.segmented').forEach(seg => {
        const idx = viewSegs.indexOf(seg);
        const key = (scopeKey && idx >= 0) ? `${scopeKey}:${idx}` : '';
        positionLens(seg, instant, key);
      });
    });
  }

  function scrubItems(container) {
    return [...container.querySelectorAll(SCRUB_ITEMS)];
  }

  function ensureScrubLens(container, fallbackItem) {
    let lens = container.querySelector(':scope > .lg-lens');
    if (!lens) {
      const seed = container.querySelector('.active') || fallbackItem;
      lens = document.createElement('span');
      lens.className = 'lg-lens no-anim';
      lens.setAttribute('aria-hidden', 'true');
      container.prepend(lens);
      if (seed) {
        lens.style.width = `${seed.offsetWidth}px`;
        lens.style.height = `${seed.offsetHeight}px`;
        lens.style.transform = `translate3d(${seed.offsetLeft}px, ${seed.offsetTop}px, 0)`;
        lens.dataset.x = String(seed.offsetLeft);
      }
      lens.style.opacity = '1';
      void lens.offsetWidth;
      lens.classList.remove('no-anim');
    }
    return lens;
  }

  function pickScrubTarget(items, localX) {
    for (const it of items) {
      if (localX >= it.offsetLeft && localX <= it.offsetLeft + it.offsetWidth) return it;
    }
    let best = items[0], bestDist = Infinity;
    for (const it of items) {
      const dist = Math.abs((it.offsetLeft + it.offsetWidth / 2) - localX);
      if (dist < bestDist) { bestDist = dist; best = it; }
    }
    return best;
  }

  function updateScrub(clientX) {
    if (!scrub || !scrub.container.isConnected) return;
    const { container } = scrub;
    const items = scrubItems(container);
    if (!items.length) return;
    const rect = container.getBoundingClientRect();
    if (!rect.width) return;
    const localX = (clientX - rect.left - (container.clientLeft || 0)) + (container.scrollLeft || 0);
    const target = pickScrubTarget(items, localX);
    scrub.target = target;
    for (const it of items) it.classList.toggle('lg-scrub-over', it === target);
    const lens = ensureScrubLens(container, target);
    const w = target.offsetWidth, h = target.offsetHeight, y = target.offsetTop;
    const first = items[0], last = items[items.length - 1];
    const minX = first.offsetLeft;
    const maxX = Math.max(minX, last.offsetLeft + last.offsetWidth - w);
    const x = U.clamp(localX - w / 2, minX, maxX);
    lens.style.opacity = '1';
    lens.style.width = `${w}px`;
    lens.style.height = `${h}px`;
    lens.style.transform = `translate3d(${x.toFixed(1)}px, ${y}px, 0) scale(1.06)`;
    lens.dataset.x = String(x);
    lens.dataset.scrubbed = '1';
  }

  function endScrub(commit) {
    if (!scrub) return;
    const { container, pointerId, active, target } = scrub;
    scrub = null;
    if (!active) return;
    try { if (container.hasPointerCapture?.(pointerId)) container.releasePointerCapture(pointerId); } catch { }
    container.classList.remove('lg-scrubbing');
    container.querySelectorAll('.lg-scrub-over').forEach(el => el.classList.remove('lg-scrub-over'));
    suppressClickUntil = performance.now() + 260;

    if (commit && target && target.isConnected) {
      SFX.tap();
      if (container.id === 'tabbar') {
        const href = target.getAttribute('href');
        if (href && location.hash !== href) {
          container.querySelectorAll(':scope > a').forEach(a => a.classList.toggle('active', a === target));
          positionLens(container, false);
          location.hash = href;
        } else {
          positionLens(container, false);
        }
      } else {
        if (!target.classList.contains('active')) {
          activatingScrub = true;
          try { target.click(); } finally { activatingScrub = false; }
        }
        if (container.isConnected) positionLens(container, false);
      }
    } else if (container.isConnected) {
      positionLens(container, false);
    }
  }

  function init() {
    if (initialized || typeof document === 'undefined') return;
    initialized = true;

    // Suppress accidental native click immediately following a horizontal scrub gesture
    document.addEventListener('click', e => {
      if (activatingScrub) return;
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickUntil = 0;
      }
    }, true);

    // iOS 26 Press-and-Drag Liquid Glass Scrubbing on #tabbar & .segmented
    document.addEventListener('pointerdown', e => {
      suppressClickUntil = 0;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const container = e.target?.closest?.(SCRUB_CONTAINERS);
      if (!container) return;
      const items = scrubItems(container);
      if (!items.length) return;
      scrub = { container, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, active: false, target: null };
    }, { passive: true });

    document.addEventListener('pointermove', e => {
      if (!scrub || e.pointerId !== scrub.pointerId) return;
      if (!scrub.container.isConnected) { scrub = null; return; }
      const dx = e.clientX - scrub.startX, dy = e.clientY - scrub.startY;
      if (!scrub.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.3) { scrub = null; return; }
        if (Math.abs(dx) <= 6) return;
        scrub.active = true;
        scrub.container.classList.add('lg-scrubbing');
        try { scrub.container.setPointerCapture?.(e.pointerId); } catch { }
      }
      updateScrub(e.clientX);
    }, { passive: true });

    document.addEventListener('pointerup', e => {
      if (scrub && e.pointerId === scrub.pointerId) endScrub(true);
    }, { passive: true });

    document.addEventListener('pointercancel', e => {
      if (scrub && e.pointerId === scrub.pointerId) endScrub(false);
    }, { passive: true });

    addEventListener('blur', () => { if (scrub) endScrub(false); }, { passive: true });
    addEventListener('resize', () => syncLenses(true), { passive: true });

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    // Desktop fine-pointer pure GPU specular glint (zero transform transition fighting!)
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target?.closest?.(MOUSE_TARGETS);
      if (!el) { if (activeEl) clearMouseGlint(); return; }
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (el !== activeEl) {
        if (activeEl) clearMouseGlint();
        activeEl = el;
        activeOrb = ensureOrb(el);
        cx = e.clientX - r.left - 130;
        cy = e.clientY - r.top - 130;
        activeOrb.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        activeOrb.style.opacity = '1';
      }
      tx = e.clientX - r.left - 130;
      ty = e.clientY - r.top - 130;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });

    document.addEventListener('pointerleave', clearMouseGlint, { passive: true });
    addEventListener('blur', clearMouseGlint, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearMouseGlint(); });
    addEventListener('scroll', () => { if (activeEl) clearMouseGlint(); }, { passive: true });

    // Mobile & Desktop tactile press ripple (self-cleans in 460ms — NEVER sticks!)
    document.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        clearMouseGlint();
        const el = e.target?.closest?.(TOUCH_TARGETS);
        if (el) spawnTouchRipple(el, e.clientX, e.clientY);
      } else if (e.pointerType === 'mouse') {
        const el = e.target?.closest?.('.btn, .icon-btn, .pill-btn, .mc-opt, .tile');
        if (el) spawnTouchRipple(el, e.clientX, e.clientY);
      }
    }, { passive: true });
  }

  function sparkle(target) {
    if (typeof document === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cx = innerWidth / 2, cy = innerHeight / 3;
    if (target && typeof target.getBoundingClientRect === 'function') {
      const r = target.getBoundingClientRect();
      if (r.width || r.height) { cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    }
    const host = document.createElement('div');
    host.className = 'apple-burst';
    host.setAttribute('aria-hidden', 'true');
    host.style.left = `${cx}px`;
    host.style.top = `${cy}px`;
    const cols = ['#30d158', '#0a84ff', '#ff9f0a', '#bf5af2', '#ff375f', '#64d2ff'];
    const dirs = [[-28, -22], [26, -24], [-34, 6], [32, 8], [-16, 28], [20, 26], [0, -34], [-22, -30]];
    host.innerHTML = dirs.map(([dx, dy], i) => `<i style="--dx:${dx}px;--dy:${dy}px;--c:${cols[i % cols.length]};animation-delay:${i * 18}ms"></i>`).join('');
    document.body.appendChild(host);
    setTimeout(() => host.remove(), 680);
  }

  /** Authentic Apple Fitness SVG ring draw-in & smooth numeric roll on view navigation */
  function animateEntry(root) {
    if (!root || typeof document === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rings = [...root.querySelectorAll('.ring-fg[data-full]')];
    if (rings.length) {
      rings.forEach(el => {
        el.style.transition = 'none';
        el.style.strokeDashoffset = el.dataset.full;
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        rings.forEach((el, idx) => {
          const delay = Number(el.dataset.ringI ?? idx) * 75;
          el.style.transition = `stroke-dashoffset 0.82s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
          el.style.strokeDashoffset = el.dataset.target;
        });
      }));
    }
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const dec = Number(el.dataset.dec || 0);
      const suffix = el.dataset.suffix || '';
      if (isNaN(target) || target === 0) return;
      const start = target * 0.72, dur = 420, t0 = performance.now();
      const step = now => {
        if (!el.isConnected) return;
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = start + (target - start) * eased;
        el.textContent = (dec > 0 ? val.toFixed(dec) : String(Math.round(val))) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = (dec > 0 ? target.toFixed(dec) : String(target)) + suffix;
      };
      requestAnimationFrame(step);
    });
  }

  return { init, snapshotLenses, syncLenses, positionLens, sparkle, animateEntry };
})();
