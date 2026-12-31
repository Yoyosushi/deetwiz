/* =========================================================================
   DeetWiz v12.1 — core: SF-style icons, utilities, Multi-Account Cloud Store
   (K-12 Elementary/Middle/High + STAAR/EOC + Study Stats), Seasonal Theme
   Engine, FX Micro-Celebrations, Background PWA Study Sync (BgStudy),
   FISD GPA engine, Gradebook (with one-time unseen deltas), Notifications,
   SRS, Apple Activity Rings, UI, iOS 26 Press-and-Drag Liquid Glass Scrubbing
   ========================================================================= */

/* DeetWiz™ — Copyright © 2026 Tejas. All Rights Reserved. Proprietary software. */
window.DEETWIZ_VERSION = 'v12.17';
if (typeof console !== 'undefined' && typeof document !== 'undefined' && typeof location !== 'undefined' && location.protocol !== 'file:') {
  try {
    console.log(
      '%cDeetWiz™ · © 2026 Tejas · All Rights Reserved',
      'font-size:15px;font-weight:800;color:#0a84ff;',
      '\nProprietary software. Unauthorized copying, cloning, scraping, or redistribution of DeetWiz™ code, UI, or brand assets is strictly prohibited.'
    );
  } catch { }
}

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
    wand: () => '<svg class="ico ico-wand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M12.2 6.2 11 5"/><path d="m3 21 9-9"/><path d="m12.2 11.8 2.8-2.8"/></svg>',
    wizard: () => '<svg class="ico ico-wizard" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19c3.5 1.5 14.5 1.5 18 0"/><path d="M6 18 11.2 4.6a.9.9 0 0 1 1.6 0L18 18"/><path d="M8.2 13.5c2.2.7 5.4.7 7.6 0"/><path d="M19 5v3M17.5 6.5h3"/></svg>',
    alert: () => s('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
    lock: () => s('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    search: () => s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    users: () => s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    mail: () => s('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
    phone: () => s('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 18h.01"/>'),
    star: () => s('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
    award: () => s('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'),
    zap: () => s('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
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
  const letter = g => {
    if (g == null || g === '') return '—';
    if (typeof g === 'string' && isNaN(Number(g))) return window.FISD?.formatGradeMark ? FISD.formatGradeMark(g).display : g;
    return g >= 90 ? 'A' : g >= 80 ? 'B' : g >= 70 ? 'C' : 'F';
  };
  const gradeClass = g => {
    if (g == null || g === '') return 'g-none';
    if (typeof g === 'string' && isNaN(Number(g)) && window.FISD?.formatGradeMark) return FISD.formatGradeMark(g).gradeClass;
    const n = Number(g);
    if (isNaN(n)) return 'g-none';
    return n >= 90 ? 'g-a' : n >= 80 ? 'g-b' : n >= 70 ? 'g-c' : 'g-f';
  };
  const gradeColor = g => {
    if (g == null || g === '') return 'var(--sep-strong)';
    if (typeof g === 'string' && isNaN(Number(g)) && window.FISD?.formatGradeMark) {
      const tone = FISD.formatGradeMark(g).tone;
      return tone === 'great' ? 'var(--green)' : tone === 'good' ? 'var(--blue)' : tone === 'warn' ? 'var(--orange)' : tone === 'bad' ? 'var(--red)' : 'var(--sep-strong)';
    }
    const n = Number(g);
    if (isNaN(n)) return 'var(--sep-strong)';
    return n >= 90 ? 'var(--green)' : n >= 80 ? 'var(--blue)' : n >= 70 ? 'var(--orange)' : 'var(--red)';
  };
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
    student: { name: '', firstName: '', grade: null, campus: '', schoolLevel: 'high' },
    auth: { token: null, accountId: null, user: '', lastSync: 0, cloudSavedAt: 0 },
    hac: { currentQuarter: null, gpa: {}, eocs: {}, testScores: [], ipr: [], attendance: { absences: 0, excused: 0, unexcused: 0, tardies: 0, records: [] }, fetchedAt: null },
    testScores: {
      syncedAt: null,
      portalUrl: 'https://www.texasassessment.gov/',
      portalLinkFound: false,
      hacPath: 'HAC → Grades → Texas Test Scores → Click here to go to the Texas Student Portal (English version)',
      accessCode: '',
      years: [],
      scores: [],
      eocs: {},
      standardized: [],
      portalScraped: false,
    },
    activeStudyJob: null,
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
      schoolLevelOverride: 'auto',
      seasonOverride: 'auto',
      homeLayout: { order: ['hero', 'absences', 'metrics', 'missing', 'classes', 'upcoming', 'announcements'], hidden: {} },
    },
    ring: { date: null, cardsToday: 0, checksToday: 0 },
    studyStats: { xp: 0, level: 1, cardsToday: 0, streak: 0 },
    game: { xp: 0, streak: 0, bestStreak: 0, lastActive: null, freezes: 1, activity: {}, stats: { cards: 0, correct: 0, sessions: 0, packs: 0, ringsClosed: 0 } },
  });
  let state;
  function syncMirrors(s = state) {
    if (!s || typeof s !== 'object') return s;
    s.profile ||= defaults().profile;
    s.student ||= defaults().student;
    s.settings ||= defaults().settings;
    if (s.settings.schoolLevelOverride == null) s.settings.schoolLevelOverride = 'auto';
    if (s.settings.seasonOverride == null) s.settings.seasonOverride = 'auto';
    if (s.profile.name && s.profile.name !== s.student.name) s.student.name = s.profile.name;
    if (s.profile.firstName && s.profile.firstName !== s.student.firstName) s.student.firstName = s.profile.firstName;
    if (s.profile.grade != null && s.profile.grade !== s.student.grade) s.student.grade = s.profile.grade;
    if (s.profile.schoolName && s.profile.schoolName !== s.student.campus) s.student.campus = s.profile.schoolName;
    if (!s.profile.name && s.student.name) s.profile.name = s.student.name;
    if (!s.profile.firstName && s.student.firstName) s.profile.firstName = s.student.firstName;
    if (s.profile.grade == null && s.student.grade != null) s.profile.grade = s.student.grade;
    if (!s.profile.schoolName && s.student.campus) s.profile.schoolName = s.student.campus;
    s.student.schoolLevel = window.FISD?.getSchoolLevel
      ? FISD.getSchoolLevel(s.student.grade ?? s.profile.grade, s.student.campus || s.profile.schoolName, s.settings.schoolLevelOverride)
      : 'high';
    s.game ||= defaults().game;
    s.ring ||= defaults().ring;
    s.studyStats ||= defaults().studyStats;
    const xp = Math.max(Number(s.studyStats.xp) || 0, Number(s.game.xp) || 0);
    const streak = Math.max(Number(s.studyStats.streak) || 0, Number(s.game.streak) || 0);
    const today = U.dateKey();
    const cardsToday = s.ring.date === today
      ? Math.max(Number(s.studyStats.cardsToday) || 0, Number(s.ring.cardsToday) || 0)
      : (Number(s.ring.cardsToday) || 0);
    s.game.xp = xp;
    s.game.streak = streak;
    s.studyStats = { xp, level: Math.max(1, Math.floor(xp / 100) + 1), cardsToday, streak };
    if (!s.testScores || typeof s.testScores !== 'object' || Array.isArray(s.testScores)) {
      s.testScores = defaults().testScores;
    }
    return s;
  }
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
        if (raw) { state = syncMirrors(deepMerge(defaults(), JSON.parse(raw))); upsertRegistry(state); return state; }
      }
      const list = listAccounts();
      if (list.length) {
        const raw = localStorage.getItem(acctKey(list[0].accountId));
        if (raw) { state = syncMirrors(deepMerge(defaults(), JSON.parse(raw))); localStorage.setItem(ACTIVE_KEY, list[0].accountId); return state; }
      }
    } catch { }
    state = syncMirrors(defaults());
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
    syncMirrors(state);
    const c = structuredClone(state);
    // Keep EVERY meaningful student field (profile, grade/overrides, classes/grades, transcript, HAC, Canvas,
    // folders, study packs + SRS, logged service hours/badges, calendar events, reported absences, streaks/XP,
    // home layout & preferences) while stripping transient session/UI junk.
    delete c.auth;
    const cutoff30d = Date.now() - 30 * 864e5;
    const cutoff90d = Date.now() - 90 * 864e5;
    if (Array.isArray(c.notifications)) {
      c.notifications = c.notifications.filter(n => n && (n.at || 0) >= cutoff30d).slice(0, 30);
    }
    if (c.dismissedNotifs && typeof c.dismissedNotifs === 'object') {
      for (const [k, ts] of Object.entries(c.dismissedNotifs)) {
        if (typeof ts === 'number' && ts < cutoff90d) delete c.dismissedNotifs[k];
      }
    }
    if (Array.isArray(c.classes)) {
      c.classes = c.classes.map(cls => {
        const clean = { ...cls };
        if (clean.unseenDelta && typeof clean.unseenDelta === 'object') {
          const keep = {};
          for (const [qk, d] of Object.entries(clean.unseenDelta)) {
            if (d && !d.seen) keep[qk] = { delta: d.delta, label: d.label, at: d.at, seen: false };
          }
          clean.unseenDelta = keep;
        }
        return clean;
      });
    }
    if (c.activeStudyJob && typeof c.activeStudyJob === 'object') {
      const j = c.activeStudyJob;
      c.activeStudyJob = {
        jobId: j.jobId, packId: j.packId, status: j.status, progress: j.progress,
        stage: j.stage, etaSec: j.etaSec, etaTotal: j.etaTotal, title: j.title,
        label: j.label, startedAt: j.startedAt, updatedAt: j.updatedAt,
        folderId: j.folderId, folderName: j.folderName, sourceMeta: j.sourceMeta,
      };
    }
    return c;
  }
  let localT, cloudT, cloudDirty = false, cloudInFlight = false, demoMode = false, demoLevel = 'high', lastPullAt = 0;
  function cancelTimers() { clearTimeout(localT); clearTimeout(cloudT); cloudDirty = false; }
  function isDemo() { return demoMode; }
  function getDemoLevel() { return demoLevel; }
  function save() {
    syncMirrors(state);
    if (demoMode) return;
    state.meta = { ...(state.meta || {}), updatedAt: Date.now() };
    clearTimeout(localT); localT = setTimeout(saveLocal, 100);
    if (state.auth?.token && state.profile?.onboarded) {
      cloudDirty = true;
      clearTimeout(cloudT); cloudT = setTimeout(pushCloud, 900);
    }
  }
  function saveLocal() {
    syncMirrors(state);
    if (demoMode || !state?.auth?.accountId) return;
    try { localStorage.setItem(acctKey(state.auth.accountId), JSON.stringify(state)); upsertRegistry(state); } catch { }
  }
  function saveNow() {
    syncMirrors(state);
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
      if (r.status === 401 && state?.auth?.accountId === snapId) {
        state.auth.cloudNeedsRelogin = true;
        saveLocal();
        return false;
      }
      if (r.ok && state?.auth?.accountId === snapId) {
        const d = await r.json();
        state.auth.cloudSavedAt = d.savedAt;
        state.auth.cloudNeedsRelogin = false;
        if (d.account && typeof d.account === 'object') {
          const merged = mergeFromCloud(d.account);
          if (merged && !keepalive) window.App?.refresh?.();
        }
        saveLocal();
        return true;
      }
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
    syncMirrors(state);
    const sigOf = st => JSON.stringify({
      packs: (st.packs || []).map(p => [p.id, p.title, p.folderId, p.cards?.length, p.lastStudied, p.updatedAt]),
      folders: (st.folders || []).map(f => [f.id, f.key, f.name]),
      service: (st.service || []).map(x => [x.id, x.hours, x.xello, x.kind]),
      events: (st.events || []).map(e => [e.id, e.done, e.title]),
      manualTx: (st.transcript || []).filter(t => t.source === 'manual').map(t => [t.id, t.s1, t.s2, t.tier]),
      reportedAbs: Object.keys(st.reportedAbsences || {}).sort(),
      dismissed: Object.keys(st.dismissedNotifs || {}).sort(),
      notifs: (st.notifications || []).map(n => [n.key, n.read]),
      canvas: !!st.canvas?.connected + ':' + (st.canvas?.fetchedAt || ''),
      profile: [st.profile?.name, st.profile?.schoolName, st.profile?.schoolEmail, st.profile?.grade, st.profile?.gradeOverride, st.profile?.gradYear, st.profile?.appearance],
      homeLayout: st.settings?.homeLayout || null,
      seasonOverride: st.settings?.seasonOverride || 'auto',
      schoolLevelOverride: st.settings?.schoolLevelOverride || 'auto',
      includeCurrent: st.settings?.includeCurrent,
      testScores: (st.testScores?.scores || []).length + ':' + (st.testScores?.accessCode || '') + ':' + (st.testScores?.syncedAt || ''),
      activeStudyJob: st.activeStudyJob ? `${st.activeStudyJob.jobId}:${st.activeStudyJob.status}:${st.activeStudyJob.progress}` : null,
      studyStats: st.studyStats || null,
      classOverrides: (st.classes || []).map(c => [c.key, c.tier, c.dual, c.optOut, c.hsCredit, c.subject, c.teacherEmail || '']),
    });
    const beforeSig = sigOf(state);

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

    // 5. Merge Activity Rings, Streak, StudyStats, TestScores & ActiveStudyJob
    if (cloudState.ring?.date) {
      if (!state.ring?.date || cloudState.ring.date > state.ring.date) state.ring = structuredClone(cloudState.ring);
      else if (cloudState.ring.date === state.ring.date) {
        state.ring.cardsToday = Math.max(state.ring.cardsToday || 0, cloudState.ring.cardsToday || 0);
        state.ring.checksToday = Math.max(state.ring.checksToday || 0, cloudState.ring.checksToday || 0);
        state.ring.closed = !!(state.ring.closed || cloudState.ring.closed);
      }
    }
    if (cloudState.game) {
      state.game.xp = Math.max(state.game.xp || 0, cloudState.game.xp || 0);
      state.game.streak = Math.max(state.game.streak || 0, cloudState.game.streak || 0);
      state.game.bestStreak = Math.max(state.game.bestStreak || 0, cloudState.game.bestStreak || 0);
      state.game.freezes = Math.max(state.game.freezes || 0, cloudState.game.freezes || 0);
      if (cloudState.game.lastActive && (!state.game.lastActive || cloudState.game.lastActive > state.game.lastActive)) state.game.lastActive = cloudState.game.lastActive;
      state.game.activity = { ...(cloudState.game.activity || {}), ...(state.game.activity || {}) };
      for (const [d, n] of Object.entries(cloudState.game.activity || {})) state.game.activity[d] = Math.max(state.game.activity[d] || 0, n || 0);
      for (const k of ['cards', 'correct', 'sessions', 'packs', 'ringsClosed']) {
        state.game.stats[k] = Math.max(state.game.stats?.[k] || 0, cloudState.game.stats?.[k] || 0);
      }
    }
    if (cloudState.studyStats) {
      const xp = Math.max(state.studyStats?.xp || 0, state.game.xp || 0, cloudState.studyStats.xp || 0);
      const streak = Math.max(state.studyStats?.streak || 0, state.game.streak || 0, cloudState.studyStats.streak || 0);
      const cardsToday = Math.max(state.studyStats?.cardsToday || 0, state.ring?.cardsToday || 0, cloudState.studyStats.cardsToday || 0);
      state.studyStats = { xp, level: Math.max(1, Math.floor(xp / 100) + 1), cardsToday, streak };
      state.game.xp = xp;
      state.game.streak = streak;
    }
    if (cloudState.testScores && typeof cloudState.testScores === 'object' && !Array.isArray(cloudState.testScores)) {
      const locTs = state.testScores || defaults().testScores;
      const cldTs = cloudState.testScores;
      const byScoreKey = new Map();
      const scoreKey = x => `${x.year || ''}|${x.testName || x.name || ''}|${x.subject || ''}`;
      for (const sc of [...(locTs.scores || []), ...(cldTs.scores || [])]) {
        if (!sc) continue;
        byScoreKey.set(scoreKey(sc), structuredClone(sc));
      }
      const mergedScores = [...byScoreKey.values()];
      const yearSet = new Set([...(locTs.years || []), ...(cldTs.years || []), ...mergedScores.map(x => x.year).filter(Boolean)]);
      const mergedYears = [...yearSet].sort((a, b) => String(b).localeCompare(String(a)));
      const cldNewer = String(cldTs.syncedAt || '') >= String(locTs.syncedAt || '');
      state.testScores = {
        ...defaults().testScores,
        ...locTs,
        ...(cldNewer ? cldTs : {}),
        portalUrl: (cldNewer ? cldTs.portalUrl : locTs.portalUrl) || cldTs.portalUrl || locTs.portalUrl || 'https://www.texasassessment.gov/',
        hacPath: cldTs.hacPath || locTs.hacPath || defaults().testScores.hacPath,
        accessCode: (cldNewer ? cldTs.accessCode : locTs.accessCode) || cldTs.accessCode || locTs.accessCode || '',
        eocs: { ...(locTs.eocs || {}), ...(cldTs.eocs || {}) },
        years: mergedYears,
        scores: mergedScores,
      };
    }
    if (cloudState.activeStudyJob && typeof cloudState.activeStudyJob === 'object') {
      const locJob = state.activeStudyJob;
      const cldJob = cloudState.activeStudyJob;
      const alreadyLanded = cldJob.packId && (state.packs || []).some(p => p.id === cldJob.packId);
      if (!alreadyLanded && (!locJob || (cldJob.updatedAt || 0) > (locJob.updatedAt || 0))) {
        state.activeStudyJob = structuredClone(cldJob);
      }
    }
    if (state.activeStudyJob?.packId && (state.packs || []).some(p => p.id === state.activeStudyJob.packId)) {
      state.activeStudyJob = null;
    }

    // 6. Adopt cloud HAC snapshot, classes/overrides, Canvas connection, profile & ALL settings cleanly
    if (cloudState.hac && typeof cloudState.hac === 'object') {
      const cldHacNewer = String(cloudState.hac.fetchedAt || '') > String(state.hac?.fetchedAt || '');
      if (cldHacNewer || !state.hac?.fetchedAt) {
        state.hac = deepMerge(structuredClone(state.hac || defaults().hac), cloudState.hac);
      }
    }
    if (!state.classes?.length && cloudState.classes?.length) {
      state.classes = structuredClone(cloudState.classes);
    } else if (state.classes?.length && cloudState.classes?.length) {
      const cByKey = new Map(cloudState.classes.map(c => [c.key, c]));
      for (const lc of state.classes) {
        const cc = cByKey.get(lc.key);
        if (!cc) continue;
        if (!lc.teacherEmail && cc.teacherEmail) lc.teacherEmail = cc.teacherEmail;
        if (cc.hsCredit && !lc.hsCredit) lc.hsCredit = true;
        if ((cc.updatedAt || 0) > (lc.updatedAt || 0)) {
          if (cc.tierSet) { lc.tier = cc.tier; lc.tierSet = true; lc.dual = cc.dual; lc.credits = cc.credits; lc.isWaiver = !!cc.isWaiver; }
          if (cc.subjectSet) { lc.subject = cc.subject; lc.subjectSet = true; }
          if (cc.teacherEmail !== undefined) lc.teacherEmail = cc.teacherEmail;
          if (cc.hsCredit !== undefined) lc.hsCredit = !!cc.hsCredit;
          lc.optOut = !!cc.optOut;
          lc.updatedAt = cc.updatedAt;
        }
      }
    }
    if (cloudState.canvas?.connected && (!state.canvas?.connected || String(cloudState.canvas.fetchedAt || '') > String(state.canvas.fetchedAt || ''))) {
      state.canvas = structuredClone(cloudState.canvas);
    }
    const localUp = state.meta?.updatedAt || 0, cloudUp = cloudState.meta?.updatedAt || 0;
    if (cloudState.profile && typeof cloudState.profile === 'object') {
      if (!state.profile?.name && cloudState.profile.name) state.profile = deepMerge(structuredClone(state.profile), cloudState.profile);
      for (const k of ['name', 'firstName', 'school', 'schoolName', 'schoolEmail', 'homeroom', 'locker']) {
        if (!state.profile[k] && cloudState.profile[k]) state.profile[k] = cloudState.profile[k];
      }
      if ((state.profile.grade == null || state.profile.grade === '') && cloudState.profile.grade != null) {
        state.profile.grade = cloudState.profile.grade;
        if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
      }
      if (cloudUp > localUp) {
        if (cloudState.profile.appearance) state.profile.appearance = cloudState.profile.appearance;
        if (cloudState.profile.schoolEmail !== undefined) state.profile.schoolEmail = cloudState.profile.schoolEmail;
        if (cloudState.profile.gradeOverride !== undefined) {
          if (cloudState.profile.gradeOverride) {
            state.profile.gradeOverride = cloudState.profile.gradeOverride;
            state.profile.grade = cloudState.profile.gradeOverride;
            if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
          } else {
            delete state.profile.gradeOverride;
          }
        }
      } else if (cloudState.profile.gradeOverride && !state.profile.gradeOverride) {
        state.profile.gradeOverride = cloudState.profile.gradeOverride;
        state.profile.grade = cloudState.profile.gradeOverride;
        if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
      }
    }
    if (cloudUp > localUp) {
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
    } else if (cloudState.settings) {
      if (cloudState.settings.seasonOverride && cloudState.settings.seasonOverride !== 'auto' && (!state.settings.seasonOverride || state.settings.seasonOverride === 'auto')) {
        state.settings.seasonOverride = cloudState.settings.seasonOverride;
      }
      if (cloudState.settings.schoolLevelOverride && cloudState.settings.schoolLevelOverride !== 'auto' && (!state.settings.schoolLevelOverride || state.settings.schoolLevelOverride === 'auto')) {
        state.settings.schoolLevelOverride = cloudState.settings.schoolLevelOverride;
      }
    }
    syncMirrors(state);
    saveLocal();
    const afterSig = sigOf(state);
    return beforeSig !== afterSig;
  }
  function hydrateFromCloud(cloudState) {
    if (!cloudState || typeof cloudState !== 'object') return;
    cancelTimers();
    mergeFromCloud(cloudState);
  }
  let pulling = false;
  async function pullCloud({ force = false } = {}) {
    if (demoMode || pulling || !state?.auth?.token || !state?.profile?.onboarded || (typeof location !== 'undefined' && location.protocol === 'file:')) return false;
    if (!force && Date.now() - lastPullAt < 18000) return false;
    const snapId = state.auth.accountId, snapTok = state.auth.token;
    pulling = true;
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch('/api/account/pull', { method: 'POST', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: snapTok }) });
      if (r.status === 401 && state?.auth?.accountId === snapId) {
        state.auth.cloudNeedsRelogin = true;
        saveLocal();
        return false;
      }
      if (!r.ok || state?.auth?.accountId !== snapId) return false;
      lastPullAt = Date.now();
      state.auth.cloudNeedsRelogin = false;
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
      const cloudManualTx = (d.account.transcript || []).filter(t => t?.source === 'manual').length;
      const localManualTx = (state.transcript || []).filter(t => t?.source === 'manual').length;
      if ((state.packs?.length || 0) > cloudPackCount || (state.service?.length || 0) > cloudSvcCount
        || (state.events?.length || 0) > cloudEvCount || localManualTx > cloudManualTx
        || Object.keys(state.dismissedNotifs || {}).length > cloudDisCount
        || Object.keys(state.reportedAbsences || {}).length > cloudRepCount || (state.folders?.length || 0) > cloudFldCount
        || (state.meta?.updatedAt || 0) > (d.account.meta?.updatedAt || 0)) {
        pushCloud();
      }
      return changed;
    } catch { return false; }
    finally { clearTimeout(to); pulling = false; }
  }
  async function syncCloudNow() {
    if (demoMode || !state?.auth?.token) return { ok: false, changed: false };
    const changed = await pullCloud({ force: true });
    const ok = await pushCloud();
    return { ok, changed };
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
      state = syncMirrors(raw ? deepMerge(defaults(), JSON.parse(raw)) : defaults());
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
  function buildDemoState(level = 'high') {
    const lvl = (level === 'elementary' || level === 'middle' || level === 'high') ? level : 'high';
    const today = U.dateKey(), ago2 = U.dateKey(new Date(Date.now() - 2 * 864e5)), ago14 = U.dateKey(new Date(Date.now() - 14 * 864e5));
    const in1 = U.dateKey(new Date(Date.now() + 864e5)), in3 = U.dateKey(new Date(Date.now() + 3 * 864e5)), in5 = U.dateKey(new Date(Date.now() + 5 * 864e5));
    const cats = [{ name: 'Assessment of Learning', weight: 60 }, { name: 'Progress Check for Learning', weight: 40 }];
    const mkAsg = (rows) => rows.map(([name, category, score, total, date]) => ({ name, category, score, total, weight: 1, date }));
    const d = defaults();
    d.auth = { token: 'demo-session', accountId: `demo-${lvl}`, user: 'Demo Student', lastSync: Date.now() - 180000, cloudSavedAt: 0 };

    if (lvl === 'elementary') {
      d.profile = { name: 'Chloe Rivera', firstName: 'Chloe', school: 'BLE', schoolName: 'Bledsoe Elementary', schoolEmail: '', homeroom: 'Room 114', locker: '', gradYear: 2035, grade: 4, onboarded: true, appearance: 'dark' };
      d.student = { name: 'Chloe Rivera', firstName: 'Chloe', grade: 4, campus: 'Bledsoe Elementary', schoolLevel: 'elementary' };
      d.testScores = {
        syncedAt: new Date().toISOString(),
        portalUrl: 'https://www.texasassessment.gov/',
        portalLinkFound: true,
        hacPath: 'HAC → Grades → Texas Test Scores → Click here to go to the Texas Student Portal (English version)',
        accessCode: 'BLE26C',
        years: ['2025-26'],
        scores: [
          { year: '2025-26', testName: 'Grade 3 Math STAAR', subject: 'Math', category: 'STAAR', date: '2026-04-22', scaleScore: 1645, performance: 'Masters', passed: true },
          { year: '2025-26', testName: 'Grade 3 Reading (RLA) STAAR', subject: 'Reading', category: 'STAAR', date: '2026-04-15', scaleScore: 1560, performance: 'Meets', passed: true },
        ],
        eocs: {},
        standardized: [],
        portalScraped: true,
      };
      d.hac = {
        currentQuarter: 'q2',
        gpa: {},
        eocs: {},
        testScores: d.testScores.scores,
        ipr: [],
        attendance: {
          absences: 1, excused: 1, unexcused: 0, tardies: 0,
          records: [{ date: ago14, kind: 'absence', excused: true, code: 'E', label: 'Doctor Visit (Excused)' }],
        },
        fetchedAt: new Date().toISOString(),
      };
      d.canvas = {
        connected: true, method: 'demo', message: '',
        courses: [
          { id: 301, name: 'Math 4', code: 'MTH04100Y', url: 'https://fisd.instructure.com' },
          { id: 302, name: 'Reading & Writing 4', code: 'ELA04100Y', url: 'https://fisd.instructure.com' },
          { id: 303, name: 'Science 4', code: 'SCI04100Y', url: 'https://fisd.instructure.com' },
        ],
        items: [
          { id: 'demo-es-1', title: 'Fractions Number Line Practice', due: in1, type: 'assignment', courseId: 301, courseName: 'Math 4', points: 100, submitted: false },
          { id: 'demo-es-2', title: 'Book Club Reading Log', due: in3, type: 'assignment', courseId: 302, courseName: 'Reading & Writing 4', points: 100, submitted: false },
          { id: 'demo-es-3', title: 'Food Web Poster', due: in5, type: 'assignment', courseId: 303, courseName: 'Science 4', points: 100, submitted: false },
        ],
        announcements: [], missing: [], fetchedAt: new Date().toISOString(),
      };
      d.classes = [
        { id: 'demo-e1', key: 'MTH04100Y', code: 'MTH04100Y', name: 'Math 4', period: 1, teacher: 'Hannah Kim', room: '114', tier: 1, defaultTier: 1, dual: false, subject: 'math', credits: 0, color: '#8b6eff', rc: { q1: 95 }, unseenDelta: { q2: { delta: 2.0, label: 'Fractions Quiz', at: Date.now(), seen: false, sessionId: null } }, q: { q1: { avg: 95, categories: cats, assignments: [] }, q2: { avg: 96.0, categories: cats, assignments: mkAsg([['Equivalent Fractions Quiz', 'Assessment of Learning', 98, 100, ago2], ['Multiplication Facts', 'Progress Check for Learning', 94, 100, ago14]]) } }, upcoming: [] },
        { id: 'demo-e2', key: 'ELA04100Y', code: 'ELA04100Y', name: 'Reading & Writing 4', period: 2, teacher: 'Hannah Kim', room: '114', tier: 1, defaultTier: 1, dual: false, subject: 'english', credits: 0, color: '#ff9f0a', rc: { q1: 93 }, unseenDelta: {}, q: { q1: { avg: 93, categories: cats, assignments: [] }, q2: { avg: 94.0, categories: cats, assignments: mkAsg([['Main Idea Passage', 'Assessment of Learning', 95, 100, ago14], ['Personal Narrative Draft', 'Progress Check for Learning', 93, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-e3', key: 'SCI04100Y', code: 'SCI04100Y', name: 'Science 4', period: 3, teacher: 'Devon Flores', room: '118', tier: 1, defaultTier: 1, dual: false, subject: 'science', credits: 0, color: '#30d158', rc: { q1: 96 }, unseenDelta: {}, q: { q1: { avg: 96, categories: cats, assignments: [] }, q2: { avg: 97.5, categories: cats, assignments: mkAsg([['Ecosystems Lab', 'Assessment of Learning', 98, 100, ago14], ['Water Cycle Check', 'Progress Check for Learning', 97, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-e4', key: 'SST04100Y', code: 'SST04100Y', name: 'Social Studies 4', period: 4, teacher: 'Devon Flores', room: '118', tier: 1, defaultTier: 1, dual: false, subject: 'social', credits: 0, color: '#f5c451', rc: { q1: 'E' }, unseenDelta: {}, q: { q1: { avg: 'E', rawAvg: 'E', categories: [], assignments: [] }, q2: { avg: 'E', rawAvg: 'E', categories: [], assignments: [] } }, upcoming: [] },
        { id: 'demo-e5', key: 'ART04100Y', code: 'ART04100Y', name: 'Art', period: 5, teacher: 'Maya Lin', room: 'Art Studio', tier: 1, defaultTier: 1, dual: false, subject: 'finearts', credits: 0, color: '#ff5c8d', rc: { q1: 'E' }, unseenDelta: {}, q: { q1: { avg: 'E', rawAvg: 'E', categories: [], assignments: [] }, q2: { avg: 'E', rawAvg: 'E', categories: [], assignments: [] } }, upcoming: [] },
        { id: 'demo-e6', key: 'PED04100Y', code: 'PED04100Y', name: 'Physical Education', period: 6, teacher: 'Coach Marcus', room: 'Gym', tier: 1, defaultTier: 1, dual: false, subject: 'pe', credits: 0, color: '#4ce0d2', rc: { q1: 'S' }, unseenDelta: {}, q: { q1: { avg: 'S', rawAvg: 'S', categories: [], assignments: [] }, q2: { avg: 'S', rawAvg: 'S', categories: [], assignments: [] } }, upcoming: [] },
      ];
      d.folders = [
        { id: 'df-sci', key: 'science', name: 'Science', color: '#30d158' },
        { id: 'df-math', key: 'math', name: 'Math', color: '#8b6eff' },
        { id: 'df-ela', key: 'english', name: 'Reading & Writing', color: '#ff9f0a' },
      ];
      d.packs = [{
        id: 'demo-pack-es', folderId: 'df-sci', title: 'Ecosystems & Food Webs',
        summary: 'Energy flows from the Sun to producers (plants), then to consumers (animals), and finally decomposers recycle nutrients back into soil.',
        keyPoints: ['Producers make their own food using sunlight', 'Consumers eat plants or other animals for energy', 'Decomposers break down dead matter into rich soil', 'Arrows in a food web show which way energy moves'],
        conceptMap: { center: 'Food Webs', branches: [{ label: 'Sun', detail: 'Main source of energy' }, { label: 'Producers', detail: 'Plants make food' }, { label: 'Consumers', detail: 'Herbivores & carnivores' }, { label: 'Decomposers', detail: 'Fungi & bacteria recycle' }] },
        source: { type: 'text', label: '4th Grade Science Notes' }, created: Date.now() - 864e5, updatedAt: Date.now() - 864e5,
        cards: [
          { id: 'ec1', front: 'Producer', back: 'An organism like grass or trees that makes its own food using sunlight', tier: 'easy', visual: null },
          { id: 'ec2', front: 'Consumer', back: 'An animal that gets energy by eating plants or other animals', tier: 'easy', visual: null },
          { id: 'ec3', front: 'Decomposer', back: 'Fungi, worms, or bacteria that break down dead plants and animals into soil', tier: 'easy', visual: null },
          { id: 'ec4', front: 'Herbivore', back: 'A consumer that eats only plants (like rabbits and deer)', tier: 'easy', visual: null },
          { id: 'ec5', front: 'Carnivore', back: 'A consumer that eats only other animals (like hawks and lions)', tier: 'easy', visual: null },
          { id: 'ec6', front: 'Omnivore', back: 'A consumer that eats both plants and animals (like bears and humans)', tier: 'medium', visual: null },
          { id: 'ec7', front: 'Food Chain Arrow', back: 'Points in the direction that energy flows (from food to eater)', tier: 'medium', visual: { type: 'flowchart', title: 'Energy Flow in a Food Chain', steps: ['Sun', 'Grass (Producer)', 'Rabbit (Consumer)', 'Hawk (Top Consumer)'] } },
          { id: 'ec8', front: 'Photosynthesis', back: 'How plants use sunlight, water, and carbon dioxide to make sugar and oxygen', tier: 'medium', visual: null },
          { id: 'ec9', front: 'Habitat', back: 'The natural home where a plant or animal lives and finds food and shelter', tier: 'medium', visual: null },
          { id: 'ec10', front: 'Predator vs. Prey', back: 'A predator hunts other animals; prey is the animal being hunted', tier: 'medium', visual: { type: 'comparison', title: 'Predator vs. Prey', left: { title: 'Predator', points: ['Hunts for food', 'Hawk, wolf, fox'] }, right: { title: 'Prey', points: ['Hunted for food', 'Rabbit, mouse, deer'] } } },
          { id: 'ec11', front: 'Water Cycle', back: 'Continuous movement of water: evaporation, condensation, precipitation, collection', tier: 'hard', visual: { type: 'cycle', title: 'The Water Cycle', steps: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'] } },
          { id: 'ec12', front: 'Food Web', back: 'Many overlapping food chains connected together in one ecosystem', tier: 'hard', visual: null },
          { id: 'ec13', front: 'Apex Predator', back: 'A top consumer with no natural predators in its ecosystem', tier: 'hard', visual: null },
          { id: 'ec14', front: 'Ecosystem Balance', back: 'Removing one species affects the populations of other species connected to it', tier: 'hard', visual: null },
          { id: 'ec15', front: 'Nutrient Cycling', back: 'Decomposers return minerals to soil so new producers can grow', tier: 'hard', visual: null },
        ],
        questions: [
          { q: 'Where does almost all energy in a food web start?', choices: ['The Sun', 'Decomposers', 'Rocks', 'Wind'], answer: 0, tier: 'easy', hint: 'Think about what plants need to grow.', explain: 'Plants capture sunlight to make food, starting every food chain.', whyRight: 'Plants capture sunlight to make food, starting every food chain.', wrongReasons: ['', 'Decomposers recycle nutrients at the end.', 'Rocks are nonliving and do not provide food energy.', 'Wind moves air but does not power photosynthesis.'], whyWrong: ['', 'Decomposers recycle nutrients at the end.', 'Rocks are nonliving and do not provide food energy.', 'Wind moves air but does not power photosynthesis.'], sourceQuote: 'Energy flows from the Sun to producers.', sourceRef: 'Science Notes', visual: { type: 'flowchart', title: 'How Energy Travels', steps: ['Sun', 'Producers', 'Consumers', 'Decomposers'] } },
          { q: 'Which organism is a producer?', choices: ['Oak tree', 'Rabbit', 'Hawk', 'Earthworm'], answer: 0, tier: 'easy', hint: 'Producers make their own food.', explain: 'An oak tree uses photosynthesis to make its own food.', whyRight: 'An oak tree uses photosynthesis to make its own food.', wrongReasons: ['', 'Rabbits eat plants (consumers).', 'Hawks hunt animals (consumers).', 'Earthworms break down dead matter (decomposers).'], whyWrong: ['', 'Rabbits eat plants (consumers).', 'Hawks hunt animals (consumers).', 'Earthworms break down dead matter (decomposers).'], sourceQuote: 'Producers make their own food using sunlight.', sourceRef: 'Science Notes', visual: null },
          { q: 'What does an arrow from grass to a rabbit mean?', choices: ['Energy moves from grass to rabbit', 'Grass eats the rabbit', 'The rabbit gives sunlight to grass', 'They live in different places'], answer: 0, tier: 'medium', hint: 'Follow the energy!', explain: 'Food web arrows point from the organism eaten to the organism that gets the energy.', whyRight: 'Food web arrows point from the organism eaten to the organism that gets the energy.', wrongReasons: ['', 'Grass is a producer; rabbits eat grass.', 'The Sun gives sunlight to grass, not rabbits.', 'Arrows show energy transfer, not location.'], whyWrong: ['', 'Grass is a producer; rabbits eat grass.', 'The Sun gives sunlight to grass, not rabbits.', 'Arrows show energy transfer, not location.'], sourceQuote: 'Arrows in a food web show which way energy moves.', sourceRef: 'Science Notes', visual: null },
          { q: 'What happens if all frogs disappear from a pond food web?', choices: ['Insect populations rise because fewer predators eat them', 'Insects vanish immediately', 'The Sun stops shining', 'Plants turn into carnivores'], answer: 0, tier: 'hard', hint: 'Think about what frogs eat.', explain: 'Without frogs eating insects, more insects survive and multiply.', whyRight: 'Without frogs eating insects, more insects survive and multiply.', wrongReasons: ['', 'Insects actually increase when their predator disappears.', 'Food web changes do not affect sunlight.', 'Plants always stay producers.'], whyWrong: ['', 'Insects actually increase when their predator disappears.', 'The Sun is unaffected by pond animals.', 'Plants cannot become carnivores.'], sourceQuote: 'Removing one species affects connected populations.', sourceRef: 'Science Notes', visual: { type: 'comparison', title: 'Pond Change Effect', left: { title: 'Fewer Frogs', points: ['Less insect hunting', 'Snakes have less food'] }, right: { title: 'More Insects', points: ['Higher survival rate', 'More plants eaten'] } } },
        ],
      }];
      d.service = [
        { id: 'de-act1', org: 'Bledsoe Reading Club', activity: 'Read 5 Chapter Books', hours: 5, date: ago14, supervisor: 'Ms. Kim', contact: '', desc: 'Completed 5 mystery books and shared book talks!', xello: true, xelloAt: Date.now() - 864e5 },
        { id: 'de-act2', org: 'Kindness Crew', activity: 'Helped New Student Tour', hours: 2, date: ago2, supervisor: 'Ms. Kim', contact: '', desc: 'Showed a new classmate the library and cafeteria.', xello: true, xelloAt: Date.now() - 432e5 },
      ];
      d.ring = { date: today, cardsToday: 8, checksToday: 2, closed: false };
      d.game = { xp: 190, streak: 4, bestStreak: 7, lastActive: today, freezes: 1, activity: { [today]: 2 }, stats: { cards: 42, correct: 39, sessions: 5, packs: 1, ringsClosed: 2 } };
      d.studyStats = { xp: 190, level: 2, cardsToday: 8, streak: 4 };
      return syncMirrors(d);
    }

    if (lvl === 'middle') {
      d.profile = { name: 'Ethan Brooks', firstName: 'Ethan', school: 'SMS', schoolName: 'Scoggins Middle School', schoolEmail: 'ethan.brooks.2032@k12.friscoisd.org', homeroom: 'C108', locker: '412', gradYear: 2032, grade: 7, onboarded: true, appearance: 'dark' };
      d.student = { name: 'Ethan Brooks', firstName: 'Ethan', grade: 7, campus: 'Scoggins Middle School', schoolLevel: 'middle' };
      d.testScores = {
        syncedAt: new Date().toISOString(),
        portalUrl: 'https://www.texasassessment.gov/',
        portalLinkFound: true,
        hacPath: 'HAC → Grades → Texas Test Scores → Click here to go to the Texas Student Portal (English version)',
        accessCode: 'SMS26E',
        years: ['2025-26', '2024-25'],
        scores: [
          { year: '2025-26', testName: 'Grade 6 Math STAAR', subject: 'Math', category: 'STAAR', date: '2026-04-23', scaleScore: 1895, performance: 'Masters', passed: true },
          { year: '2025-26', testName: 'Grade 6 Reading (RLA) STAAR', subject: 'Reading', category: 'STAAR', date: '2026-04-16', scaleScore: 1740, performance: 'Meets', passed: true },
          { year: '2024-25', testName: 'Grade 5 Math STAAR', subject: 'Math', category: 'STAAR', date: '2025-04-24', scaleScore: 1830, performance: 'Masters', passed: true },
          { year: '2024-25', testName: 'Grade 5 Science STAAR', subject: 'Science', category: 'STAAR', date: '2025-04-18', scaleScore: 4390, performance: 'Masters', passed: true },
          { year: '2024-25', testName: 'Grade 5 Reading (RLA) STAAR', subject: 'Reading', category: 'STAAR', date: '2025-04-15', scaleScore: 1690, performance: 'Meets', passed: true },
        ],
        eocs: {},
        standardized: [],
        portalScraped: true,
      };
      d.hac = {
        currentQuarter: 'q2',
        gpa: { weighted: 5.0, unweighted: 4.0 },
        eocs: {},
        testScores: d.testScores.scores,
        ipr: [],
        attendance: {
          absences: 1, excused: 0, unexcused: 1, tardies: 1,
          records: [
            { date: ago2, kind: 'absence', excused: false, code: 'U', label: 'Unexcused Absence (Morning)' },
            { date: ago14, kind: 'tardy', excused: false, code: 'T', label: 'Tardy · Period 1' },
          ],
        },
        fetchedAt: new Date().toISOString(),
      };
      d.canvas = {
        connected: true, method: 'demo', message: '',
        courses: [
          { id: 201, name: 'Algebra I Advanced', code: 'MTH11200Y', url: 'https://fisd.instructure.com' },
          { id: 202, name: 'Science 7 Advanced', code: 'SCI07200Y', url: 'https://fisd.instructure.com' },
          { id: 203, name: 'Texas History 7', code: 'SST07100Y', url: 'https://fisd.instructure.com' },
        ],
        items: [
          { id: 'demo-ms-1', title: 'Slope-Intercept Word Problems', due: in1, type: 'assignment', courseId: 201, courseName: 'Algebra I Advanced', points: 100, submitted: false },
          { id: 'demo-ms-2', title: 'Cell Organelles Lab Quiz', due: in3, type: 'quiz', courseId: 202, courseName: 'Science 7 Advanced', points: 50, submitted: false },
          { id: 'demo-ms-3', title: 'Texas Revolution Timeline', due: in5, type: 'assignment', courseId: 203, courseName: 'Texas History 7', points: 100, submitted: false },
        ],
        announcements: [], missing: [], fetchedAt: new Date().toISOString(),
      };
      d.classes = [
        { id: 'demo-m1', key: 'MTH11200Y', code: 'MTH11200Y', name: 'Algebra I Advanced', period: 1, teacher: 'Carlos Vega', room: '204', tier: 2, defaultTier: 2, ruleSource: 'FISD HS Credit (Tier II)', dual: false, hsCredit: true, subject: 'math', credits: 0.5, color: '#8b6eff', rc: { q1: 93 }, unseenDelta: { q2: { delta: 1.4, label: 'Linear Systems Quiz', at: Date.now(), seen: false, sessionId: null } }, q: { q1: { avg: 93, categories: cats, assignments: [] }, q2: { avg: 94.6, categories: cats, assignments: mkAsg([['Linear Functions Test', 'Assessment of Learning', 95, 100, ago14], ['Slope & Intercepts Quiz', 'Progress Check for Learning', 94, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-m2', key: 'SCI07200Y', code: 'SCI07200Y', name: 'Science 7 Advanced', period: 2, teacher: 'Priya Nair', room: '112', tier: 2, defaultTier: 2, dual: false, subject: 'science', credits: 0, color: '#30d158', rc: { q1: 94 }, unseenDelta: {}, q: { q1: { avg: 94, categories: cats, assignments: [] }, q2: { avg: 93.4, categories: cats, assignments: mkAsg([['Cell Structure Exam', 'Assessment of Learning', 92, 100, ago14], ['Microscope Lab', 'Progress Check for Learning', 96, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-m3', key: 'ELA07200Y', code: 'ELA07200Y', name: 'ELAR 7 Advanced', period: 3, teacher: 'Taylor Scott', room: '106', tier: 2, defaultTier: 2, dual: false, subject: 'english', credits: 0, color: '#ff9f0a', rc: { q1: 90 }, unseenDelta: {}, q: { q1: { avg: 90, categories: cats, assignments: [] }, q2: { avg: 89.2, categories: cats, assignments: mkAsg([['Argument Essay', 'Assessment of Learning', 88, 100, ago14], ['Grammar Check 5', 'Progress Check for Learning', 91, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-m4', key: 'SST07100Y', code: 'SST07100Y', name: 'Texas History 7', period: 4, teacher: 'Samir Patel', room: '218', tier: 1, defaultTier: 1, dual: false, subject: 'social', credits: 0, color: '#f5c451', rc: { q1: 95 }, unseenDelta: {}, q: { q1: { avg: 95, categories: cats, assignments: [] }, q2: { avg: 95.8, categories: cats, assignments: mkAsg([['Texas Republic Test', 'Assessment of Learning', 96, 100, ago14], ['Primary Source Map', 'Progress Check for Learning', 95, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-m5', key: 'TEC07100Y', code: 'TEC07100Y', name: 'Digital Media & Coding', period: 5, teacher: 'Jordan Hayes', room: 'Lab B', tier: 1, defaultTier: 1, dual: false, subject: 'tech', credits: 0, color: '#4ce0d2', rc: { q1: 97 }, unseenDelta: {}, q: { q1: { avg: 97, categories: cats, assignments: [] }, q2: { avg: 98.0, categories: cats, assignments: mkAsg([['Web Game Project', 'Assessment of Learning', 98, 100, ago14], ['CSS Layout Sprint', 'Progress Check for Learning', 98, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-m6', key: 'BND07100Y', code: 'BND07100Y', name: 'Symphonic Band 7', period: 6, teacher: 'Claire Bennett', room: 'Band Hall', tier: 1, defaultTier: 1, dual: false, subject: 'finearts', credits: 0, color: '#ff5c8d', rc: { q1: 99 }, unseenDelta: {}, q: { q1: { avg: 99, categories: cats, assignments: [] }, q2: { avg: 99.0, categories: cats, assignments: mkAsg([['Scale Pass-Off', 'Assessment of Learning', 99, 100, ago2]]) } }, upcoming: [] },
        { id: 'demo-m7', key: 'PED07100Y', code: 'PED07100Y', name: 'Athletics 7', period: 7, teacher: 'Coach Davis', room: 'Fieldhouse', tier: 1, defaultTier: 1, dual: false, subject: 'pe', credits: 0, color: '#34d399', rc: { q1: 98 }, unseenDelta: {}, q: { q1: { avg: 98, categories: cats, assignments: [] }, q2: { avg: 97.5, categories: cats, assignments: mkAsg([['Weekly Conditioning', 'Progress Check for Learning', 97.5, 100, ago2]]) } }, upcoming: [] },
      ];
      d.folders = [
        { id: 'df-math', key: 'math', name: 'Math', color: '#8b6eff' },
        { id: 'df-sci', key: 'science', name: 'Science', color: '#30d158' },
        { id: 'df-soc', key: 'social', name: 'Social Studies', color: '#f5c451' },
      ];
      d.packs = [{
        id: 'demo-pack-ms', folderId: 'df-math', title: 'Linear Functions & Slope',
        summary: 'Linear equations model constant rates of change using slope (m) and y-intercept (b). Parallel lines share the same slope, while perpendicular lines have opposite-reciprocal slopes.',
        keyPoints: ['Slope formula: m = (y₂ - y₁) / (x₂ - x₁)', 'Slope-intercept form: y = mx + b', 'Parallel lines have identical slopes', 'Perpendicular slopes multiply to -1'],
        conceptMap: { center: 'Linear Functions', branches: [{ label: 'Slope (m)', detail: 'Rise over run' }, { label: 'y-Intercept (b)', detail: 'Where line crosses y-axis' }, { label: 'Parallel', detail: 'Same slope, different b' }, { label: 'Perpendicular', detail: 'Negative reciprocal slope' }] },
        source: { type: 'text', label: 'Algebra I Adv Unit 4' }, created: Date.now() - 864e5, updatedAt: Date.now() - 864e5,
        cards: [
          { id: 'mc1', front: 'Slope-Intercept Form', back: 'y = mx + b, where m is slope and b is y-intercept', tier: 'easy', visual: { type: 'formula', title: 'Slope-Intercept Form', formula: 'y = m·x + b', parts: [{ sym: 'm', meaning: 'Slope (rate of change)' }, { sym: 'b', meaning: 'y-intercept (start value)' }] } },
          { id: 'mc2', front: 'Slope (m)', back: 'Constant rate of change: rise divided by run', tier: 'easy', visual: null },
          { id: 'mc3', front: 'y-Intercept (b)', back: 'The y-value where a line crosses the y-axis (x = 0)', tier: 'easy', visual: null },
          { id: 'mc4', front: 'Zero Slope', back: 'A horizontal line (y = c) where y never changes', tier: 'easy', visual: null },
          { id: 'mc5', front: 'Undefined Slope', back: 'A vertical line (x = c) where run = 0', tier: 'easy', visual: null },
          { id: 'mc6', front: 'Point-Slope Form', back: 'y - y₁ = m(x - x₁), great when given slope and one point', tier: 'medium', visual: null },
          { id: 'mc7', front: 'Standard Form', back: 'Ax + By = C, useful for finding x- and y-intercepts quickly', tier: 'medium', visual: null },
          { id: 'mc8', front: 'Parallel Lines', back: 'Lines in the same plane with identical slopes that never intersect', tier: 'medium', visual: null },
          { id: 'mc9', front: 'Perpendicular Lines', back: 'Lines intersecting at 90° whose slopes are opposite reciprocals', tier: 'medium', visual: null },
          { id: 'mc10', front: 'x-Intercept', back: 'Point where the line crosses the x-axis (set y = 0 and solve for x)', tier: 'medium', visual: null },
          { id: 'mc11', front: 'Direct Variation', back: 'y = kx — a proportional line passing through the origin (0, 0)', tier: 'hard', visual: null },
          { id: 'mc12', front: 'System of Equations', back: 'Two or more equations solved together; intersection point is the solution', tier: 'hard', visual: null },
          { id: 'mc13', front: 'Line of Best Fit', back: 'Linear model estimating trend through a scatter plot', tier: 'hard', visual: null },
          { id: 'mc14', front: 'Domain of a Linear Function', back: 'All real numbers unless restricted by a real-world situation', tier: 'hard', visual: null },
          { id: 'mc15', front: 'Rate of Change from Table', back: 'Divide change in output (Δy) by change in input (Δx)', tier: 'hard', visual: { type: 'graph', title: 'Line y = 2x + 1', xLabel: 'x', yLabel: 'y', points: [{ x: 0, y: 1, label: '(0,1)' }, { x: 1, y: 3, label: '(1,3)' }, { x: 2, y: 5, label: '(2,5)' }, { x: 3, y: 7, label: '(3,7)' }] } },
        ],
        questions: [
          { q: 'In y = 3x - 4, what is the slope?', choices: ['3', '-4', '4', '-3'], answer: 0, tier: 'easy', hint: 'Look at the coefficient of x.', explain: 'In y = mx + b, m is the slope, so m = 3.', whyRight: 'In y = mx + b, m is the slope, so m = 3.', wrongReasons: ['', '-4 is the y-intercept (b).', '4 is the opposite of the y-intercept.', 'The sign in front of 3x is positive.'], whyWrong: ['', '-4 is the y-intercept (b).', '4 is the opposite of the y-intercept.', 'The sign in front of 3x is positive.'], sourceQuote: 'Slope-intercept form: y = mx + b.', sourceRef: 'Algebra I Notes', visual: { type: 'formula', title: 'Identify m and b', formula: 'y = 3x - 4', parts: [{ sym: '3', meaning: 'Slope (m)' }, { sym: '-4', meaning: 'y-intercept (b)' }] } },
          { q: 'What is the slope through (1, 3) and (3, 7)?', choices: ['2', '4', '1/2', '-2'], answer: 0, tier: 'medium', hint: 'Use (y₂ - y₁) / (x₂ - x₁).', explain: '(7 - 3) / (3 - 1) = 4 / 2 = 2.', whyRight: '(7 - 3) / (3 - 1) = 4 / 2 = 2.', wrongReasons: ['', '4 is only the rise before dividing by run = 2.', '1/2 flips run over rise.', 'Both x and y increase, so slope is positive.'], whyWrong: ['', '4 is only the rise before dividing by run = 2.', '1/2 flips run over rise.', 'Both x and y increase, so slope is positive.'], sourceQuote: 'Slope formula: m = (y₂ - y₁) / (x₂ - x₁).', sourceRef: 'Algebra I Notes', visual: { type: 'graph', title: 'Rise = 4, Run = 2 → m = 2', xLabel: 'x', yLabel: 'y', points: [{ x: 1, y: 3, label: '(1,3)' }, { x: 2, y: 5 }, { x: 3, y: 7, label: '(3,7)' }] } },
          { q: 'Which slope is perpendicular to y = (2/3)x + 5?', choices: ['-3/2', '2/3', '3/2', '-2/3'], answer: 0, tier: 'hard', hint: 'Flip the fraction AND change the sign.', explain: 'Perpendicular slopes are negative reciprocals: (2/3) × (-3/2) = -1.', whyRight: 'Perpendicular slopes are negative reciprocals: (2/3) × (-3/2) = -1.', wrongReasons: ['', '2/3 is parallel, not perpendicular.', '3/2 flips without changing the sign.', '-2/3 negates without flipping.'], whyWrong: ['', '2/3 is parallel, not perpendicular.', '3/2 flips without changing the sign.', '-2/3 negates without flipping.'], sourceQuote: 'Perpendicular slopes multiply to -1.', sourceRef: 'Algebra I Notes', visual: { type: 'comparison', title: 'Parallel vs. Perpendicular', left: { title: 'Parallel', points: ['Same slope (m)', 'Example: 2/3 & 2/3'] }, right: { title: 'Perpendicular', points: ['Negative reciprocal (-1/m)', 'Example: 2/3 & -3/2'] } } },
        ],
      }];
      d.service = [
        { id: 'dm-s1', org: 'Scoggins NJHS', activity: 'Campus Recycling Drive', hours: 6.5, date: ago14, supervisor: 'Ms. Morales', contact: '', desc: 'Organized classroom recycling pickup with NJHS team.', xello: true, xelloAt: Date.now() - 864e5 },
        { id: 'dm-s2', org: 'Frisco Public Library', activity: 'Youth Book Buddy', hours: 6, date: ago2, supervisor: 'L. Chen', contact: '', desc: 'Read with elementary students on Saturday morning.', xello: false },
      ];
      d.ring = { date: today, cardsToday: 11, checksToday: 2, closed: false };
      d.game = { xp: 260, streak: 5, bestStreak: 9, lastActive: today, freezes: 1, activity: { [today]: 2 }, stats: { cards: 64, correct: 59, sessions: 6, packs: 1, ringsClosed: 3 } };
      d.studyStats = { xp: 260, level: 3, cardsToday: 11, streak: 5 };
      return syncMirrors(d);
    }

    // Default: High School (Emerson High School, 10th grade, Maya Patel, 8 classes + multi-year EOC/STAAR)
    d.profile = { name: 'Maya Patel', firstName: 'Maya', school: 'EHS', schoolName: 'Emerson High School', schoolEmail: 'maya.patel.2029@k12.friscoisd.org', homeroom: 'B214', locker: '', gradYear: 2029, grade: 10, onboarded: true, appearance: 'dark' };
    d.student = { name: 'Maya Patel', firstName: 'Maya', grade: 10, campus: 'Emerson High School', schoolLevel: 'high' };
    d.testScores = {
      syncedAt: new Date().toISOString(),
      portalUrl: 'https://www.texasassessment.gov/',
      portalLinkFound: true,
      hacPath: 'HAC → Grades → Texas Test Scores → Click here to go to the Texas Student Portal (English version)',
      accessCode: 'EHS26M',
      years: ['2025-26', '2024-25'],
      scores: [
        { year: '2025-26', testName: 'English I EOC', subject: 'English', category: 'EOC', date: '2026-04-14', scaleScore: 4510, performance: 'Masters', passed: true },
        { year: '2025-26', testName: 'Biology EOC', subject: 'Science', category: 'EOC', date: '2026-04-28', scaleScore: 4490, performance: 'Masters', passed: true },
        { year: '2024-25', testName: 'Algebra I EOC', subject: 'Math', category: 'EOC', date: '2025-05-06', scaleScore: 4680, performance: 'Masters', passed: true },
        { year: '2024-25', testName: 'Grade 8 Science STAAR', subject: 'Science', category: 'STAAR', date: '2025-04-22', scaleScore: 4410, performance: 'Masters', passed: true },
        { year: '2024-25', testName: 'Grade 8 Social Studies STAAR', subject: 'Social Studies', category: 'STAAR', date: '2025-04-24', scaleScore: 4120, performance: 'Meets', passed: true },
      ],
      eocs: { eng1: { status: 'Masters', score: 4510 }, alg1: { status: 'Masters', score: 4680 }, bio: { status: 'Masters', score: 4490 } },
      standardized: [{ name: 'PSAT/NMSQT', date: 'Oct 2026', score: 1380, level: '98th percentile' }],
      portalScraped: true,
    };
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
      { id: 'demo-c2', key: 'MTH12200Y', code: 'MTH12200Y', name: 'Algebra II Advanced', period: 2, teacher: 'Minh Nguyen', room: 'A118', tier: 2, defaultTier: 2, ruleSource: 'FISD Advanced Tier II', dual: false, subject: 'math', credits: 0.5, color: '#8b6eff', rc: { q1: 96 }, unseenDelta: {}, q: { q1: { avg: 96, categories: cats, assignments: [] }, q2: { avg: 95.4, categories: cats, assignments: mkAsg([['Quadratics Test', 'Assessment of Learning', 96, 100, ago14], ['Polynomials Check', 'Progress Check for Learning', 94, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c3', key: 'ELA12200Y', code: 'ELA12200Y', name: 'English II Advanced', period: 3, teacher: 'Dana Brooks', room: 'B105', tier: 2, defaultTier: 2, ruleSource: 'FISD Advanced Tier II', dual: false, subject: 'english', credits: 0.5, color: '#ff9f0a', rc: { q1: 91 }, unseenDelta: {}, q: { q1: { avg: 91, categories: cats, assignments: [] }, q2: { avg: 88.6, categories: cats, assignments: mkAsg([['Rhetorical Essay', 'Assessment of Learning', 87, 100, ago14], ['Socratic Seminar', 'Progress Check for Learning', 91, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c4', key: 'SST12500Y', code: 'SST12500Y', name: 'AP World History', period: 4, teacher: 'Luis Garcia', room: 'B212', tier: 3, defaultTier: 3, ruleSource: 'FISD AP Tier III', dual: false, subject: 'social', credits: 0.5, color: '#bf5af2', rc: { q1: 95 }, unseenDelta: { q2: { delta: -1.4, label: 'SAQ Timed Write', at: Date.now(), seen: false, sessionId: null } }, q: { q1: { avg: 95, categories: cats, assignments: [] }, q2: { avg: 93.2, categories: cats, assignments: mkAsg([['Unit 3 MCQ Exam', 'Assessment of Learning', 95, 100, ago14], ['SAQ Timed Write', 'Progress Check for Learning', 90, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c5', key: 'CATE03742Y', code: 'CATE03742Y', name: 'PLTW Intro to Engineering Design', period: 5, teacher: 'Jordan Ellis', room: 'D108', tier: 1, defaultTier: 1, ruleSource: '2026-27 FISD Catalog (Tier I)', dual: false, subject: 'tech', credits: 0.5, color: '#4ce0d2', rc: { q1: 98 }, unseenDelta: {}, q: { q1: { avg: 98, categories: cats, assignments: [] }, q2: { avg: 98.5, categories: cats, assignments: mkAsg([['CAD Assembly Project', 'Assessment of Learning', 99, 100, ago14], ['Isometric Sketching', 'Progress Check for Learning', 98, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c6', key: 'TEC21200Y', code: 'TEC21200Y', name: 'Computer Science 1 Advanced', period: 6, teacher: 'Rachel Kim', room: 'D204', tier: 2, defaultTier: 2, ruleSource: 'FISD Advanced Tier II', dual: false, subject: 'tech', credits: 0.5, color: '#30d158', rc: { q1: 97 }, unseenDelta: {}, q: { q1: { avg: 97, categories: cats, assignments: [] }, q2: { avg: 96.8, categories: cats, assignments: mkAsg([['Java Loops Lab', 'Assessment of Learning', 97, 100, ago14], ['Arrays Quiz', 'Progress Check for Learning', 96, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c7', key: 'WLG22100Y', code: 'WLG22100Y', name: 'Spanish II', period: 7, teacher: 'Elena Ruiz', room: 'A209', tier: 1, defaultTier: 1, ruleSource: 'FISD Tier I', dual: false, subject: 'lote', credits: 0.5, color: '#ff375f', rc: { q1: 93 }, unseenDelta: {}, q: { q1: { avg: 93, categories: cats, assignments: [] }, q2: { avg: 94.0, categories: cats, assignments: mkAsg([['Preterite Oral Check', 'Assessment of Learning', 94, 100, ago14], ['Vocab Quiz 4', 'Progress Check for Learning', 94, 100, ago2]]) } }, upcoming: [] },
      { id: 'demo-c8', key: 'ART11100Y', code: 'ART11100Y', name: 'Art I', period: 8, teacher: 'Nora Vance', room: 'F102', tier: 1, defaultTier: 1, ruleSource: 'FISD Tier I', dual: false, subject: 'finearts', credits: 0.5, color: '#f5c451', rc: { q1: 97 }, unseenDelta: {}, q: { q1: { avg: 97, categories: cats, assignments: [] }, q2: { avg: 97.5, categories: cats, assignments: mkAsg([['Perspective Drawing', 'Assessment of Learning', 98, 100, ago14], ['Color Theory Sketch', 'Progress Check for Learning', 97, 100, ago2]]) } }, upcoming: [] },
    ];
    d.transcript = [
      { id: 'dt0', source: 'hac', code: 'MTH11200Y', year: '2024-2025', gradeLevel: 8, name: 'Algebra I Advanced', s1: 95, s2: 96, credits: 0.5, tier: 2, subject: 'math', status: 'completed' },
      { id: 'dt1', source: 'hac', code: 'ELA11200Y', year: '2025-2026', gradeLevel: 9, name: 'English I Advanced', s1: 94, s2: 95, credits: 0.5, tier: 2, subject: 'english', status: 'completed' },
      { id: 'dt2', source: 'hac', code: 'MTH11200Y', year: '2025-2026', gradeLevel: 9, name: 'Geometry Advanced', s1: 96, s2: 97, credits: 0.5, tier: 2, subject: 'math', status: 'completed' },
      { id: 'dt3', source: 'hac', code: 'SCI11200Y', year: '2025-2026', gradeLevel: 9, name: 'Biology Advanced', s1: 95, s2: 96, credits: 0.5, tier: 2, subject: 'science', status: 'completed' },
      { id: 'dt4', source: 'hac', code: 'SST11500Y', year: '2025-2026', gradeLevel: 9, name: 'AP Human Geography', s1: 93, s2: 95, credits: 0.5, tier: 3, subject: 'social', status: 'completed' },
      { id: 'dt5', source: 'hac', code: 'WLG12100Y', year: '2025-2026', gradeLevel: 9, name: 'Spanish I', s1: 95, s2: 94, credits: 0.5, tier: 1, subject: 'lote', status: 'completed' },
      { id: 'dt6', source: 'hac', code: 'ART11100Y', year: '2025-2026', gradeLevel: 9, name: 'Art I', s1: 98, s2: 99, credits: 0.5, tier: 1, subject: 'finearts', status: 'completed' },
    ];
    d.folders = [
      { id: 'df-sci', key: 'science', name: 'Science', color: '#30d158' },
      { id: 'df-math', key: 'math', name: 'Math', color: '#8b6eff' },
      { id: 'df-soc', key: 'social', name: 'Social Studies', color: '#bf5af2' },
      { id: 'df-tech', key: 'tech', name: 'Tech & Engineering', color: '#4ce0d2' },
    ];
    d.packs = [{
      id: 'demo-pack-1', folderId: 'df-sci', title: 'Chemical Bonding & IMF',
      summary: 'Intermolecular forces determine boiling point, vapor pressure, and solubility. Hydrogen bonding is the strongest dipole attraction among small molecules, while London dispersion forces strengthen with larger electron clouds.',
      keyPoints: ['London dispersion forces occur in all molecules and grow with polarizability', 'Hydrogen bonding requires H bonded directly to N, O, or F', 'Stronger IMFs lead to higher boiling points and lower vapor pressure', 'Ionic bonds are electrostatic attractions between oppositely charged ions'],
      conceptMap: { center: 'Bonding & IMFs', branches: [{ label: 'Ionic Bonds', detail: 'Electrostatic attraction · lattice energy' }, { label: 'Hydrogen Bonding', detail: 'H bonded to N, O, or F' }, { label: 'Dipole-Dipole', detail: 'Polar molecules align partial charges' }, { label: 'London Dispersion', detail: 'Temporary dipoles · grows with electrons' }] },
      source: { type: 'text', label: 'AP Chem Unit 3 Notes' }, created: Date.now() - 864e5, updatedAt: Date.now() - 864e5,
      cards: [
        { id: 'dc1', front: 'London Dispersion Forces', back: 'Temporary dipoles present in all molecules; stronger with larger electron clouds', tier: 'easy', visual: null },
        { id: 'dc2', front: 'Hydrogen Bonding', back: 'Strong dipole attraction when H is covalently bonded to N, O, or F', tier: 'easy', visual: null },
        { id: 'dc3', front: 'Dipole-Dipole Attraction', back: 'Electrostatic attraction between the positive end of one polar molecule and negative end of another', tier: 'easy', visual: null },
        { id: 'dc4', front: 'Ionic Bond', back: 'Electrostatic attraction between oppositely charged cations and anions', tier: 'easy', visual: null },
        { id: 'dc5', front: 'Covalent Bond', back: 'Sharing of valence electrons between two nonmetal atoms', tier: 'easy', visual: null },
        { id: 'dc6', front: 'Polarizability', back: 'How easily an electron cloud distorts to create an instantaneous dipole', tier: 'medium', visual: null },
        { id: 'dc7', front: 'Vapor Pressure', back: 'Pressure of vapor in equilibrium with liquid; lower when IMFs are strong', tier: 'medium', visual: null },
        { id: 'dc8', front: 'Hybridization (sp³)', back: 'Four electron domains arranged in a tetrahedral geometry (~109.5°)', tier: 'medium', visual: null },
        { id: 'dc9', front: 'Surface Tension', back: 'Inward cohesive pull on surface molecules; increases with stronger IMFs', tier: 'medium', visual: null },
        { id: 'dc10', front: 'Viscosity', back: 'Resistance of a liquid to flow; rises with stronger IMFs and lower temperature', tier: 'medium', visual: null },
        { id: 'dc11', front: 'Lattice Energy (Coulomb’s Law)', back: 'Energy required to separate an ionic crystal into gaseous ions; scales with q₁q₂ / r', tier: 'hard', visual: { type: 'formula', title: 'Coulomb’s Law for Lattice Energy', formula: 'E ∝ (q₁ · q₂) / r', parts: [{ sym: 'q₁, q₂', meaning: 'Ion charges (bigger = stronger)' }, { sym: 'r', meaning: 'Distance between ion centers' }] } },
        { id: 'dc12', front: 'Ion-Dipole Interaction', back: 'Attraction between a full ion charge and a polar solvent like water during dissolution', tier: 'hard', visual: null },
        { id: 'dc13', front: 'Boiling Point vs. IMF Strength', back: 'Stronger intermolecular attractions require more thermal energy to enter the gas phase', tier: 'hard', visual: { type: 'flowchart', title: 'IMF Strength → Boiling Point', steps: ['Stronger IMFs', 'Tighter Liquid Packing', 'Lower Vapor Pressure', 'Higher Boiling Point'] } },
        { id: 'dc14', front: 'Network Covalent Solid', back: 'Continuous web of covalent bonds (diamond, SiO₂) with extremely high melting points', tier: 'hard', visual: null },
        { id: 'dc15', front: 'Resonance Structures', back: 'Multiple valid Lewis structures showing delocalized electrons and equal intermediate bond orders', tier: 'hard', visual: null },
      ],
      questions: [
        { q: 'Which intermolecular force is present in ALL atoms and molecules?', choices: ['London dispersion forces', 'Hydrogen bonding', 'Ion-dipole forces', 'Metallic bonding'], answer: 0, tier: 'easy', hint: 'Even nonpolar noble gases experience this.', explain: 'Temporary shifts in electron clouds create instantaneous dipoles in every substance.', whyRight: 'Temporary shifts in electron clouds create instantaneous dipoles in every substance.', wrongReasons: ['', 'Requires H bonded to N, O, or F.', 'Requires ions plus a polar molecule.', 'Only occurs in metals.'], whyWrong: ['', 'Requires H bonded to N, O, or F.', 'Requires ions plus a polar molecule.', 'Only occurs in metals.'], sourceQuote: 'London dispersion forces occur in all molecules.', sourceRef: 'AP Chem Unit 3', visual: null },
        { q: 'Why does H₂O boil much higher than H₂S?', choices: ['Water forms hydrogen bonds between molecules', 'Water has a larger molar mass', 'H₂S is an ionic solid', 'Water has only London dispersion forces'], answer: 0, tier: 'easy', hint: 'Check which atoms H is covalently bonded to.', explain: 'Oxygen is small and highly electronegative, allowing strong intermolecular hydrogen bonds between H₂O molecules.', whyRight: 'Oxygen is small and highly electronegative, allowing strong intermolecular hydrogen bonds between H₂O molecules.', wrongReasons: ['', 'H₂S actually has a larger molar mass (34 g/mol vs 18 g/mol).', 'H₂S is a covalent molecular gas, not an ionic compound.', 'Water has dispersion, dipole-dipole, and hydrogen bonding — not dispersion alone.'], whyWrong: ['', 'H₂S actually has a larger molar mass (34 g/mol vs 18 g/mol).', 'H₂S is a covalent molecular gas, not an ionic compound.', 'Water has dispersion, dipole-dipole, and hydrogen bonding — not dispersion alone.'], sourceQuote: 'Hydrogen bonding requires H bonded directly to N, O, or F.', sourceRef: 'AP Chem Unit 3', visual: { type: 'comparison', title: 'H₂O vs. H₂S IMFs', left: { title: 'H₂O (100°C BP)', points: ['H bonded to O → H-bonding', 'Strong intermolecular pull'] }, right: { title: 'H₂S (-60°C BP)', points: ['Dipole-dipole + LDF only', 'Weak intermolecular pull'] } } },
        { q: 'Which bond type involves sharing valence electrons between two nonmetals?', choices: ['Covalent bond', 'Ionic bond', 'Metallic bond', 'Ion-dipole attraction'], answer: 0, tier: 'easy', hint: 'Nonmetals have similar electronegativities.', explain: 'Nonmetals share electron pairs to complete valence shells in covalent bonds.', whyRight: 'Nonmetals share electron pairs to complete valence shells in covalent bonds.', wrongReasons: ['', 'Ionic bonds transfer electrons between metals and nonmetals.', 'Metallic bonds occur among metal cations in a sea of delocalized electrons.', 'Ion-dipole is an intermolecular attraction, not an intramolecular bond.'], whyWrong: ['', 'Ionic bonds transfer electrons between metals and nonmetals.', 'Metallic bonds occur among metal cations in a sea of delocalized electrons.', 'Ion-dipole is an intermolecular attraction, not an intramolecular bond.'], sourceQuote: 'Covalent bonds share valence electrons between nonmetals.', sourceRef: 'AP Chem Unit 3', visual: null },
        { q: 'As intermolecular forces increase, vapor pressure at a given temperature:', choices: ['Increases rapidly', 'Decreases', 'Stays constant', 'Becomes identical to atmospheric pressure'], answer: 1, tier: 'medium', hint: 'Stronger attractions hold molecules inside the liquid.', explain: 'Stronger IMFs hold liquid molecules together more tightly, so fewer escape into the gas phase.', whyRight: 'Stronger IMFs hold liquid molecules together more tightly, so fewer escape into the gas phase.', wrongReasons: ['Stronger attractions prevent molecules from vaporizing, lowering vapor pressure.', '', 'Vapor pressure directly depends on IMF strength and temperature.', 'Boiling occurs when vapor pressure equals atmospheric pressure, regardless of IMF.'], whyWrong: ['Stronger attractions prevent molecules from vaporizing, lowering vapor pressure.', '', 'Vapor pressure directly depends on IMF strength and temperature.', 'Boiling occurs when vapor pressure equals atmospheric pressure, regardless of IMF.'], sourceQuote: 'Stronger IMFs lead to higher boiling points and lower vapor pressure.', sourceRef: 'AP Chem Unit 3', visual: { type: 'flowchart', title: 'IMF Impact on Vapor Pressure', steps: ['Stronger IMFs', 'Fewer Molecules Escape', 'Lower Vapor Pressure'] } },
        { q: 'Why does I₂ (solid) have stronger London dispersion forces than F₂ (gas)?', choices: ['I₂ has a much larger, more polarizable electron cloud', 'I₂ forms hydrogen bonds', 'F₂ is an ionic crystal', 'I₂ has a permanent dipole moment'], answer: 0, tier: 'medium', hint: 'Compare the total number of electrons in I₂ vs F₂.', explain: 'More electrons make the cloud easier to distort (higher polarizability), strengthening dispersion forces.', whyRight: 'More electrons make the cloud easier to distort (higher polarizability), strengthening dispersion forces.', wrongReasons: ['', 'Neither I₂ nor F₂ contains hydrogen.', 'F₂ is a nonpolar covalent diatomic gas.', 'I₂ is symmetric and nonpolar with no permanent dipole.'], whyWrong: ['', 'Neither I₂ nor F₂ contains hydrogen.', 'F₂ is a nonpolar covalent diatomic gas.', 'I₂ is symmetric and nonpolar with no permanent dipole.'], sourceQuote: 'London dispersion forces strengthen with larger, more polarizable electron clouds.', sourceRef: 'AP Chem Unit 3', visual: null },
        { q: 'What molecular geometry corresponds to four bonding electron domains around a central atom (sp³)?', choices: ['Tetrahedral (~109.5°)', 'Linear (180°)', 'Trigonal planar (120°)', 'Octahedral (90°)'], answer: 0, tier: 'medium', hint: 'Four electron pairs repel equally in 3D space.', explain: 'Four electron domains hybridize as sp³ and spread to 109.5° in a tetrahedral arrangement.', whyRight: 'Four electron domains hybridize as sp³ and spread to 109.5° in a tetrahedral arrangement.', wrongReasons: ['', 'Linear corresponds to 2 electron domains (sp).', 'Trigonal planar corresponds to 3 electron domains (sp²).', 'Octahedral requires 6 electron domains.'], whyWrong: ['', 'Linear corresponds to 2 electron domains (sp).', 'Trigonal planar corresponds to 3 electron domains (sp²).', 'Octahedral requires 6 electron domains.'], sourceQuote: 'Hybridization (sp³): four electron domains arranged in a tetrahedral geometry.', sourceRef: 'AP Chem Unit 3', visual: null },
        { q: 'Which ionic compound has the greatest lattice energy?', choices: ['MgO', 'NaCl', 'KBr', 'NaF'], answer: 0, tier: 'hard', hint: 'Compare ion charges (q₁ × q₂) first using Coulomb’s Law.', explain: 'Mg²⁺ and O²⁻ have ±2 charges (product 4) and small ionic radii, giving a far larger Coulombic attraction than ±1 salts.', whyRight: 'Mg²⁺ and O²⁻ have ±2 charges (product 4) and small ionic radii, giving a far larger Coulombic attraction than ±1 salts.', wrongReasons: ['', 'Na⁺ and Cl⁻ only carry ±1 charges.', 'K⁺ and Br⁻ have ±1 charges and large radii.', 'Na⁺ and F⁻ have ±1 charges, much smaller product than ±2.'], whyWrong: ['', 'Na⁺ and Cl⁻ only carry ±1 charges.', 'K⁺ and Br⁻ have ±1 charges and large radii.', 'Na⁺ and F⁻ have ±1 charges, much smaller product than ±2.'], sourceQuote: 'Lattice energy rises with higher ion charges and smaller ionic radius.', sourceRef: 'AP Chem Unit 3', visual: { type: 'formula', title: 'Coulomb’s Law', formula: 'E ∝ (q₁ · q₂) / r', parts: [{ sym: 'MgO', meaning: '(+2)(-2) → 4× charge factor' }, { sym: 'NaCl', meaning: '(+1)(-1) → 1× charge factor' }] } },
        { q: 'Why does diamond melt far higher than dry ice (solid CO₂)?', choices: ['Diamond is a network covalent solid with continuous covalent bonds', 'CO₂ has stronger hydrogen bonding', 'Diamond is held together only by dispersion forces', 'CO₂ is an ionic lattice'], answer: 0, tier: 'hard', hint: 'Distinguish covalent bonds throughout a crystal vs weak forces between separate molecules.', explain: 'Melting diamond requires breaking strong covalent C–C bonds throughout the entire 3D network, whereas CO₂ only breaks weak dispersion forces between molecules.', whyRight: 'Melting diamond requires breaking strong covalent C–C bonds throughout the entire 3D network, whereas CO₂ only breaks weak dispersion forces between molecules.', wrongReasons: ['', 'CO₂ has no hydrogen atoms and is nonpolar.', 'Diamond’s structure is covalent network, not molecular dispersion.', 'CO₂ is a molecular covalent compound, not ionic.'], whyWrong: ['', 'CO₂ has no hydrogen atoms and is nonpolar.', 'Diamond’s structure is covalent network, not molecular dispersion.', 'CO₂ is a molecular covalent compound, not ionic.'], sourceQuote: 'Network covalent solids have extremely high melting points.', sourceRef: 'AP Chem Unit 3', visual: null },
        { q: 'When NaCl dissolves in water, which intermolecular attraction stabilizes the separated Na⁺ and Cl⁻ ions?', choices: ['Ion-dipole attractions', 'London dispersion only', 'Hydrogen bonding between Na⁺ and Cl⁻', 'Metallic bonding'], answer: 0, tier: 'hard', hint: 'Full ionic charges interact with polar H₂O molecules.', explain: 'Water’s partially negative oxygen faces Na⁺ while its partially positive hydrogens face Cl⁻, creating strong ion-dipole attractions.', whyRight: 'Water’s partially negative oxygen faces Na⁺ while its partially positive hydrogens face Cl⁻, creating strong ion-dipole attractions.', wrongReasons: ['', 'Full ionic charges produce much stronger ion-dipole forces than dispersion alone.', 'Neither Na⁺ nor Cl⁻ contains hydrogen.', 'Dissolved aqueous ions do not form metallic bonds.'], whyWrong: ['', 'Full ionic charges produce much stronger ion-dipole forces than dispersion alone.', 'Neither Na⁺ nor Cl⁻ contains hydrogen.', 'Dissolved aqueous ions do not form metallic bonds.'], sourceQuote: 'Ion-dipole interaction attracts full ion charges to polar water molecules.', sourceRef: 'AP Chem Unit 3', visual: null },
      ],
    }];
    d.service = [
      { id: 'ds1', org: 'Frisco Family Services', activity: 'Food Pantry Volunteer', hours: 14.5, date: ago14, supervisor: 'M. Torres', contact: '', desc: 'Sorted and stocked pantry shelves.', xello: true, xelloAt: Date.now() - 864e5 },
      { id: 'ds2', org: 'Frisco Public Library', activity: 'Teen Tech Helper', hours: 10, date: ago2, supervisor: 'L. Chen', contact: '', desc: 'Assisted seniors with iPads and laptops.', xello: false },
    ];
    d.ring = { date: today, cardsToday: 9, checksToday: 2, closed: false };
    d.game = { xp: 340, streak: 6, bestStreak: 11, lastActive: today, freezes: 1, activity: { [today]: 2 }, stats: { cards: 84, correct: 76, sessions: 7, packs: 1, ringsClosed: 4 } };
    d.studyStats = { xp: 340, level: 4, cardsToday: 9, streak: 6 };
    return syncMirrors(d);
  }
  function enterDemo(level = 'high') {
    cancelTimers();
    demoMode = true;
    demoLevel = (level === 'elementary' || level === 'middle' || level === 'high') ? level : 'high';
    state = buildDemoState(demoLevel);
    return state;
  }
  function exitDemo() {
    if (!demoMode) return;
    demoMode = false;
    load();
  }
  function exportJSON() { return JSON.stringify(cloudPayload(), null, 2); }
  function importJSON(txt) { if (demoMode) return; const keepAuth = state.auth; state = syncMirrors(deepMerge(defaults(), JSON.parse(txt))); state.auth = keepAuth; saveNow(); }
  return { load, save, saveLocal, saveNow, cloudPayload, pushCloud, flushCloudOnHide, pullCloud, syncCloudNow, mergeFromCloud, hydrateFromCloud, markDeleted, startFreshForAccount, listAccounts, switchAccount, removeAccount, reset, enterDemo, exitDemo, isDemo, getDemoLevel, exportJSON, importJSON, get s() { return state; }, defaults };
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
    const countedNonNum = new Set();
    for (const e of es) {
      if (e.inWeighted) { wSum += e.wp * e.mult; wN += e.mult; }
      if (e.inUnweighted) { uSum += e.up * e.mult; uN += e.mult; }
      if (e.grade >= 70) credits += e.mult * 0.5;
      countedNonNum.add(e.course);
    }
    // CBE & Pass/Fail courses with no numeric semester grade still earn full graduation credits (0 GPA impact)
    for (const c of courses || []) {
      if (!c || c.isWaiver || Number(c.credits) === 0 || countedNonNum.has(c)) continue;
      if (c.cbe || c.passfail) {
        const cr = Number(c.earnedCredits) > 0 ? Number(c.earnedCredits) : ((Number(c.credits) || 0.5) * (c.fullYear === false ? 1 : 2));
        if (cr > 0) credits += cr;
      }
    }
    return { weighted: wN ? wSum / wN : null, unweighted: uN ? uSum / uN : null, semesters: wN, credits, wSum, wN, entries: es };
  }
  function averagePass(s1, s2) { return s1 != null && s2 != null && s1 !== '' && s2 !== '' && (Number(s1) + Number(s2)) / 2 >= 70; }
  function avgQuarters(a, b) {
    const vals = [a, b].filter(v => v != null && v !== '' && !isNaN(v)).map(v => Math.round(Number(v)));
    return vals.length ? Math.round(U.sum(vals) / vals.length) : null;
  }
  function inferGradeFromSchedule(classes = [], transcript = []) {
    const scores = { 9: 0, 10: 0, 11: 0, 12: 0 };
    const add = (g, pts) => { if (scores[g] != null) scores[g] += pts; };
    for (const c of Array.isArray(classes) ? classes : []) {
      if (!c || c.isWaiver) continue;
      const code = String(c.code || '').toUpperCase().trim();
      const title = String(c.name || c.title || '').trim();
      const hay = `${code} ${title}`;
      if (/^ELA11\d/i.test(code)) add(9, 7);
      else if (/^ELA12\d/i.test(code)) add(10, 7);
      else if (/^ELA13\d/i.test(code)) add(11, 7);
      else if (/^ELA14\d/i.test(code)) add(12, 7);
      if (/^SST11\d/i.test(code)) add(9, 4);
      else if (/^SST12\d/i.test(code)) add(10, 4);
      else if (/^SST13\d/i.test(code)) add(11, 5);
      else if (/^SST14\d/i.test(code)) add(12, 5);
      if (/^SCI11\d/i.test(code)) add(9, 3);
      else if (/^SCI12\d/i.test(code)) add(10, 3);
      else if (/^SCI13\d/i.test(code)) add(11, 2);
      if (/\b(?:english|eng|ela)\s*(?:i|1)(?!\d|i|v)\b|\bgt\s*humanities\s*(?:i|1)(?!\d|i)\b|\bhumanities\s*(?:i|1)(?!\d|i)\b/i.test(title)) add(9, 6);
      if (/\b(?:english|eng|ela)\s*(?:ii|2)(?!\d|i)\b|\bgt\s*humanities\s*(?:ii|2)(?!\d|i)\b|\bhumanities\s*(?:ii|2)(?!\d|i)\b/i.test(title)) add(10, 6);
      if (/\b(?:english|eng|ela)\s*(?:iii|3)\b|\bap\s*eng(?:lish)?\s*lang|\bap\s*lang\b/i.test(title)) add(11, 6);
      if (/\b(?:english|eng|ela)\s*(?:iv|4)\b|\bap\s*eng(?:lish)?\s*lit|\bap\s*lit\b/i.test(title)) add(12, 6);
      if (/\bap\s*human\s*geo|\bhuman\s*geo|\bworld\s*geo/i.test(title)) add(9, 4);
      if (/\bap\s*world\s*hist|\bworld\s*hist/i.test(title)) add(10, 4);
      if (/\bu\.?\s*s\.?\s*hist|\bapush\b|\bap\s*u\.?\s*s\.?/i.test(title)) add(11, 5);
      if (/\bgovernment\b|\bap\s*gov|\bmacroecon|\bmicroecon|\beconomics\b/i.test(title)) add(12, 5);
      if (/\bbiology\b/i.test(title) && !/\bap\s*bio|\bib\s*bio/i.test(title)) add(9, 3);
      if (/\bchemistry\b/i.test(title) && !/\bap\s*chem|\bib\s*chem|\borganic/i.test(title)) add(10, 3);
      if (/\bphysics\b/i.test(title) && !/\bap\s*physics\s*c\b/i.test(title)) add(11, 2);
      if (/\bintro.*eng(?:ineering|r)|\bpltw\s*ied\b|\bCATE03742/i.test(hay)) add(9, 1.5);
    }
    const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    if (ranked[0][1] >= 3 && ranked[0][1] > ranked[1][1]) return Number(ranked[0][0]);

    const now = new Date();
    const curStartYr = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
    let maxPrior = 0, curYrGrade = 0;
    for (const t of Array.isArray(transcript) ? transcript : []) {
      if (!t || t.status === 'planned') continue;
      const g = Number(t.gradeLevel ?? t.grade);
      if (!Number.isFinite(g) || g < 6 || g > 12) continue;
      const ym = String(t.year || '').match(/20\d{2}/);
      const sy = ym ? Number(ym[0]) : 0;
      if (sy >= curStartYr) curYrGrade = Math.max(curYrGrade, g);
      else maxPrior = Math.max(maxPrior, g);
    }
    if (curYrGrade >= 9 && curYrGrade <= 12) return curYrGrade;
    if (maxPrior >= 8 && maxPrior <= 11) return maxPrior + 1;
    if (maxPrior === 12) return 12;
    if (ranked[0][1] > 0) return Number(ranked[0][0]);
    return null;
  }
  function detectGrade(profile = {}, transcript = [], classes = []) {
    const manualG = Number(profile?.gradeOverride);
    if (Number.isFinite(manualG) && manualG >= 9 && manualG <= 12) return manualG;
    const gNum = Number(String(profile?.grade ?? '').match(/\d+/)?.[0]);
    if (Number.isFinite(gNum) && gNum >= 9 && gNum <= 12) return gNum;
    const inferred = inferGradeFromSchedule(classes, transcript);
    if (inferred >= 9 && inferred <= 12) return inferred;
    const gy = Number(profile?.gradYear);
    if (Number.isFinite(gy) && gy >= 2024 && gy <= 2036) {
      const now = new Date();
      const springYr = now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear();
      const derived = 12 - (gy - springYr);
      if (derived >= 9 && derived <= 12) return derived;
    }
    const maxTx = Math.max(0, ...(transcript || []).map(t => Number(t.gradeLevel) || 0));
    if (maxTx >= 8 && maxTx <= 11) return maxTx + 1;
    if (maxTx === 12) return 12;
    return 9;
  }

  /**
   * Build chronological semester-by-semester GPA progression + hypothetical
   * Frisco ISD graduation trajectory through 12th S2 modeling realistic FISD
   * multi-year AP / Dual Credit Tier III rigor progression.
   */
  function buildTrajectory(completedCourses = [], currentCourses = [], opts = {}) {
    const gradYear = Number(opts.gradYear || 2028);
    const includeCurrent = opts.includeCurrent !== false;
    const calInfo = typeof FISD?.calendarPeriod === 'function' ? FISD.calendarPeriod(opts.now || new Date()) : { semester: 's1', s2Started: false };
    const s2Allowed = opts.allowFutureS2 === true || calInfo.s2Started;
    const hasActiveS2 = (currentCourses || []).some(c => c && !c.isWaiver && !c.passfail && !c.cbe && c.s2 != null && c.s2 !== '' && !isNaN(Number(c.s2)));
    const currentSem = (opts.currentSem === 's2' && (s2Allowed || hasActiveS2)) ? 's2' : 's1';
    const paceMode = ['current', 'boost', 'high95'].includes(opts.paceMode) ? opts.paceMode : 'current';
    const detectedGrade = detectGrade(opts.profile || { grade: opts.grade, gradYear }, completedCourses, opts.classes || currentCourses);

    // 1. Group completed courses chronologically by (gradeLevel, year) -> S1 & S2
    const done = (completedCourses || []).filter(c => c && c.status !== 'planned' && !c.isWaiver && Number(c.credits) !== 0);
    const parseStartYear = y => { const m = String(y || '').match(/20\d{2}/); return m ? Number(m[0]) : 9999; };
    const inferGradeFromYear = t => {
      const gl = Number(t.gradeLevel);
      if (gl >= 7 && gl <= 12) return gl;
      if (/middle|\bms\b/i.test(String(t.year || ''))) return 8;
      const sy = parseStartYear(t.year);
      if (sy < 9999 && gradYear >= 2024) {
        const g = 12 - (gradYear - (sy + 1));
        if (g >= 7 && g <= 12) return g;
      }
      return 9;
    };

    const semBuckets = new Map();
    const normCourseKey = c => {
      const code = String(c.code || '').replace(/\s*-\s*\d+$/, '').trim().toUpperCase();
      return code || U.normalize(U.cleanClassName(c.name || ''));
    };
    const pushBucket = (key, meta, course, semKey, isFromCur = false) => {
      if (!course || course.passfail || course.cbe || course.isWaiver || Number(course.credits) === 0) return;
      if (course[semKey] == null || course[semKey] === '' || isNaN(Number(course[semKey]))) return;
      if (!semBuckets.has(key)) semBuckets.set(key, { ...meta, entries: [], doneKeys: new Set() });
      const b = semBuckets.get(key);
      // Merge metadata when current-year courses land into the same canonical semester bucket (prevents duplicate 9th S1 / 9th S2!)
      if (meta.isCurrent) {
        b.isCurrent = true;
        b.label = meta.label;
        b.shortLabel = meta.shortLabel;
      }
      // Keep 100% of completed transcript semesters (matching GPA.calc identically),
      // while guarding active currentCourses against double-counting a semester already on transcript!
      const cKey = normCourseKey(course);
      const dedupKey = cKey ? `${cKey}|${semKey}` : '';
      if (isFromCur) {
        if (dedupKey && b.doneKeys.has(dedupKey)) {
          if (!course.simulated) return;
          const idx = b.entries.findIndex(e => e._dedupKey === dedupKey);
          if (idx >= 0) b.entries.splice(idx, 1);
        }
      } else if (dedupKey) {
        b.doneKeys.add(dedupKey);
      }
      const tier = effectiveTier(course, gradYear);
      const mult = Math.max(1, Math.round((Number(course.credits) || 0.5) / 0.5));
      const grade = Number(course[semKey]);
      const wp = weightedPoints(grade, tier);
      const up = unweightedPoints(grade);
      b.entries.push({
        _dedupKey: dedupKey,
        name: U.cleanClassName(course.name || 'Course'),
        grade, tier, mult,
        inWeighted: !course.passfail && !course.cbe && !course.optOut,
        inUnweighted: !course.passfail && !course.cbe,
        wp, up,
        credits: grade >= 70 ? mult * 0.5 : 0,
      });
    };

    for (const c of done) {
      const gl = inferGradeFromYear(c);
      if (gl <= 8) {
        pushBucket(`g8-ms`, { order: 800, gradeLevel: 8, sem: 'ms', label: 'Middle School (HS Credit)', shortLabel: 'MS', isCurrent: false }, c, 's1', false);
        pushBucket(`g8-ms`, { order: 800, gradeLevel: 8, sem: 'ms', label: 'Middle School (HS Credit)', shortLabel: 'MS', isCurrent: false }, c, 's2', false);
      } else {
        pushBucket(`g${gl}-s1`, { order: gl * 100 + 1, gradeLevel: gl, sem: 's1', label: `${gl}th Grade · Sem 1`, shortLabel: `${gl}th S1`, isCurrent: false }, c, 's1', false);
        pushBucket(`g${gl}-s2`, { order: gl * 100 + 2, gradeLevel: gl, sem: 's2', label: `${gl}th Grade · Sem 2`, shortLabel: `${gl}th S2`, isCurrent: false }, c, 's2', false);
      }
    }

    // 2. Merge current school year's active semesters into their canonical grade/semester bucket (zero duplicates!)
    const curList = includeCurrent ? (currentCourses || []).filter(c => c && !c.isWaiver && Number(c.credits) !== 0) : [];
    for (const c of curList) {
      const gl = detectedGrade;
      if (c.s1 != null && !isNaN(Number(c.s1))) {
        pushBucket(`g${gl}-s1`, { order: gl * 100 + 1, gradeLevel: gl, sem: 's1', label: `${gl}th Grade · Sem 1${opts.simulated ? ' (What-If)' : ' (Now)'}`, shortLabel: opts.simulated && currentSem === 's1' ? 'What-If' : `${gl}th S1`, isCurrent: currentSem === 's1' }, c, 's1', true);
      }
      if ((s2Allowed || hasActiveS2) && c.s2 != null && !isNaN(Number(c.s2))) {
        pushBucket(`g${gl}-s2`, { order: gl * 100 + 2, gradeLevel: gl, sem: 's2', label: `${gl}th Grade · Sem 2${opts.simulated ? ' (What-If)' : ' (Now)'}`, shortLabel: opts.simulated ? 'What-If' : `${gl}th S2`, isCurrent: true }, c, 's2', true);
      }
    }

    const sortedBuckets = [...semBuckets.values()].sort((a, b) => a.order - b.order);
    const actualPoints = [];
    let cumWSum = 0, cumWN = 0, cumUSum = 0, cumUN = 0, cumCredits = 0;

    for (const b of sortedBuckets) {
      let tWSum = 0, tWN = 0, tUSum = 0, tUN = 0, tCreds = 0;
      for (const e of b.entries) {
        if (e.inWeighted && e.wp != null) { tWSum += e.wp * e.mult; tWN += e.mult; }
        if (e.inUnweighted && e.up != null) { tUSum += e.up * e.mult; tUN += e.mult; }
        tCreds += e.credits;
      }
      if (!tWN && !tUN) continue;
      cumWSum += tWSum; cumWN += tWN; cumUSum += tUSum; cumUN += tUN; cumCredits += tCreds;
      const cumWeighted = cumWN ? cumWSum / cumWN : null;
      const cumUnweighted = cumUN ? cumUSum / cumUN : null;
      const termWeighted = tWN ? tWSum / tWN : null;
      const prevW = actualPoints.length ? actualPoints[actualPoints.length - 1].cumWeighted : null;
      actualPoints.push({
        id: `act-${actualPoints.length}`,
        label: b.label,
        shortLabel: b.shortLabel,
        gradeLevel: b.gradeLevel,
        sem: b.sem,
        isActual: true,
        isCurrent: b.isCurrent,
        isProjected: false,
        cumWeighted: cumWeighted != null ? U.round(cumWeighted, 4) : null,
        cumUnweighted: cumUnweighted != null ? U.round(cumUnweighted, 4) : null,
        termWeighted: termWeighted != null ? U.round(termWeighted, 3) : null,
        delta: (cumWeighted != null && prevW != null) ? U.round(cumWeighted - prevW, 4) : null,
        wN: tWN,
        courseCount: b.entries.length,
        semCredits: U.round(tCreds, 1),
        cumCredits: U.round(cumCredits, 1),
        courses: b.entries.slice(0, 8).map(e => ({ name: e.name, grade: e.grade, tier: e.tier, wp: e.wp })),
      });
    }

    if (actualPoints.length) actualPoints[actualPoints.length - 1].isLatestActual = true;

    // 3. Build FISD-accurate hypothetical trajectory through 12th S2
    //    Models Frisco ISD's real multi-year AP / Dual Credit Tier III progression:
    //    e.g. a 9th grader taking AP Human Geo + Adv classes naturally unlocks more AP/DC
    //    courses in 10th (+1 AP), 11th (+2–3 AP/DC), and 12th (+3–4 AP/DC).
    const lastActual = actualPoints[actualPoints.length - 1] || null;
    // Project 10th-12th pace from High School semesters only (never let 8th-grade Tier I MS courses drag down HS projection!)
    const hsActual = actualPoints.filter(p => p.gradeLevel >= 9 && p.termWeighted != null);
    const recent = (hsActual.length ? hsActual : actualPoints.filter(p => p.termWeighted != null)).slice(-3);
    let basePace = lastActual?.termWeighted ?? lastActual?.cumWeighted ?? null;
    if (recent.length === 1) {
      basePace = recent[0].termWeighted;
    } else if (recent.length >= 2) {
      const weights = recent.length === 3 ? [0.2, 0.32, 0.48] : [0.38, 0.62];
      basePace = recent.reduce((acc, p, idx) => acc + p.termWeighted * weights[idx], 0);
    }
    let momentum = 0;
    if (recent.length >= 2) {
      const rawSlope = (recent[recent.length - 1].termWeighted - recent[0].termWeighted) / (recent.length - 1);
      momentum = U.clamp(rawSlope * 0.22, -0.06, 0.08);
    }
    const activeWeighted = curList.filter(c => !c.passfail && !c.cbe && !c.optOut);
    const activeWeightedCount = activeWeighted.reduce((a, c) => a + Math.max(1, Math.round((Number(c.credits) || 0.5) / 0.5)), 0);
    const recentAvgWN = recent.length ? Math.round(recent.reduce((a, p) => a + (p.wN || 7), 0) / recent.length) : 7;
    const semLoad = Math.max(4, Math.min(10, activeWeightedCount || recentAvgWN || 7));

    // Measure current student rigor profile (AP/Adv share & current numeric average)
    const activeTiers = activeWeighted.map(c => effectiveTier(c, gradYear));
    const apCount = activeTiers.filter(t => t === 3).length;
    const advCount = activeTiers.filter(t => t === 2).length;
    const highRigorShare = activeTiers.length ? (apCount + advCount) / activeTiers.length : (basePace >= 4.7 ? 0.6 : 0.35);
    const avgCurCeil = activeTiers.length
      ? activeTiers.reduce((a, t) => a + (TIER_MAX[t] || 5.0), 0) / activeTiers.length
      : Math.min(5.7, Math.max(5.1, (basePace || 4.8) + 0.35));
    const avgCurGrade = lastActual?.courses?.length
      ? lastActual.courses.reduce((a, c) => a + (Number(c.grade) || 90), 0) / lastActual.courses.length
      : U.clamp(100 - Math.max(0, (avgCurCeil - (basePace || 4.8)) * 10), 75, 99);

    // FISD grade-level AP unlocking lift (only kicks in for higher grades than current!)
    const gradeLift = (targetGrade, mode) => {
      const yearsAhead = Math.max(0, targetGrade - detectedGrade);
      if (yearsAhead === 0) return mode === 'boost' ? 0.08 : 0;
      const rigorFactor = U.clamp(highRigorShare, 0.25, 1.0);
      // Students already taking Adv/AP unlock ~0.075 weighted pts/grade naturally as AP catalog opens
      const naturalStep = yearsAhead * (0.075 * rigorFactor);
      if (mode === 'boost') return Math.min(0.48, naturalStep + yearsAhead * 0.10 + 0.06);
      if (mode === 'current') return Math.min(0.32, naturalStep);
      return Math.min(0.36, naturalStep + yearsAhead * 0.03);
    };

    const futureSlots = [];
    const lastGL = lastActual ? Math.max(detectedGrade, lastActual.gradeLevel >= 9 ? lastActual.gradeLevel : detectedGrade) : detectedGrade;
    const lastSem = lastActual?.gradeLevel === lastGL && lastActual?.sem === 's2' ? 's2' : (lastActual?.gradeLevel === lastGL && lastActual?.sem === 's1' ? 's1' : (currentSem === 's2' ? 's2' : 's1'));
    let g = lastGL, sm = lastSem;
    while (g < 12 || (g === 12 && sm === 's1')) {
      if (sm === 's1') sm = 's2';
      else { g++; sm = 's1'; }
      if (g <= 12) futureSlots.push({ gradeLevel: g, sem: sm, label: `${g}th Grade · Sem ${sm === 's1' ? '1' : '2'} (Projected)`, shortLabel: `${g}th ${sm.toUpperCase()}` });
    }

    const projectedPoints = [];
    if (basePace != null && futureSlots.length) {
      let pWSum = cumWSum, pWN = cumWN, pUSum = cumUSum, pUN = cumUN, pCreds = cumCredits;
      let prevW = lastActual?.cumWeighted ?? basePace;
      const baseUW = U.clamp(lastActual?.cumUnweighted ?? 3.8, 2.0, 4.0);
      const base95 = Math.max(basePace + 0.06, avgCurCeil - 0.35);

      futureSlots.forEach((slot, idx) => {
        const step = idx + 1;
        const lift = gradeLift(slot.gradeLevel, paceMode);
        let termW = basePace;
        if (paceMode === 'current') termW = U.clamp(basePace + lift + momentum * Math.min(step, 2), 2.0, 5.95);
        else if (paceMode === 'boost') termW = U.clamp(basePace + lift, 2.0, 5.98);
        else if (paceMode === 'high95') termW = U.clamp(base95 + lift, Math.min(5.9, basePace + 0.05), 5.98);

        const estAp = Math.min(semLoad - 1, Math.max(apCount, Math.round(apCount + Math.max(0, slot.gradeLevel - detectedGrade) * (paceMode === 'boost' ? 1.5 : highRigorShare >= 0.5 ? 1.0 : 0.4))));
        const rigorNote = paceMode === 'high95'
          ? `95+ grades across ~${estAp} AP/DC + Adv`
          : paceMode === 'boost'
            ? `~${estAp} AP/DC step-up at ~${Math.round(avgCurGrade)} avg`
            : `FISD ${slot.gradeLevel}th progression (~${estAp} AP/DC at ~${Math.round(avgCurGrade)} avg)`;

        const termU = paceMode === 'high95' ? 4.0 : paceMode === 'boost' ? Math.min(4.0, baseUW + 0.06) : baseUW;
        pWSum += termW * semLoad;
        pWN += semLoad;
        pUSum += termU * semLoad;
        pUN += semLoad;
        pCreds += semLoad * 0.5;
        const cw = pWSum / pWN;
        const spread = Math.min(0.24, (0.042 * Math.sqrt(step)) * (semLoad * step / Math.max(1, pWN)) * 3.0);
        projectedPoints.push({
          id: `proj-${idx}`,
          label: slot.label,
          shortLabel: slot.shortLabel,
          gradeLevel: slot.gradeLevel,
          sem: slot.sem,
          isActual: false,
          isCurrent: false,
          isProjected: true,
          cumWeighted: U.round(cw, 4),
          cumUnweighted: U.round(pUSum / pUN, 4),
          termWeighted: U.round(termW, 3),
          rigorNote,
          delta: U.round(cw - prevW, 4),
          bandLow: U.round(Math.max(2.0, cw - spread), 4),
          bandHigh: U.round(Math.min(6.0, cw + spread), 4),
          wN: semLoad,
          courseCount: semLoad,
          semCredits: U.round(semLoad * 0.5, 1),
          cumCredits: U.round(pCreds, 1),
          courses: [],
        });
        prevW = cw;
      });
    }

    const points = [...actualPoints, ...projectedPoints];
    const projectedFinal = projectedPoints.length ? projectedPoints[projectedPoints.length - 1].cumWeighted : (lastActual?.cumWeighted ?? null);
    return {
      points,
      actualCount: actualPoints.length,
      projectedCount: projectedPoints.length,
      currentGrade: detectedGrade,
      currentSem,
      semLoad,
      pace: basePace != null ? U.round(basePace, 3) : null,
      momentum: U.round(momentum, 3),
      projectedFinal,
      mode: paceMode,
      remainingSemesters: futureSlots.length,
    };
  }

  // Deterministic campus-calibrated Frisco ISD rank estimator (mirrors server.js FISD_CAMPUS_PROFILES
  // so Hypothetical Rank renders instantaneously with ZERO flicker or random drift across sessions!)
  const CAMPUS_PROFILES = {
    wakeland: { name: 'Wakeland High School', size: 560, med12: 4.55, sdUp: 0.62, sdLo: 0.78 },
    reedy: { name: 'Reedy High School', size: 540, med12: 4.54, sdUp: 0.61, sdLo: 0.78 },
    'lebanon trail': { name: 'Lebanon Trail High School', size: 525, med12: 4.56, sdUp: 0.62, sdLo: 0.77 },
    independence: { name: 'Independence High School', size: 525, med12: 4.57, sdUp: 0.62, sdLo: 0.77 },
    centennial: { name: 'Centennial High School', size: 510, med12: 4.55, sdUp: 0.62, sdLo: 0.78 },
    liberty: { name: 'Liberty High School', size: 505, med12: 4.52, sdUp: 0.61, sdLo: 0.79 },
    heritage: { name: 'Heritage High School', size: 500, med12: 4.47, sdUp: 0.61, sdLo: 0.80 },
    'lone star': { name: 'Lone Star High School', size: 480, med12: 4.41, sdUp: 0.61, sdLo: 0.82 },
    frisco: { name: 'Frisco High School', size: 475, med12: 4.43, sdUp: 0.61, sdLo: 0.81 },
    memorial: { name: 'Memorial High School', size: 470, med12: 4.44, sdUp: 0.61, sdLo: 0.81 },
    emerson: { name: 'Emerson High School', size: 460, med12: 4.48, sdUp: 0.61, sdLo: 0.80 },
    'panther creek': { name: 'Panther Creek High School', size: 340, med12: 4.39, sdUp: 0.60, sdLo: 0.82 },
  };
  const GRADE_SHIFT = {
    9: { dMed: -0.24, sdScale: 0.90 },
    10: { dMed: -0.14, sdScale: 0.94 },
    11: { dMed: -0.05, sdScale: 0.98 },
    12: { dMed: 0.00, sdScale: 1.00 },
  };
  function estimateRank({ gpa, projectedGpa = null, schoolName = 'Frisco ISD High School', grade = 10 } = {}) {
    const numGpa = Number(gpa);
    if (!Number.isFinite(numGpa) || numGpa <= 0) return null;
    const gLvl = [9, 10, 11, 12].includes(Number(grade)) ? Number(grade) : 10;
    const normCamp = String(schoolName || '').toLowerCase()
      .replace(/\b(frisco\s*isd|fisd|high\s*school|hs|mavericks|raccoons|coyotes|knights|titans|redhawks|trail\s*blazers|rangers|lions|warriors|wolverines|panthers)\b/g, ' ')
      .replace(/[^a-z0-9]+/g, ' ').trim();
    let camp = CAMPUS_PROFILES[normCamp] || Object.entries(CAMPUS_PROFILES).find(([k]) => normCamp && (normCamp.includes(k) || k.includes(normCamp)))?.[1];
    if (!camp) camp = { name: schoolName || 'Frisco ISD High School', size: 485, med12: 4.48, sdUp: 0.61, sdLo: 0.80 };
    const sh = GRADE_SHIFT[gLvl] || GRADE_SHIFT[10];
    const med = camp.med12 + sh.dMed, sdUp = camp.sdUp * sh.sdScale, sdLo = camp.sdLo * sh.sdScale;
    const normCdf = z => {
      const sign = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
      const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
      return 0.5 * (1 + sign * erf);
    };
    const quartileOf = p => p <= 10 ? 'Top 10%' : p <= 25 ? '1st Quartile' : p <= 50 ? '2nd Quartile' : p <= 75 ? '3rd Quartile' : '4th Quartile';
    const calcAt = (val, senior = false) => {
      const m = senior ? camp.med12 : med, sUp = senior ? camp.sdUp : sdUp, sLo = senior ? camp.sdLo : sdLo;
      const z = (val - m) / (val >= m ? sUp : sLo);
      const topPct = Math.round(U.clamp((1 - normCdf(z)) * 100, 0.2, 99.5) * 10) / 10;
      const rank = Math.max(1, Math.min(camp.size, Math.round((topPct / 100) * camp.size)));
      return { topPct, rank, quartile: quartileOf(topPct) };
    };
    const cur = calcAt(numGpa, false);
    const projNum = Number(projectedGpa);
    const proj = Number.isFinite(projNum) && projNum > 0 ? calcAt(projNum, gLvl < 12) : null;
    const top10Cutoff = Math.min(5.75, Math.round((med + 1.2816 * sdUp) * 1000) / 1000);
    const seniorTop10Cutoff = Math.min(5.80, Math.round((camp.med12 + 1.2816 * camp.sdUp) * 1000) / 1000);
    return {
      schoolName: camp.name,
      grade: gLvl,
      gpa: U.round(numGpa, 3),
      estimatedRank: cur.rank,
      estimatedClassSize: camp.size,
      topPct: cur.topPct,
      quartileLabel: cur.quartile,
      top10Cutoff,
      seniorTop10Cutoff,
      projectedGpa: proj ? U.round(projNum, 3) : null,
      projectedRank: proj ? proj.rank : null,
      projectedTopPct: proj ? proj.topPct : null,
      projectedQuartile: proj ? proj.quartile : null,
      curve: { med12: camp.med12, sdUp12: camp.sdUp, sdLo12: camp.sdLo, classSize: camp.size },
      hypothetical: true,
    };
  }

  return { TIER_MAX, effectiveTier, weightedPoints, unweightedPoints, entries, calc, averagePass, avgQuarters, inferGradeFromSchedule, detectGrade, buildTrajectory, estimateRank };
})();

/* --------------------------- Gradebook engine --------------------------- */
window.Book = (() => {
  const QUARTERS = (typeof FISD !== 'undefined' && Array.isArray(FISD.GRADING_PERIODS))
    ? FISD.GRADING_PERIODS.map(q => ({ ...q }))
    : [
        { key: 'q1', name: 'Q1', long: 'Quarter 1', start: '2026-08-12', end: '2026-10-08' },
        { key: 'q2', name: 'Q2', long: 'Quarter 2', start: '2026-10-14', end: '2026-12-18' },
        { key: 'q3', name: 'Q3', long: 'Quarter 3', start: '2027-01-05', end: '2027-03-05' },
        { key: 'q4', name: 'Q4', long: 'Quarter 4', start: '2027-03-08', end: '2027-05-14' },
      ];
  const qIndex = q => Number(String(q).slice(1));
  function hasQuarterData(s, q) {
    return (s?.classes || []).some(c => {
      if (!c || c.isWaiver) return false;
      if (c.rc?.[q] != null && c.rc[q] !== '') return true;
      const qd = c.q?.[q];
      return !!(qd && (qd.avg != null || (qd.assignments || []).some(a => a.score != null)));
    });
  }
  function currentQuarter(now = new Date()) {
    const s = Store.s;
    if (s.settings?.currentQuarter) return s.settings.currentQuarter;
    const cal = typeof FISD?.calendarPeriod === 'function' ? FISD.calendarPeriod(now) : null;
    const hacQ = s.hac?.currentQuarter || '';
    if (hacQ) {
      // Never jump ahead to an empty Q3/Q4 before FISD S2 starts (e.g., during Winter Break right after S1 ends!)
      if ((hacQ === 'q3' || hacQ === 'q4') && cal && !cal.s2Started && !hasQuarterData(s, hacQ)) {
        return hasQuarterData(s, 'q2') ? 'q2' : (cal.quarter || 'q2');
      }
      return hacQ;
    }
    if (cal?.quarter) return cal.quarter;
    const t = U.dateKey(now);
    for (let i = QUARTERS.length - 1; i >= 0; i--) if (t >= QUARTERS[i].start) return QUARTERS[i].key;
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
    const toNum = v => (v != null && v !== '' && !isNaN(Number(v))) ? Math.round(Number(v)) : null;
    const official = toNum(cls.rc?.[sem]);
    const actualGrade = official ?? GPA.avgQuarters(qaReal, qbReal);
    const grade = simulated ? GPA.avgQuarters(qa, qb) : actualGrade;
    return {
      a, b,
      qa: toNum(qa),
      qb: toNum(qb),
      qaActual: toNum(qaReal),
      qbActual: toNum(qbReal),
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
  const heroStars = () => '<span class="hero-stars" aria-hidden="true"><i class="st-lg">✦</i><i class="st-sm">✧</i><i class="st-md">✦</i><i class="st-xs">✧</i><i class="st-sm">✦</i></span>';
  const appIcon = (icoKey, tone = 'blue', size = '') => `<span class="ios-ico ios-${tone}${size ? ` ${size}` : ''}" aria-hidden="true">${Ico[icoKey] ? Ico[icoKey]() : ''}</span>`;
  const bar = (pct, color = 'var(--blue)') => `<div class="bar"><div class="bar-fill" style="width:${U.clamp(pct || 0, 0, 100)}%;background:${color}"></div></div>`;
  const empty = (icon, title, sub, btn = '') => `<div class="empty"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${sub}</p>${btn}</div>`;
  function sparkline(values, w = 260, h = 52, color = 'var(--green)') {
    const v = values.filter(x => x != null); if (v.length < 2) return '';
    const min = Math.min(...v) - 0.05, max = Math.max(...v) + 0.05, y = val => h - ((val - min) / (max - min || 1)) * h;
    return `<svg class="spark" viewBox="-2 -4 ${w + 4} ${h + 8}" preserveAspectRatio="none"><polyline points="${v.map((val, i) => `${(i / (v.length - 1)) * w},${y(val)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  return { toast, modal, close, isLocked, confirm: confirmSheet, prompt: promptSheet, ring, activityRings, heroStars, appIcon, bar, empty, sparkline };
})();

/* ------------------- Apple Activity Rings & Quiet Streaks ------------------- */
window.Game = (() => {
  function ensureToday() {
    const r = Store.s.ring, today = U.dateKey();
    if (r.date !== today) Store.s.ring = { date: today, cardsToday: 0, checksToday: 0, closed: false };
    return Store.s.ring;
  }
  function isBreakOrWeekend(isoDate) {
    const dt = U.parseDate(isoDate);
    const dow = dt.getDay();
    if (dow === 0 || dow === 6) return true;
    const cal = window.FISD?.CALENDAR || [];
    return cal.some(ev => ev.type === 'holiday' && isoDate >= ev.date && isoDate <= (ev.end || ev.date));
  }
  function allSkippedWereBreak(lastIso, todayIso) {
    if (!lastIso || lastIso >= todayIso) return false;
    const cur = U.parseDate(lastIso);
    const end = U.parseDate(todayIso);
    let steps = 0;
    while (steps < 30) {
      cur.setDate(cur.getDate() + 1);
      const key = U.dateKey(cur);
      if (key >= todayIso) return steps > 0;
      if (!isBreakOrWeekend(key)) return false;
      steps++;
    }
    return false;
  }
  function syncStats() {
    const s = Store.s, g = s.game, r = ensureToday();
    const xp = Number(g.xp) || 0;
    s.studyStats = {
      xp,
      level: Math.max(1, Math.floor(xp / 100) + 1),
      cardsToday: Number(r.cardsToday) || 0,
      streak: Number(g.streak) || 0,
    };
    return s.studyStats;
  }
  function rings() {
    const s = Store.s, r = ensureToday(), cq = Book.currentQuarter();
    const studyGoal = 15;
    const studyPct = Math.min(100, Math.round(r.cardsToday / studyGoal * 100));
    const rawGrades = s.classes.map(c => Book.quarterGrade(c, cq)).filter(v => v != null && v !== '');
    let strong = 0, totalScore = 0, scoredCount = 0;
    for (const v of rawGrades) {
      const m = window.FISD?.formatGradeMark ? FISD.formatGradeMark(v) : { numeric: Number(v), tone: Number(v) >= 90 ? 'great' : 'good' };
      if (m.tone === 'great') strong++;
      if (m.numeric != null && !isNaN(m.numeric)) { totalScore += m.numeric; scoredCount++; }
      else if (m.tone !== 'neutral') {
        totalScore += m.tone === 'great' ? 97 : m.tone === 'good' ? 88 : m.tone === 'warn' ? 76 : 62;
        scoredCount++;
      }
    }
    const standPct = scoredCount ? Math.round(totalScore / scoredCount) : 0;
    const lvl = window.FISD?.getSchoolLevel ? FISD.getSchoolLevel(s.student?.grade ?? s.profile?.grade, s.student?.campus || s.profile?.schoolName, s.settings?.schoolLevelOverride) : 'high';
    const movePct = Math.min(100, Math.round(((r.cardsToday > 0 ? 40 : 0) + (r.checksToday > 0 ? 35 : 0) + (s.game.lastActive === U.dateKey() ? 25 : 0))));
    return {
      study: { pct: studyPct, label: `${r.cardsToday}/${studyGoal} cards` },
      standing: { pct: standPct, label: scoredCount ? `${strong}/${scoredCount} ${lvl === 'elementary' ? 'top marks' : 'A’s'}` : 'No grades yet' },
      move: { pct: movePct, label: `${s.game.streak || 0}-day streak` },
    };
  }
  function markActive() {
    const g = Store.s.game, today = U.dateKey();
    g.activity[today] = (g.activity[today] || 0) + 1;
    if (g.lastActive === today) { syncStats(); return; }
    const gap = g.lastActive ? U.daysBetween(U.parseDate(g.lastActive), new Date()) : null;
    if (gap === 1 || (gap > 1 && allSkippedWereBreak(g.lastActive, today))) g.streak++;
    else if (gap === 2 && g.freezes > 0) { g.freezes--; g.streak++; UI.toast('Streak Freeze kept your streak alive.', 'info'); }
    else g.streak = 1;
    g.lastActive = today;
    if (g.streak % 7 === 0 && g.freezes < 2) g.freezes++;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
    syncStats();
  }
  function logCard(n = 1) {
    const r = ensureToday(); r.cardsToday += n;
    markActive();
    if (!r.closed && r.cardsToday >= 15) {
      r.closed = true; Store.s.game.stats.ringsClosed++; SFX.ring();
      window.FX?.confetti?.({ count: 44 });
      UI.toast('Study Ring closed for today.', 'success', 3800);
    }
    syncStats();
    Store.save();
  }
  function logCheck() { ensureToday().checksToday++; markActive(); Store.save(); }
  function addXP(n) { Store.s.game.xp += n; syncStats(); Store.save(); App?.updateChrome?.(); }
  const LINES = [
    'Take it one class at a time today.',
    'Ten quiet minutes of review goes further than a midnight cram.',
    'You’ve got this — small wins add up fast.',
    'Check what’s due, close a ring, and enjoy the rest of your day.',
    'A calm plan beats last-minute stress every time.',
    'Every quarter adds another brick to your transcript.',
  ];
  function dailyLine(todayKey, activeBreak) {
    if (activeBreak) return 'Enjoy the break — your classes and progress will be right here when you’re back.';
    return LINES[U.hashStr(todayKey) % LINES.length];
  }
  return { rings, markActive, logCard, logCheck, addXP, syncStats, LINES, dailyLine };
})();

/* ------------------- Zero-Lag 120fps Liquid Glass Scrubbing & Entry Engine -------------------
   - ZERO global pointermove layout reflows (no getBoundingClientRect per mouse pixel!)
   - ZERO dynamic hover/tap DOM node thrashing
   - Sliding Elastic Glass Lens (.lg-lens) + 120fps cached-geometry scrubbing on #tabbar & .segmented
   - Wizard star bursts (.apple-burst) + Apple Fitness ring draw-in & chart draw-in
   ------------------------------------------------------------------------------------------- */
window.LiquidGlass = (() => {
  const SCRUB_CONTAINERS = '#tabbar, .segmented';
  const SCRUB_ITEMS = ':scope > a:not([hidden]):not(.disabled), :scope > button:not(:disabled):not([hidden])';
  let initialized = false;
  let scrub = null, suppressClickUntil = 0, activatingScrub = false;
  const segCache = new Map();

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
    if (instant) lens.classList.add('no-anim');
    lens.style.opacity = '1';
    if (lens.dataset.w !== String(w)) { lens.style.width = `${w}px`; lens.dataset.w = String(w); }
    if (lens.dataset.h !== String(h)) { lens.style.height = `${h}px`; lens.dataset.h = String(h); }
    lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    lens.dataset.x = String(x);
    if (cacheKey) segCache.set(cacheKey, { x, y, w, h, scrubbed: false });
    if (instant) { requestAnimationFrame(() => lens.classList.remove('no-anim')); }
    else if (wasScrubbed || (!isNaN(prevX) && Math.abs(prevX - x) > 1.5)) {
      lens.classList.remove('no-anim');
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
        lens.dataset.w = String(seed.offsetWidth);
        lens.dataset.h = String(seed.offsetHeight);
        lens.style.transform = `translate3d(${seed.offsetLeft}px, ${seed.offsetTop}px, 0)`;
        lens.dataset.x = String(seed.offsetLeft);
      }
      lens.style.opacity = '1';
      requestAnimationFrame(() => lens.classList.remove('no-anim'));
    }
    return lens;
  }

  function measureScrubGeometry(container) {
    const items = scrubItems(container);
    if (!items.length) return null;
    const rect = container.getBoundingClientRect();
    if (!rect.width) return null;
    const boxes = items.map(el => ({
      el,
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      cx: el.offsetLeft + el.offsetWidth / 2,
    }));
    const first = boxes[0], last = boxes[boxes.length - 1];
    return {
      boxes,
      rectLeft: rect.left + (container.clientLeft || 0),
      scrollLeft: container.scrollLeft || 0,
      minX: first.x,
      maxRight: last.x + last.w,
    };
  }

  function pickScrubBox(boxes, localX) {
    for (const b of boxes) {
      if (localX >= b.x && localX <= b.x + b.w) return b;
    }
    let best = boxes[0], bestDist = Infinity;
    for (const b of boxes) {
      const dist = Math.abs(b.cx - localX);
      if (dist < bestDist) { bestDist = dist; best = b; }
    }
    return best;
  }

  function scrubFrame() {
    if (!scrub || !scrub.active || !scrub.container.isConnected) { if (scrub) scrub.raf = 0; return; }
    const s = scrub;
    const dx = s.targetX - s.curX;
    s.curX = Math.abs(dx) < 0.25 ? s.targetX : s.curX + dx * 0.42;
    s.lens.style.transform = `translate3d(${s.curX.toFixed(1)}px, ${s.curY}px, 0) scale(1.05)`;
    s.lens.dataset.x = String(s.curX);
    s.lens.dataset.scrubbed = '1';
    if (Math.abs(s.targetX - s.curX) >= 0.25) {
      s.raf = requestAnimationFrame(scrubFrame);
    } else {
      s.raf = 0;
    }
  }

  function updateScrub(clientX) {
    if (!scrub || !scrub.container.isConnected || !scrub.geo) return;
    const s = scrub, geo = s.geo;
    const localX = (clientX - geo.rectLeft) + geo.scrollLeft;
    const box = pickScrubBox(geo.boxes, localX);
    if (s.target !== box.el) {
      if (s.target) s.target.classList.remove('lg-scrub-over');
      s.target = box.el;
      s.target.classList.add('lg-scrub-over');
      if (s.lens.dataset.w !== String(box.w)) { s.lens.style.width = `${box.w}px`; s.lens.dataset.w = String(box.w); }
      if (s.lens.dataset.h !== String(box.h)) { s.lens.style.height = `${box.h}px`; s.lens.dataset.h = String(box.h); }
      s.curY = box.y;
    }
    const maxX = Math.max(geo.minX, geo.maxRight - box.w);
    s.targetX = U.clamp(localX - box.w / 2, geo.minX, maxX);
    if (!s.raf) s.raf = requestAnimationFrame(scrubFrame);
  }

  function endScrub(commit) {
    if (!scrub) return;
    const { container, pointerId, active, target, raf: sRaf } = scrub;
    if (sRaf) cancelAnimationFrame(sRaf);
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

    // Prevent native HTML link-drag inside #tabbar / .segmented so mouse & touch scrubbing works directly on tabs
    document.addEventListener('dragstart', e => {
      if (e.target?.closest?.(SCRUB_CONTAINERS)) e.preventDefault();
    });

    // Suppress accidental native click immediately following a horizontal scrub gesture
    document.addEventListener('click', e => {
      if (activatingScrub) return;
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickUntil = 0;
      }
    }, true);

    // iOS 26 120fps Press-and-Drag Liquid Glass Scrubbing on #tabbar & .segmented (Zero layout reflow per frame!)
    document.addEventListener('pointerdown', e => {
      suppressClickUntil = 0;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const container = e.target?.closest?.(SCRUB_CONTAINERS);
      if (!container) return;
      const items = scrubItems(container);
      if (!items.length) return;
      scrub = { container, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, active: false, target: null, geo: null, lens: null, curX: 0, curY: 0, targetX: 0, raf: 0 };
    }, { passive: true });

    document.addEventListener('pointermove', e => {
      if (!scrub || e.pointerId !== scrub.pointerId) return;
      if (!scrub.container.isConnected) { if (scrub.raf) cancelAnimationFrame(scrub.raf); scrub = null; return; }
      const dx = e.clientX - scrub.startX, dy = e.clientY - scrub.startY;
      if (!scrub.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.3) { scrub = null; return; }
        if (Math.abs(dx) <= 5) return;
        const geo = measureScrubGeometry(scrub.container);
        if (!geo) { scrub = null; return; }
        const lens = ensureScrubLens(scrub.container, geo.boxes[0].el);
        const startBox = pickScrubBox(geo.boxes, (scrub.startX - geo.rectLeft) + geo.scrollLeft);
        scrub.active = true;
        scrub.geo = geo;
        scrub.lens = lens;
        scrub.curX = Number(lens.dataset.x);
        if (isNaN(scrub.curX)) scrub.curX = startBox.x;
        scrub.curY = startBox.y;
        scrub.targetX = scrub.curX;
        lens.style.opacity = '1';
        scrub.container.classList.add('lg-scrubbing');
        try { scrub.container.setPointerCapture?.(e.pointerId); } catch { }
      }
      updateScrub(e.clientX);
      castDust(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('pointerup', e => {
      if (scrub && e.pointerId === scrub.pointerId) endScrub(true);
    }, { passive: true });

    document.addEventListener('pointercancel', e => {
      if (scrub && e.pointerId === scrub.pointerId) endScrub(false);
    }, { passive: true });

    addEventListener('blur', () => { if (scrub) endScrub(false); }, { passive: true });
    addEventListener('resize', () => syncLenses(true), { passive: true });

    // Zero-reflow Magic Wand Tap Sparkles on interactive controls (capture phase so DOM swaps never drop it!)
    const SPARK_SEL = '.btn-primary, .btn-secondary, .demo-chip, .segmented button, .tabbar a, .nav a, .grade-row, .list-row, .folder-card, .metric, .quick-tile, .icon-btn, .pill-btn, .avatar-btn, summary, .c-day:not(.empty), .check-circle, .mc-opt, [data-magic]';
    document.addEventListener('click', e => {
      if (e.clientX === 0 && e.clientY === 0) return;
      const hit = e.target?.closest?.(SPARK_SEL);
      if (hit && !hit.disabled) {
        const big = hit.classList.contains('btn-primary') || hit.classList.contains('quick-tile');
        castSparkle(e.clientX, e.clientY, big ? 9 : 6);
      }
    }, { capture: true, passive: true });
  }

  let lastDustAt = -999;
  function castDust(cx, cy) {
    if (typeof document === 'undefined' || !document.body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const now = performance.now();
    if (now - lastDustAt < 55) return;
    lastDustAt = now;
    const el = document.createElement('i');
    el.className = 'wand-dust';
    el.setAttribute('aria-hidden', 'true');
    const cols = ['#0a84ff', '#9e8cff', '#64d2ff', '#eaf4ff'];
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.color = cols[Math.floor(Math.random() * cols.length)];
    el.textContent = Math.random() > 0.4 ? '✦' : '✧';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 440);
  }

  function castSparkle(cx, cy, count = 7) {
    if (typeof document === 'undefined' || !document.body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = document.createElement('div');
    host.className = 'wand-burst';
    host.setAttribute('aria-hidden', 'true');
    host.style.left = `${cx}px`;
    host.style.top = `${cy}px`;
    const cols = ['#0a84ff', '#9e8cff', '#64d2ff', '#eaf4ff', '#c4b5fd', '#30d158', '#f6c453'];
    const glyphs = ['✦', '✧', '✦', '⋆', '✦', '✧', '✦', '⋆', '✦'];
    let html = '';
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
      const dist = 22 + Math.random() * 24;
      const dx = (Math.cos(ang) * dist).toFixed(1);
      const dy = (Math.sin(ang) * dist - 7).toFixed(1);
      html += `<i style="--dx:${dx}px;--dy:${dy}px;--c:${cols[i % cols.length]};animation-delay:${i * 15}ms">${glyphs[i % glyphs.length]}</i>`;
    }
    host.innerHTML = html;
    document.body.appendChild(host);
    setTimeout(() => host.remove(), 620);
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
    const cols = ['#0a84ff', '#8b78ff', '#64d2ff', '#f5f9ff', '#30d158', '#c4b5fd'];
    const dirs = [[-30, -24], [28, -26], [-36, 6], [34, 8], [-18, 28], [22, 26], [0, -36], [-24, -32]];
    host.innerHTML = dirs.map(([dx, dy], i) => `<i style="--dx:${dx}px;--dy:${dy}px;--c:${cols[i % cols.length]};animation-delay:${i * 18}ms">✦</i>`).join('');
    document.body.appendChild(host);
    setTimeout(() => host.remove(), 700);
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
    // Animate SVG GPA trajectory lines drawing cleanly on view load
    root.querySelectorAll('.gpa-draw-path').forEach((pathEl, idx) => {
      if (typeof pathEl.getTotalLength !== 'function') return;
      try {
        const len = pathEl.getTotalLength();
        if (!len || !Number.isFinite(len)) return;
        const isDashed = pathEl.classList.contains('is-projected');
        if (isDashed) {
          pathEl.style.opacity = '0';
          requestAnimationFrame(() => requestAnimationFrame(() => {
            pathEl.style.transition = 'opacity 0.55s ease 0.28s';
            pathEl.style.opacity = '1';
          }));
        } else {
          pathEl.style.transition = 'none';
          pathEl.style.strokeDasharray = `${len}`;
          pathEl.style.strokeDashoffset = `${len}`;
          requestAnimationFrame(() => requestAnimationFrame(() => {
            pathEl.style.transition = `stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 120}ms`;
            pathEl.style.strokeDashoffset = '0';
          }));
        }
      } catch { }
    });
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

  return { init, snapshotLenses, syncLenses, positionLens, castDust, castSparkle, sparkle, animateEntry };
})();

/* ------------------- Dynamic Seasonal / Holiday Theme Engine ------------------- */
window.Theme = (() => {
  let renderedSeasonKey = '';

  function isDark() {
    if (typeof document === 'undefined') return true;
    return document.documentElement?.dataset?.theme === 'dark';
  }

  function getSeason(date = new Date(), overrideId) {
    const ov = overrideId !== undefined ? overrideId : (Store.s?.settings?.seasonOverride || 'auto');
    if (typeof window.getActiveSeason === 'function') return window.getActiveSeason(date, ov);
    return {
      id: 'classic', name: 'DeetWiz Signature', shortName: 'Signature', badge: 'Signature', icon: '✦',
      flareA: '#0A84FF', flareB: '#5E5CE6', flareC: '#F5F9FF',
      glow1: 'rgba(10, 132, 255, 0.22)', glow2: 'rgba(94, 92, 230, 0.16)',
      glowLight1: 'rgba(10, 132, 255, 0.16)', glowLight2: 'rgba(94, 92, 230, 0.12)',
      particleKind: 'none', particleCount: 0,
    };
  }

  function applyAppearance() {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const a = Store.s?.profile?.appearance || 'auto';
    const sysDark = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)').matches : true;
    const dark = a === 'dark' || (a === 'auto' && sysDark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const hr = new Date().getHours();
    document.documentElement.dataset.tod = hr >= 5 && hr < 12 ? 'morning' : hr >= 12 && hr < 17 ? 'afternoon' : hr >= 17 && hr < 21 ? 'evening' : 'night';
    const col = dark ? '#060811' : '#f2f6fc';
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', col));
  }

  function renderParticles(season) {
    if (typeof document === 'undefined' || !document.body) return;
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let layer = document.getElementById('seasonLayer');
    if (!layer && document.body) {
      layer = document.createElement('div');
      layer.id = 'seasonLayer';
      layer.className = 'season-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.prepend(layer);
    }
    if (!layer) return;
    const count = (reduced || !season || season.id === 'classic' || season.particleKind === 'none')
      ? 0
      : U.clamp(Number(season.particleCount) || 10, 8, 14);
    const key = `${season?.id || 'classic'}:${count}:${reduced ? 'r' : 'm'}`;
    if (key === renderedSeasonKey && layer.childElementCount === count) return;
    renderedSeasonKey = key;
    if (!count) {
      layer.innerHTML = '';
      layer.dataset.kind = 'none';
      return;
    }
    const kind = season.particleKind || 'spark';
    layer.dataset.kind = kind;
    const colors = [season.flareA || '#0A84FF', season.flareB || '#5E5CE6', season.flareC || '#F5F9FF'];
    let html = '';
    for (let i = 0; i < count; i++) {
      const left = ((i * 8.4 + ((i * 19) % 7) + 3) % 94).toFixed(1);
      const dur = (13 + (i % 5) * 3.4).toFixed(1);
      const delay = (-((i * 2.7) % 16)).toFixed(1);
      const scale = (0.72 + (i % 4) * 0.22).toFixed(2);
      const drift = (((i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 10))).toFixed(0);
      const col = colors[i % colors.length];
      html += `<span class="season-particle sp-${kind}" style="--x:${left}%;--dur:${dur}s;--delay:${delay}s;--s:${scale};--drift:${drift}px;--c:${col}"></span>`;
    }
    layer.innerHTML = html;
  }

  function applySeason(overrideId) {
    const season = getSeason(new Date(), overrideId);
    if (typeof document === 'undefined' || !document.documentElement) return season;
    const root = document.documentElement;
    root.dataset.season = season.id;
    const dark = isDark();
    // Seasons no longer recolor the whole app: the OG DeetWiz blue stays everywhere and the
    // occasion only appears as a subtle edge detail on the Today hero card (see edgeHtml).
    void dark;
    if (root.style && typeof root.style.removeProperty === 'function') {
      ['--flare-a', '--flare-b', '--flare-c', '--season-glow-1', '--season-glow-2'].forEach(p => root.style.removeProperty(p));
    }
    if (typeof document.getElementById === 'function') document.getElementById('seasonLayer')?.remove();
    renderedSeasonKey = '';
    if (typeof document.querySelectorAll === 'function') {
      document.querySelectorAll('.season-edge').forEach(el => { el.outerHTML = edgeHtml(season); });
    }
    return season;
  }

  /** Tiny Antigravity-style seasonal detail that sits on the top edge of the Today hero card only */
  function edgeHtml(season = getSeason()) {
    if (!season || season.id === 'classic' || season.particleKind === 'none') return '';
    const kind = season.particleKind || 'spark';
    const bits = Array.from({ length: 9 }, (_, i) => `<i style="--i:${i};--x:${(5 + i * 11 + (i % 3) * 2).toFixed(1)}%"></i>`).join('');
    return `<span class="season-edge se-${season.id} se-k-${kind}" aria-hidden="true">${kind === 'snow' ? '<span class="se-cap"></span>' : ''}${bits}</span>`;
  }

  function applyAll() {
    applyAppearance();
    return applySeason();
  }

  return { getSeason, applyAppearance, applySeason, applyAll, edgeHtml };
})();

/* ------------------- Playful Micro-Celebrations (60fps Canvas FX) ------------------- */
window.FX = (() => {
  function reducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function confetti(opts = {}) {
    if (typeof document === 'undefined' || !document.body || reducedMotion()) return;
    const season = window.Theme?.getSeason?.();
    const palette = opts.colors || [
      season?.flareA || '#0A84FF',
      '#38BDF8',
      '#30D158',
      '#5E5CE6',
      '#FF9F0A',
      '#FF5C8D',
    ];
    const count = U.clamp(Number(opts.count) || 44, 12, 90);
    const duration = U.clamp(Number(opts.duration) || 1350, 500, 2600);
    const ox = (opts.originX != null ? Number(opts.originX) : 0.5) * innerWidth;
    const oy = (opts.originY != null ? Number(opts.originY) : 0.34) * innerHeight;
    const spreadRad = ((Number(opts.spread) || 76) * Math.PI) / 180;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(innerHeight * dpr));
    const ctx2d = canvas.getContext && canvas.getContext('2d');
    if (!ctx2d) return;
    ctx2d.scale(dpr, dpr);
    document.body.appendChild(canvas);

    const pieces = Array.from({ length: count }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * spreadRad * 2.1;
      const speed = 4.6 + Math.random() * 6.4;
      return {
        x: ox + (Math.random() - 0.5) * 28,
        y: oy + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        g: 0.24 + Math.random() * 0.12,
        drag: 0.985,
        w: 5 + Math.random() * 5,
        h: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.24,
        shape: i % 3, // 0: rect, 1: circle, 2: diamond
        color: palette[i % palette.length],
      };
    });

    const t0 = performance.now();
    const frame = now => {
      const elapsed = now - t0;
      const p = elapsed / duration;
      if (p >= 1 || !canvas.isConnected) { canvas.remove(); return; }
      ctx2d.clearRect(0, 0, innerWidth, innerHeight);
      const alpha = p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28);
      ctx2d.globalAlpha = alpha;
      for (const q of pieces) {
        q.vx *= q.drag;
        q.vy = q.vy * q.drag + q.g;
        q.x += q.vx;
        q.y += q.vy;
        q.rot += q.vr;
        ctx2d.save();
        ctx2d.translate(q.x, q.y);
        ctx2d.rotate(q.rot);
        ctx2d.fillStyle = q.color;
        if (q.shape === 1) {
          ctx2d.beginPath();
          ctx2d.arc(0, 0, q.w * 0.45, 0, Math.PI * 2);
          ctx2d.fill();
        } else if (q.shape === 2) {
          ctx2d.beginPath();
          ctx2d.moveTo(0, -q.h * 0.6);
          ctx2d.lineTo(q.w * 0.55, 0);
          ctx2d.lineTo(0, q.h * 0.6);
          ctx2d.lineTo(-q.w * 0.55, 0);
          ctx2d.closePath();
          ctx2d.fill();
        } else {
          ctx2d.fillRect(-q.w / 2, -q.h / 2, q.w, q.h);
        }
        ctx2d.restore();
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function pop(el) {
    if (!el || typeof el.classList === 'undefined' || reducedMotion()) return;
    el.classList.remove('fx-pop');
    void el.offsetWidth;
    el.classList.add('fx-pop');
    setTimeout(() => { if (el.isConnected) el.classList.remove('fx-pop'); }, 420);
  }

  return { confetti, pop };
})();

/* ------------------- Background PWA Study Job Sync (BgStudy) ------------------- */
window.BgStudy = (() => {
  const LS_PREFIX = 'deetwiz-bg-study-job:';
  const MAX_AGE_MS = 24 * 3600 * 1000;
  let pollTimer = null, lastCompleted = null, listenersBound = false;
  const subs = new Set();

  const acctKey = () => `${LS_PREFIX}${Store.s?.auth?.accountId || 'guest'}`;

  function saveMirror(job) {
    try {
      if (typeof localStorage === 'undefined') return;
      if (job) localStorage.setItem(acctKey(), JSON.stringify(job));
      else localStorage.removeItem(acctKey());
    } catch { }
  }

  function loadMirror() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(acctKey());
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.jobId && Date.now() - (parsed.startedAt || parsed.updatedAt || 0) < MAX_AGE_MS) {
        return parsed;
      }
      localStorage.removeItem(acctKey());
    } catch { }
    return null;
  }

  function emit(detail) {
    for (const fn of subs) { try { fn(detail); } catch { } }
    try {
      if (typeof window !== 'undefined' && typeof CustomEvent === 'function' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('deetwiz:study-job', { detail }));
      }
    } catch { }
    window.App?.syncBgJobPill?.();
  }

  function registerSwSync() {
    try {
      if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
      navigator.serviceWorker.ready.then(reg => {
        if (reg && reg.sync && typeof reg.sync.register === 'function') {
          reg.sync.register('deetwiz-bg-sync').catch(() => {});
        }
      }).catch(() => {});
    } catch { }
  }

  function getJob() {
    let j = Store.s?.activeStudyJob || null;
    if (!j) {
      j = loadMirror();
      if (j && Store.s) Store.s.activeStudyJob = j;
    }
    if (j && Date.now() - (j.startedAt || j.updatedAt || 0) > MAX_AGE_MS) {
      clearJob();
      return null;
    }
    return j;
  }

  function setJob(job, eventName = 'progress') {
    if (Store.s) Store.s.activeStudyJob = job ? { ...job, updatedAt: Date.now() } : null;
    saveMirror(Store.s?.activeStudyJob || null);
    if (Store.s && !Store.isDemo()) Store.save();
    if (job && job.status === 'running') registerSwSync();
    emit({ job: Store.s?.activeStudyJob || null, event: eventName });
    return Store.s?.activeStudyJob || null;
  }

  function stopPoll() {
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
  }

  function clearJob() {
    stopPoll();
    if (Store.s) Store.s.activeStudyJob = null;
    saveMirror(null);
    if (Store.s && !Store.isDemo()) Store.save();
    emit({ job: null, event: 'clear' });
  }

  function resolveFolder(pack, jobInfo) {
    const s = Store.s;
    if (jobInfo.folderId) {
      const existing = (s.folders || []).find(f => f.id === jobInfo.folderId);
      if (existing) return existing;
    }
    if (window.Views?.study?.autoMatchFolder) {
      return window.Views.study.autoMatchFolder(pack, [jobInfo.label, jobInfo.sourceMeta?.label, jobInfo.sourceSample].filter(Boolean).join(' '));
    }
    if (window.App?.ensureFolder) return window.App.ensureFolder('other');
    if (s.folders?.length) return s.folders[0];
    const fallback = { id: U.uid(), key: 'other', name: 'Other', color: '#8e8e93' };
    s.folders.push(fallback);
    return fallback;
  }

  function absorbCompletedPack(pack, jobInfo) {
    const s = Store.s;
    const packId = jobInfo.packId || pack.id || U.uid();
    let existing = (s.packs || []).find(p => p.id === packId);
    const folder = resolveFolder(pack, jobInfo);
    if (!existing) {
      existing = {
        id: packId,
        folderId: folder.id,
        title: pack.title || jobInfo.title || jobInfo.label || 'Study Pack',
        summary: pack.summary || '',
        keyPoints: pack.keyPoints || [],
        conceptMap: pack.conceptMap || null,
        source: jobInfo.sourceMeta || { type: 'text', label: jobInfo.label || 'Notes' },
        created: Date.now(),
        updatedAt: Date.now(),
        cards: (pack.cards || []).map((c, idx) => ({
          id: c.id || `${packId}_c${idx}`,
          front: c.front,
          back: c.back,
          tier: c.tier || null,
          visual: c.visual || null,
        })),
        questions: (pack.questions || []).map(q => ({
          ...q,
          whyRight: q.whyRight || q.explain || '',
          explain: q.explain || q.whyRight || '',
          whyWrong: Array.isArray(q.whyWrong) ? q.whyWrong : (Array.isArray(q.wrongReasons) ? q.wrongReasons : []),
          wrongReasons: Array.isArray(q.wrongReasons) ? q.wrongReasons : (Array.isArray(q.whyWrong) ? q.whyWrong : []),
          sourceRef: q.sourceRef || q.sourceQuote || '',
          sourceQuote: q.sourceQuote || q.sourceRef || '',
          visual: q.visual || null,
        })),
      };
      s.packs.push(existing);
      s.game.stats.packs = (s.game.stats.packs || 0) + 1;
    } else if (!jobInfo.folderId && folder && existing.folderId !== folder.id) {
      existing.folderId = folder.id;
      existing.updatedAt = Date.now();
    }
    Game.markActive();
    Game.addXP(25);
    SFX.ring();
    FX.confetti({ count: 52 });
    Store.saveNow();

    lastCompleted = { packId: existing.id, title: existing.title, folderName: folder.name, cardCount: existing.cards.length, at: Date.now() };
    Notif.push({
      key: `pack-ready:${existing.id}`,
      kind: 'study',
      title: `Study Pack Ready · ${existing.title}`,
      body: `${existing.cards.length} cards saved in ${folder.name}. Tap to jump right in.`,
      route: `#/study/pack/${existing.id}`,
      os: true,
    });
    return existing;
  }

  async function fetchJobStatus(jobId) {
    if (typeof fetch !== 'function') return { status: 0, data: {} };
    try {
      const r = await fetch(`/api/study/job/status?id=${encodeURIComponent(jobId)}`, { method: 'GET', cache: 'no-store' });
      if (r.status === 405 || r.status === 400) {
        const pr = await fetch('/api/study/job/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId }),
        });
        return { status: pr.status, data: await pr.json().catch(() => ({})) };
      }
      return { status: r.status, data: await r.json().catch(() => ({})) };
    } catch {
      const pr = await fetch('/api/study/job/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId }),
      });
      return { status: pr.status, data: await pr.json().catch(() => ({})) };
    }
  }

  async function pollOnce() {
    const cur = getJob();
    if (!cur || cur.status !== 'running') { stopPoll(); return null; }
    stopPoll();
    try {
      const { status: httpStatus, data: d } = await fetchJobStatus(cur.jobId);
      const latest = getJob();
      if (!latest || latest.jobId !== cur.jobId) return null;

      if (httpStatus === 404) {
        // Job expired or server restarted — check if it already saved to cloud!
        const packId = cur.packId;
        clearJob();
        const pulled = await Store.pullCloud();
        const found = (Store.s?.packs || []).find(p => p.id === packId);
        if (found) {
          lastCompleted = { packId: found.id, title: found.title, cardCount: found.cards?.length || 0, at: Date.now() };
          FX.confetti({ count: 44 });
          SFX.ring();
          UI.toast(`“${U.esc(found.title)}” finished in the background!`, 'success', 4200);
          emit({ job: null, event: 'done', pack: found, packId: found.id });
        } else if (pulled) {
          window.App?.refresh?.();
        }
        return null;
      }

      if (d.status === 'running') {
        const nextPct = Math.max(Number(latest.progress) || 5, Math.min(99, Number(d.progress) || Math.min(94, Math.round(12 + ((Date.now() - (latest.startedAt || Date.now())) / 1000) * 6))));
        const updated = setJob({
          ...latest,
          status: 'running',
          progress: nextPct,
          stage: d.stage || latest.stage,
          etaSec: d.etaSec != null ? Number(d.etaSec) : latest.etaSec,
          title: d.title || latest.title,
        }, 'progress');
        const delay = (typeof document !== 'undefined' && document.visibilityState === 'visible') ? 1000 : 3200;
        pollTimer = setTimeout(pollOnce, delay);
        return updated;
      }

      if (d.status === 'done' && d.pack) {
        const fin = { ...latest, packId: d.packId || latest.packId, title: d.title || d.pack.title || latest.title };
        stopPoll();
        if (Store.s) Store.s.activeStudyJob = null;
        saveMirror(null);
        const saved = absorbCompletedPack(d.pack, fin);
        emit({ job: null, event: 'done', pack: saved, packId: saved.id });
        return saved;
      }

      if (d.status === 'error' || d.status === 'cancelled') {
        const errMsg = d.error || 'Generation cancelled.';
        const ev = d.status;
        stopPoll();
        if (Store.s) Store.s.activeStudyJob = null;
        saveMirror(null);
        if (Store.s && !Store.isDemo()) Store.save();
        emit({ job: { ...latest, status: ev, error: errMsg }, event: ev, error: errMsg });
        if (ev === 'error') UI.toast(U.esc(errMsg), 'error', 4200);
        return null;
      }

      pollTimer = setTimeout(pollOnce, 1600);
      return latest;
    } catch {
      if (getJob()?.status === 'running') pollTimer = setTimeout(pollOnce, 2200);
      return getJob();
    }
  }

  async function start(body, meta = {}) {
    bindLifecycle();
    const payload = {
      ...body,
      token: Store.s?.auth?.token || null,
      folderId: meta.folderId || '',
      folderName: meta.folderName || '',
      sourceMeta: meta.sourceMeta || null,
      label: meta.label || 'Study Pack',
    };
    const res = window.App?.api
      ? await window.App.api('/api/study/jobs', payload)
      : await fetch('/api/study/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(r => r.json());
    lastCompleted = null;
    const job = setJob({
      jobId: res.jobId || res.id,
      packId: res.packId,
      status: 'running',
      progress: Number(res.progress) || 5,
      stage: res.stage || 'Queued…',
      etaSec: res.etaSec != null ? Number(res.etaSec) : 10,
      title: res.title || meta.label || 'Study Pack',
      label: meta.label || res.title || 'Study Pack',
      folderId: meta.folderId || '',
      folderName: meta.folderName || '',
      sourceMeta: meta.sourceMeta || null,
      sourceSample: String(meta.sourceSample || '').slice(0, 600),
      startedAt: res.startedAt || Date.now(),
      updatedAt: Date.now(),
    }, 'start');
    pollOnce();
    return job;
  }

  async function cancel() {
    const cur = getJob();
    if (!cur) return;
    const jid = cur.jobId;
    clearJob();
    emit({ job: null, event: 'cancelled' });
    if (typeof fetch === 'function') {
      fetch('/api/study/job/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: jid }),
      }).catch(() => {});
    }
  }

  function bindLifecycle() {
    if (listenersBound || typeof document === 'undefined') return;
    listenersBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') resume();
    });
    if (typeof addEventListener === 'function') {
      addEventListener('online', () => resume());
    }
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', e => {
        if (e.data?.type === 'deetwiz-bg-sync') resume();
      });
    }
  }

  function resume() {
    bindLifecycle();
    const cur = getJob();
    if (cur && cur.status === 'running') {
      emit({ job: cur, event: 'progress' });
      pollOnce();
    } else {
      window.App?.syncBgJobPill?.();
    }
    return cur;
  }

  function onUpdate(fn) {
    if (typeof fn !== 'function') return () => {};
    subs.add(fn);
    return () => subs.delete(fn);
  }

  const isRunning = () => getJob()?.status === 'running';
  const getLastCompleted = () => lastCompleted;
  const clearLastCompleted = () => { lastCompleted = null; window.App?.syncBgJobPill?.(); };

  return { start, pollOnce, resume, cancel, getJob, setJob, clearJob, isRunning, getLastCompleted, clearLastCompleted, onUpdate };
})();

// Apply active seasonal CSS variables & particles as soon as DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { try { window.Theme?.applySeason?.(); } catch { } });
  } else {
    try { window.Theme?.applySeason?.(); } catch { }
  }
}
