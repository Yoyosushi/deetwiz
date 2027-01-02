/* =========================================================================
   DeetWiz v14.18 — core: SF-style icons, utilities, Multi-Account Cloud Store
   (K-12 Elementary/Middle/High + STAAR/EOC + Study Stats), Seasonal Theme
   Engine, FX Micro-Celebrations, Background PWA Study Sync (BgStudy),
   FISD GPA engine, Gradebook (with one-time unseen deltas), Notifications,
   SRS, Apple Activity Rings, UI, iOS 26 Press-and-Drag Liquid Glass Scrubbing
   ========================================================================= */

/* DeetWiz™ — Copyright © 2026 Tejas. All Rights Reserved. Proprietary software. */
window.DEETWIZ_VERSION = 'v15.7';
if (typeof console !== 'undefined' && typeof document !== 'undefined' && typeof location !== 'undefined' && location.protocol !== 'file:') {
  try {
    console.log(
      '%cDeetWiz™ · © 2026 Tejas · All Rights Reserved',
      'font-size:15px;font-weight:800;color:#0066FF;',
      '\nProprietary software. Unauthorized copying, cloning, scraping, or redistribution of DeetWiz™ code, UI, or brand assets is strictly prohibited.'
    );
  } catch { }
}

/* Crisp Apple SF-Symbol-inspired SVG icons (solid filled nav glyphs + clean balanced chrome) */
window.Ico = (() => {
  const s = (d, fill = false) => `<svg class="ico" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const f = d => `<svg class="ico ico-fill" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">${d}</svg>`;
  return {
    // Solid Apple SF-Symbol navigation icons (App Store / iOS 26 dock craftsmanship)
    home: () => f('<path d="M11.26 2.84a1.2 1.2 0 0 1 1.48 0l8.6 6.84a1 1 0 0 1-.62 1.78H19.5V19a2.5 2.5 0 0 1-2.5 2.5h-2.5a.75.75 0 0 1-.75-.75V15.5a1.75 1.75 0 0 0-3.5 0v5.25a.75.75 0 0 1-.75.75H7A2.5 2.5 0 0 1 4.5 19v-7.54H3.28a1 1 0 0 1-.62-1.78l8.6-6.84Z"/>'),
    grades: () => f('<rect x="3" y="12.5" width="4.6" height="8.5" rx="1.6"/><rect x="9.7" y="7.5" width="4.6" height="13.5" rx="1.6"/><rect x="16.4" y="3" width="4.6" height="18" rx="1.6"/>'),
    gpa: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5ZM12 5.25a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5Zm0 2.5a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 0 0 0-8.5Zm0 2.15a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Z"/>'),
    study: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M6.75 2.5A2.75 2.75 0 0 0 4 5.25v13.5A2.75 2.75 0 0 0 6.75 21.5H19a1 1 0 0 0 1-1v-17a1 1 0 0 0-1-1H6.75Zm0 14.5A1.25 1.25 0 0 0 5.5 18.25c0 .69.56 1.25 1.25 1.25H18V17H6.75ZM8.5 6.5a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1-.75-.75Zm0 3.25a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z"/>'),
    calendar: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 2a1 1 0 0 1 1 1v1h7V3a1 1 0 1 1 2 0v1h.75A3.25 3.25 0 0 1 21.5 7.25v11A3.25 3.25 0 0 1 18.25 21.5H5.75A3.25 3.25 0 0 1 2.5 18.25v-11A3.25 3.25 0 0 1 5.75 4h.75V3a1 1 0 0 1 1-1ZM4.75 9.75v8.5c0 .55.45 1 1 1h12.5c.55 0 1-.45 1-1v-8.5H4.75Zm3.5 2.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm3.75 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm3.75 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm-7.5 3.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Zm3.75 0a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3Z"/>'),
    service: () => f('<path d="M12 20.65a1.25 1.25 0 0 1-.76-.26C6.4 16.72 2.5 13.15 2.5 8.85A5.35 5.35 0 0 1 7.85 3.5c1.73 0 3.27.84 4.15 2.13A5.05 5.05 0 0 1 16.15 3.5a5.35 5.35 0 0 1 5.35 5.35c0 4.3-3.9 7.87-8.74 11.54a1.25 1.25 0 0 1-.76.26Z"/>'),
    sync: () => s('<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>'),
    sun: () => s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    moon: () => f('<path d="M12.3 3.05a.75.75 0 0 0-.84.96 6.8 6.8 0 0 0 8.53 8.53.75.75 0 0 0 .96-.84A9.25 9.25 0 1 1 12.3 3.05Z"/>'),
    flame: () => f('<path d="M12.46 2.38a.75.75 0 0 0-1.14.22c-.93 1.75-2.06 2.86-3.13 3.92C6.53 8.17 5 9.7 5 13.2a7 7 0 1 0 14 0c0-3.4-1.78-6.36-4.18-8.65-.77-.74-1.56-1.45-2.36-2.17ZM12 18.25a2.75 2.75 0 0 1-2.75-2.75c0-1.25.63-2.25 1.54-3.15.36-.36.74-.7 1.12-1.08.35.46.72.9 1.07 1.32.84 1.02 1.77 1.88 1.77 2.91A2.75 2.75 0 0 1 12 18.25Z"/>'),
    plus: () => s('<path d="M12 5v14M5 12h14"/>'),
    minus: () => s('<path d="M5 12h14"/>'),
    sort: () => s('<path d="M8 6v12m0 0-3-3m3 3 3-3M16 18V6m0 0-3 3m3-3 3 3"/>'),
    grip: () => f('<circle cx="9" cy="7" r="1.5"/><circle cx="15" cy="7" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="17" r="1.5"/>'),
    chev: () => s('<path d="m9 18 6-6-6-6"/>'),
    back: () => s('<path d="m15 18-6-6 6-6"/>'),
    check: () => s('<path d="M20 6 9 17l-5-5"/>'),
    ext: () => s('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
    video: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M5 5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H5Zm5.5 4.25a.75.75 0 0 0-1.15.63v4.24a.75.75 0 0 0 1.15.63l3.48-2.12a.75.75 0 0 0 0-1.26L10.5 9.25Z"/>'),
    file: () => f('<path d="M6.5 2.5A2.5 2.5 0 0 0 4 5v14a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19V9.25a1 1 0 0 0-.3-.71l-5.24-5.24a1 1 0 0 0-.71-.3H6.5Zm7 2.25 4.25 4.25H14.5a1 1 0 0 1-1-1V4.75Z"/>'),
    note: () => s('<path d="M12 20h9M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/>'),
    pen: () => f('<path d="M16.86 3.49a2.5 2.5 0 0 1 3.54 3.53l-9.9 9.9a2 2 0 0 1-.88.5l-4.26 1.18a.75.75 0 0 1-.92-.92l1.18-4.26a2 2 0 0 1 .5-.88l9.9-9.9.84.85Z"/><path d="M12.5 20.5a.75.75 0 0 1 .75-.75h7.25a.75.75 0 0 1 0 1.5h-7.25a.75.75 0 0 1-.75-.75Z"/>'),
    folder: () => f('<path d="M4.5 4A2.5 2.5 0 0 0 2 6.5v11A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5v-8A2.5 2.5 0 0 0 19.5 7h-7.12a1.5 1.5 0 0 1-1.2-.6l-.76-1A2.5 2.5 0 0 0 8.42 4H4.5Z"/>'),
    trash: () => s('<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>'),
    copy: () => s('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    bell: () => f('<path d="M12 2.5a6.5 6.5 0 0 0-6.5 6.5c0 3.04-.72 4.7-1.45 5.65-.45.58-.04 1.35.7 1.35h14.5c.74 0 1.15-.77.7-1.35-.73-.95-1.45-2.61-1.45-5.65A6.5 6.5 0 0 0 12 2.5Zm-2.3 15.5a2.4 2.4 0 0 0 4.6 0H9.7Z"/>'),
    spark: () => f('<path d="M12 2.2c.3 0 .56.2.65.48l1.75 5.45 5.45 1.75a.68.68 0 0 1 0 1.3l-5.45 1.75-1.75 5.45a.68.68 0 0 1-1.3 0l-1.75-5.45-5.45-1.75a.68.68 0 0 1 0-1.3l5.45-1.75 1.75-5.45c.09-.29.35-.48.65-.48Z"/>'),
    wand: () => '<svg class="ico ico-wand" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M12.2 6.2 11 5"/><path d="m3 21 9-9"/><path d="m12.2 11.8 2.8-2.8"/></svg>',
    wizard: () => '<svg class="ico ico-wizard" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19c3.5 1.5 14.5 1.5 18 0"/><path d="M6 18 11.2 4.6a.9.9 0 0 1 1.6 0L18 18"/><path d="M8.2 13.5c2.2.7 5.4.7 7.6 0"/><path d="M19 5v3M17.5 6.5h3"/></svg>',
    alert: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm0 4.75a.9.9 0 0 1 .9.9v4.6a.9.9 0 1 1-1.8 0V7.9a.9.9 0 0 1 .9-.9Zm0 9.65a1.15 1.15 0 1 0 0-2.3 1.15 1.15 0 0 0 0 2.3Z"/>'),
    lock: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10h.75A2.75 2.75 0 0 1 20 12.75v6.5A2.75 2.75 0 0 1 17.25 22H6.75A2.75 2.75 0 0 1 4 19.25v-6.5A2.75 2.75 0 0 1 6.75 10h.75Zm2 0h5V7.5a2.5 2.5 0 0 0-5 0V10Z"/>'),
    search: () => s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    users: () => s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    mail: () => f('<path d="M4.75 4.5A2.75 2.75 0 0 0 2 7.25v.6l10 5.55 10-5.55v-.6A2.75 2.75 0 0 0 19.25 4.5H4.75ZM22 9.65l-9.27 5.15a1.5 1.5 0 0 1-1.46 0L2 9.65v7.1a2.75 2.75 0 0 0 2.75 2.75h14.5A2.75 2.75 0 0 0 22 16.75v-7.1Z"/>'),
    phone: () => f('<path fill-rule="evenodd" clip-rule="evenodd" d="M8.25 2A2.75 2.75 0 0 0 5.5 4.75v14.5A2.75 2.75 0 0 0 8.25 22h7.5a2.75 2.75 0 0 0 2.75-2.75V4.75A2.75 2.75 0 0 0 15.75 2h-7.5ZM12 18.75a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/>'),
    star: () => f('<path d="M12 2.4c.38 0 .73.22.9.56l2.32 4.7 5.19.76a1 1 0 0 1 .55 1.7l-3.75 3.66.89 5.17a1 1 0 0 1-1.45 1.05L12 17.56l-4.65 2.44a1 1 0 0 1-1.45-1.05l.89-5.17L3.04 10.12a1 1 0 0 1 .55-1.7l5.19-.76 2.32-4.7c.17-.34.52-.56.9-.56Z"/>'),
    award: () => s('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'),
    zap: () => f('<path d="M13.6 2.15a.75.75 0 0 0-1.26-.29L3.65 12.5a.75.75 0 0 0 .58 1.23h6.6l-.83 7.64a.75.75 0 0 0 1.32.57l8.98-10.7a.75.75 0 0 0-.58-1.24h-6.5l.38-7.85Z"/>'),
    idCard: () => s('<rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="8.5" cy="11.2" r="1.9"/><path d="M5.5 15.8c.6-1.3 1.7-2 3-2s2.4.7 3 2M14 10h4M14 14h3"/>'),
    key: () => s('<circle cx="7.5" cy="15.5" r="4.2"/><path d="m10.8 12.2 8.7-8.7M16.5 6.5 19 9M14 9l2 2"/>'),
    eye: () => s('<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
    eyeOff: () => s('<path d="M9.9 9.9a2.8 2.8 0 1 0 4.2 4.2M10.7 5.6A10.4 10.4 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a13 13 0 0 1-1.8 2.6M6.6 6.8A13.5 13.5 0 0 0 2 12s3.5 6.5 10 6.5a9.7 9.7 0 0 0 5.4-1.6M2.5 2.5l19 19"/>'),
    arrowRight: () => s('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'),
    cap: () => f('<path d="M11.6 3.1a1 1 0 0 1 .8 0l9.5 4.45a.75.75 0 0 1 0 1.36L12.4 13.36a1 1 0 0 1-.8 0L2.1 8.91a.75.75 0 0 1 0-1.36L11.6 3.1ZM5.5 12.2v4.3c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-4.3l-5.7 2.67a2 2 0 0 1-1.6 0L5.5 12.2Z"/>'),
    clock: () => s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    pin: () => f('<path d="M15.2 2.4a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1-.26 1.62l-3.3 1.45-2.15 2.15.72 3.6a1 1 0 0 1-1.69.9l-3.4-3.4-5.4 5.4a.85.85 0 1 1-1.2-1.2l5.4-5.4-3.4-3.4a1 1 0 0 1 .9-1.69l3.6.72 2.15-2.15 1.45-3.3a1 1 0 0 1 .18-.3Z"/>'),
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
  /** Reel 12 Editorial Decimal Dimming: formats numeric value safely as 4<span class="dec-dim">.811</span> */
  const fmtDec = (val, digits = 1) => {
    if (val == null || val === '') return '—';
    const n = Number(val);
    if (!Number.isFinite(n)) return '—';
    const s = n.toFixed(digits);
    const dot = s.indexOf('.');
    if (dot < 0) return esc(s);
    return `${esc(s.slice(0, dot))}<span class="dec-dim">${esc(s.slice(dot))}</span>`;
  };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sum = a => a.reduce((x, y) => x + y, 0);
  const _lvl = () => window.Store?.s?.profile?.schoolLevel || window.Store?.s?.student?.schoolLevel;
  const letter = g => {
    if (g == null || g === '') return '—';
    if (typeof g === 'string' && isNaN(Number(g))) return window.FISD?.formatGradeMark ? FISD.formatGradeMark(g, _lvl()).display : g;
    return g >= 90 ? 'A' : g >= 80 ? 'B' : g >= 70 ? 'C' : 'F';
  };
  const gradeClass = g => {
    if (g == null || g === '') return 'g-none';
    if (typeof g === 'string' && isNaN(Number(g)) && window.FISD?.formatGradeMark) return FISD.formatGradeMark(g, _lvl()).gradeClass;
    const n = Number(g);
    if (isNaN(n)) return 'g-none';
    return n >= 90 ? 'g-a' : n >= 80 ? 'g-b' : n >= 70 ? 'g-c' : 'g-f';
  };
  const gradeColor = g => {
    if (g == null || g === '') return 'var(--sep-strong)';
    if (typeof g === 'string' && isNaN(Number(g)) && window.FISD?.formatGradeMark) {
      const tone = FISD.formatGradeMark(g, _lvl()).tone;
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
  const titleCase = s => String(s || '').toLowerCase()
    .replace(/\b[\w']+/g, w => /^(ap|ib|ii|iii|iv|gt|dc|cte|pltw|us|ctec|ism|ipc|aqr|asl|pe|jrotc|avid|pals|bim|pit|uav|emt|cbe|pap|unt|whap|apush|aphg|aphug|apcsa|apcsp|apes|hs|jv|ila|staar|eoc|sat|act|psat|njhs|nhs|fisd|hac)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))
    .replace(/\bPre-Ap\b/gi, 'Pre-AP')
    .replace(/\bAdv\b/g, 'Advanced');
  const cleanClassName = s => {
    const cleaned = String(s || '')
      .replace(/\s*\b[SF]\d+\s*@[A-Za-z0-9_-]+\b/gi, '')
      .replace(/\s*@[A-Za-z0-9_-]+\b/g, '')
      .replace(/\s*[-–]\s*\b(?:YR|SEM)\b(?=\s*$)/i, '')
      .replace(/\s+\b(?:HS|LC|NC)\s+YR\b(?=\s*$)/i, '')
      .replace(/\s+\b(?:YR|SEM|SM|S[12])\b(?=\s*$)/i, '')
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
  /** Allow only safe navigation hrefs: https:, http:, relative / (not //), or #/ */
  function safeHref(u) {
    const s = String(u ?? '').trim();
    if (!s) return '';
    if (s.startsWith('#/')) return s;
    if (s.startsWith('/') && !s.startsWith('//')) return s;
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch { }
    return '';
  }
  /** Count school days (Mon-Fri, skipping FISD holidays) elapsed between past ISO date and today */
  function schoolDaysSince(iso) {
    if (!iso) return 0;
    const start = parseDate(iso), today = parseDate(dateKey());
    if (start >= today) return 0;
    const cal = window.FISD?.CALENDAR || [];
    const isHoliday = key => cal.some(ev => ev.type === 'holiday' && key >= ev.date && key <= (ev.end || ev.date));
    let n = 0; const cur = new Date(start);
    while (cur < today) {
      cur.setDate(cur.getDate() + 1);
      const d = cur.getDay();
      if (d !== 0 && d !== 6 && !isHoliday(dateKey(cur))) n++;
    }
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
  return { uid, esc, safeHref, pad, dateKey, parseDate, daysBetween, fmtDate, relDay, ago, clamp, round, fix, fmtDec, shuffle, sum, letter, gradeClass, gradeColor, hashStr, normalize, similarity, titleCase, cleanClassName, firstName, fullName, initials, schoolYear, schoolDaysSince, detectInAppBrowser, externalBrowserUrl, chromeIOSUrl };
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
    profile: { name: '', firstName: '', school: '', schoolName: '', schoolEmail: '', homeroom: '', locker: '', gradYear: null, grade: null, onboarded: false, appearance: 'light' },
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
      ringConfig: ['study', 'grades', 'streak'],
      heroConfig: { metric: 'auto', showDelta: true, showRings: true, showRingLegend: true, showActions: true, primaryAction: 'study', secondaryAction: 'auto' },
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
    if (!over || typeof over !== 'object') return base;
    for (const k in over) {
      if (!Object.prototype.hasOwnProperty.call(over, k)) continue;
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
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
  let localT, cloudT, cloudDirty = false, cloudInFlight = false, lastPullAt = 0, localRev = 0;
  function cancelTimers() { clearTimeout(localT); clearTimeout(cloudT); cloudDirty = false; }
  function bumpUpdatedAt() {
    localRev++;
    const nextTs = Math.max(Date.now(), Number(state.meta?.updatedAt || 0) + 1);
    state.meta = { ...(state.meta || {}), updatedAt: nextTs };
  }
  function save({ bumpMeta = true } = {}) {
    syncMirrors(state);
    if (bumpMeta) bumpUpdatedAt();
    clearTimeout(localT); localT = setTimeout(saveLocal, 100);
    if (bumpMeta && state.auth?.token && state.profile?.onboarded) {
      cloudDirty = true;
      clearTimeout(cloudT); cloudT = setTimeout(pushCloud, 900);
    }
  }
  function saveLocal() {
    syncMirrors(state);
    if (!state?.auth?.accountId) return;
    try { localStorage.setItem(acctKey(state.auth.accountId), JSON.stringify(state)); upsertRegistry(state); } catch { }
  }
  function saveNow() {
    syncMirrors(state);
    bumpUpdatedAt();
    cancelTimers(); saveLocal();
    if (state.auth?.token && state.profile?.onboarded) { cloudDirty = true; pushCloud(); }
  }
  async function pushCloud({ keepalive = false } = {}) {
    if (!state?.auth?.token || (typeof location !== 'undefined' && location.protocol === 'file:')) return false;
    if (!keepalive && cloudInFlight) { cloudDirty = true; return false; }
    const snapId = state.auth.accountId, snapTok = state.auth.token, snapRev = localRev, snapPayload = cloudPayload();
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
        // Only merge server echo if no newer local edits occurred while this POST was in flight!
        if (localRev === snapRev && d.account && typeof d.account === 'object') {
          const merged = mergeFromCloud(d.account);
          if (merged && !keepalive) (window.App?.refreshWhenIdle || window.App?.refresh)?.();
        }
        saveLocal();
        return true;
      }
    } catch { cloudDirty = true; }
    finally {
      clearTimeout(to);
      if (!keepalive) {
        cloudInFlight = false;
        if (cloudDirty && state?.auth?.token && state?.profile?.onboarded) {
          clearTimeout(cloudT);
          cloudT = setTimeout(() => { if (cloudDirty && !cloudInFlight) pushCloud(); }, 60);
        }
      }
    }
    return false;
  }
  function flushCloudOnHide() {
    saveLocal();
    if ((cloudDirty || cloudInFlight) && state?.auth?.token && state?.profile?.onboarded) {
      clearTimeout(cloudT);
      pushCloud({ keepalive: true });
    }
  }
  function mergeCardSrs(localCards = [], cloudCards = [], deletedCardIds = {}, srsResetAt = 0) {
    const byId = new Map();
    const isDeleted = c => {
      const dTs = Number(deletedCardIds?.[c.id] || 0);
      return dTs > 0 && dTs >= Number(c.updatedAt || 0);
    };
    const applyReset = c => {
      if (srsResetAt > 0 && Number(c.srs?.last || 0) < srsResetAt) delete c.srs;
      return c;
    };
    for (const c of localCards || []) {
      if (!c?.id || isDeleted(c)) continue;
      byId.set(c.id, applyReset(structuredClone(c)));
    }
    for (const cc of cloudCards || []) {
      if (!cc?.id || isDeleted(cc)) continue;
      const lc = byId.get(cc.id);
      if (!lc) { byId.set(cc.id, applyReset(structuredClone(cc))); continue; }
      const lUp = Number(lc.updatedAt || 0), cUp = Number(cc.updatedAt || 0);
      const lSrs = lc.srs ? structuredClone(lc.srs) : null;
      const cSrs = cc.srs ? structuredClone(cc.srs) : null;
      const lLast = Number(lSrs?.last || 0), cLast = Number(cSrs?.last || 0);
      const merged = cUp > lUp ? structuredClone(cc) : lc;
      const bestSrs = cLast > lLast ? cSrs : (lSrs || cSrs);
      if (bestSrs) merged.srs = bestSrs; else delete merged.srs;
      byId.set(cc.id, applyReset(merged));
    }
    if (deletedCardIds && typeof deletedCardIds === 'object') {
      for (const [id, c] of byId) {
        const dTs = Number(deletedCardIds[id] || 0);
        if (dTs > 0 && Number(c.updatedAt || 0) > dTs) delete deletedCardIds[id];
      }
    }
    return [...byId.values()];
  }
  function mergeFromCloud(cloudState) {
    if (!cloudState || typeof cloudState !== 'object') return false;
    syncMirrors(state);
    const sigOf = st => JSON.stringify({
      packs: (st.packs || []).map(p => [
        p.id, p.title, p.folderId, p.lastStudied, p.updatedAt, p.srsResetAt || 0,
        Object.entries(p.deletedCardIds || {}).sort(([a], [b]) => a.localeCompare(b)),
        (p.cards || []).map(c => [c.id, c.front, c.back, c.updatedAt || 0, c.srs?.last || 0]),
      ]),
      folders: (st.folders || []).map(f => [f.id, f.key, f.name]),
      service: (st.service || []).map(x => [x.id, x.hours, x.xello, x.kind, x.updatedAt || 0]),
      events: (st.events || []).map(e => [e.id, e.done, e.title, e.updatedAt || 0]),
      manualTx: (st.transcript || []).filter(t => t.source === 'manual').map(t => [t.id, t.s1, t.s2, t.tier, !!t.cbe, !!t.optOut, t.updatedAt || 0]),
      hacTxOv: (st.transcript || []).filter(t => t.source !== 'manual').map(t => [t.code || '', t.year || '', t.name || '', t.tier, !!t.tierSet, !!t.cbe, !!t.optOut, t.updatedAt || 0]),
      deletedIds: Object.fromEntries(Object.entries(st.deletedIds || {}).map(([k, v]) => [k, Object.keys(v || {}).sort()])),
      reportedAbs: Object.keys(st.reportedAbsences || {}).sort(),
      dismissed: Object.keys(st.dismissedNotifs || {}).sort(),
      notifs: (st.notifications || []).map(n => [n.key, n.read]),
      canvas: !!st.canvas?.connected + ':' + (st.canvas?.fetchedAt || '') + ':' + (st.canvas?.disconnectedAt || 0),
      profile: [st.profile?.name, st.profile?.schoolName, st.profile?.schoolEmail, st.profile?.grade, st.profile?.gradeOverride, st.profile?.gradYear, st.profile?.appearance, st.profile?.birthday || ''],
      homeLayout: st.settings?.homeLayout || null,
      ringConfig: st.settings?.ringConfig || null,
      heroConfig: st.settings?.heroConfig || null,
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
      const mergedDel = { ...(state.deletedIds[b] || {}) };
      for (const [k, ts] of Object.entries(cloudState.deletedIds?.[b] || {})) {
        const n = Number(ts || 0);
        if (n > Number(mergedDel[k] || 0)) mergedDel[k] = n;
      }
      state.deletedIds[b] = mergedDel;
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

    // 3. Merge Study Packs (union by id + card edit/tombstone/SRS-reset merge + folder remap!)
    const mergeDeletedCards = (a = {}, b = {}) => {
      const out = {};
      for (const src of [a, b]) {
        for (const [k, ts] of Object.entries(src || {})) {
          const n = Number(ts || 0);
          if (n > Number(out[k] || 0)) out[k] = n;
        }
      }
      return out;
    };
    const packById = new Map();
    for (const p of state.packs || []) {
      if (!p?.id || del.packs[p.id]) continue;
      const copy = structuredClone(p);
      copy.cards = mergeCardSrs(copy.cards, [], copy.deletedCardIds || {}, Number(copy.srsResetAt || 0));
      packById.set(p.id, copy);
    }
    for (const cp of cloudState.packs || []) {
      if (!cp?.id || del.packs[cp.id]) continue;
      const mappedFolder = folderIdMap.get(cp.folderId) || cp.folderId;
      const lp = packById.get(cp.id);
      if (!lp) {
        const copy = { ...structuredClone(cp), folderId: mappedFolder };
        copy.cards = mergeCardSrs(copy.cards, [], copy.deletedCardIds || {}, Number(copy.srsResetAt || 0));
        packById.set(cp.id, copy);
      } else {
        const lTime = lp.updatedAt || lp.lastStudied || lp.created || 0;
        const cTime = cp.updatedAt || cp.lastStudied || cp.created || 0;
        const winner = cTime > lTime ? structuredClone(cp) : lp;
        const other = cTime > lTime ? lp : cp;
        const mergedDelCards = mergeDeletedCards(lp.deletedCardIds, cp.deletedCardIds);
        const mergedSrsResetAt = Math.max(Number(lp.srsResetAt || 0), Number(cp.srsResetAt || 0));
        winner.folderId = folderIdMap.get(winner.folderId) || winner.folderId;
        if (Object.keys(mergedDelCards).length) winner.deletedCardIds = mergedDelCards;
        else delete winner.deletedCardIds;
        if (mergedSrsResetAt > 0) winner.srsResetAt = mergedSrsResetAt;
        else delete winner.srsResetAt;
        winner.cards = mergeCardSrs(winner.cards, other.cards, mergedDelCards, mergedSrsResetAt);
        winner.lastStudied = Math.max(lp.lastStudied || 0, cp.lastStudied || 0) || undefined;
        winner.matchBest = (lp.matchBest && cp.matchBest) ? Math.min(lp.matchBest, cp.matchBest) : (lp.matchBest || cp.matchBest);
        packById.set(cp.id, winner);
      }
    }
    state.packs = [...packById.values()];

    // 4. Merge Service Hours, Calendar Reminders, HAC & Manual Courses, Reported Absences
    const mergeById = (loc = [], cld = [], delMap = {}) => {
      const m = new Map();
      const itemTs = x => Number(x?.updatedAt || x?.xelloAt || 0);
      const isDeleted = x => {
        const dTs = Number(delMap?.[x.id] || 0);
        return dTs > 0 && dTs >= itemTs(x);
      };
      for (const x of loc) {
        if (!x?.id || isDeleted(x)) continue;
        m.set(x.id, structuredClone(x));
      }
      for (const x of cld) {
        if (!x?.id || isDeleted(x)) continue;
        const cur = m.get(x.id);
        if (!cur || itemTs(x) > itemTs(cur)) m.set(x.id, structuredClone(x));
      }
      if (delMap && typeof delMap === 'object') {
        for (const [id, x] of m) {
          const dTs = Number(delMap[id] || 0);
          if (dTs > 0 && itemTs(x) > dTs) delete delMap[id];
        }
      }
      return [...m.values()];
    };
    state.service = mergeById(state.service, cloudState.service, del.service);
    state.events = mergeById(state.events, cloudState.events, del.events);
    const localHacTx = (state.transcript || []).filter(t => t && t.source !== 'manual');
    const cloudHacTx = (cloudState.transcript || []).filter(t => t && t.source !== 'manual');
    const hacTx = localHacTx.length ? localHacTx : cloudHacTx;
    if (localHacTx.length && cloudHacTx.length) {
      const cldByKey = new Map(cloudHacTx.map(t => [`${t.code || ''}|${t.year || ''}|${t.name || ''}`, t]));
      for (const t of hacTx) {
        const e = cldByKey.get(`${t.code || ''}|${t.year || ''}|${t.name || ''}`);
        if (e && Number(e.updatedAt || 0) > Number(t.updatedAt || 0)) {
          if (e.tierSet) { t.tier = e.tier; t.tierSet = true; t.dual = !!e.dual; }
          if (e.cbe !== undefined) { t.cbe = !!e.cbe; if (e.cbe) t.passfail = true; else if (e.passfail !== undefined) t.passfail = !!e.passfail; }
          if (e.optOut !== undefined) t.optOut = !!e.optOut;
          if (e.subjectSet) { t.subject = e.subject; t.subjectSet = true; }
          t.updatedAt = e.updatedAt;
        }
      }
    }
    const mergedManual = mergeById((state.transcript || []).filter(t => t?.source === 'manual'), (cloudState.transcript || []).filter(t => t?.source === 'manual'), del.transcript);
    state.transcript = [...hacTx, ...mergedManual];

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
    if (cloudState.canvas && typeof cloudState.canvas === 'object') {
      const locCv = state.canvas || {}, cldCv = cloudState.canvas;
      const locDisc = Number(locCv.disconnectedAt || 0);
      const cldDisc = Number(cldCv.disconnectedAt || 0);
      const locConn = Math.max(Number(locCv.updatedAt || 0), Number(locCv.lastSync || 0), locCv.fetchedAt ? (Date.parse(locCv.fetchedAt) || 0) : 0);
      const cldConn = Math.max(Number(cldCv.updatedAt || 0), Number(cldCv.lastSync || 0), cldCv.fetchedAt ? (Date.parse(cldCv.fetchedAt) || 0) : 0);
      if (cldCv.connected) {
        if ((!locDisc || cldConn > locDisc) && (!locCv.connected || cldConn > locConn)) {
          state.canvas = structuredClone(cldCv);
        }
      } else if (cldDisc > 0 && cldDisc >= locConn && cldDisc > locDisc) {
        state.canvas = { ...defaults().canvas, ...structuredClone(cldCv), connected: false, disconnectedAt: cldDisc };
      }
    }
    const localUp = state.meta?.updatedAt || 0, cloudUp = cloudState.meta?.updatedAt || 0;
    if (cloudState.profile && typeof cloudState.profile === 'object') {
      if (!state.profile?.name && cloudState.profile.name) state.profile = deepMerge(structuredClone(state.profile), cloudState.profile);
      for (const k of ['name', 'firstName', 'school', 'schoolName', 'schoolEmail', 'homeroom', 'locker', 'hacGrade']) {
        if (!state.profile[k] && cloudState.profile[k]) state.profile[k] = cloudState.profile[k];
      }
      if ((state.profile.grade == null || state.profile.grade === '') && cloudState.profile.grade != null) {
        state.profile.grade = cloudState.profile.grade;
        if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
      }
      if (cloudUp > localUp) {
        if (cloudState.profile.appearance) state.profile.appearance = cloudState.profile.appearance;
        if (cloudState.profile.schoolEmail !== undefined) state.profile.schoolEmail = cloudState.profile.schoolEmail;
        if (cloudState.profile.birthday !== undefined) state.profile.birthday = cloudState.profile.birthday || null;
        if (cloudState.profile.gradeOverride !== undefined) {
          if (cloudState.profile.gradeOverride) {
            state.profile.gradeOverride = cloudState.profile.gradeOverride;
            state.profile.grade = cloudState.profile.gradeOverride;
            if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
          } else {
            state.profile.gradeOverride = null;
            if (cloudState.profile.grade != null && cloudState.profile.grade !== '') state.profile.grade = cloudState.profile.grade;
            else if (state.profile.hacGrade != null && state.profile.hacGrade !== '') state.profile.grade = state.profile.hacGrade;
            if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
          }
        }
      } else {
        if (cloudState.profile.birthday && state.profile.birthday === undefined) {
          state.profile.birthday = cloudState.profile.birthday;
        }
        if (cloudState.profile.gradeOverride && state.profile.gradeOverride === undefined) {
          state.profile.gradeOverride = cloudState.profile.gradeOverride;
          state.profile.grade = cloudState.profile.gradeOverride;
          if (cloudState.profile.gradYear) state.profile.gradYear = cloudState.profile.gradYear;
        }
      }
    }
    if (cloudUp > localUp) {
      if (cloudState.settings) {
        state.settings = deepMerge(structuredClone(state.settings), cloudState.settings);
        if (cloudState.settings.homeLayout) {
          const mergedHidden = { ...(cloudState.settings.homeLayout.hidden || {}) };
          delete mergedHidden.hero;
          const rawOrd = Array.isArray(cloudState.settings.homeLayout.order) ? cloudState.settings.homeLayout.order : defaults().settings.homeLayout.order;
          const mergedOrder = ['hero', ...rawOrd.filter(k => k !== 'hero')];
          state.settings.homeLayout = { order: mergedOrder, hidden: mergedHidden };
        }
        if (Array.isArray(cloudState.settings.ringConfig) && cloudState.settings.ringConfig.length === 3) {
          state.settings.ringConfig = [...cloudState.settings.ringConfig];
        }
        if (cloudState.settings.heroConfig && typeof cloudState.settings.heroConfig === 'object') {
          state.settings.heroConfig = { ...defaults().settings.heroConfig, ...cloudState.settings.heroConfig };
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
    if (pulling || !state?.auth?.token || !state?.profile?.onboarded || (typeof location !== 'undefined' && location.protocol === 'file:')) return false;
    if (!force && (cloudInFlight || cloudDirty || Date.now() - lastPullAt < 18000)) return false;
    const snapId = state.auth.accountId, snapTok = state.auth.token, snapRev = localRev;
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
      if (localRev !== snapRev) {
        cloudDirty = true;
        pushCloud();
        return false;
      }
      const changed = mergeFromCloud(d.account);
      // If local device also has items/clears cloud didn't have, push the unified merge back cleanly
      const cloudPackCount = (d.account.packs || []).length, cloudSvcCount = (d.account.service || []).length;
      const cloudEvCount = (d.account.events || []).length, cloudDisCount = Object.keys(d.account.dismissedNotifs || {}).length;
      const cloudRepCount = Object.keys(d.account.reportedAbsences || {}).length, cloudFldCount = (d.account.folders || []).length;
      const cloudManualTx = (d.account.transcript || []).filter(t => t?.source === 'manual').length;
      const localManualTx = (state.transcript || []).filter(t => t?.source === 'manual').length;
      const hasNewerDel = ['packs', 'folders', 'service', 'events', 'transcript'].some(b => {
        const l = state.deletedIds?.[b] || {}, c = d.account.deletedIds?.[b] || {};
        return Object.keys(l).some(k => !(k in c));
      }) || (state.packs || []).some(lp => {
        const cp = (d.account.packs || []).find(x => x?.id === lp?.id);
        if (!cp) return false;
        if (Number(lp.srsResetAt || 0) > Number(cp.srsResetAt || 0)) return true;
        const ld = lp.deletedCardIds || {}, cd = cp.deletedCardIds || {};
        return Object.keys(ld).some(k => Number(ld[k] || 0) > Number(cd[k] || 0));
      });
      if (hasNewerDel
        || (state.packs?.length || 0) > cloudPackCount || (state.service?.length || 0) > cloudSvcCount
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
    if (!state?.auth?.token) return { ok: false, changed: false };
    const changed = await pullCloud({ force: true });
    const ok = await pushCloud();
    return { ok, changed };
  }
  function startFreshForAccount(accountId, user, token) {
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
  function exportJSON() { return JSON.stringify(cloudPayload(), null, 2); }
  function importJSON(txt) { const keepAuth = state.auth; state = syncMirrors(deepMerge(defaults(), JSON.parse(txt))); state.auth = keepAuth; saveNow(); }
  return { load, save, saveLocal, saveNow, cloudPayload, pushCloud, flushCloudOnHide, pullCloud, syncCloudNow, mergeFromCloud, hydrateFromCloud, markDeleted, startFreshForAccount, listAccounts, switchAccount, removeAccount, reset, exportJSON, importJSON, get s() { return state; }, defaults };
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
        const hasS1 = (c.s1 != null && c.s1 !== '') || (c.rawS1 != null && String(c.rawS1).trim() !== '');
        const hasS2 = (c.s2 != null && c.s2 !== '') || (c.rawS2 != null && String(c.rawS2).trim() !== '');
        const onlyOneSem = hasS1 !== hasS2;
        const mult = (c.fullYear === false || onlyOneSem) ? 1 : 2;
        const cr = Number(c.earnedCredits) > 0 ? Number(c.earnedCredits) : ((Number(c.credits) || 0.5) * mult);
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
      const springYr = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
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
    const includeCurrent = opts.includeCurrent !== false;
    const nowRef = opts.now || new Date();
    const rawGradYear = Number(opts.gradYear || opts.profile?.gradYear || 0);
    const profForDetect = opts.profile
      ? (opts.profile.gradYear ? opts.profile : { ...opts.profile, gradYear: rawGradYear || null })
      : { grade: opts.grade, gradYear: rawGradYear || null };
    const detectedGrade = detectGrade(profForDetect, completedCourses, opts.classes || currentCourses);
    const springYr = nowRef.getMonth() >= 6 ? nowRef.getFullYear() + 1 : nowRef.getFullYear();
    const gradYear = (Number.isFinite(rawGradYear) && rawGradYear >= 2024 && rawGradYear <= 2036)
      ? rawGradYear
      : (springYr + (12 - detectedGrade));
    const calInfo = typeof FISD?.calendarPeriod === 'function' ? FISD.calendarPeriod(nowRef) : { semester: 's1', s2Started: false };
    const s2Allowed = opts.allowFutureS2 === true || calInfo.s2Started;
    const hasActiveS2 = includeCurrent && (currentCourses || []).some(c => c && !c.isWaiver && !c.passfail && !c.cbe && c.s2 != null && c.s2 !== '' && !isNaN(Number(c.s2)));
    const currentSem = (opts.currentSem === 's2' && (s2Allowed || hasActiveS2)) ? 's2' : 's1';
    const paceMode = ['current', 'boost', 'high95'].includes(opts.paceMode) ? opts.paceMode : 'current';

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
      const code = String(c.code || '').trim().split(/[\s\-._/]/)[0].toUpperCase()
        .replace(/(?:Y[12]|YR|HY|HA|HB|SM|[SF][12]|[AB][12]|[YSABHP12])$/, '');
      const nm = U.normalize(U.cleanClassName(c.name || ''));
      return { code, nm };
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
      const { code: ckCode, nm: ckNm } = normCourseKey(course);
      const keys = [ckCode ? `c:${ckCode}|${semKey}` : '', ckNm ? `n:${ckNm}|${semKey}` : ''].filter(Boolean);
      if (isFromCur) {
        const hitKey = keys.find(k => b.doneKeys.has(k));
        if (hitKey) {
          if (!course.simulated) return;
          const idx = b.entries.findIndex(e => (e._dedupKeys || []).includes(hitKey));
          if (idx >= 0) b.entries.splice(idx, 1);
        }
      } else {
        for (const k of keys) b.doneKeys.add(k);
      }
      const tier = effectiveTier(course, gradYear);
      const mult = Math.max(1, Math.round((Number(course.credits) || 0.5) / 0.5));
      const grade = Number(course[semKey]);
      const wp = weightedPoints(grade, tier);
      const up = unweightedPoints(grade);
      b.entries.push({
        _dedupKeys: keys,
        name: U.cleanClassName(course.name || 'Course'),
        grade, tier, mult,
        inWeighted: !course.passfail && !course.cbe && !course.optOut,
        inUnweighted: !course.passfail && !course.cbe,
        wp, up,
        credits: grade >= 70 ? mult * 0.5 : 0,
      });
    };

    const allowCurS2 = s2Allowed || hasActiveS2;
    for (const c of done) {
      const gl = inferGradeFromYear(c);
      if (gl <= 8) {
        pushBucket(`g8-ms`, { order: 800, gradeLevel: 8, sem: 'ms', label: 'Middle School (HS Credit)', shortLabel: 'MS', isCurrent: false }, c, 's1', false);
        pushBucket(`g8-ms`, { order: 800, gradeLevel: 8, sem: 'ms', label: 'Middle School (HS Credit)', shortLabel: 'MS', isCurrent: false }, c, 's2', false);
      } else if (gl > detectedGrade || (gl === detectedGrade && !allowCurS2)) {
        // Completed summer/accelerated credit tagged under the current (or later) grade before S2 starts:
        // fold BOTH semesters into the active S1 bucket so cumulative GPA matches GPA.calc() identically
        // without spawning a premature S2 "Now" point or skewing future pace!
        const targetGL = Math.min(gl, detectedGrade);
        const targetSem = (targetGL === detectedGrade && allowCurS2) ? 's2' : 's1';
        const meta = {
          order: targetGL * 100 + (targetSem === 's2' ? 2 : 1),
          gradeLevel: targetGL,
          sem: targetSem,
          label: `${targetGL}th Grade · Sem ${targetSem === 's2' ? '2' : '1'}`,
          shortLabel: `${targetGL}th ${targetSem.toUpperCase()}`,
          isCurrent: targetGL === detectedGrade && targetSem === currentSem,
        };
        pushBucket(`g${targetGL}-${targetSem}`, meta, c, 's1', false);
        pushBucket(`g${targetGL}-${targetSem}`, meta, c, 's2', false);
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
      if (!cumWN) continue;
      const cumWeighted = cumWSum / cumWN;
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
    let g, sm;
    if (lastActual && lastActual.gradeLevel >= 9 && (lastActual.sem === 's1' || lastActual.sem === 's2')) {
      g = lastActual.gradeLevel;
      sm = lastActual.sem;
    } else if (lastActual && lastActual.gradeLevel <= 8) {
      g = detectedGrade;
      sm = 'pre';
    } else {
      g = detectedGrade;
      sm = currentSem === 's2' ? 's2' : 's1';
    }
    while (g < 12 || (g === 12 && sm !== 's2')) {
      if (sm === 'pre') sm = 's1';
      else if (sm === 's1') sm = 's2';
      else { g++; sm = 's1'; }
      if (g <= 12) futureSlots.push({ gradeLevel: g, sem: sm, label: `${g}th Grade · Sem ${sm === 's1' ? '1' : '2'} (Projected)`, shortLabel: `${g}th ${sm.toUpperCase()}` });
    }

    const projectedPoints = [];
    if (basePace != null && futureSlots.length) {
      let pWSum = cumWSum, pWN = cumWN, pUSum = cumUSum, pUN = cumUN, pCreds = cumCredits;
      let prevW = lastActual?.cumWeighted ?? basePace;
      const baseUW = U.clamp(lastActual?.cumUnweighted ?? 3.8, 2.0, 4.0);
      const base96 = Math.max(basePace + 0.04, avgCurCeil - 0.30);

      futureSlots.forEach((slot, idx) => {
        const step = idx + 1;
        const lift = gradeLift(slot.gradeLevel, paceMode);
        const steadyCeil = Math.max(5.95, Math.min(6.0, basePace));
        const steadyTerm = U.clamp(basePace + gradeLift(slot.gradeLevel, 'current') + momentum * Math.min(step, 2), 2.0, steadyCeil);
        let termW = steadyTerm;
        if (paceMode === 'boost') termW = Math.min(6.0, Math.max(steadyTerm + 0.05, U.clamp(basePace + lift, 2.0, 5.98)));
        else if (paceMode === 'high95') termW = Math.min(6.0, Math.max(steadyTerm + 0.04, U.clamp(base96 + lift, Math.min(5.92, basePace + 0.04), 5.98)));
        termW = U.clamp(termW, 2.0, 6.0);

        const estAp = Math.min(semLoad - 1, Math.max(apCount, Math.round(apCount + Math.max(0, slot.gradeLevel - detectedGrade) * (paceMode === 'boost' ? 1.5 : highRigorShare >= 0.5 ? 1.0 : 0.4))));
        const rigorNote = paceMode === 'high95'
          ? `95+ avg across ~${estAp} AP/DC + Adv`
          : paceMode === 'boost'
            ? `~${estAp} AP/DC step-up at ~${Math.round(avgCurGrade)} avg`
            : `Steady ${slot.gradeLevel}th pace (~${estAp} AP/DC at ~${Math.round(avgCurGrade)} avg)`;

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
  // 2026-28 UIL realignment sizes so Hypothetical Rank renders instantaneously with ZERO flicker!)
  const CAMPUS_PROFILES = {
    wakeland: { name: 'Wakeland High School', size: 561, med12: 4.55, sdUp: 0.62, sdLo: 0.78 },
    reedy: { name: 'Reedy High School', size: 538, med12: 4.54, sdUp: 0.61, sdLo: 0.78 },
    'lebanon trail': { name: 'Lebanon Trail High School', size: 524, med12: 4.56, sdUp: 0.62, sdLo: 0.77 },
    independence: { name: 'Independence High School', size: 430, med12: 4.57, sdUp: 0.62, sdLo: 0.77 },
    centennial: { name: 'Centennial High School', size: 484, med12: 4.55, sdUp: 0.62, sdLo: 0.78 },
    liberty: { name: 'Liberty High School', size: 469, med12: 4.52, sdUp: 0.61, sdLo: 0.79 },
    heritage: { name: 'Heritage High School', size: 503, med12: 4.47, sdUp: 0.61, sdLo: 0.80 },
    'lone star': { name: 'Lone Star High School', size: 482, med12: 4.41, sdUp: 0.61, sdLo: 0.82 },
    frisco: { name: 'Frisco High School', size: 446, med12: 4.43, sdUp: 0.61, sdLo: 0.81 },
    memorial: { name: 'Memorial High School', size: 380, med12: 4.44, sdUp: 0.61, sdLo: 0.81 },
    emerson: { name: 'Emerson High School', size: 463, med12: 4.48, sdUp: 0.61, sdLo: 0.80 },
    'panther creek': { name: 'Panther Creek High School', size: 338, med12: 4.39, sdUp: 0.60, sdLo: 0.82 },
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
    const rawSchool = String(schoolName || '');
    const isNonHs = /\b(middle|elementary|elem|intermediate|flex|ctec|early\s*childhood|soc)\b/i.test(rawSchool);
    const normCamp = rawSchool.toLowerCase()
      .replace(/\b(frisco\s*isd|fisd|high\s*school|middle\s*school|elementary\s*school|hs|ms|es|mavericks|raccoons|coyotes|knights|titans|redhawks|trail\s*blazers|rangers|lions|warriors|wolverines|panthers|hawks)\b/g, ' ')
      .replace(/[^a-z0-9]+/g, ' ').trim();
    const matchKeyWord = (hay, needle) => new RegExp(`(?:^| )${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$| )`).test(hay);
    let camp = null;
    if (!isNonHs && normCamp) {
      camp = CAMPUS_PROFILES[normCamp] || (normCamp.length >= 4
        ? Object.entries(CAMPUS_PROFILES).find(([k]) => matchKeyWord(normCamp, k) || matchKeyWord(k, normCamp))?.[1]
        : null);
    }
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
      const rawTopPct = U.clamp((1 - normCdf(z)) * 100, 0.2, 99.5);
      const rank = Math.max(1, Math.min(camp.size, Math.round((rawTopPct / 100) * camp.size)));
      const topPct = Math.round(rawTopPct * 10) / 10;
      return { topPct, rank, quartile: quartileOf(topPct) };
    };
    const cur = calcAt(numGpa, false);
    const projNum = Number(projectedGpa);
    const proj = Number.isFinite(projNum) && projNum > 0 ? calcAt(projNum, gLvl < 12) : null;
    const top10Cutoff = Math.min(5.75, Math.round((med + 1.2816 * sdUp) * 1000) / 1000);
    const q1Cutoff = Math.min(5.55, Math.round((med + 0.6745 * sdUp) * 1000) / 1000);
    const seniorTop10Cutoff = Math.min(5.80, Math.round((camp.med12 + 1.2816 * camp.sdUp) * 1000) / 1000);
    const campusEntry = Object.entries(CAMPUS_PROFILES).find(([, v]) => v === camp);
    return {
      schoolName: camp.name,
      campusKey: campusEntry ? campusEntry[0] : (normCamp || 'fisd'),
      grade: gLvl,
      gradeLabel: `${gLvl}th Grade`,
      gpa: U.round(numGpa, 3),
      estimatedRank: cur.rank,
      estimatedClassSize: camp.size,
      topPct: cur.topPct,
      quartileLabel: cur.quartile,
      top10Cutoff,
      q1Cutoff,
      seniorTop10Cutoff,
      gapToTop10: U.round(top10Cutoff - numGpa, 3),
      seniorGapToTop10: proj ? U.round(seniorTop10Cutoff - projNum, 3) : U.round(seniorTop10Cutoff - numGpa, 3),
      projectedGpa: proj ? U.round(projNum, 3) : null,
      projectedRank: proj ? proj.rank : null,
      projectedTopPct: proj ? proj.topPct : null,
      projectedQuartile: proj ? proj.quartile : null,
      rankDelta: proj ? cur.rank - proj.rank : 0,
      curve: { med12: camp.med12, sdUp12: camp.sdUp, sdLo12: camp.sdLo, classSize: camp.size },
      hypothetical: true,
    };
  }

  return { TIER_MAX, CAMPUSES: CAMPUS_PROFILES, effectiveTier, weightedPoints, unweightedPoints, entries, calc, averagePass, avgQuarters, inferGradeFromSchedule, detectGrade, buildTrajectory, estimateRank };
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
    const normCat = s => String(s || '').trim().toLowerCase();
    const by = {};
    const byNorm = {};
    for (const a of data.assignments || []) {
      if (a.dropped || a.score == null || a.score === '' || isNaN(a.score)) continue;
      const wRaw = a.weight === '' ? null : a.weight;
      const tRaw = a.total === '' ? null : a.total;
      const w = Number(wRaw ?? 1), tot = Number(tRaw ?? 100), k = String(a.category || 'Other').trim() || 'Other';
      if (isNaN(w) || isNaN(tot) || tot <= 0 || w <= 0) continue;
      const kn = normCat(k);
      (by[k] ||= { earned: 0, total: 0, n: 0 });
      by[k].earned += Number(a.score) * w; by[k].total += tot * w; by[k].n++;
      (byNorm[kn] ||= { earned: 0, total: 0, n: 0 });
      byNorm[kn].earned += Number(a.score) * w; byNorm[kn].total += tot * w; byNorm[kn].n++;
    }
    if (!cats.length) {
      const e = U.sum(Object.values(by).map(x => x.earned)), t = U.sum(Object.values(by).map(x => x.total));
      return { avg: t ? e / t * 100 : null, breakdown: Object.entries(by).map(([name, d]) => ({ name, weight: 0, pct: d.total ? d.earned / d.total * 100 : null, n: d.n })) };
    }
    let num = 0, den = 0; const breakdown = [];
    for (const c of cats) {
      const d = by[c.name] || byNorm[normCat(c.name)];
      const pct = d && d.total > 0 ? d.earned / d.total * 100 : null;
      breakdown.push({ name: c.name, weight: c.weight, pct, n: d?.n || 0 });
      if (pct != null) { num += pct * c.weight; den += c.weight; }
    }
    return { avg: den ? num / den : null, breakdown };
  }
  const asgKey = a => a ? `${a.date || ''}|${String(a.name || a.title || '').trim()}` : '';
  function asgKeys(asgs = []) {
    const counts = Object.create(null);
    return (asgs || []).map(a => {
      const base = asgKey(a);
      if (!base) return '';
      const n = counts[base] || 0;
      counts[base] = n + 1;
      return n === 0 ? base : `${base}#${n}`;
    });
  }
  function withOverlay(data, ov) {
    if (!data) data = { assignments: [], categories: [] };
    if (!ov) return data;
    const d = structuredClone(data);
    const keys = asgKeys(d.assignments);
    d.assignments = d.assignments.map((a, i) => {
      const k = keys[i];
      const hasKEdit = !!(k && ov.edits && Object.prototype.hasOwnProperty.call(ov.edits, k));
      const hasIEdit = !hasKEdit && !!(ov.edits && Object.prototype.hasOwnProperty.call(ov.edits, i));
      const editVal = hasKEdit ? ov.edits[k] : (hasIEdit ? ov.edits[i] : undefined);
      const hasKDrop = !!(k && ov.dropped && Object.prototype.hasOwnProperty.call(ov.dropped, k));
      const hasIDrop = !hasKDrop && !!(ov.dropped && Object.prototype.hasOwnProperty.call(ov.dropped, i));
      const isDropped = hasKDrop ? !!ov.dropped[k] : (hasIDrop ? !!ov.dropped[i] : false);
      return { ...a, score: editVal !== undefined ? editVal : a.score, dropped: isDropped, edited: editVal !== undefined };
    });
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
      Store.save({ bumpMeta: false });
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
  return { QUARTERS, qIndex, currentQuarter, semOf, average, asgKey, asgKeys, withOverlay, hasOverlay, qData, quarterGrade, assignmentImpact, latestImpact, visibleDelta, semesterGrade, semesterBreakdown };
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

/* ------------------- Crisp Apple-style tactile audio ------------------- */
window.SFX = (() => {
  let ctx = null, lastSoftAt = 0;
  const enabled = () => Store.s?.settings?.sound !== false;
  const ac = () => {
    if (!ctx && typeof window !== 'undefined') {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) ctx = new Ctor();
    }
    return ctx;
  };
  function unlock() {
    try {
      const a = ac();
      if (a && a.state === 'suspended') a.resume().catch(() => {});
    } catch { }
  }
  function note(freq, dur = 0.06, vol = 0.05, delay = 0, type = 'sine', endFreq = null) {
    if (!enabled()) return;
    try {
      const a = ac();
      if (!a) return;
      if (a.state === 'suspended') a.resume().catch(() => {});
      const t = a.currentTime + delay;
      const o = a.createOscillator(), g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (endFreq && endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.007, dur * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch { }
  }
  const softReady = () => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - lastSoftAt < 45) return false;
    lastSoftAt = now;
    return true;
  };
  const markPriority = () => { lastSoftAt = typeof performance !== 'undefined' ? performance.now() : Date.now(); };
  return {
    unlock,
    nav: () => {
      if (!softReady()) return;
      note(540, 0.052, 0.056, 0, 'sine', 670);
      note(1080, 0.036, 0.018, 0.006, 'sine', 1240);
    },
    tap: () => {
      if (!softReady()) return;
      note(740, 0.038, 0.048, 0, 'sine', 610);
    },
    toggle: (on = true) => {
      if (!softReady()) return;
      if (on) note(520, 0.046, 0.048, 0, 'sine', 780);
      else note(650, 0.044, 0.040, 0, 'sine', 430);
    },
    close: () => {
      if (!softReady()) return;
      note(520, 0.038, 0.036, 0, 'sine', 390);
    },
    good: () => { markPriority(); note(587.33, 0.075, 0.056, 0); note(880, 0.12, 0.06, 0.052); },
    bad: () => { markPriority(); note(265, 0.11, 0.052, 0, 'triangle', 205); },
    ring: () => { markPriority(); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, 0.16, 0.054, i * 0.062)); },
  };
})();

/* ------------------------------ UI primitives ------------------------------ */
window.UI = (() => {
  const decodeToastText = s => String(s ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/gi, "'").replace(/&amp;/g, '&');
  function toast(msg, tone = 'info', opts = 3000) {
    const host = document.getElementById('toasts'); if (!host) return;
    const isObj = opts && typeof opts === 'object';
    const undoFn = isObj && typeof opts.undo === 'function' ? opts.undo : null;
    const ms = typeof opts === 'number' ? opts : (Number(isObj ? (opts.duration ?? opts.ms) : null) || (undoFn ? 4200 : 3000));
    const cls = tone === 'ok' ? 'success' : (tone || 'info');
    const t = document.createElement('div');
    t.className = `toast toast-${cls}${undoFn ? ' has-undo' : ''}`;
    t.setAttribute('role', 'status');
    const dismiss = () => {
      if (t._gone) return;
      t._gone = true;
      clearTimeout(t._timer);
      t.classList.remove('show');
      setTimeout(() => t.remove(), 280);
    };
    if (undoFn) {
      const span = document.createElement('span');
      span.className = 'toast-msg';
      span.textContent = decodeToastText(msg);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = String(opts.undoLabel || 'Undo');
      let undone = false;
      btn.onclick = e => {
        e.stopPropagation();
        if (undone) return;
        undone = true;
        SFX.tap?.();
        dismiss();
        try { undoFn(); } catch { }
      };
      t.appendChild(span);
      t.appendChild(btn);
    } else {
      t.textContent = decodeToastText(msg);
    }
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    while (host.children.length > 2) host.firstChild.remove();
    t._timer = setTimeout(dismiss, ms);
  }
  const FOCUSABLE_SEL = 'a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
  let modalLocked = false, activeCleanup = null, activeOnClose = null, prevFocusEl = null, activeTrap = null, inertEls = [];
  let lastOrigin = { x: 50, y: 50, at: 0 };
  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', e => {
      if (typeof innerWidth === 'number' && innerWidth > 0 && innerHeight > 0) {
        lastOrigin = {
          x: U.clamp(Math.round((e.clientX / innerWidth) * 100), 18, 82),
          y: U.clamp(Math.round((e.clientY / innerHeight) * 100), 16, 84),
          at: Date.now(),
        };
      }
    }, { capture: true, passive: true });
  }
  function runCleanup() {
    const fn = activeCleanup;
    activeCleanup = null;
    if (fn) { try { fn(); } catch { } }
  }
  function setBgInert(on) {
    if (on) {
      if (!inertEls.length) inertEls = [document.querySelector('.app'), document.querySelector('.tabbar')].filter(Boolean);
      inertEls.forEach(el => el.setAttribute('inert', ''));
    } else if (!document.getElementById('deetwiz-intro') && !document.getElementById('iab-gate')) {
      inertEls.forEach(el => el.removeAttribute('inert'));
      inertEls = [];
    }
  }
  function modal(html, { wide = false, locked = false, autofocus = false, modalClass = '', onClose, onCleanup } = {}) {
    const hadModal = !!document.getElementById('modal');
    if (!hadModal && document.activeElement && document.activeElement !== document.body && typeof document.activeElement.focus === 'function') {
      prevFocusEl = document.activeElement;
    }
    if (activeTrap) { document.removeEventListener('keydown', activeTrap, true); activeTrap = null; }
    runCleanup();
    activeOnClose = null;
    document.querySelectorAll('#modal, #modal-closing').forEach(x => x.remove());
    modalLocked = !!locked;
    if (typeof onCleanup === 'function') activeCleanup = onCleanup;
    if (typeof onClose === 'function') activeOnClose = onClose;
    const isSpot = modalClass === 'modal-spotlight';
    const wrap = document.createElement('div');
    wrap.className = `modal-wrap${isSpot ? ' is-spotlight' : ''}`;
    wrap.id = 'modal';
    wrap.innerHTML = `<div class="modal ${wide ? 'modal-wide' : ''} ${modalClass}" role="dialog" aria-modal="true"><div class="sheet-grabber"></div><button class="modal-x" data-close aria-label="Close" title="Close (Esc)" ${modalLocked ? 'hidden' : ''}>✕</button>${html}</div>`;
    let downOnBackdrop = false;
    wrap.addEventListener('pointerdown', e => { downOnBackdrop = (e.target === wrap); });
    wrap.addEventListener('click', e => {
      if (modalLocked) return;
      if ((e.target === wrap && downOnBackdrop) || e.target.closest('[data-close]')) { close(false); }
      downOnBackdrop = false;
    });
    const el = wrap.querySelector('.modal');
    const freshOrigin = Date.now() - lastOrigin.at < 900;
    const oxNum = freshOrigin ? U.clamp(lastOrigin.x, 18, 82) : 50;
    const oyNum = freshOrigin ? U.clamp(lastOrigin.y, 16, 84) : 50;
    for (const node of [wrap, el]) {
      if (node && node.style && typeof node.style.setProperty === 'function') {
        node.style.setProperty('--modal-ox', `${oxNum}%`);
        node.style.setProperty('--modal-ox-num', String(oxNum));
        node.style.setProperty('--modal-oy', `${oyNum}%`);
      }
    }
    activeTrap = e => {
      if (e.key !== 'Tab' || !wrap.isConnected) return;
      const items = [...el.querySelectorAll(FOCUSABLE_SEL)].filter(n => n.offsetParent !== null && !n.hidden);
      if (!items.length) { e.preventDefault(); return; }
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !el.contains(document.activeElement)) { e.preventDefault(); last.focus(); }
      } else if (document.activeElement === last || !el.contains(document.activeElement)) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', activeTrap, true);
    document.body.appendChild(wrap); document.body.classList.add('modal-open');
    setBgInert(true);
    requestAnimationFrame(() => wrap.classList.add('show'));
    const isCoarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    if (autofocus) {
      const firstIn = wrap.querySelector('input:not([type=checkbox]):not([type=hidden]),select,textarea');
      if (firstIn && typeof firstIn.focus === 'function') {
        try { firstIn.focus({ preventScroll: true }); } catch { }
      }
    } else if (!isCoarse) {
      setTimeout(() => { if (wrap.isConnected) wrap.querySelector('input:not([type=checkbox]):not([type=hidden]),select,textarea')?.focus(); }, 60);
    }
    el._unlock = () => {
      modalLocked = false;
      const x = el.querySelector('.modal-x');
      if (x) x.hidden = false;
    };
    el._onCleanup = fn => { activeCleanup = typeof fn === 'function' ? fn : null; };
    return el;
  }
  function isLocked() { return modalLocked; }
  function close(force = false) {
    if (modalLocked && !force) return false;
    modalLocked = false;
    const closeCb = !force ? activeOnClose : null;
    activeOnClose = null;
    if (activeTrap) { document.removeEventListener('keydown', activeTrap, true); activeTrap = null; }
    runCleanup();
    const wrap = document.getElementById('modal');
    if (wrap) {
      try {
        const focusedInModal = document.activeElement;
        if (focusedInModal && wrap.contains(focusedInModal) && typeof focusedInModal.blur === 'function') focusedInModal.blur();
      } catch { }
      wrap.style.pointerEvents = 'none';
      if (force) wrap.remove();
      else {
        wrap.id = 'modal-closing';
        wrap.classList.remove('show');
        setTimeout(() => wrap.remove(), 210);
      }
    }
    if (force) document.querySelectorAll('#modal-closing').forEach(x => x.remove());
    if (!document.getElementById('deetwiz-intro') && !document.getElementById('iab-gate')) {
      document.body.classList.remove('modal-open');
    }
    setBgInert(false);
    document.body.classList.remove('kb-open');
    window.App?.syncViewport?.();
    setTimeout(() => window.App?.syncViewport?.(), 260);
    const restore = prevFocusEl;
    prevFocusEl = null;
    if (restore && document.contains(restore) && typeof restore.focus === 'function') {
      setTimeout(() => { try { restore.focus({ preventScroll: true }); } catch { } }, 0);
    }
    if (closeCb) { try { closeCb(); } catch { } }
    return true;
  }
  function confirmSheet({ title = 'Confirm', message = '', confirmText = 'Confirm', cancelText = 'Cancel', danger = false, holdConfirm = false, holdMs = 850 } = {}) {
    return new Promise(resolve => {
      let settled = false, holdT = null;
      const done = v => { if (settled) return; settled = true; clearTimeout(holdT); close(true); resolve(v); };
      const btnHtml = holdConfirm
        ? `<button type="button" class="btn btn-danger btn-hold btn-lg btn-block" id="cfYes" aria-label="${U.esc(confirmText)} — press and hold"><span class="btn-hold-fill" aria-hidden="true"></span><span class="btn-hold-lbl">Hold to ${U.esc(confirmText)}</span></button>`
        : `<button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-lg btn-block" id="cfYes">${U.esc(confirmText)}</button>`;
      const m = modal(`<h2>${U.esc(title)}</h2>${message ? `<p class="muted small" style="margin-bottom:16px">${U.esc(message)}</p>` : ''}
        <div class="sheet-actions">
          ${btnHtml}
          <button type="button" class="btn btn-secondary btn-lg btn-block" id="cfNo">${U.esc(cancelText)}</button>
        </div>`, { onClose: () => done(false), onCleanup: () => clearTimeout(holdT) });
      const yes = m.querySelector('#cfYes');
      if (holdConfirm && yes) {
        yes.style.setProperty('--hold-ms', `${holdMs}ms`);
        const startHold = e => {
          if (e.type === 'pointerdown' && e.pointerType === 'mouse' && e.button !== 0) return;
          if (holdT) return;
          SFX.tap();
          yes.classList.add('is-holding');
          holdT = setTimeout(() => { holdT = null; SFX.good(); done(true); }, holdMs);
        };
        const cancelHold = () => {
          if (!holdT) return;
          clearTimeout(holdT); holdT = null;
          yes.classList.remove('is-holding');
        };
        yes.addEventListener('pointerdown', startHold);
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => yes.addEventListener(ev, cancelHold));
        yes.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startHold(e); } });
        yes.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') cancelHold(); });
      } else if (yes) {
        yes.onclick = () => done(true);
      }
      m.querySelector('#cfNo').onclick = () => done(false);
    });
  }
  function btnMorph(btn, state = 'idle', label = '') {
    if (!btn) return;
    btn.classList.remove('is-loading', 'is-done');
    if (state === 'loading') {
      if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add('is-loading');
      const txtEl = btn.querySelector('.lp-go-txt');
      if (txtEl && label) txtEl.textContent = label;
      else if (label) btn.innerHTML = `<span class="btn-spin" aria-hidden="true"></span><span>${U.esc(label)}</span>`;
    } else if (state === 'done') {
      btn.disabled = false;
      btn.classList.add('is-done');
      const txtEl = btn.querySelector('.lp-go-txt');
      if (txtEl && label) txtEl.textContent = label;
      else if (label) btn.innerHTML = `${Ico.check()}<span>${U.esc(label)}</span>`;
    } else {
      btn.disabled = false;
      if (label) {
        const txtEl = btn.querySelector('.lp-go-txt');
        if (txtEl) txtEl.textContent = label;
        else if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
        else btn.textContent = label;
      } else if (btn.dataset.origHtml) {
        btn.innerHTML = btn.dataset.origHtml;
      }
    }
  }
  function skeleton(kind = 'rows', count = 3) {
    if (kind === 'rank') {
      return `<div class="skel-wrap" aria-hidden="true"><div class="skel-line lg" style="width:42%"></div><div class="skel-line" style="width:68%"></div><div class="skel-box" style="height:128px;margin-top:8px"></div></div>`;
    }
    return `<div class="skel-wrap" aria-hidden="true">${Array.from({ length: count }, (_, i) =>
      `<div class="skel-row"><span class="skel-dot"></span><div class="grow"><div class="skel-line" style="width:${64 - (i % 3) * 11}%"></div><div class="skel-line sm" style="width:${42 + (i % 2) * 14}%"></div></div></div>`
    ).join('')}</div>`;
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
        </form>`, { autofocus: true, onClose: () => done(null) });
      const inp = m.querySelector('#pfIn');
      if (inp) {
        try { inp.focus({ preventScroll: true }); inp.select?.(); } catch { }
      }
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
  const heroStars = () => '<span class="hero-stars" aria-hidden="true"><i class="st-lg">✦</i><i class="st-sm">✧</i><i class="st-moon">☽</i><i class="st-md">✦</i><i class="st-xs">✧</i></span>';
  const appIcon = (icoKey, tone = 'blue', size = '') => `<span class="ios-ico ios-${tone}${size ? ` ${size}` : ''}" aria-hidden="true">${Ico[icoKey] ? Ico[icoKey]() : ''}</span>`;
  const bar = (pct, color = 'var(--blue)') => `<div class="bar"><div class="bar-fill" style="width:${U.clamp(pct || 0, 0, 100)}%;background:${color}"></div></div>`;
  const empty = (icon, title, sub, btn = '') => `<div class="empty"><div class="empty-icon">${icon}</div><h3>${title}</h3><p>${sub}</p>${btn}</div>`;
  function sparkline(values, w = 260, h = 52, color = 'var(--green)') {
    const v = values.filter(x => x != null); if (v.length < 2) return '';
    const min = Math.min(...v) - 0.05, max = Math.max(...v) + 0.05, y = val => h - ((val - min) / (max - min || 1)) * h;
    return `<svg class="spark" viewBox="-2 -4 ${w + 4} ${h + 8}" preserveAspectRatio="none"><polyline points="${v.map((val, i) => `${(i / (v.length - 1)) * w},${y(val)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  return { toast, modal, close, isLocked, confirm: confirmSheet, prompt: promptSheet, btnMorph, skeleton, ring, activityRings, heroStars, appIcon, bar, empty, sparkline };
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
  const RING_OPTIONS = [
    { id: 'study', name: 'Study Goal', short: 'Study', desc: 'Daily flashcards toward 15 cards' },
    { id: 'grades', name: 'Class Grades', short: 'Grades', desc: 'Current quarter average & A’s' },
    { id: 'streak', name: 'Daily Streak', short: 'Streak', desc: 'Daily activity & streak momentum' },
    { id: 'gpa', name: 'GPA / Avg', short: 'GPA', desc: 'Weighted GPA (6.0) or overall average' },
    { id: 'credits', name: 'Grad Credits', short: 'Credits', desc: 'Credits earned toward 26-credit goal' },
    { id: 'service', name: 'Service Hours', short: 'Service', desc: 'Volunteer hours or stars progress' },
    { id: 'attendance', name: 'Attendance', short: 'Attend', desc: 'Unreported absence status' },
    { id: 'week', name: 'Week Progress', short: 'Week', desc: 'Reminders & Canvas items done' },
  ];
  const RING_DEFAULT = ['study', 'grades', 'streak'];
  const RING_COLORS = ['var(--ring-study)', 'var(--ring-goals)', 'var(--ring-move)'];

  function getRingConfig(s = Store.s) {
    const raw = s?.settings?.ringConfig;
    const validIds = new Set(RING_OPTIONS.map(o => o.id));
    if (Array.isArray(raw) && raw.length === 3 && raw.every(k => validIds.has(k))) return [...raw];
    return [...RING_DEFAULT];
  }

  function rings() {
    const s = Store.s, r = ensureToday(), cq = Book.currentQuarter();
    const studyGoal = 15;
    const studyPct = Math.min(100, Math.round(r.cardsToday / studyGoal * 100));
    const rawGrades = s.classes.map(c => Book.quarterGrade(c, cq)).filter(v => v != null && v !== '');
    let strong = 0, totalScore = 0, scoredCount = 0;
    for (const v of rawGrades) {
      const m = window.FISD?.formatGradeMark ? FISD.formatGradeMark(v, s.profile?.schoolLevel || s.student?.schoolLevel) : { numeric: Number(v), tone: Number(v) >= 90 ? 'great' : 'good' };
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

    // Compute additional customizable ring metrics cleanly
    const gpaObj = window.App?.gpaNow ? App.gpaNow({ useWhatIf: App.hasAnyWhatIf?.() }) : null;
    const gpaPct = lvl === 'high' && gpaObj?.weighted != null
      ? U.clamp(Math.round((gpaObj.weighted / 6.0) * 100), 0, 100)
      : standPct;
    const gpaLbl = lvl === 'high' && gpaObj?.weighted != null
      ? `${U.fix(gpaObj.weighted, 3)} / 6.0`
      : (scoredCount ? `${standPct}% avg` : 'No grades yet');

    const creds = window.App?.creditSummary ? App.creditSummary() : null;
    const earnedCr = creds?.total?.earned || 0;
    const credPct = lvl === 'high'
      ? U.clamp(Math.round((earnedCr / 26) * 100), 0, 100)
      : U.clamp(Math.round((strong / Math.max(1, scoredCount)) * 100), 0, 100);
    const credLbl = lvl === 'high'
      ? `${U.fix(earnedCr, 1)} / 26 cr`
      : `${scoredCount} active classes`;

    const hrs = U.sum((s.service || []).map(x => Number(x.hours) || 0));
    const svcGoal = lvl === 'elementary' ? (hrs < 5 ? 5 : hrs < 10 ? 10 : 20) : lvl === 'middle' ? 20 : 100;
    const svcPct = U.clamp(Math.round((hrs / svcGoal) * 100), 0, 100);
    const svcLbl = lvl === 'elementary'
      ? `${Math.round(hrs)} / ${svcGoal} ⭐`
      : `${U.fix(hrs, hrs % 1 ? 1 : 0)} / ${svcGoal}h`;

    const unrepCount = window.Notif?.unreportedAbsences ? Notif.unreportedAbsences().length : 0;
    const attPct = unrepCount === 0 ? 100 : U.clamp(100 - unrepCount * 22, 12, 85);
    const attLbl = unrepCount === 0 ? 'All clear' : `${unrepCount} unreported`;

    const today = U.dateKey(), week = U.dateKey(new Date(Date.now() + 7 * 864e5));
    const wkEvents = (s.events || []).filter(e => e.date && e.date >= today && e.date <= week);
    const wkCanvas = (s.canvas?.items || []).filter(i => i.due && i.due >= today && i.due <= week);
    const wkTotal = wkEvents.length + wkCanvas.length;
    const wkDone = wkEvents.filter(e => e.done).length + wkCanvas.filter(i => i.submitted).length;
    const wkPct = wkTotal ? Math.round((wkDone / wkTotal) * 100) : 100;
    const wkLbl = wkTotal ? `${wkDone}/${wkTotal} done` : 'All clear this week';

    const byId = {
      study: { id: 'study', name: 'Study Goal', short: 'Study', pct: studyPct, label: `${r.cardsToday}/${studyGoal} cards` },
      grades: { id: 'grades', name: 'Class Grades', short: 'Grades', pct: standPct, label: scoredCount ? `${strong}/${scoredCount} ${lvl === 'elementary' ? 'top marks' : 'A’s'}` : 'No grades yet' },
      streak: { id: 'streak', name: 'Daily Streak', short: 'Streak', pct: movePct, label: `${s.game.streak || 0}-day streak` },
      gpa: { id: 'gpa', name: lvl === 'high' ? 'Weighted GPA' : 'Overall Avg', short: lvl === 'high' ? 'GPA' : 'Avg', pct: gpaPct, label: gpaLbl },
      credits: { id: 'credits', name: lvl === 'high' ? 'Grad Credits' : 'Classes', short: lvl === 'high' ? 'Credits' : 'Classes', pct: credPct, label: credLbl },
      service: { id: 'service', name: lvl === 'elementary' ? 'Badges & Stars' : 'Service Hours', short: lvl === 'elementary' ? 'Stars' : 'Service', pct: svcPct, label: svcLbl },
      attendance: { id: 'attendance', name: 'Attendance', short: 'Attend', pct: attPct, label: attLbl },
      week: { id: 'week', name: 'Week Progress', short: 'Week', pct: wkPct, label: wkLbl },
    };
    const cfg = getRingConfig(s);
    const slots = cfg.map((id, idx) => ({ ...(byId[id] || byId[RING_DEFAULT[idx]]), col: RING_COLORS[idx] }));
    return {
      study: byId.study,
      standing: byId.grades,
      move: byId.streak,
      slots,
      byId,
    };
  }
  function markActive() {
    const g = Store.s.game, today = U.dateKey();
    g.activity[today] = (g.activity[today] || 0) + 1;
    if (g.lastActive === today) { syncStats(); return; }
    const gap = g.lastActive ? U.daysBetween(U.parseDate(g.lastActive), new Date()) : null;
    if (gap != null && gap < 0) { syncStats(); return; }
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
    'All your classes, grades, and GPA in one spot.',
    'Check what is due today and stay ahead this week.',
    'Quick review sessions beat last-minute cramming.',
    'Tap any class to test What-If scores on upcoming tests.',
    'Keep an eye on attendance and upcoming assignments.',
  ];
  function dailyLine(todayKey, activeBreak) {
    if (activeBreak) return 'Enjoy the break. Your grades and classes will be ready when school resumes.';
    return LINES[U.hashStr(todayKey) % LINES.length];
  }
  return { rings, RING_OPTIONS, RING_DEFAULT, getRingConfig, markActive, logCard, logCheck, addXP, syncStats, LINES, dailyLine };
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
      if (cached && (Math.abs(cached.x - x) > 1 || Math.abs(cached.y - y) > 1 || cached.scrubbed)) {
        lens.classList.add('no-anim');
        lens.style.opacity = '1';
        lens.style.width = `${cached.w}px`;
        lens.style.height = `${cached.h}px`;
        lens.style.transform = `translate3d(${cached.x}px, ${cached.y}px, 0)${cached.scrubbed ? ' scale(1.06)' : ''}`;
        lens.dataset.x = String(cached.x);
        lens.dataset.y = String(cached.y);
        void lens.offsetWidth;
        lens.classList.remove('no-anim');
      } else {
        instant = true;
      }
    }
    const prevX = Number(lens.dataset.x);
    const prevY = Number(lens.dataset.y);
    const wasScrubbed = lens.dataset.scrubbed === '1';
    delete lens.dataset.scrubbed;
    if (instant) {
      lens.classList.add('no-anim');
      lens.style.opacity = '1';
      if (lens.dataset.w !== String(w)) { lens.style.width = `${w}px`; lens.dataset.w = String(w); }
      if (lens.dataset.h !== String(h)) { lens.style.height = `${h}px`; lens.dataset.h = String(h); }
      lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      lens.dataset.x = String(x);
      lens.dataset.y = String(y);
      if (cacheKey) segCache.set(cacheKey, { x, y, w, h, scrubbed: false });
      void lens.offsetWidth;
      lens.classList.remove('no-anim');
      return;
    }
    lens.style.opacity = '1';
    if (lens.dataset.w !== String(w)) { lens.style.width = `${w}px`; lens.dataset.w = String(w); }
    if (lens.dataset.h !== String(h)) { lens.style.height = `${h}px`; lens.dataset.h = String(h); }
    lens.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    lens.dataset.x = String(x);
    lens.dataset.y = String(y);
    if (cacheKey) segCache.set(cacheKey, { x, y, w, h, scrubbed: false });
    const moved = (!isNaN(prevX) && Math.abs(prevX - x) > 1.5) || (!isNaN(prevY) && Math.abs(prevY - y) > 1.5);
    if (wasScrubbed || moved) {
      lens.classList.remove('no-anim');
      // iOS 26 App Store Liquid Bubble Leap on tab tap!
      if (container.id === 'tabbar' && !wasScrubbed && !isNaN(prevX) && Math.abs(prevX - x) > 6) {
        container.classList.remove('lg-hopping');
        void container.offsetWidth;
        container.classList.add('lg-hopping');
        clearTimeout(container._hopT);
        container._hopT = setTimeout(() => container.classList.remove('lg-hopping'), 360);
      }
    }
  }

  let syncLensRaf = 0, pendingLensInstant = false, pendingLensScope = '';
  function syncLenses(instant = false, scopeKey = '') {
    if (typeof document === 'undefined') return;
    if (instant) pendingLensInstant = true;
    if (scopeKey) pendingLensScope = scopeKey;
    if (syncLensRaf) return;
    syncLensRaf = requestAnimationFrame(() => {
      syncLensRaf = 0;
      const inst = pendingLensInstant, sc = pendingLensScope;
      pendingLensInstant = false; pendingLensScope = '';
      positionLens(document.getElementById('tabbar'), inst);
      positionLens(document.getElementById('nav'), inst);
      const viewSegs = [...document.querySelectorAll('#view .segmented')];
      document.querySelectorAll('.segmented').forEach(seg => {
        const idx = viewSegs.indexOf(seg);
        const key = (sc && idx >= 0) ? `${sc}:${idx}` : '';
        positionLens(seg, inst, key);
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
    const isTab = s.container.id === 'tabbar';
    const prevX = s.curX;
    const dx = s.targetX - s.curX;
    s.curX = Math.abs(dx) < 0.25 ? s.targetX : s.curX + dx * (isTab ? 0.46 : 0.42);
    const velX = s.curX - prevX;
    const vel = Math.abs(velX);
    const velStretch = isTab ? Math.min(0.14, vel * 0.0085) : Math.min(0.06, vel * 0.004);
    const overStretch = Math.min(0.12, Math.abs(s.over || 0) / 100);
    // Velocity tilt (Reel 5 #9): dynamic micro-tilt opposite drag inertia for weighted physical feel
    const tilt = U.clamp(velX * (isTab ? 0.22 : 0.14), -4.5, 4.5).toFixed(2);
    // Authentic iOS 26 App Store floating crystal magnifying droplet (tall, bulbous overhang on #tabbar!)
    const baseSX = isTab ? 1.15 : 1.05;
    const baseSY = isTab ? 1.28 : 1.05;
    const sx = (baseSX + velStretch + overStretch).toFixed(3);
    const sy = (baseSY - velStretch * 0.42 - overStretch * 0.35).toFixed(3);
    const liftY = isTab ? (s.curY - 1) : s.curY;
    s.lens.style.transform = `translate3d(${s.curX.toFixed(1)}px, ${liftY}px, 0) scale(${sx}, ${sy}) rotate(${tilt}deg)`;
    s.lens.dataset.x = String(s.curX);
    s.lens.dataset.scrubbed = '1';
    if (Math.abs(s.targetX - s.curX) >= 0.25 || vel >= 0.25) {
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
    const rawX = localX - box.w / 2;
    const clamped = U.clamp(rawX, geo.minX, maxX);
    const over = rawX < geo.minX ? rawX - geo.minX : rawX > maxX ? rawX - maxX : 0;
    s.over = over ? Math.sign(over) * 14 * (1 - Math.exp(-Math.abs(over) / 34)) : 0;
    s.targetX = clamped + s.over;
    if (!s.raf) s.raf = requestAnimationFrame(scrubFrame);
  }

  function endScrub(commit) {
    if (!scrub) return;
    const { container, pointerId, active, target, raf: sRaf, holdTimer } = scrub;
    if (sRaf) cancelAnimationFrame(sRaf);
    if (holdTimer) clearTimeout(holdTimer);
    scrub = null;
    if (!active) return;
    try { if (container.hasPointerCapture?.(pointerId)) container.releasePointerCapture(pointerId); } catch { }
    container.classList.remove('lg-scrubbing');
    container.querySelectorAll('.lg-scrub-over').forEach(el => el.classList.remove('lg-scrub-over'));
    suppressClickUntil = performance.now() + 260;

    if (commit && target && target.isConnected) {
      if (container.id === 'tabbar') SFX.nav();
      else SFX.tap();
      if (container.id === 'tabbar') {
        const href = target.getAttribute('href');
        if (href && location.hash !== href) {
          container.querySelectorAll(':scope > a').forEach(a => a.classList.toggle('active', a === target));
          positionLens(container, false);
          if (window.App?.navigate) window.App.navigate(href);
          else location.hash = href;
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

  function engageScrub(pointerId, clientX) {
    if (!scrub || scrub.active || !scrub.container.isConnected) return false;
    const geo = measureScrubGeometry(scrub.container);
    if (!geo) { scrub = null; return false; }
    const lens = ensureScrubLens(scrub.container, geo.boxes[0].el);
    const startBox = pickScrubBox(geo.boxes, (clientX - geo.rectLeft) + geo.scrollLeft);
    scrub.active = true;
    scrub.geo = geo;
    scrub.lens = lens;
    scrub.curX = Number(lens.dataset.x);
    if (isNaN(scrub.curX)) scrub.curX = startBox.x;
    scrub.curY = startBox.y;
    scrub.targetX = scrub.curX;
    lens.style.opacity = '1';
    scrub.container.classList.add('lg-scrubbing');
    try { scrub.container.setPointerCapture?.(pointerId); } catch { }
    updateScrub(clientX);
    return true;
  }

  function init() {
    if (initialized || typeof document === 'undefined') return;
    initialized = true;

    // Prevent native HTML link-drag inside #tabbar / .segmented so mouse & touch scrubbing works directly on tabs
    document.addEventListener('dragstart', e => {
      if (e.target?.closest?.(SCRUB_CONTAINERS)) e.preventDefault();
    });

    // Suppress accidental native click immediately following a fast tap or horizontal scrub gesture
    document.addEventListener('click', e => {
      if (activatingScrub) return;
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
        suppressClickUntil = 0;
      }
    }, true);

    // iOS 26 App Store 120fps Press-Hold & Drag Liquid Glass Magnifying Droplet on #tabbar & .segmented
    document.addEventListener('pointerdown', e => {
      suppressClickUntil = 0;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const container = e.target?.closest?.(SCRUB_CONTAINERS);
      if (!container) return;
      const items = scrubItems(container);
      if (!items.length) return;
      const isTab = container.id === 'tabbar';
      scrub = { container, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, startTarget: e.target, active: false, target: null, geo: null, lens: null, curX: 0, curY: 0, targetX: 0, raf: 0, holdTimer: 0 };
      // Press-and-hold bloom on #tabbar: blooms into the floating crystal droplet after 130ms just like iOS 26 App Store!
      if (isTab) {
        const pid = e.pointerId, cx = e.clientX;
        scrub.holdTimer = setTimeout(() => {
          if (scrub && !scrub.active && scrub.pointerId === pid) {
            if (engageScrub(pid, cx)) SFX.tap();
          }
        }, 130);
      }
    }, { passive: true });

    document.addEventListener('pointermove', e => {
      if (!scrub || e.pointerId !== scrub.pointerId) return;
      if (!scrub.container.isConnected) { if (scrub.raf) cancelAnimationFrame(scrub.raf); if (scrub.holdTimer) clearTimeout(scrub.holdTimer); scrub = null; return; }
      const dx = e.clientX - scrub.startX, dy = e.clientY - scrub.startY;
      if (!scrub.active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.3) { if (scrub.holdTimer) clearTimeout(scrub.holdTimer); scrub = null; return; }
        if (Math.abs(dx) <= 4) return;
        if (scrub.holdTimer) { clearTimeout(scrub.holdTimer); scrub.holdTimer = 0; }
        if (!engageScrub(e.pointerId, e.clientX)) return;
      }
      updateScrub(e.clientX);
      castDust(e.clientX, e.clientY);
    }, { passive: true });

    document.addEventListener('pointerup', e => {
      if (!scrub || e.pointerId !== scrub.pointerId) return;
      // Mobile PWA Fast pointerup Tabbar Navigation: clean tap (<6px travel, !scrub.active) routes immediately (~80-120ms faster!)
      if (!scrub.active && scrub.container.id === 'tabbar') {
        const travel = Math.hypot(e.clientX - scrub.startX, e.clientY - scrub.startY);
        const tapLink = scrub.startTarget?.closest?.('#tabbar > a[href^="#/"]');
        const s = scrub;
        if (s.holdTimer) clearTimeout(s.holdTimer);
        if (s.raf) cancelAnimationFrame(s.raf);
        scrub = null;
        if (travel < 6 && tapLink && tapLink.isConnected) {
          const href = tapLink.getAttribute('href');
          suppressClickUntil = performance.now() + 340;
          SFX.nav();
          if (e.clientX || e.clientY) castSparkle(e.clientX, e.clientY, 6);
          if (href && location.hash !== href) {
            s.container.querySelectorAll(':scope > a').forEach(a => a.classList.toggle('active', a === tapLink));
            positionLens(s.container, false);
            if (window.App?.navigate) window.App.navigate(href);
            else location.hash = href;
          }
          return;
        }
        return;
      }
      endScrub(true);
    }, { passive: true });

    document.addEventListener('pointercancel', e => {
      if (scrub && e.pointerId === scrub.pointerId) endScrub(false);
    }, { passive: true });

    addEventListener('blur', () => { if (scrub) endScrub(false); }, { passive: true });
    let lastLensW = innerWidth, lensResizeRaf = 0;
    addEventListener('resize', () => {
      if (innerWidth === lastLensW) return;
      lastLensW = innerWidth;
      if (!lensResizeRaf) lensResizeRaf = requestAnimationFrame(() => { lensResizeRaf = 0; syncLenses(true); });
    }, { passive: true });
    addEventListener('orientationchange', () => setTimeout(() => syncLenses(true), 120), { passive: true });
    if (typeof ResizeObserver === 'function') {
      const tb = document.getElementById('tabbar');
      if (tb) {
        const tbRo = new ResizeObserver(() => { if (!scrub) positionLens(tb, true); });
        tbRo.observe(tb);
      }
    }

    // Pause idle background sky animations during active scroll so mobile Safari stays locked at 120fps
    let scrollPauseTimer = 0;
    addEventListener('scroll', () => {
      if (!document.body.classList.contains('is-scrolling')) document.body.classList.add('is-scrolling');
      clearTimeout(scrollPauseTimer);
      scrollPauseTimer = setTimeout(() => document.body.classList.remove('is-scrolling'), 140);
    }, { passive: true });

    // Pre-unlock Web Audio on the very first user gesture so the first tap plays with zero latency
    document.addEventListener('pointerdown', () => SFX.unlock(), { once: true, capture: true, passive: true });
    document.addEventListener('keydown', () => SFX.unlock(), { once: true, capture: true, passive: true });

    // App-wide tactile sound effects + Zero-reflow Magic Wand Tap Sparkles (capture phase)
    const NAV_SFX_SEL = '#nav a, #tabbar a, .quick-tile, .brand';
    const CLOSE_SFX_SEL = '[data-close], .modal-x';
    const TAP_SFX_SEL = '.btn, .icon-btn, .pill-btn, .avatar-btn, .acct-pill, .spotlight-bar, .segmented button, .demo-chip, .grade-row, .sem-row, .folder-card, a.list-row, .list-row[data-a], summary, .c-day:not(.empty), .check-circle, .flipper, .tile, .app-legal-btn, .text-link, [data-a], [data-route], [data-open], [data-go]';
    const SPARK_SEL = '.btn-primary, .btn-secondary, .demo-chip, .segmented button, .tabbar a, .nav a, .grade-row, .list-row, .folder-card, .metric, .quick-tile, .icon-btn, .pill-btn, .avatar-btn, summary, .c-day:not(.empty), .check-circle, .mc-opt, [data-magic]';
    document.addEventListener('click', e => {
      const target = e.target;
      const navHit = target?.closest?.(NAV_SFX_SEL);
      if (navHit && !navHit.disabled) {
        SFX.nav();
      } else if (target?.closest?.(CLOSE_SFX_SEL)) {
        SFX.close();
      } else if (!target?.closest?.('.mc-opt, .rate, input, select, textarea, label')) {
        const tapHit = target?.closest?.(TAP_SFX_SEL);
        if (tapHit && !tapHit.disabled) SFX.tap();
      }
      if (e.clientX === 0 && e.clientY === 0) return;
      const hit = target?.closest?.(SPARK_SEL);
      if (hit && !hit.disabled) {
        const big = hit.classList.contains('btn-primary') || hit.classList.contains('quick-tile');
        castSparkle(e.clientX, e.clientY, big ? 9 : 6);
      }
    }, { capture: true, passive: true });
    document.addEventListener('change', e => {
      const t = e.target;
      if (!t || t.disabled) return;
      if (t.matches?.('input[type="checkbox"], input[type="radio"]')) {
        SFX.toggle(!!t.checked);
        // iOS Toggle Squash & Stretch micro-interaction (Reel 5 #1)
        const sw = t.closest?.('.switch');
        if (sw) {
          sw.classList.remove('is-squashing');
          void sw.offsetWidth;
          sw.classList.add('is-squashing');
          clearTimeout(sw._sqT);
          sw._sqT = setTimeout(() => sw.classList.remove('is-squashing'), 260);
        }
      } else if (t.matches?.('select')) SFX.tap();
    }, { capture: true, passive: true });

    // Fast Pointerdown Sidebar Nav on ALL pointer types (mouse, touch, pen — Reel 9 #10)
    document.addEventListener('pointerdown', e => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const navLink = e.target?.closest?.('#nav a[href^="#/"]');
      if (!navLink) return;
      const href = navLink.getAttribute('href');
      if (href && location.hash !== href && window.App?.navigate) {
        suppressClickUntil = performance.now() + 340;
        const nav = document.getElementById('nav');
        if (nav) {
          nav.querySelectorAll(':scope > a').forEach(a => a.classList.toggle('active', a === navLink));
          positionLens(nav, false);
        }
        SFX.nav();
        if (e.clientX || e.clientY) castSparkle(e.clientX, e.clientY, 6);
        window.App.navigate(href);
      }
    }, { passive: true });

    const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Desktop Fine-Pointer Magnetic Pull (Reel 5 #3 — cleared cleanly on scroll/resize so rect never goes stale)
    if (typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
      const MAG_SEL = '.btn-primary:not(.btn-block), .topbar .icon-btn, .hero-pen-btn';
      let magEl = null, magRect = null;
      const resetMag = () => {
        if (!magEl) return;
        magEl.style.removeProperty('--mag-x');
        magEl.style.removeProperty('--mag-y');
        magEl = null; magRect = null;
      };
      document.addEventListener('pointerover', e => {
        const hit = e.target?.closest?.(MAG_SEL);
        if (!hit || hit.disabled || hit === magEl) return;
        resetMag();
        magEl = hit;
        magRect = hit.getBoundingClientRect();
      }, { passive: true });
      document.addEventListener('pointermove', e => {
        if (!magEl || !magRect || !magEl.isConnected) { resetMag(); return; }
        if (!magEl.matches(':hover')) { resetMag(); return; }
        const dx = U.clamp(((e.clientX - (magRect.left + magRect.width / 2)) / Math.max(1, magRect.width / 2)) * 3.5, -3.5, 3.5);
        const dy = U.clamp(((e.clientY - (magRect.top + magRect.height / 2)) / Math.max(1, magRect.height / 2)) * 3.5, -3.5, 3.5);
        magEl.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        magEl.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      }, { passive: true });
      document.addEventListener('pointerout', e => {
        if (magEl && !magEl.contains(e.relatedTarget)) resetMag();
      }, { passive: true });
      addEventListener('scroll', resetMag, { passive: true });
      addEventListener('resize', resetMag, { passive: true });
    }

    // Mobile PWA Active Touch-Contact Magnetism + Touch Specular Sheens (100% Parity with Desktop!)
    if (typeof matchMedia === 'function' && !reducedMotion) {
      const TOUCH_MAG_SEL = '.btn-primary:not(.btn-block), .topbar .icon-btn, .hero-pen-btn, .quick-tile, .folder-card';
      const SHEEN_SEL = '.btn-primary, .stock-pill.g-a, .quick-tile, .folder-card';
      let activeTouchMag = null;
      const clearTouchMag = () => {
        if (!activeTouchMag) return;
        const el = activeTouchMag;
        activeTouchMag = null;
        el.classList.remove('is-touch-mag');
        el.style.removeProperty('--mag-x');
        el.style.removeProperty('--mag-y');
      };
      document.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const sheenHit = e.target?.closest?.(SHEEN_SEL);
        if (sheenHit && !sheenHit.disabled) {
          sheenHit.classList.remove('is-sheening');
          void sheenHit.offsetWidth;
          sheenHit.classList.add('is-sheening');
          clearTimeout(sheenHit._sheenT);
          sheenHit._sheenT = setTimeout(() => { if (sheenHit.isConnected) sheenHit.classList.remove('is-sheening'); }, 580);
        }
        const magHit = e.target?.closest?.(TOUCH_MAG_SEL);
        if (!magHit || magHit.disabled) return;
        clearTouchMag();
        const r = magHit.getBoundingClientRect?.();
        if (!r || !r.width || !r.height) return;
        const dx = U.clamp(((e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width / 2)) * 3, -3, 3);
        const dy = U.clamp(((e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height / 2)) * 3, -3, 3);
        magHit.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        magHit.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
        magHit.classList.add('is-touch-mag');
        activeTouchMag = magHit;
      }, { passive: true });
      document.addEventListener('pointerup', clearTouchMag, { passive: true });
      document.addEventListener('pointercancel', clearTouchMag, { passive: true });
      addEventListener('blur', clearTouchMag, { passive: true });
      addEventListener('scroll', clearTouchMag, { passive: true });
    }

    window.RubberBand?.init?.();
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
    const cols = window.Theme?.palette?.()?.dust || ['#0066FF', '#FFE11A', '#FFFFFF', '#14D65C'];
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.color = cols[Math.floor(Math.random() * cols.length)];
    el.textContent = Math.random() > 0.4 ? '✦' : '✧';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 440);
  }

  function castSparkle(cx, cy, count = 7) {
    if (typeof document === 'undefined' || !document.body || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (matchMedia('(pointer: coarse)').matches) count = Math.min(count, 7);
    const host = document.createElement('div');
    host.className = 'wand-burst';
    host.setAttribute('aria-hidden', 'true');
    host.style.left = `${cx}px`;
    host.style.top = `${cy}px`;
    const cols = window.Theme?.palette?.()?.spark || ['#60A5FA', '#93C5FD', '#FACC15', '#FFFFFF'];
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
    const cols = window.Theme?.palette?.()?.spark || ['#60A5FA', '#93C5FD', '#FACC15', '#FFFFFF'];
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
    const counters = [];
    root.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.dataset.count);
      const dec = Number(el.dataset.dec || 0);
      const suffix = el.dataset.suffix || '';
      const useFmtDec = dec > 0 || el.dataset.fmtDec != null || !!el.querySelector?.('.dec-dim');
      if (isNaN(target) || target === 0) return;
      counters.push({ el, start: target * 0.72, target, dec, suffix, useFmtDec });
    });
    if (counters.length) {
      const dur = 380, t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        let anyAlive = false;
        for (const c of counters) {
          if (!c.el.isConnected) continue;
          anyAlive = true;
          const val = p < 1 ? c.start + (c.target - c.start) * eased : c.target;
          if (c.useFmtDec && c.dec > 0) {
            c.el.innerHTML = U.fmtDec(val, c.dec) + U.esc(c.suffix);
          } else {
            c.el.textContent = (c.dec > 0 ? val.toFixed(c.dec) : String(Math.round(val))) + c.suffix;
          }
        }
        if (p < 1 && anyAlive) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  return { init, snapshotLenses, syncLenses, positionLens, castDust, castSparkle, sparkle, animateEntry };
})();

/* ------------------- Dual-Edition Theme & Seasonal Engine (v15.1) -------------------
   Alpine Cobalt & Solar Spark synchronized across CSS, SVGs & Canvas FX:
   - Alpine Daylight (Light Mode): Cool Mist + Royal Cobalt + Solar Gold Spark
   - Midnight Cobalt (Dark Mode): Obsidian-Navy + Cobalt Blue + Solar Gold Spark
   ------------------------------------------------------------------------------------ */
window.Theme = (() => {
  let renderedSeasonKey = '';

  const EDITIONS = {
    daylight: {
      id: 'daylight',
      name: 'Blue & White',
      isDark: false,
      themeColor: '#EDF4FF',
      accent: '#0066FF',
      accent2: '#FFE11A',
      accent2Text: '#C98200',
      green: '#14D65C',
      cyan: '#00A3FF',
      dust: ['#0066FF', '#2B86FF', '#FFE11A', '#14D65C'],
      spark: ['#0066FF', '#2B86FF', '#FFE11A', '#14D65C'],
      confetti: ['#0066FF', '#2B86FF', '#FFE11A', '#14D65C', '#FFFFFF'],
    },
    midnight: {
      id: 'midnight',
      name: 'Midnight Blue',
      isDark: true,
      themeColor: '#040C24',
      accent: '#1A7BFF',
      accent2: '#FFE11A',
      accent2Text: '#FFE11A',
      green: '#1CE064',
      cyan: '#38C8FF',
      dust: ['#1A7BFF', '#66B2FF', '#FFE11A', '#FFFFFF'],
      spark: ['#66B2FF', '#FFFFFF', '#FFE11A', '#1CE064'],
      confetti: ['#1A7BFF', '#66B2FF', '#FFE11A', '#1CE064', '#FFFFFF'],
    },
  };

  function isDark() {
    if (typeof document === 'undefined') return true;
    return document.documentElement?.dataset?.theme === 'dark';
  }

  function palette(forceDark) {
    const dark = typeof forceDark === 'boolean' ? forceDark : isDark();
    return dark ? EDITIONS.midnight : EDITIONS.daylight;
  }

  function getSeason(date = new Date(), overrideId) {
    const ov = overrideId !== undefined ? overrideId : (Store.s?.settings?.seasonOverride || 'auto');
    const bday = Store.s?.profile?.birthday || '';
    if (typeof window.getActiveSeason === 'function') return window.getActiveSeason(date, ov, bday);
    return {
      id: 'classic', name: 'DeetWiz Signature', shortName: 'Signature', badge: 'Signature', icon: '✦',
      flareA: '#0066FF', flareB: '#FFE11A', flareC: '#FFFFFF',
      glow1: 'rgba(37, 99, 235, 0.22)', glow2: 'rgba(250, 204, 21, 0.15)',
      glowLight1: 'rgba(29, 78, 216, 0.14)', glowLight2: 'rgba(234, 179, 8, 0.12)',
      particleKind: 'none', particleCount: 0,
    };
  }

  function applyAppearance() {
    if (typeof document === 'undefined' || !document.documentElement) return;
    let saved = '';
    try { saved = localStorage.getItem('deetwiz-appearance') || ''; } catch { }
    const a = Store.s?.profile?.appearance || saved || 'light';
    const sysDark = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)').matches : false;
    const dark = a === 'dark' || (a === 'auto' && sysDark);
    const pal = palette(dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.edition = pal.id;
    const hr = new Date().getHours();
    document.documentElement.dataset.tod = hr >= 5 && hr < 12 ? 'morning' : hr >= 12 && hr < 17 ? 'afternoon' : hr >= 17 && hr < 21 ? 'evening' : 'night';
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', pal.themeColor));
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
    const colors = [season.flareA || 'var(--accent)', season.flareB || 'var(--accent-2)', season.flareC || '#F5F9FF'];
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
    const hasSnowCap = kind === 'snow' || kind === 'christmas';
    const count = (kind === 'birthday' || kind === 'christmas' || kind === 'grad') ? 11 : 9;
    const bits = Array.from({ length: count }, (_, i) => `<i style="--i:${i};--x:${(4 + i * (92 / count) + (i % 3) * 1.8).toFixed(1)}%"></i>`).join('');
    return `<span class="season-edge se-${season.id} se-k-${kind}" aria-hidden="true">${hasSnowCap ? '<span class="se-cap"></span>' : ''}${bits}</span>`;
  }

  function applyAll() {
    applyAppearance();
    return applySeason();
  }

  return { EDITIONS, isDark, palette, getSeason, applyAppearance, applySeason, applyAll, edgeHtml };
})();

/* ------------------- Playful Micro-Celebrations (60fps Canvas FX) ------------------- */
window.FX = (() => {
  function reducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function drawStar(ctx2d, r) {
    ctx2d.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx2d.moveTo(x, y); else ctx2d.lineTo(x, y);
    }
    ctx2d.closePath();
    ctx2d.fill();
  }

  function drawSnowflake(ctx2d, r, color) {
    ctx2d.strokeStyle = color;
    ctx2d.lineWidth = 1.4;
    ctx2d.lineCap = 'round';
    ctx2d.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx2d.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx2d.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx2d.stroke();
  }

  function drawHeart(ctx2d, s) {
    ctx2d.beginPath();
    ctx2d.moveTo(0, s * 0.35);
    ctx2d.bezierCurveTo(-s * 0.65, -s * 0.35, -s * 0.32, -s * 0.85, 0, -s * 0.28);
    ctx2d.bezierCurveTo(s * 0.32, -s * 0.85, s * 0.65, -s * 0.35, 0, s * 0.35);
    ctx2d.closePath();
    ctx2d.fill();
  }

  function drawLeaf(ctx2d, w, h) {
    ctx2d.beginPath();
    ctx2d.moveTo(0, -h * 0.7);
    ctx2d.quadraticCurveTo(w * 0.75, 0, 0, h * 0.7);
    ctx2d.quadraticCurveTo(-w * 0.75, 0, 0, -h * 0.7);
    ctx2d.closePath();
    ctx2d.fill();
  }

  function confetti(opts = {}) {
    if (typeof document === 'undefined' || !document.body || reducedMotion()) return;
    const season = opts.season || window.Theme?.getSeason?.();
    const themePal = window.Theme?.palette?.();
    const themeShape = opts.shape || season?.confettiShape || 'classic';
    const useSeasonal = season && season.id !== 'classic' && Array.isArray(season.confettiColors);
    const palette = opts.colors || (useSeasonal ? season.confettiColors : null) || themePal?.confetti || [
      '#0066FF', '#FFE11A', '#FFFFFF', '#14D65C', '#38C8FF',
    ];
    const count = U.clamp(Number(opts.count || opts.particleCount) || 44, 12, 90);
    const duration = U.clamp(Number(opts.duration) || 1350, 500, 2600);
    const ox = (opts.originX != null ? Number(opts.originX) : 0.5) * innerWidth;
    const oy = (opts.originY != null ? Number(opts.originY) : 0.34) * innerHeight;
    const spreadRad = ((Number(opts.spread) || 76) * Math.PI) / 180;

    const canvas = document.createElement('canvas');
    canvas.className = 'fx-confetti-canvas';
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
      const speed = (themeShape === 'snowflake' ? 3.2 : 4.6) + Math.random() * 6.0;
      return {
        x: ox + (Math.random() - 0.5) * 28,
        y: oy + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        g: themeShape === 'snowflake' ? (0.11 + Math.random() * 0.08) : (0.23 + Math.random() * 0.12),
        drag: themeShape === 'snowflake' ? 0.978 : 0.985,
        w: 5.5 + Math.random() * 5,
        h: 4.5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.24,
        shape: i % 3,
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
        if (themeShape === 'snowflake' && q.shape !== 2) {
          drawSnowflake(ctx2d, q.w * 0.62, q.color);
        } else if (themeShape === 'heart' && q.shape !== 2) {
          drawHeart(ctx2d, q.w * 1.05);
        } else if ((themeShape === 'leaf' || themeShape === 'petal') && q.shape !== 2) {
          drawLeaf(ctx2d, q.w * 0.95, q.h * 1.15);
        } else if ((themeShape === 'star' || themeShape === 'birthday') && q.shape === 0) {
          drawStar(ctx2d, q.w * 0.62);
        } else if (themeShape === 'sun' && q.shape === 0) {
          ctx2d.beginPath();
          ctx2d.arc(0, 0, q.w * 0.52, 0, Math.PI * 2);
          ctx2d.fill();
        } else if (q.shape === 1) {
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

  function shake(el) {
    if (!el || typeof el.classList === 'undefined' || reducedMotion()) return;
    el.classList.remove('fx-shake');
    void el.offsetWidth;
    el.classList.add('fx-shake');
    setTimeout(() => { if (el.isConnected) el.classList.remove('fx-shake'); }, 440);
  }

  function flash(el) {
    if (!el || typeof el.classList === 'undefined' || reducedMotion()) return;
    el.classList.remove('fx-flash');
    void el.offsetWidth;
    el.classList.add('fx-flash');
    setTimeout(() => { if (el.isConnected) el.classList.remove('fx-flash'); }, 520);
  }

  function clearConfetti() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    document.querySelectorAll('.fx-confetti-canvas').forEach(el => el.remove());
  }

  return { confetti, clearConfetti, pop, shake, flash };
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
    if (Store.s) Store.save();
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
    if (Store.s) Store.save();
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
    const fallback = { id: U.uid(), key: 'other', name: 'Other', color: '#475569' };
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

  const authHeaders = (extra = {}) => {
    const tok = Store.s?.auth?.token;
    return tok ? { ...extra, Authorization: `Bearer ${tok}` } : { ...extra };
  };

  async function fetchJobStatus(jobId) {
    if (typeof fetch !== 'function') return { status: 0, data: {} };
    try {
      const r = await fetch(`/api/study/job/status?id=${encodeURIComponent(jobId)}`, { method: 'GET', cache: 'no-store', headers: authHeaders() });
      if (r.status === 405 || r.status === 400) {
        const pr = await fetch('/api/study/job/status', {
          method: 'POST',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ jobId }),
        });
        return { status: pr.status, data: await pr.json().catch(() => ({})) };
      }
      return { status: r.status, data: await r.json().catch(() => ({})) };
    } catch {
      const pr = await fetch('/api/study/job/status', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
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

      if (httpStatus === 401 || httpStatus === 403) {
        clearJob();
        emit({ job: null, event: 'error', error: 'Session expired — please sign in again.' });
        UI.toast('Session expired — please sign in again.', 'error', 4200);
        return null;
      }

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
        if (Store.s) Store.save();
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
      : await fetch('/api/study/jobs', { method: 'POST', headers: authHeaders({ 'Content-Type': 'application/json' }), body: JSON.stringify(payload) }).then(r => r.json());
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
        headers: authHeaders({ 'Content-Type': 'application/json' }),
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

/* ------------------- iOS Rubber-Banding Physics Engine (v14.15) -------------------
   Authentic Apple logarithmic overscroll damping + spring recoil across:
   - #view page boundaries (touch on iOS/mobile + wheel/trackpad on desktop)
   - Modal sheet pull-down rubber-band & dismiss
   - Tactile spring bounce on interactive controls
   -------------------------------------------------------------------------------- */
window.RubberBand = (() => {
  let initialized = false;

  function reducedMotion() {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function damp(delta, maxPull = 58, resistance = 165) {
    if (!delta || !Number.isFinite(delta)) return 0;
    return Math.sign(delta) * maxPull * (1 - Math.exp(-Math.abs(delta) / resistance));
  }

  function bounce(el) {
    if (!el || typeof el.classList === 'undefined' || reducedMotion()) return;
    el.classList.remove('rb-bounce');
    void el.offsetWidth;
    el.classList.add('rb-bounce');
    setTimeout(() => { if (el.isConnected) el.classList.remove('rb-bounce'); }, 440);
  }

  function init() {
    if (initialized || typeof document === 'undefined') return;
    initialized = true;

    let viewClearT = 0, wheelSnapT = 0, wheelPull = 0;
    const getView = () => document.getElementById('view');

    const applyViewPull = (offset, instant = true) => {
      const v = getView();
      if (!v) return;
      clearTimeout(viewClearT);
      if (instant) {
        v.style.transition = 'none';
        v.style.transform = offset ? `translate3d(0, ${offset.toFixed(1)}px, 0)` : '';
      } else {
        v.style.transition = 'transform 0.52s cubic-bezier(0.22, 1.46, 0.36, 1)';
        v.style.transform = 'translate3d(0, 0, 0)';
        viewClearT = setTimeout(() => {
          if (v.isConnected) { v.style.transition = ''; v.style.transform = ''; }
        }, 540);
      }
    };

    // 1. Touch Overscroll Rubber-Banding on #view (top & bottom edges) + Modal Sheet Pull-Down
    let tState = null;
    document.addEventListener('touchstart', e => {
      if (reducedMotion() || e.touches.length !== 1) { tState = null; return; }
      const target = e.target;
      if (target?.closest?.('input[type="range"], .segmented, #tabbar, .table-wrap, .flipper, #trajChartBox, .c-grid, .home-jiggle-stage')) { tState = null; return; }

      const modal = document.getElementById('modal');
      if (modal && document.body.classList.contains('modal-open')) {
        const sheet = modal.querySelector('.modal');
        if (sheet && sheet.scrollTop <= 0 && !UI.isLocked?.() && !target?.closest?.('input, textarea, select')) {
          const y0 = e.touches[0].clientY;
          tState = { kind: 'sheet', sheet, modal, startY: y0, startX: e.touches[0].clientX, lastY: y0, lastT: performance.now(), vy: 0, pulled: 0, lockedAxis: false };
          return;
        }
        tState = null;
        return;
      }

      if (document.body.classList.contains('gate') || document.body.classList.contains('home-editing')) { tState = null; return; }
      if (target?.closest?.('.home-jiggle-stage, .home-edit-dock')) { tState = null; return; }
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const atTop = scrollY <= 2;
      const atBottom = scrollY >= maxScroll - 2;
      if (atTop || atBottom) {
        tState = { kind: 'view', startY: e.touches[0].clientY, startX: e.touches[0].clientX, atTop, atBottom, pulled: 0, lockedAxis: false };
      } else {
        tState = null;
      }
    }, { passive: true });

    document.addEventListener('touchmove', e => {
      if (!tState || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - tState.startY;
      const dx = Math.abs(e.touches[0].clientX - tState.startX);
      if (!tState.lockedAxis) {
        if (dx > 16 && dx > Math.abs(dy) * 0.85) { tState = null; return; }
        if (Math.abs(dy) < 6) return;
        tState.lockedAxis = true;
      }

      if (tState.kind === 'sheet') {
        const curY = e.touches[0].clientY, nowT = performance.now(), dt = Math.max(1, nowT - (tState.lastT || nowT));
        tState.vy = (curY - (tState.lastY ?? curY)) / dt;
        tState.lastY = curY; tState.lastT = nowT;
        if (dy > 0 && tState.sheet.scrollTop <= 0) {
          const offset = damp(dy, 130, 175);
          tState.pulled = offset;
          tState.sheet.style.transition = 'none';
          tState.sheet.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
        return;
      }

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      if (dy > 0 && tState.atTop && scrollY <= 2) {
        const offset = damp(dy, 60, 165);
        tState.pulled = offset;
        applyViewPull(offset, true);
      } else if (dy < 0 && tState.atBottom && scrollY >= maxScroll - 3) {
        const offset = damp(dy, 52, 165);
        tState.pulled = offset;
        applyViewPull(offset, true);
      } else if (tState.pulled) {
        tState.pulled = 0;
        applyViewPull(0, true);
      }
    }, { passive: true });

    const finishTouch = () => {
      if (!tState) return;
      const st = tState;
      tState = null;
      if (st.kind === 'sheet') {
        // Momentum Fling-to-Dismiss (Reel 1 + Reel 4 #19): fast downward flick dismisses smoothly!
        const flung = (st.vy || 0) > 0.52 && st.pulled > 26;
        if ((st.pulled > 82 || flung) && !UI.isLocked?.()) {
          SFX.close?.();
          UI.close(false);
        } else if (st.pulled > 0 && st.sheet.isConnected) {
          st.sheet.style.transition = 'transform 0.48s cubic-bezier(0.22, 1.44, 0.36, 1)';
          st.sheet.style.transform = 'translate3d(0, 0, 0)';
          setTimeout(() => { if (st.sheet.isConnected) { st.sheet.style.transition = ''; st.sheet.style.transform = ''; } }, 500);
        }
        return;
      }
      if (Math.abs(st.pulled) > 0.5) applyViewPull(0, false);
    };
    document.addEventListener('touchend', finishTouch, { passive: true });
    document.addEventListener('touchcancel', finishTouch, { passive: true });

    // 2. Desktop Trackpad / Wheel Overscroll Rubber-Banding on #view
    addEventListener('wheel', e => {
      if (reducedMotion() || document.body.classList.contains('modal-open') || document.body.classList.contains('gate') || document.body.classList.contains('home-editing')) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
      if (e.target?.closest?.('.modal, .table-wrap, textarea, select')) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const pullingTop = scrollY <= 0 && e.deltaY < 0;
      const pullingBot = scrollY >= maxScroll - 1 && e.deltaY > 0;
      if (!pullingTop && !pullingBot) {
        if (wheelPull) { wheelPull = 0; applyViewPull(0, false); }
        return;
      }
      wheelPull = U.clamp(wheelPull - e.deltaY * 0.45, -180, 180);
      applyViewPull(damp(wheelPull, 30, 130), true);
      clearTimeout(wheelSnapT);
      wheelSnapT = setTimeout(() => {
        wheelPull = 0;
        applyViewPull(0, false);
      }, 95);
    }, { passive: true });

    // 3. Subtle Rubber-Band Spring Pop on Interactive Tile/Pill/Folder Taps
    const RB_TAP_SEL = '.quick-tile, .folder-card, .creator-launch, .creator-pick-btn, .demo-chip, .ring-insight-pill, .c-day:not(.empty), .stat-pop, .g-dist-chip, .cat-pill, .asg-card, .gpa-col-btn';
    document.addEventListener('click', e => {
      const hit = e.target?.closest?.(RB_TAP_SEL);
      if (hit && !hit.disabled) bounce(hit);
    }, { capture: true, passive: true });
  }

  return { init, damp, bounce };
})();

// Apply active seasonal CSS variables & particles as soon as DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { try { window.Theme?.applySeason?.(); } catch { } });
  } else {
    try { window.Theme?.applySeason?.(); } catch { }
  }
}
