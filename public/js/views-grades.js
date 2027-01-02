/* =========================================================================
   DeetWiz v12.1 — Retention Big Numbers, Playful K-12 Experience
   (Elementary / Middle / High School), Customizable Today, Smart Teacher
   Email, Adaptive Grades & Progress, and Multi-Year STAAR & EOC Portal UI
   ========================================================================= */
window.Views = window.Views || {};

UI.delegate = function (root, map) {
  for (const ev of ['click', 'change', 'input', 'submit']) {
    const h = map[ev];
    root['on' + ev] = h ? e => {
      const t = e.target.closest('[data-a]'); if (!t || !root.contains(t)) return;
      const fn = h[t.dataset.a]; if (fn) { if (ev === 'submit') e.preventDefault(); fn(t, e); }
    } : null;
  }
};

/* ---------------- K-12 School Level, Grade Marks & Playful Helpers ---------------- */
function fisdRef() { return window.FISD_DATA || window.FISD || {}; }

function getSchoolLevel(s = Store.s) {
  const F = fisdRef();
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

function fmtGradeMark(val, schoolLevel = Store.s?.profile?.schoolLevel || getSchoolLevel(Store.s)) {
  const F = fisdRef();
  const lvl = schoolLevel || Store.s?.profile?.schoolLevel || getSchoolLevel(Store.s);
  if (typeof F.formatGradeMark === 'function') return F.formatGradeMark(val, lvl);
  if (val == null || val === '' || val === '—') return { display: '—', tone: 'neutral', numeric: null, gradeClass: 'g-none' };
  const isElem = lvl === 'elementary';
  const num = Number(val);
  if (!isNaN(num) && String(val).trim() !== '') {
    const rawStr = String(val).trim();
    if (isElem && Number.isInteger(num) && num >= 1 && num <= 4 && !rawStr.includes('%') && !rawStr.includes('.')) {
      if (num === 4) return { display: '4', tone: 'great', numeric: null, gradeClass: 'g-a' };
      if (num === 3) return { display: '3', tone: 'good', numeric: null, gradeClass: 'g-b' };
      if (num === 2) return { display: '2', tone: 'warn', numeric: null, gradeClass: 'g-c' };
      return { display: '1', tone: 'bad', numeric: null, gradeClass: 'g-f' };
    }
    const tone = num >= 90 ? 'great' : num >= 80 ? 'good' : num >= 70 ? 'warn' : 'bad';
    return { display: U.fix(num, 1), tone, numeric: num, gradeClass: U.gradeClass(num) };
  }
  const s = String(val).trim().toUpperCase();
  if (/^(E|M|A\+|A|A-|P)$/.test(s) || (isElem && s === '4')) return { display: s, tone: 'great', numeric: null, gradeClass: 'g-a' };
  if (/^(S|B\+|B|B-)$/.test(s) || (isElem && s === '3')) return { display: s, tone: 'good', numeric: null, gradeClass: 'g-b' };
  if (/^(N|D|C\+|C|C-)$/.test(s) || (isElem && s === '2')) return { display: s, tone: 'warn', numeric: null, gradeClass: 'g-c' };
  if (/^(U|F)$/.test(s) || (isElem && s === '1')) return { display: s, tone: 'bad', numeric: null, gradeClass: 'g-f' };
  return { display: s, tone: 'neutral', numeric: null, gradeClass: 'g-none' };
}

function fmtDec(val, d = 1) {
  if (val == null || val === '' || Number.isNaN(Number(val))) return '—';
  return typeof U.fmtDec === 'function' ? U.fmtDec(val, d) : U.esc(U.fix(val, d));
}
function fmtMarkHtml(mk) {
  if (!mk) return '—';
  return mk.numeric != null ? fmtDec(mk.numeric, 1) : U.esc(mk.display);
}

function toneColor(tone) {
  if (tone === 'great') return 'var(--green)';
  if (tone === 'good') return 'var(--blue)';
  if (tone === 'warn') return 'var(--orange)';
  if (tone === 'bad') return 'var(--red)';
  return 'var(--sep-strong)';
}

function toneMeterPct(mark) {
  if (mark.numeric != null) return U.clamp(mark.numeric, 0, 100);
  if (mark.tone === 'great') return 96;
  if (mark.tone === 'good') return 85;
  if (mark.tone === 'warn') return 72;
  if (mark.tone === 'bad') return 54;
  return 0;
}

/** Resolve either a numeric quarter grade OR a non-numeric Elementary standards/letter mark cleanly */
function classQuarterRaw(c, q, ov = null) {
  if (!c) return null;
  if (ov && Book.hasOverlay(ov)) {
    const sim = Book.quarterGrade(c, q, ov);
    if (sim != null) return sim;
  }
  const g = Book.quarterGrade(c, q);
  if (g != null && g !== '') return g;
  const rcVal = c.rc?.[q] ?? c.rcRaw?.[q];
  if (rcVal != null && rcVal !== '') return rcVal;
  const qd = Book.qData(c, q);
  const raw = qd?.rawAvg ?? qd?.rawAverage ?? qd?.avg;
  if (raw != null && raw !== '') return raw;
  return null;
}

function classQuarterMark(c, q, ov = null) {
  return fmtGradeMark(classQuarterRaw(c, q, ov), Store.s?.profile?.schoolLevel || getSchoolLevel(Store.s));
}

function isHsCreditCourse(c) {
  if (!c || c.isWaiver) return false;
  if (c.hsCredit === true) return true;
  const n = String(c.name || ''), code = String(c.code || '').toUpperCase();
  if (/algebra\s*i\b|algebra\s*1\b|geometry|spanish\s*i\b|spanish\s*1\b|french\s*i\b|chinese\s*i\b|asl\s*i\b|health\b|prof(essional)?\s*comm|principles\s+of\b|computer\s+science\s*i|pltw/i.test(n)) return true;
  if (/^(MTH11|MTH21|WLG1|ELA11|SCI11|TEC21|CATE)/.test(code)) return true;
  return false;
}

function getStudyXp(s = Store.s) {
  const st = s?.studyStats || {};
  const g = s?.game || {};
  const r = s?.ring || {};
  const xp = Math.max(Number(st.xp) || 0, Number(g.xp) || 0);
  const streak = Math.max(Number(st.streak) || 0, Number(g.streak) || 0);
  const cardsToday = r.date === U.dateKey() ? Math.max(Number(st.cardsToday) || 0, Number(r.cardsToday) || 0) : 0;
  const level = Math.max(1, Number(st.level) || (Math.floor(xp / 100) + 1));
  return { xp, streak, cardsToday, level, xpInLevel: xp % 100, xpToNext: 100 - (xp % 100) };
}

function getActiveSeasonInfo(s = Store.s) {
  const ov = s?.settings?.seasonOverride || 'auto';
  if (window.Theme?.getSeason) return window.Theme.getSeason();
  if (typeof window.getActiveSeason === 'function') return window.getActiveSeason(new Date(), ov);
  return null;
}

function seasonBadgeHtml(s = Store.s) {
  const sea = getActiveSeasonInfo(s);
  if (!sea || sea.id === 'classic') return '';
  const todayShort = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const baseName = sea.badge || sea.shortName || sea.name || 'Seasonal';
  const lbl = baseName.includes('·') ? baseName : `${baseName} · ${todayShort}`;
  const icon = sea.icon || sea.emoji || '✨';
  return `<span class="season-pill" title="Active seasonal theme — change anytime in Account">${U.esc(icon)} ${U.esc(lbl)}</span>`;
}

function triggerCelebrate(target = null, confetti = false) {
  try { window.FX?.pop?.(target); } catch { }
  if (confetti) {
    try {
      if (window.FX?.confetti) window.FX.confetti({ particleCount: 44 });
      else window.LiquidGlass?.sparkle?.(target);
    } catch { }
  } else {
    try { window.LiquidGlass?.sparkle?.(target); } catch { }
  }
}

async function copyText(str) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(str); return true; }
  } catch { }
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

const tierTag = (t, dual, isWaiver = false) => isWaiver
  ? '<span class="tag">Waiver · 0 cr</span>'
  : `<span class="tag tag-t${t}">${FISD.TIERS[t].name}${dual ? ' · DC' : ''}</span>`;
const gradePill = (g, lg = false) => {
  const m = fmtGradeMark(g, Store.s?.profile?.schoolLevel || getSchoolLevel(Store.s));
  return `<span class="stock-pill ${lg ? 'lg ' : ''}${m.gradeClass}">${U.esc(m.display)}</span>`;
};
function deltaPill(delta, title = '') {
  if (delta == null || isNaN(delta) || Math.abs(delta) < 0.05) return '';
  const up = delta > 0, txt = `${up ? '+' : ''}${U.fix(delta, 1)}`;
  return `<span class="delta-pill ${up ? 'up' : 'down'}"${title ? ` title="${U.esc(title)}"` : ''}>${txt}</span>`;
}
function isOptOutAllowed(course, gradeLevel) {
  if (!course || course.isWaiver || course.passfail) return false;
  const gOk = !gradeLevel || Number(gradeLevel) >= 11;
  return gOk && !!course.optOutEligible;
}

/* ---------------- Smart Teacher Email Resolver & Composer ---------------- */
const EMAIL_TEMPLATES = [
  { id: 'asg', label: 'Assignment / Grade Question' },
  { id: 'retest', label: 'Retest / Make-Up Request' },
  { id: 'tutorials', label: 'Tutorials / Office Hours' },
  { id: 'missing', label: 'Missing / Late Submission Check' },
  { id: 'custom', label: 'Custom Message' },
];

function suggestTeacherEmail(teacher, existingEmail = '') {
  const saved = String(existingEmail || '').trim();
  if (saved) return saved;
  const raw = String(teacher || '').trim();
  if (!raw) return '';
  let full = U.fullName(raw)
    .replace(/^(?:mr|mrs|ms|miss|mx|dr|prof|coach)\.?\s+/i, '')
    .replace(/,?\s+(?:jr|sr|ii|iii|iv)\.?$/i, '')
    .trim();
  const slug = x => String(x || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = slug(parts[0]), last = slug(parts[parts.length - 1]);
    if (first && last) return `${first}.${last}@friscoisd.org`;
  }
  if (parts.length === 1) {
    const single = slug(parts[0]);
    if (single) return `${single}@friscoisd.org`;
  }
  return '';
}

function fmtAssignmentRef(a) {
  if (!a) return '';
  const sc = a.score != null ? `${a.score}/${a.total ?? 100}` : (a.status ? String(a.status) : `Ungraded/${a.total ?? 100}`);
  return `${a.name} (${sc})`;
}

function buildTeacherEmailLinks(to, subject, body) {
  const cleanTo = String(to || '').trim().replace(/[?&#\s\r\n]+/g, '');
  const su = encodeURIComponent(subject || '');
  const bo = encodeURIComponent(body || '');
  const toEnc = encodeURIComponent(cleanTo);
  return {
    mailto: `mailto:${toEnc.replace(/%40/g, '@')}?subject=${su}&body=${bo}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${toEnc}&su=${su}&body=${bo}`,
    outlook: `https://outlook.office.com/mail/deeplink/compose?to=${toEnc}&subject=${su}&body=${bo}`,
  };
}

function buildTeacherEmailDraft(c, { templateId = 'asg', assignment = null, q = null } = {}) {
  const s = Store.s;
  const studentName = String(s.profile?.name || s.profile?.firstName || 'Student').trim();
  const studentId = String(s.auth?.user || '').trim();
  const cname = U.cleanClassName(c?.name || 'Class');
  const hasPeriod = c?.period != null && String(c.period).trim() !== '' && c.period !== '·';
  const periodLbl = hasPeriod ? `Period ${c.period}` : '';
  const prefix = `[${cname}${hasPeriod ? ` · P${c.period}` : ''}]`;
  const qKey = q || Views.grades?.q || Book.currentQuarter();
  const qUpper = String(qKey || 'q1').toUpperCase();
  const curMark = c ? classQuarterMark(c, qKey) : { display: '—', tone: 'neutral', numeric: null };
  const gradeTxt = curMark.display !== '—' ? curMark.display : null;
  const teacherFull = c?.teacher ? U.fullName(c.teacher) : '';
  const greeting = teacherFull ? `Hello ${teacherFull},` : 'Hello,';
  const asgRef = assignment ? fmtAssignmentRef(assignment) : '';
  const signMeta = [
    studentId ? `Student ID: ${studentId}` : '',
    periodLbl,
    cname,
    gradeTxt ? `${qUpper} Grade: ${gradeTxt}` : '',
  ].filter(Boolean).join(' · ');
  const signOff = `Thank you for your time,\n${studentName}${signMeta ? `\n${signMeta}` : ''}`;

  if (templateId === 'retest') {
    const target = asgRef || '[Assessment Name]';
    return {
      subject: `${prefix} Retest / Make-Up Request${assignment ? `: ${assignment.name}` : ''} — ${studentName}`,
      body: `${greeting}\n\nI am in your ${periodLbl ? `${periodLbl} ` : ''}${cname} class${gradeTxt ? ` (current ${qUpper} grade: ${gradeTxt})` : ''} and would like to ask about completing a retest or make-up for ${target}.\n\nPlease let me know what tutorials, corrections, or prerequisites I should complete beforehand and which days work best.\n\n${signOff}`,
    };
  }
  if (templateId === 'tutorials') {
    const topic = assignment ? ` and review ${assignment.name}` : ' for extra help on recent material';
    return {
      subject: `${prefix} Tutorials / Office Hours — ${studentName}`,
      body: `${greeting}\n\nI am in your ${periodLbl ? `${periodLbl} ` : ''}${cname} class${gradeTxt ? ` (current ${qUpper} grade: ${gradeTxt})` : ''} and would like to come in during tutorials${topic}.\n\nWhen are your next available morning or after-school tutorial times, and do I need a tutorial pass in advance?\n\n${signOff}`,
    };
  }
  if (templateId === 'missing') {
    const target = assignment ? assignment.name : '[Assignment Name]';
    return {
      subject: `${prefix} Submission Check: ${assignment ? assignment.name : 'Canvas / HAC Update'} — ${studentName}`,
      body: `${greeting}\n\nI am writing from your ${periodLbl ? `${periodLbl} ` : ''}${cname} class to follow up on ${target}. I have submitted it on Canvas and wanted to double-check that everything came through properly on your end for HAC${gradeTxt ? ` (current ${qUpper} grade: ${gradeTxt})` : ''}.\n\nNo rush at all — please let me know if anything else is needed from me.\n\n${signOff}`,
    };
  }
  if (templateId === 'custom') {
    return {
      subject: `${prefix} Question from ${studentName}`,
      body: `${greeting}\n\n\n\n${signOff}`,
    };
  }
  if (assignment) {
    return {
      subject: `${prefix} Question about ${assignment.name} — ${studentName}`,
      body: `${greeting}\n\nI hope you are having a great week! I am in your ${periodLbl ? `${periodLbl} ` : ''}${cname} class and had a quick question about ${asgRef}${assignment.date ? ` from ${U.fmtDate(assignment.date)}` : ''}.${gradeTxt ? ` My current ${qUpper} average is ${gradeTxt}.` : ''}\n\nWhen you have a moment, could you share what I missed or let me know a good time to briefly review feedback?\n\n${signOff}`,
    };
  }
  return {
    subject: `${prefix} ${qUpper} Grade Question — ${studentName}`,
    body: `${greeting}\n\nI hope you are having a great week! I am in your ${periodLbl ? `${periodLbl} ` : ''}${cname} class and wanted to check in regarding my ${qUpper} grade${gradeTxt ? ` (currently ${gradeTxt})` : ''}.\n\nCould you let me know if there are any upcoming areas or review steps you recommend focusing on this quarter?\n\n${signOff}`,
  };
}

function emailTeacherModal(classId, { assignmentIdx = null, q = null } = {}) {
  const s = Store.s;
  const c = (s.classes || []).find(x => x.id === classId);
  if (!c) { UI.toast?.('Class not found.', 'error'); return null; }
  const cname = U.cleanClassName(c.name);
  const qKey = q || Views.grades?.q || Book.currentQuarter();
  const qUpper = String(qKey || 'q1').toUpperCase();
  const curMark = classQuarterMark(c, qKey);
  const rawAsgs = (Book.qData(c, qKey)?.assignments || []).map((a, idx) => ({ ...a, idx }));
  const sortedAsgs = [...rawAsgs].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  let activeTpl = 'asg';
  let selIdx = (assignmentIdx != null && assignmentIdx !== '' && rawAsgs[Number(assignmentIdx)]) ? Number(assignmentIdx) : null;
  const initialTo = suggestTeacherEmail(c.teacher, c.teacherEmail);
  const initDraft = buildTeacherEmailDraft(c, { templateId: activeTpl, assignment: selIdx != null ? rawAsgs[selIdx] : null, q: qKey });
  const initLinks = buildTeacherEmailLinks(initialTo, initDraft.subject, initDraft.body);

  if (typeof document === 'undefined') {
    return { to: initialTo, subject: initDraft.subject, body: initDraft.body, ...initLinks, templates: EMAIL_TEMPLATES };
  }

  const teacherTitle = c.teacher ? U.fullName(c.teacher) : `${cname} Teacher`;
  const hasPeriod = c.period != null && String(c.period).trim() !== '' && c.period !== '·';
  const subMeta = [cname, hasPeriod ? `Period ${c.period}` : '', c.room ? `Room ${c.room}` : '', curMark.display !== '—' ? `${qUpper}: ${curMark.display}` : ''].filter(Boolean).join(' · ');
  const emailHintText = c.teacherEmail
    ? 'Saved for this class — edits sync automatically.'
    : initialTo
      ? 'Auto-suggested from teacher name — confirm or edit once to save.'
      : 'Enter once and DeetWiz remembers it for this class.';

  let emailTouched = false;
  const m = UI.modal(`<h2>${Ico.mail()} Email ${U.esc(teacherTitle)}</h2>
    <p class="muted small">${U.esc(subMeta)}</p>
    <div style="margin-top:12px">
      <label>Teacher Email
        <input type="email" id="em-to" value="${U.esc(initialTo)}" placeholder="firstname.lastname@friscoisd.org" autocomplete="email" spellcheck="false"/>
        <small class="tiny muted" id="em-to-hint">${U.esc(emailHintText)}</small>
      </label>
      <div style="margin:2px 0 12px">
        <span class="tiny muted block" style="font-weight:600;margin-bottom:6px">Smart 1-Tap Templates</span>
        <div class="btn-row" role="tablist" aria-label="Email templates">
          ${EMAIL_TEMPLATES.map(tpl => `<button type="button" role="tab" aria-selected="${tpl.id === activeTpl}" class="btn btn-sm ${tpl.id === activeTpl ? 'btn-primary' : 'btn-secondary'}" data-em-tpl="${tpl.id}">${U.esc(tpl.label)}</button>`).join('')}
        </div>
      </div>
      ${rawAsgs.length ? `<label id="em-asg-wrap">Assignment Reference (${U.esc(qUpper)})
        <select id="em-asg">
          <option value="">General ${U.esc(qUpper)} grade${curMark.display !== '—' ? ` (${U.esc(curMark.display)})` : ''}</option>
          ${sortedAsgs.map(a => `<option value="${a.idx}" ${selIdx === a.idx ? 'selected' : ''}>${U.esc(fmtAssignmentRef(a))}</option>`).join('')}
        </select>
      </label>` : ''}
      <label>Subject
        <input type="text" id="em-subj" value="${U.esc(initDraft.subject)}"/>
      </label>
      <label>Message
        <textarea id="em-body" rows="6">${U.esc(initDraft.body)}</textarea>
      </label>
      <div class="sheet-actions" style="margin-top:12px">
        <a id="em-mailto" class="btn btn-primary btn-lg btn-block" href="${U.esc(initLinks.mailto)}">${Ico.mail()} Open Mail App</a>
        <div class="btn-row" style="display:flex;flex-wrap:wrap;gap:8px;width:100%">
          <a id="em-gmail" class="btn btn-secondary btn-sm" style="flex:1 1 130px" href="${U.esc(initLinks.gmail)}" target="_blank" rel="noopener">Open in Gmail</a>
          <a id="em-outlook" class="btn btn-secondary btn-sm" style="flex:1 1 130px" href="${U.esc(initLinks.outlook)}" target="_blank" rel="noopener">Open in Outlook</a>
          <button type="button" id="em-copy" class="btn btn-secondary btn-sm" style="flex:1 1 120px">${Ico.copy()} Copy Draft</button>
        </div>
      </div>
    </div>`, {
    wide: true,
    onClose: () => { if (emailTouched) persistEmail(); },
  });

  const $ = sel => m.querySelector(sel);
  const toIn = $('#em-to'), subjIn = $('#em-subj'), bodyIn = $('#em-body'), asgSel = $('#em-asg'), hintEl = $('#em-to-hint');
  const mailtoBtn = $('#em-mailto'), gmailBtn = $('#em-gmail'), outlookBtn = $('#em-outlook'), copyBtn = $('#em-copy');

  function persistEmail() {
    const val = toIn.value.trim();
    if (val !== (c.teacherEmail || '')) {
      c.teacherEmail = val;
      c.updatedAt = Date.now();
      Store.saveNow();
      if (hintEl && val) hintEl.textContent = 'Saved for this class — synced to your account.';
    }
  }
  function syncLinks() {
    const links = buildTeacherEmailLinks(toIn.value, subjIn.value, bodyIn.value);
    mailtoBtn.setAttribute('href', links.mailto);
    gmailBtn.setAttribute('href', links.gmail);
    outlookBtn.setAttribute('href', links.outlook);
  }
  function applyTemplate() {
    const asg = selIdx != null ? rawAsgs[selIdx] : null;
    const draft = buildTeacherEmailDraft(c, { templateId: activeTpl, assignment: asg, q: qKey });
    subjIn.value = draft.subject;
    bodyIn.value = draft.body;
    syncLinks();
  }

  toIn.addEventListener('input', () => { emailTouched = true; syncLinks(); });
  toIn.addEventListener('change', () => { emailTouched = true; persistEmail(); syncLinks(); });
  subjIn.addEventListener('input', syncLinks);
  bodyIn.addEventListener('input', syncLinks);

  m.querySelectorAll('[data-em-tpl]').forEach(btn => {
    btn.onclick = () => {
      SFX.tap();
      activeTpl = btn.dataset.emTpl;
      m.querySelectorAll('[data-em-tpl]').forEach(b => {
        const on = b === btn;
        b.setAttribute('aria-selected', String(on));
        b.classList.toggle('btn-primary', on);
        b.classList.toggle('btn-secondary', !on);
      });
      applyTemplate();
    };
  });

  if (asgSel) {
    asgSel.onchange = () => {
      SFX.tap();
      selIdx = asgSel.value === '' ? null : Number(asgSel.value);
      applyTemplate();
    };
  }

  [mailtoBtn, gmailBtn, outlookBtn].forEach(a => {
    a.addEventListener('click', () => {
      SFX.tap();
      persistEmail();
      syncLinks();
    });
  });

  copyBtn.onclick = async () => {
    persistEmail();
    const to = toIn.value.trim();
    const draftText = `${to ? `To: ${to}\n` : ''}Subject: ${subjIn.value}\n\n${bodyIn.value}`;
    const ok = await copyText(draftText);
    if (ok) { SFX.good(); UI.toast('Email draft copied to clipboard.', 'success'); }
    else UI.toast('Select and copy the message text above.', 'info');
  };

  return m;
}

/* ================================ HOME ================================ */
const HOME_DEFAULT_ORDER = ['hero', 'absences', 'metrics', 'missing', 'classes', 'upcoming', 'announcements'];
const HOME_EXTRA_KEYS = ['rank', 'gpa', 'credits', 'courses', 'study', 'calendar', 'service', 'email'];
const HOME_SECTIONS = {
  hero: { label: 'Daily Summary', desc: 'Big GPA spotlight & customizable 3-ring tracker', icon: 'home', tone: 'blue' },
  absences: { label: 'Unreported Absences', desc: '3-day FISD absence alerts when present', icon: 'alert', tone: 'red', autoHide: true },
  metrics: { label: 'Quick Stats', desc: 'Grades, Unweighted GPA, This Week & Service', icon: 'gpa', tone: 'green' },
  missing: { label: 'Missing in Canvas', desc: 'Overdue Canvas assignments when present', icon: 'alert', tone: 'orange', autoHide: true },
  classes: { label: 'Classes', desc: 'Current quarter schedule & grades', icon: 'grades', tone: 'indigo' },
  upcoming: { label: 'Up Next', desc: 'Next 7 days of assignments & reminders', icon: 'calendar', tone: 'purple' },
  announcements: { label: 'Announcements', desc: 'Recent Canvas announcements when present', icon: 'bell', tone: 'pink', autoHide: true },
  rank: { label: 'Hypothetical Rank', desc: 'Estimated class standing & Top 10% status', icon: 'award', tone: 'purple', extra: true },
  gpa: { label: 'GPA Overview', desc: 'Live FISD 6.0 & 4.0 GPA pair', icon: 'gpa', tone: 'blue', extra: true },
  credits: { label: 'Graduation Credits', desc: 'Track earned & in-progress credits toward 26', icon: 'cap', tone: 'green', extra: true },
  courses: { label: 'Courses & CBE', desc: 'Completed transcript courses & CBE credits', icon: 'study', tone: 'teal', extra: true },
  study: { label: 'Study Studio', desc: 'Recent Study Packs, due cards & quick launch', icon: 'wand', tone: 'blue', extra: true },
  calendar: { label: 'Attendance & Next Break', desc: 'Absences, tardies & next FISD holiday countdown', icon: 'calendar', tone: 'orange', extra: true },
  service: { label: 'Service & Badges', desc: '100h Cord, NJHS hours or Elementary stars', icon: 'service', tone: 'pink', extra: true },
  email: { label: 'Email Teachers', desc: '1-tap email shortcuts for your classes', icon: 'mail', tone: 'indigo', extra: true },
};

const HERO_CONFIG_DEFAULT = {
  metric: 'auto',
  showDelta: true,
  showRings: true,
  showRingLegend: true,
  showActions: true,
  primaryAction: 'study',
  secondaryAction: 'auto',
};
const HERO_METRIC_OPTS = [
  { id: 'auto', name: 'Auto (Default)' },
  { id: 'weighted', name: 'Weighted GPA (6.0)' },
  { id: 'unweighted', name: 'Unweighted GPA (4.0)' },
  { id: 'avg', name: 'Quarter Average (%)' },
  { id: 'rank', name: 'Hypothetical Rank' },
  { id: 'credits', name: 'Graduation Credits' },
  { id: 'service', name: 'Service / Stars' },
  { id: 'streak', name: 'Study Streak' },
  { id: 'due', name: 'Cards Due Today' },
  { id: 'none', name: 'Hidden' },
];
const HERO_ACTION_OPTS = [
  { id: 'auto', name: 'Auto (Default)' },
  { id: 'study', name: 'Smart Study' },
  { id: 'rank', name: 'Hypothetical Rank' },
  { id: 'grades', name: 'Grades' },
  { id: 'gpa', name: 'GPA Overview' },
  { id: 'calendar', name: 'Calendar & Absences' },
  { id: 'service', name: 'Service & Badges' },
  { id: 'none', name: 'None (Hide)' },
];

Views.home = {
  editing: false,
  upFilter: 'all',
  ringFocus: -1,
  _dragAbort: null,
  cleanup() {
    if (this._dragAbort) { try { this._dragAbort.abort(); } catch { } this._dragAbort = null; }
    if (typeof document !== 'undefined') {
      document.body?.classList?.remove('home-editing', 'home-dragging');
      document.querySelectorAll?.('.home-drag-ghost').forEach(g => g.remove());
    }
    if (typeof location !== 'undefined') {
      const id = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
      const knownOther = ['grades', 'classes', 'gpa', 'progress', 'study', 'calendar', 'service', 'badges', 'activities', 'account', 'planner', 'grad', 'college', 'resources', 'roadmap', 'me', 'focus'].includes(id);
      if (!knownOther) return;
    }
    this.editing = false;
    this.ringFocus = -1;
  },
  getHeroConfig(s = Store.s) {
    const raw = s?.settings?.heroConfig;
    const validMetrics = new Set(HERO_METRIC_OPTS.map(x => x.id));
    const validActs = new Set(HERO_ACTION_OPTS.map(x => x.id));
    return {
      metric: validMetrics.has(raw?.metric) ? raw.metric : HERO_CONFIG_DEFAULT.metric,
      showDelta: raw?.showDelta !== false,
      showRings: raw?.showRings !== false,
      showRingLegend: raw?.showRingLegend !== false,
      showActions: raw?.showActions !== false,
      primaryAction: validActs.has(raw?.primaryAction) ? raw.primaryAction : HERO_CONFIG_DEFAULT.primaryAction,
      secondaryAction: validActs.has(raw?.secondaryAction) ? raw.secondaryAction : HERO_CONFIG_DEFAULT.secondaryAction,
    };
  },
  saveHeroConfig(cfg) {
    const s = Store.s;
    s.settings ||= {};
    s.settings.heroConfig = { ...HERO_CONFIG_DEFAULT, ...cfg };
    Store.saveNow();
  },
  getLayout(s = Store.s) {
    const raw = s?.settings?.homeLayout;
    const seen = new Set(['hero']), order = ['hero'];
    if (Array.isArray(raw?.order)) {
      for (const k of raw.order) if (HOME_SECTIONS[k] && !seen.has(k)) { seen.add(k); order.push(k); }
    }
    for (const k of HOME_DEFAULT_ORDER) if (!seen.has(k)) { seen.add(k); order.push(k); }
    const hidden = {};
    if (raw?.hidden && typeof raw.hidden === 'object') {
      // Daily Summary & Rings ('hero') is permanently locked at index 0 and can NEVER be hidden or moved
      for (const [k, v] of Object.entries(raw.hidden)) if (HOME_SECTIONS[k] && k !== 'hero' && v) hidden[k] = true;
    }
    return { order, hidden };
  },
  saveLayout(layout) {
    const s = Store.s;
    s.settings ||= {};
    const seen = new Set(['hero']), order = ['hero'];
    for (const k of (layout.order || HOME_DEFAULT_ORDER)) {
      if (HOME_SECTIONS[k] && !seen.has(k)) { seen.add(k); order.push(k); }
    }
    const hidden = {};
    for (const [k, v] of Object.entries(layout.hidden || {})) if (HOME_SECTIONS[k] && k !== 'hero' && v) hidden[k] = true;
    s.settings.homeLayout = { order, hidden };
    Store.saveNow();
  },
  render() {
    if (typeof document !== 'undefined') document.body?.classList?.toggle('home-editing', !!this.editing);
    const s = Store.s, h = new Date().getHours(), cq = Book.currentQuarter();
    const level = getSchoolLevel(s);
    const nowD = new Date(), md = `${nowD.getMonth() + 1}-${nowD.getDate()}`, dow = nowD.getDay();
    const activeSea = getActiveSeasonInfo(s);
    const occId = activeSea?.id || 'classic';
    const greet = occId === 'birthday' ? 'Happy Birthday'
      : (md === '12-24' || md === '12-25') ? 'Merry Christmas'
      : occId === 'christmas' ? 'Happy Holidays'
      : md === '12-31' ? 'Happy New Year’s Eve'
      : md === '1-1' ? 'Happy New Year'
      : md === '2-14' ? 'Happy Valentine’s Day'
      : md === '10-31' ? 'Happy Halloween'
      : (occId === 'endofschool' && md === '5-14') ? 'Happy Last Day'
      : occId === 'endofschool' ? 'Congrats'
      : (dow === 5 && h >= 12) ? 'Happy Friday'
      : h < 5 ? 'Up late'
      : h < 12 ? 'Good morning'
      : h < 17 ? 'Good afternoon'
      : 'Good evening';
    const isFestiveGreet = occId === 'birthday' || occId === 'christmas' || occId === 'endofschool' || ['12-24', '12-25', '12-31', '1-1', '2-14', '10-31'].includes(md) || (dow === 5 && h >= 12);
    const greetPunct = isFestiveGreet ? '!' : '.';
    const simActive = App.hasAnyWhatIf();
    const gpa = App.gpaNow({ useWhatIf: simActive }), creds = App.creditSummary(), due = SRS.dueCount(), fresh = SRS.newCount();
    const hrs = U.sum((s.service || []).map(x => Number(x.hours) || 0));
    const rings = Game.rings();
    const xpInfo = getStudyXp(s);
    const today = U.dateKey(), tmrw = U.dateKey(new Date(Date.now() + 864e5)), week = U.dateKey(new Date(Date.now() + 7 * 864e5));
    const upcoming = [
      ...(s.canvas.items || []).filter(i => !i.submitted && i.due && i.due >= today && i.due <= week).map(i => ({ title: i.title, sub: i.courseName, due: i.due, kind: 'Canvas', url: i.url })),
      ...s.classes.flatMap(c => (c.upcoming || []).filter(u => !u.done && u.source !== 'canvas' && u.date && u.date >= today && u.date <= week).map(u => ({ title: u.name, sub: U.cleanClassName(c.name), due: u.date, kind: 'HAC', href: `#/grades/${c.id}` }))),
      ...(s.events || []).filter(e => !e.done && e.date && e.date >= today && e.date <= week).map(e => ({ id: e.id, title: e.title, sub: U.cleanClassName(s.classes.find(c => c.id === e.classId)?.name || '') || 'Reminder', due: e.date, kind: 'Personal', checkable: true })),
    ].sort((a, b) => a.due.localeCompare(b.due));
    const dueSoonCount = upcoming.filter(it => it.due === today || it.due === tmrw).length;
    const missing = s.canvas.missing || [];
    const anns = s.canvas.announcements || [];
    const unrep = Notif.unreportedAbsences();

    // Grade summary across numeric AND elementary standards marks
    const activeClasses = (s.classes || []).filter(c => !c.isWaiver);
    const classMarks = activeClasses.map(c => classQuarterMark(c, cq, App.getWhatIf(`${c.id}:${cq}`)));
    const numMarks = classMarks.filter(m => m.numeric != null).map(m => m.numeric);
    const overallAvg = numMarks.length ? U.sum(numMarks) / numMarks.length : null;
    const greatCount = classMarks.filter(m => m.tone === 'great').length;
    const gradedCount = classMarks.filter(m => m.display !== '—').length;
    const hsCreditCount = level === 'middle' ? activeClasses.filter(isHsCreditCourse).length : 0;

    // Check active holiday break first before counting down to the next holiday
    const activeBreak = FISD.CALENDAR.find(e => e.type === 'holiday' && today >= e.date && today <= (e.end || e.date));
    const returnDay = activeBreak ? FISD.CALENDAR.find(e => e.type === 'school' && e.date > (activeBreak.end || activeBreak.date)) : null;
    const nextBreak = !activeBreak ? FISD.CALENDAR.find(e => e.type === 'holiday' && e.date > today) : null;
    const breakDays = nextBreak ? U.daysBetween(new Date(), U.parseDate(nextBreak.date)) : null;
    const breakChip = activeBreak
      ? `${activeBreak.title.replace(/\s*—.*$/, '')}${returnDay ? ` · Back ${U.fmtDate(returnDay.date, { month: 'short', day: 'numeric' })}` : ''}`
      : nextBreak
        ? `${breakDays}d to ${nextBreak.title.replace(/\s*—.*$/, '')}`
        : '';

    const F = fisdRef();
    const campus = (F.getCampusInfo ? F.getCampusInfo(s.profile.schoolName) : null) || FISD.schoolByName(s.profile.schoolName);
    const campusTitle = campus?.mascot
      ? `${campus.name.replace(/\s+(High|Middle|Elementary)\s+School$/i, '')} ${campus.mascot}`
      : (campus?.name || s.profile.schoolName || 'Frisco ISD');
    const gradeLbl = s.profile.grade != null && s.profile.grade !== '' ? `Grade ${s.profile.grade}` : '';
    const penIco = Ico.pen ? Ico.pen() : Ico.note();
    const layout = this.getLayout(s);
    const seasonPill = seasonBadgeHtml(s);

    // 1-second Hero Big Number spotlight per school level
    const isSyncingNow = !!App.isSyncing?.();
    let heroVal = '—', heroHtml = '—', heroCountAttr = '', heroSub = '', heroHref = '#/gpa';
    if (level === 'high') {
      heroVal = U.fix(gpa.weighted, 3);
      heroHtml = gpa.weighted != null ? fmtDec(gpa.weighted, 3) : '—';
      if (gpa.weighted != null) { heroCountAttr = `data-count="${gpa.weighted}" data-dec="3" data-fmt-dec="1"`; }
      heroSub = simActive ? 'Weighted GPA · What-If' : 'Weighted GPA';
      heroHref = '#/gpa';
    } else if (level === 'middle') {
      heroVal = overallAvg != null ? `${U.fix(overallAvg, 1)}%` : (gradedCount ? `${greatCount}/${gradedCount}` : '—');
      heroHtml = overallAvg != null ? `${fmtDec(overallAvg, 1)}%` : U.esc(heroVal);
      if (overallAvg != null) { heroCountAttr = `data-count="${overallAvg}" data-dec="1" data-suffix="%" data-fmt-dec="1"`; }
      heroSub = overallAvg != null ? `Overall Average · ${greatCount}/${gradedCount} A's` : 'Quarter Progress';
      heroHref = '#/gpa';
    } else {
      if (overallAvg != null) {
        heroVal = `${Math.round(overallAvg)}%`;
        heroHtml = U.esc(heroVal);
        heroCountAttr = `data-count="${Math.round(overallAvg)}" data-dec="0" data-suffix="%"`;
        heroSub = `${greatCount}/${gradedCount} Excelling!`;
      } else if (gradedCount) {
        const topMark = greatCount >= Math.ceil(gradedCount * 0.6) ? 'E' : 'S';
        heroVal = topMark;
        heroHtml = U.esc(heroVal);
        heroSub = `${greatCount}/${gradedCount} Excelling Marks`;
      } else {
        heroVal = `Lvl ${xpInfo.level}`;
        heroHtml = U.esc(heroVal);
        heroSub = `${xpInfo.xp} Study XP`;
      }
      heroHref = '#/gpa';
    }

    const cardsLeft = Math.max(0, 15 - xpInfo.cardsToday);
    const ringNudge = cardsLeft === 0
      ? 'Study ring closed today — awesome momentum!'
      : `${cardsLeft} more card${cardsLeft === 1 ? '' : 's'} to close today’s Study ring.`;
    const allClear = unrep.length === 0 && missing.length === 0;
    const urgencyPill = unrep.length > 0
      ? `<a class="tag tag-bad" href="#/calendar">⚠️ ${unrep.length} Unreported</a>`
      : dueSoonCount > 0
        ? `<a class="tag tag-warn" href="#/calendar">⏰ ${dueSoonCount} Due Soon</a>`
        : breakChip
          ? `<a class="tag tag-good" href="#/calendar">🎉 ${U.esc(breakChip)}</a>`
          : `<span class="tag tag-good">✓ All Caught Up</span>`;

    const hasContent = {
      hero: true,
      absences: unrep.length > 0,
      metrics: true,
      missing: missing.length > 0,
      classes: true,
      upcoming: true,
      announcements: anns.length > 0,
      rank: true,
      gpa: true,
      credits: true,
      courses: true,
      study: true,
      calendar: true,
      service: true,
      email: activeClasses.length > 0,
    };

    const serviceCta = level === 'elementary'
      ? `Badges · ${Math.round(hrs)} ⭐`
      : level === 'middle'
        ? `Service · ${U.fix(hrs, hrs % 1 ? 1 : 0)}/20h`
        : `Service · ${U.fix(hrs, hrs % 1 ? 1 : 0)}h`;

    // Plain-language "what's happening" summary (one glance, no badge soup)
    const belowB = classMarks.filter(m => m.tone === 'warn' || m.tone === 'bad').length;
    const sumParts = [];
    if (gradedCount) {
      if (level === 'elementary') sumParts.push(greatCount === gradedCount ? 'Every class is marked Excelling.' : `${greatCount} of ${gradedCount} classes are Excelling.`);
      else if (belowB) sumParts.push(`${belowB} class${belowB > 1 ? 'es are' : ' is'} below a B.`);
      else if (greatCount === gradedCount) sumParts.push(`All ${gradedCount} classes are at an A.`);
      else sumParts.push(`${greatCount} of ${gradedCount} classes are at an A.`);
    }
    if (unrep.length) sumParts.push(`${unrep.length} absence${unrep.length > 1 ? 's still need' : ' still needs'} a note.`);
    if (missing.length) sumParts.push(`${missing.length} missing in Canvas.`);
    else if (dueSoonCount) sumParts.push(`${dueSoonCount} due by tomorrow.`);
    if (activeBreak && returnDay) sumParts.push(`Classes resume ${U.fmtDate(returnDay.date, { weekday: 'short', month: 'short', day: 'numeric' })}.`);
    else if (nextBreak && breakDays != null && breakDays <= 14) sumParts.push(`${breakDays} day${breakDays === 1 ? '' : 's'} until ${nextBreak.title.replace(/\s*—.*$/, '')}.`);
    if (!sumParts.length) sumParts.push(ringNudge);
    const heroSummary = sumParts.join(' ');

    // Big-number delta (how the current year moved your GPA)
    const hc = this.getHeroConfig(s);
    const chosenMetric = hc.metric || 'auto';
    if (chosenMetric !== 'auto' && chosenMetric !== 'none') {
      heroCountAttr = '';
      if (chosenMetric === 'weighted') {
        heroVal = U.fix(gpa.weighted, 3);
        heroHtml = gpa.weighted != null ? fmtDec(gpa.weighted, 3) : '—';
        if (gpa.weighted != null) heroCountAttr = `data-count="${gpa.weighted}" data-dec="3" data-fmt-dec="1"`;
        heroSub = simActive ? 'Weighted GPA · What-If' : 'Weighted GPA';
        heroHref = '#/gpa';
      } else if (chosenMetric === 'unweighted') {
        heroVal = U.fix(gpa.unweighted, 3);
        heroHtml = gpa.unweighted != null ? fmtDec(gpa.unweighted, 3) : '—';
        if (gpa.unweighted != null) heroCountAttr = `data-count="${gpa.unweighted}" data-dec="3" data-fmt-dec="1"`;
        heroSub = 'Unweighted GPA · 4.0 Scale';
        heroHref = '#/gpa';
      } else if (chosenMetric === 'avg') {
        heroVal = overallAvg != null ? `${U.fix(overallAvg, 1)}%` : '—';
        heroHtml = overallAvg != null ? `${fmtDec(overallAvg, 1)}%` : '—';
        if (overallAvg != null) heroCountAttr = `data-count="${overallAvg}" data-dec="1" data-suffix="%" data-fmt-dec="1"`;
        heroSub = gradedCount ? `${cq.toUpperCase()} Average · ${greatCount}/${gradedCount} A’s` : `${cq.toUpperCase()} Average`;
        heroHref = '#/grades';
      } else if (chosenMetric === 'rank') {
        const gRank = GPA.detectGrade ? GPA.detectGrade(s.profile, (s.transcript || []).filter(t => t.status !== 'planned'), s.classes) : (Number(s.profile.grade) || 10);
        const estH = (level === 'high' && gpa.weighted != null && typeof GPA.estimateRank === 'function')
          ? GPA.estimateRank({ gpa: gpa.weighted, schoolName: s.profile.schoolName || 'Frisco ISD High School', grade: gRank })
          : null;
        heroVal = estH ? `Top ${U.fix(estH.topPct, 1)}%` : '—';
        heroHtml = U.esc(heroVal);
        heroSub = estH ? `~#${estH.estimatedRank} of ~${estH.estimatedClassSize} · ${estH.quartileLabel}` : 'Hypothetical Rank';
        heroHref = '#/gpa/rank';
      } else if (chosenMetric === 'credits') {
        const earnedC = creds.total?.earned || 0;
        heroVal = `${U.fix(earnedC, 1)} / 26`;
        heroHtml = U.esc(heroVal);
        heroSub = creds.total?.prog ? `+${U.fix(creds.total.prog, 1)} in progress · Graduation Plan` : 'Credits Earned';
        heroHref = '#/gpa/credits';
      } else if (chosenMetric === 'service') {
        const goalH = level === 'elementary' ? (hrs < 5 ? 5 : hrs < 10 ? 10 : 20) : level === 'middle' ? 20 : 100;
        heroVal = level === 'elementary' ? `${Math.round(hrs)} ⭐` : `${U.fix(hrs, hrs % 1 ? 1 : 0)}h`;
        heroHtml = U.esc(heroVal);
        heroSub = level === 'elementary' ? `of ${goalH} Stars` : `of ${goalH}-Hour Goal`;
        heroHref = '#/service';
      } else if (chosenMetric === 'streak') {
        heroVal = `${xpInfo.streak}d`;
        heroHtml = U.esc(heroVal);
        heroSub = `Study Streak · ${xpInfo.cardsToday} cards today`;
        heroHref = '#/study';
      } else if (chosenMetric === 'due') {
        heroVal = String(due);
        heroHtml = U.esc(heroVal);
        heroSub = due === 1 ? 'Card Due Today' : 'Cards Due Today';
        heroHref = '#/study';
      }
    }
    let heroDelta = '';
    const showGpaDelta = hc.showDelta && (chosenMetric === 'weighted' || (chosenMetric === 'auto' && level === 'high'));
    if (showGpaDelta && level === 'high' && s.settings.includeCurrent && !simActive) {
      const prevW = App.gpaNow({ includeCurrent: false, useWhatIf: false }).weighted;
      if (prevW != null && gpa.weighted != null) {
        const d = gpa.weighted - prevW;
        if (Math.abs(d) >= 0.005) heroDelta = `<span class="delta-chip ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${U.fix(Math.abs(d), 3)}</span>`;
      }
    }
    const buildHeroAction = (actId, isPrimary) => {
      const resolved = actId === 'auto'
        ? (isPrimary ? 'study' : (level === 'high' ? 'rank' : 'service'))
        : actId;
      if (!resolved || resolved === 'none') return '';
      const cls = isPrimary ? 'btn btn-primary' : 'btn btn-secondary';
      if (resolved === 'study') {
        return due || fresh
          ? `<a class="${cls}" href="#/study/smart/all">${Ico.wand()} ${due ? `Study ${due} Card${due > 1 ? 's' : ''}` : 'Start Studying'}</a>`
          : `<a class="${cls}" href="#/study">${Ico.wand()} New Study Pack</a>`;
      }
      if (resolved === 'rank') return `<a class="${cls}" href="#/gpa/rank">${Ico.wizard()} Rank</a>`;
      if (resolved === 'grades') return `<a class="${cls}" href="#/grades">${Ico.grades()} Grades</a>`;
      if (resolved === 'gpa') return `<a class="${cls}" href="#/gpa">${Ico.gpa()} ${level === 'high' ? 'GPA' : 'Progress'}</a>`;
      if (resolved === 'calendar') return `<a class="${cls}" href="#/calendar">${Ico.calendar()} Calendar</a>`;
      if (resolved === 'service') return `<a class="${cls}" href="#/service">${U.esc(serviceCta)}</a>`;
      return '';
    };
    const heroActHtml = hc.showActions
      ? [buildHeroAction(hc.primaryAction, true), buildHeroAction(hc.secondaryAction, false)].filter(Boolean).join('')
      : '';
    const seasonEdge = window.Theme?.edgeHtml?.() || '';
    const weekCard = `<a class="metric card" href="#/calendar"><div class="m-top">${UI.appIcon('calendar', 'orange', 'sm')}<span class="m-label">This Week</span></div><b class="m-val big-num-sm">${upcoming.length}</b><span class="m-sub">${dueSoonCount ? `${dueSoonCount} due by tomorrow` : upcoming.length ? 'Nothing due tomorrow' : 'Nothing due'}</span></a>`;

    const ringSlots = Array.isArray(rings.slots) && rings.slots.length === 3
      ? rings.slots
      : [
          { id: 'study', name: 'Study Goal', pct: rings.study.pct, label: rings.study.label, col: 'var(--ring-study)' },
          { id: 'grades', name: 'Class Grades', pct: rings.standing.pct, label: rings.standing.label, col: 'var(--ring-goals)' },
          { id: 'streak', name: 'Daily Streak', pct: rings.move.pct, label: rings.move.label, col: 'var(--ring-move)' },
        ];
    const activeRing = hc.showRings && this.ringFocus >= 0 ? ringSlots[this.ringFocus % ringSlots.length] : null;
    const upFiltered = this.upFilter === 'soon'
      ? upcoming.filter(it => it.due === today || it.due === tmrw)
      : this.upFilter === 'personal'
        ? upcoming.filter(it => it.kind === 'Personal')
        : upcoming;
    const showUpFilter = upcoming.length >= 4 && new Set(upcoming.map(it => it.kind)).size > 1;

    const widgets = {
      hero: () => `<div class="card hero-apple hero-today hero-living hero-flare${hc.showRings ? '' : ' no-rings'}">${seasonEdge}${UI.heroStars()}
        ${!this.editing ? `<button type="button" class="icon-btn home-edit-btn hero-pen-btn" data-a="editHome" aria-label="Customize Today" title="Customize Today">${penIco}</button>` : ''}
        <div class="hero-copy">
          <p class="subhead" style="margin:0">${U.esc(campusTitle)}${gradeLbl ? ` · ${U.esc(gradeLbl)}` : ''}</p>
          <h2>${level === 'elementary' ? `Hi ${U.esc(s.profile.firstName || 'there')}!` : `${greet}, ${U.esc(s.profile.firstName || 'there')}${greetPunct}`}</h2>
          ${chosenMetric !== 'none' ? `<a class="hero-metric" href="${heroHref}">
            <b class="big-num" ${heroCountAttr}>${heroHtml}</b>
            <span class="hero-metric-meta">${heroDelta}<span>${U.esc(heroSub)}</span></span>
          </a>` : ''}
          <p class="hero-summary">${U.esc(heroSummary)}</p>
          ${activeRing ? `<div class="ring-insight-row">
            <button type="button" class="ring-insight-pill rb-pop" data-a="ringTap" aria-label="Cycle ring insight">
              <span class="ring-insight-dot" style="background:${activeRing.col}"></span>
              <b>${U.esc(activeRing.name)}</b>
              <span class="muted">${U.esc(activeRing.label)}</span>
              <span class="ring-insight-pct" style="color:${activeRing.col}">${activeRing.pct}%</span>
            </button>
            <button type="button" class="ring-edit-link" data-a="editHero" aria-label="Customize Daily Summary card">Customize</button>
          </div>` : ''}
          ${heroActHtml ? `<div class="hero-actions">${heroActHtml}</div>` : ''}
        </div>
        ${hc.showRings ? `<button type="button" class="hero-rings hero-rings-btn occ-${U.esc(occId)}" data-a="ringTap" aria-label="Daily progress rings — tap to inspect and celebrate" title="Tap to inspect rings">
          ${UI.activityRings(ringSlots[0].pct, ringSlots[1].pct, ringSlots[2].pct, 128)}
          ${hc.showRingLegend ? `<span class="ring-mini-legend" aria-hidden="true">${ringSlots.map(sl => `<span><i style="background:${sl.col}"></i>${U.esc(sl.short || sl.name.split(/\s+/)[0])}</span>`).join('')}</span>` : ''}
        </button>` : ''}
      </div>`,

      absences: () => `<div class="card alert-card">
        <div class="card-head"><h3>${Ico.alert()} Unreported Absence${unrep.length > 1 ? 's' : ''} <span class="tag tag-bad">${unrep.length}</span></h3><a href="#/calendar" class="text-link small">Calendar</a></div>
        <div class="inset-list">${unrep.slice(0, 3).map(ab => {
          const left = Math.max(0, 3 - U.schoolDaysSince(ab.date));
          return `<a class="list-row" href="${ab.date ? `#/calendar/absence/${ab.date}` : '#/calendar'}"><div class="grow"><b class="block">${ab.date ? U.fmtDate(ab.date, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Recent Absence'} · ${U.esc(ab.label)}</b><small class="muted">${left > 0 ? `${left} school day${left === 1 ? '' : 's'} left to report` : 'Report on your school website'}</small></div><span class="btn btn-sm btn-danger">Report</span></a>`;
        }).join('')}</div>
      </div>`,

      metrics: () => {
        if (level === 'elementary') {
          const stars = Math.round(hrs);
          return `<div class="metrics-4 apple-metrics">
            ${weekCard}
            <a class="metric card" href="#/study"><div class="m-top">${UI.appIcon('study', 'blue', 'sm')}<span class="m-label">Study Packs</span></div><b class="m-val big-num-sm">${(s.packs || []).length}</b><span class="m-sub">🔥 ${xpInfo.streak}d streak</span></a>
            <a class="metric card" href="#/gpa"><div class="m-top">${UI.appIcon('gpa', 'teal', 'sm')}<span class="m-label">Classes</span></div><b class="m-val big-num-sm">${activeClasses.length}</b><span class="m-sub">Active this quarter</span></a>
            <a class="metric card" href="#/service"><div class="m-top">${UI.appIcon('service', 'pink', 'sm')}<span class="m-label">Badges</span></div><b class="m-val big-num-sm">${stars}<small> ⭐</small></b><span class="m-sub">Kindness &amp; Reading</span></a>
          </div>`;
        }
        if (level === 'middle') {
          return `<div class="metrics-4 apple-metrics">
            ${weekCard}
            <a class="metric card" href="#/study"><div class="m-top">${UI.appIcon('study', 'blue', 'sm')}<span class="m-label">Study Packs</span></div><b class="m-val big-num-sm">${(s.packs || []).length}</b><span class="m-sub">🔥 ${xpInfo.streak}d streak</span></a>
            <a class="metric card" href="#/gpa"><div class="m-top">${UI.appIcon('gpa', 'teal', 'sm')}<span class="m-label">${hsCreditCount ? 'HS Credits' : 'Classes'}</span></div><b class="m-val big-num-sm">${hsCreditCount || activeClasses.length}</b><span class="m-sub">${hsCreditCount ? 'Active HS courses' : 'This quarter'}</span></a>
            <a class="metric card" href="#/service"><div class="m-top">${UI.appIcon('service', 'pink', 'sm')}<span class="m-label">NJHS Service</span></div><b class="m-val big-num-sm">${U.fix(hrs, hrs % 1 ? 1 : 0)}<small>/20h</small></b><span class="m-sub">${hrs >= 20 ? 'Goal hit! 🎉' : `${U.fix(20 - hrs, 1)}h to go`}</span></a>
          </div>`;
        }
        return `<div class="metrics-4 apple-metrics quick-grid">
          <a class="metric card quick-tile" href="#/grades"><div class="m-top"><span class="m-label">Grades</span></div><b class="m-val big-num-sm">${overallAvg != null ? U.fix(overallAvg, 1) : '—'}</b><span class="m-sub">${gradedCount ? `${greatCount}/${gradedCount} A’s` : 'Gradebook'}</span></a>
          <a class="metric card quick-tile" href="#/gpa"><div class="m-top"><span class="m-label">${Ico.wand()} Unweighted</span></div><b class="m-val big-num-sm">${U.fix(gpa.unweighted, 2)}</b><span class="m-sub">${U.fix(creds.total.earned, 1)} cr earned</span></a>
          <a class="metric card quick-tile" href="#/calendar"><div class="m-top"><span class="m-label">This Week</span></div><b class="m-val big-num-sm">${upcoming.length}</b><span class="m-sub">${dueSoonCount ? `${dueSoonCount} soon` : 'All clear'}</span></a>
          <a class="metric card quick-tile" href="#/service"><div class="m-top"><span class="m-label">Service</span></div><b class="m-val big-num-sm">${U.fix(hrs, hrs % 1 ? 1 : 0)}<small>h</small></b><span class="m-sub">${hrs >= 100 ? 'Cord earned!' : `${U.fix(Math.max(0, 100 - hrs), 0)}h left`}</span></a>
        </div>`;
      },

      missing: () => `<div class="card alert-card">
        <div class="card-head"><h3>${Ico.alert()} Missing in Canvas <span class="tag tag-bad">${missing.length}</span></h3></div>
        <div class="inset-list">${missing.slice(0, 4).map(m => {
          const safeUrl = m.url ? U.safeHref(m.url) : '';
          return safeUrl
            ? `<a class="list-row" href="${U.esc(safeUrl)}" target="_blank" rel="noopener"><div class="grow"><b class="block ellipsis">${U.esc(m.title)}</b><small class="muted">${U.esc(m.course)}${m.due ? ` · Due ${U.fmtDate(m.due)}` : ''}</small></div>${Ico.ext()}</a>`
            : `<div class="list-row"><div class="grow"><b class="block ellipsis">${U.esc(m.title)}</b><small class="muted">${U.esc(m.course)}${m.due ? ` · Due ${U.fmtDate(m.due)}` : ''}</small></div></div>`;
        }).join('')}</div>
      </div>`,

      classes: () => `<div class="card">
        <div class="card-head"><h3>${level === 'elementary' ? 'My Classes' : 'Classes'} <span class="muted small">${cq.toUpperCase()}</span></h3><a href="#/grades" class="text-link">See All</a></div>
        ${s.classes.length ? `<div class="inset-list">${s.classes.map(c => {
          const ov = App.getWhatIf(`${c.id}:${cq}`), hasOv = Book.hasOverlay(ov);
          const rawM = classQuarterRaw(c, cq, ov), mk = fmtGradeMark(rawM, Store.s?.profile?.schoolLevel || level);
          const d = !hasOv ? Book.visibleDelta(c, cq) : null, cname = U.cleanClassName(c.name);
          const hsTag = level === 'middle' && isHsCreditCourse(c) ? ' <span class="tag tag-blue">HS Credit</span>' : '';
          return `<a class="list-row" href="#/grades/${c.id}">
          <span class="period-dot ${c.isWaiver ? 'g-none' : mk.gradeClass}">${c.period ?? '·'}</span><div class="grow"><b class="ellipsis block">${U.esc(cname)}${hsTag}</b><small class="muted ellipsis block">${c.isWaiver ? 'District waiver' : U.esc(c.teacher || `Period ${c.period ?? '—'}`)}</small></div>
          <div class="row-grade row gap">${hasOv ? '<span class="tag tag-warn">Sim</span>' : deltaPill(d?.delta, d?.label || '')}${gradePill(rawM)}</div>
          <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(c.teacher || cname)} teacher" title="Email teacher">${Ico.mail()}</button>
          ${Ico.chev()}</a>`;
        }).join('')}</div>`
        : (isSyncingNow && typeof UI.skeleton === 'function'
          ? UI.skeleton('rows', 5)
          : UI.empty('', 'No classes synced', 'Tap Sync to pull your schedule from HAC.'))}
      </div>`,

      upcoming: () => `<div class="card">
        <div class="card-head"><h3>Up Next${dueSoonCount ? ` <span class="tag tag-warn">${dueSoonCount} soon</span>` : ''}</h3><a href="#/calendar" class="text-link">Calendar</a></div>
        ${showUpFilter ? `<div class="segmented sm full" role="tablist" aria-label="Filter upcoming items" style="margin-bottom:10px">
          <button type="button" role="tab" aria-selected="${this.upFilter === 'all'}" data-a="upFilter" data-f="all" class="${this.upFilter === 'all' ? 'active' : ''}">All (${upcoming.length})</button>
          <button type="button" role="tab" aria-selected="${this.upFilter === 'soon'}" data-a="upFilter" data-f="soon" class="${this.upFilter === 'soon' ? 'active' : ''}">Due Soon</button>
          <button type="button" role="tab" aria-selected="${this.upFilter === 'personal'}" data-a="upFilter" data-f="personal" class="${this.upFilter === 'personal' ? 'active' : ''}">Reminders</button>
        </div>` : ''}
        ${upFiltered.length ? `<div class="inset-list">${upFiltered.slice(0, 5).map(it => {
          const urgent = it.due === today ? '<span class="tag tag-bad">Today</span>' : it.due === tmrw ? '<span class="tag tag-warn">Tomorrow</span>' : `<span class="tag">${it.kind}</span>`;
          const safeExt = it.url ? U.safeHref(it.url) : '';
          const linkHref = safeExt || it.href || '#/calendar';
          return it.checkable
            ? `<div class="list-row"><button class="check-circle" data-a="checkEv" data-id="${it.id}" aria-label="Complete ${U.esc(it.title)}"></button><div class="grow"><b class="ellipsis block">${U.esc(it.title)}</b><small class="muted">${U.esc(it.sub)} · ${U.relDay(it.due)}</small></div>${urgent}</div>`
            : `<a class="list-row" href="${U.esc(linkHref)}" ${safeExt ? 'target="_blank" rel="noopener"' : ''}><div class="grow"><b class="ellipsis block">${U.esc(it.title)}</b><small class="muted">${U.esc(it.sub)} · ${U.relDay(it.due)}</small></div>${urgent}${safeExt ? Ico.ext() : Ico.chev()}</a>`;
        }).join('')}</div>
          ${!s.canvas.connected ? '<p class="tiny muted" style="margin-top:10px"><a class="text-link tiny" href="#/account">Connect Canvas ›</a> to sync due dates.</p>' : ''}`
        : (upcoming.length
          ? `<p class="muted small center" style="padding:10px 0">Nothing in this filter — tap <b>All</b> to see everything.</p>`
          : (!s.canvas.connected
            ? `<div class="inset-list"><a class="list-row" href="#/account">${UI.appIcon('calendar', 'orange', 'sm')}<div class="grow"><b class="block">No local reminders</b><small class="muted block">Connect Canvas to check assignments</small></div>${Ico.chev()}</a></div>`
            : `<p class="muted small">Clear for the next 7 days — enjoy the breathing room! ✨</p>`))}
      </div>`,

      announcements: () => `<div class="card"><div class="card-head"><h3>Announcements</h3></div>
        <div class="inset-list">${anns.slice(0, 3).map(a => {
          const safeUrl = a.url ? U.safeHref(a.url) : '';
          return safeUrl
            ? `<a class="list-row" href="${U.esc(safeUrl)}" target="_blank" rel="noopener"><div class="grow"><b class="ellipsis block">${U.esc(a.title)}</b><small class="muted block">${U.esc(a.course)}${a.date ? ` · ${U.fmtDate(a.date)}` : ''}</small>${a.message ? `<p class="ann-body">${U.esc(a.message)}</p>` : ''}</div>${Ico.ext()}</a>`
            : `<div class="list-row"><div class="grow"><b class="ellipsis block">${U.esc(a.title)}</b><small class="muted block">${U.esc(a.course)}${a.date ? ` · ${U.fmtDate(a.date)}` : ''}</small>${a.message ? `<p class="ann-body">${U.esc(a.message)}</p>` : ''}</div></div>`;
        }).join('')}</div>
      </div>`,

      rank: () => {
        const detG = GPA.detectGrade ? GPA.detectGrade(s.profile, (s.transcript || []).filter(t => t.status !== 'planned'), s.classes) : (s.profile.grade || 10);
        const est = (level === 'high' && gpa.weighted != null && typeof GPA.estimateRank === 'function')
          ? GPA.estimateRank({ gpa: gpa.weighted, schoolName: s.profile.schoolName || 'Frisco ISD High School', grade: detG })
          : null;
        return `<a class="card home-feat-card" href="#/gpa/rank">
          <div class="card-head"><h3>${Ico.award()} Hypothetical Rank</h3><span class="text-link small">Open</span></div>
          ${est ? `<div class="home-feat-split">
            <div><b class="big-num-sm">Top ${U.fix(est.topPct, 1)}%</b><small class="muted block">~#${est.estimatedRank} of ~${est.estimatedClassSize}</small></div>
            <span class="tag ${est.topPct <= 10 ? 'tag-good' : 'tag-blue'}">${U.esc(est.quartileLabel)}</span>
          </div>` : `<p class="muted small">${level === 'high' ? 'Sync grades to estimate your class standing.' : 'Available for High School 6.0 GPA.'}</p>`}
        </a>`;
      },

      gpa: () => `<a class="card home-feat-card" href="#/gpa">
        <div class="card-head"><h3>${Ico.gpa()} ${level === 'high' ? 'GPA Overview' : 'Overall Progress'}</h3><span class="text-link small">Semesters</span></div>
        ${level === 'high' ? `<div class="gpa-pair" style="padding:2px 0">
          <div class="gpa-col"><span class="m-label">Weighted</span><b class="big-num-sm">${U.fix(gpa.weighted, 3)}</b></div>
          <div class="gpa-div" aria-hidden="true"></div>
          <div class="gpa-col"><span class="m-label">Unweighted</span><b class="big-num-sm">${U.fix(gpa.unweighted, 3)}</b></div>
        </div>` : `<div class="home-feat-split">
          <div><b class="big-num-sm">${overallAvg != null ? `${U.fix(overallAvg, 1)}%` : '—'}</b><small class="muted block">${greatCount}/${gradedCount} ${level === 'elementary' ? 'top marks' : 'A’s'}</small></div>
          <span class="tag tag-good">${cq.toUpperCase()}</span>
        </div>`}
      </a>`,

      credits: () => {
        const earned = creds.total?.earned || 0, prog = creds.total?.prog || 0;
        const pct = Math.min(100, Math.round((earned / 26) * 100));
        return `<a class="card home-feat-card" href="#/gpa/credits">
          <div class="card-head"><h3>${Ico.cap()} Graduation Credits</h3><span class="tag tag-good">${U.fix(earned, 1)} / 26</span></div>
          <div class="stack-bar" style="height:8px;margin:4px 0 8px"><i style="width:${pct}%;background:var(--green)"></i><i style="width:${Math.min(100 - pct, Math.round((prog / 26) * 100))}%;background:var(--blue)"></i></div>
          <small class="muted">${U.fix(earned, 1)} earned${prog ? ` · +${U.fix(prog, 1)} in progress` : ''} · Official FISD 26-credit plan</small>
        </a>`;
      },

      courses: () => {
        const done = (s.transcript || []).filter(t => t.status !== 'planned');
        const cbeN = done.filter(t => t.cbe).length;
        return `<a class="card home-feat-card" href="#/gpa/courses">
          <div class="card-head"><h3>${Ico.study()} Courses &amp; CBE</h3><span class="text-link small">View All</span></div>
          <div class="home-feat-split">
            <div><b class="big-num-sm">${done.length}</b><small class="muted block">Completed transcript course${done.length === 1 ? '' : 's'}</small></div>
            ${cbeN ? `<span class="tag tag-cbe">${cbeN} CBE</span>` : '<span class="tag">Add CBE</span>'}
          </div>
        </a>`;
      },

      study: () => {
        const recentP = [...(s.packs || [])].sort((a, b) => (b.lastStudied || b.created) - (a.lastStudied || a.created)).slice(0, 2);
        return `<div class="card">
          <div class="card-head"><h3>${Ico.wand()} Study Studio</h3><a href="#/study" class="text-link small">Open</a></div>
          ${recentP.length ? `<div class="inset-list">${recentP.map(p => `<a class="list-row" href="#/study/pack/${p.id}"><div class="grow"><b class="ellipsis block">${U.esc(p.title)}</b><small class="muted">${(p.cards || []).length} cards</small></div>${Ico.chev()}</a>`).join('')}</div>`
          : `<div class="row-between gap"><span class="muted small">Create flashcards &amp; quizzes from notes, files, or YouTube.</span><a class="btn btn-sm btn-primary" href="#/study">Create</a></div>`}
        </div>`;
      },

      calendar: () => {
        const att = s.hac?.attendance || {};
        return `<a class="card home-feat-card" href="#/calendar">
          <div class="card-head"><h3>${Ico.calendar()} Attendance &amp; Break</h3><span class="text-link small">Calendar</span></div>
          <div class="home-feat-split">
            <div class="row gap" style="gap:16px">
              <div><b class="big-num-sm">${att.absences || 0}</b><small class="muted block">Absences</small></div>
              <div><b class="big-num-sm ${unrep.length ? 'danger' : 'good'}">${unrep.length}</b><small class="muted block">Unreported</small></div>
              <div><b class="big-num-sm">${att.tardies || 0}</b><small class="muted block">Tardies</small></div>
            </div>
            ${breakChip ? `<span class="tag tag-blue">${U.esc(breakChip)}</span>` : ''}
          </div>
        </a>`;
      },

      service: () => {
        const goal = level === 'elementary' ? (hrs < 5 ? 5 : hrs < 10 ? 10 : 20) : level === 'middle' ? 20 : 100;
        const pct = Math.min(100, Math.round((hrs / goal) * 100));
        return `<a class="card home-feat-card" href="#/service">
          <div class="card-head"><h3>${Ico.service()} ${level === 'elementary' ? 'Stars & Badges' : level === 'middle' ? 'NJHS Service' : 'Community Service'}</h3><span class="tag tag-good">${pct}%</span></div>
          <div class="home-feat-split">
            <div><b class="big-num-sm">${level === 'elementary' ? `${Math.round(hrs)} ⭐` : `${U.fix(hrs, hrs % 1 ? 1 : 0)}h`}</b><small class="muted block">of ${level === 'elementary' ? `${goal} stars` : `${goal}-hour goal`}</small></div>
            ${UI.ring(pct, 52, 5, 'var(--green)', `<small style="font-size:11px;margin:0">${pct}%</small>`)}
          </div>
        </a>`;
      },

      email: () => `<div class="card">
        <div class="card-head"><h3>${Ico.mail()} Email Teachers</h3><span class="muted tiny">1-tap templates</span></div>
        <div class="home-email-chips">${activeClasses.slice(0, 8).map(c => `<button type="button" class="demo-chip" data-a="mailTeacher" data-id="${c.id}">${U.esc(U.cleanClassName(c.name))}</button>`).join('')}</div>
      </div>`,
    };

    if (this.editing) {
      const allKeys = [...HOME_DEFAULT_ORDER, ...HOME_EXTRA_KEYS];
      const sortableKeys = layout.order.filter(k => k !== 'hero' && !layout.hidden[k] && hasContent[k]);
      const addableCount = allKeys.filter(k => k !== 'hero' && (!layout.order.includes(k) || !!layout.hidden[k])).length;
      const minusIco = Ico.minus ? Ico.minus() : '−';
      const pinIco = Ico.pin ? Ico.pin() : '';
      return `
      <div class="home-edit-dock" role="toolbar" aria-label="Edit Today widgets">
        <button type="button" class="btn btn-sm btn-secondary home-add-pill" data-a="addWidgetSheet">
          ${Ico.plus()} Add${addableCount ? ` <span class="home-add-count">${addableCount}</span>` : ''}
        </button>
        <div class="row" style="gap:6px;flex-shrink:0">
          <button type="button" class="btn btn-sm btn-secondary" data-a="resetHome">Reset</button>
          <button type="button" class="btn btn-sm btn-primary" data-a="editHome">Done</button>
        </div>
      </div>
      <p class="home-edit-hint muted tiny center">Daily Summary stays locked on top · Hold any card below to reorder</p>
      <div class="home-hero-pinned" data-widget="hero">
        <span class="hero-pinned-pill" aria-label="Pinned at top">${pinIco} Locked Top</span>
        <button type="button" class="btn btn-sm widget-rings-badge" data-a="editHero">${Ico.spark()} Customize</button>
        <div class="home-hero-pinned-body">${widgets.hero()}</div>
      </div>
      <div class="home-jiggle-stage" id="homeWidgetStage">
        ${sortableKeys.length ? sortableKeys.map((k, idx) => {
          const meta = HOME_SECTIONS[k];
          return `<div class="home-jiggle-slot" data-widget="${k}">
            <div class="home-jiggle-inner ${idx % 2 === 0 ? 'jiggle-a' : 'jiggle-b'}">
              <button type="button" class="widget-del-badge" data-a="hideHome" data-k="${k}" aria-label="Remove ${U.esc(meta.label)}" title="Remove widget">${minusIco}</button>
              <div class="home-jiggle-body">${widgets[k]()}</div>
            </div>
          </div>`;
        }).join('')
        : `<div class="card">${UI.empty('', 'No extra widgets below', 'Tap + Add above to place more DeetWiz cards under Daily Summary.', `<button type="button" class="btn btn-primary" data-a="addWidgetSheet">${Ico.plus()} Add Widgets</button>`)}</div>`}
      </div>`;
    }

    const visibleKeys = layout.order.filter(k => !layout.hidden[k] && hasContent[k]);
    const blocks = [];
    for (let i = 0; i < visibleKeys.length; i++) {
      const k = visibleKeys[i], nxt = visibleKeys[i + 1], nxt2 = visibleKeys[i + 2];
      if (k === 'classes' && nxt === 'upcoming') {
        if (nxt2 === 'announcements') {
          blocks.push(`<div class="grid-home"><div data-home-w="classes">${widgets.classes()}</div><div class="stack"><div data-home-w="upcoming">${widgets.upcoming()}</div><div data-home-w="announcements">${widgets.announcements()}</div></div></div>`);
          i += 2;
        } else {
          blocks.push(`<div class="grid-home"><div data-home-w="classes">${widgets.classes()}</div><div data-home-w="upcoming">${widgets.upcoming()}</div></div>`);
          i += 1;
        }
      } else if (k === 'upcoming' && nxt === 'classes') {
        blocks.push(`<div class="grid-home"><div data-home-w="upcoming">${widgets.upcoming()}</div><div data-home-w="classes">${widgets.classes()}</div></div>`);
        i += 1;
      } else {
        blocks.push(`<div data-home-w="${k}">${widgets[k]()}</div>`);
      }
    }

    return blocks.join('\n');
  },
  ringModal() { return this.customizeHeroModal(); },
  customizeHeroModal() {
    const opts = Game.RING_OPTIONS || [];
    const curRings = Game.getRingConfig ? Game.getRingConfig() : ['study', 'grades', 'streak'];
    const curHero = this.getHeroConfig();
    const ringsData = Game.rings();
    const byId = ringsData.byId || {};
    const slotMeta = [
      { idx: 0, title: 'Outer Ring', col: 'var(--ring-study)', def: 'study' },
      { idx: 1, title: 'Middle Ring', col: 'var(--ring-goals)', def: 'grades' },
      { idx: 2, title: 'Inner Ring', col: 'var(--ring-move)', def: 'streak' },
    ];
    let ringDraft = [...curRings];
    let heroDraft = { ...curHero };

    const previewHtml = () => {
      const s0 = byId[ringDraft[0]] || { pct: 0, name: 'Study', label: '' };
      const s1 = byId[ringDraft[1]] || { pct: 0, name: 'Grades', label: '' };
      const s2 = byId[ringDraft[2]] || { pct: 0, name: 'Streak', label: '' };
      if (!heroDraft.showRings) {
        return `<div class="center" style="width:100%;padding:6px 0"><b class="block" style="font-size:14.5px">Rings Hidden</b><small class="muted">Toggle "Show 3-Ring Tracker" below to bring them back anytime.</small></div>`;
      }
      return `${UI.activityRings(s0.pct, s1.pct, s2.pct, 108)}
        <div class="ring-prev-list">
          ${[s0, s1, s2].map((sl, i) => `<div class="ring-prev-item"><span class="ring-insight-dot" style="background:${slotMeta[i].col}"></span><b class="ellipsis">${U.esc(sl.name)}</b><span class="muted small">${U.esc(sl.label)}</span></div>`).join('')}
        </div>`;
    };

    const m = UI.modal(`<h2>Customize Daily Summary</h2>
      <p class="muted small">Personalize your metric, rings, and quick buttons. School, grade level, greeting &amp; summary stay pinned.</p>
      <div class="ring-prev-box" id="ringPrevBox">${previewHtml()}</div>

      <p class="tiny muted" style="margin:14px 0 6px;font-weight:700;text-transform:uppercase;letter-spacing:.05em">Spotlight Number</p>
      <div class="inset-list" style="margin-bottom:12px">
        <div class="list-row">
          <div class="grow"><b>Big Number</b></div>
          <select class="mini-sel" id="hcMetric" aria-label="Spotlight big number">
            ${HERO_METRIC_OPTS.map(o => `<option value="${U.esc(o.id)}" ${heroDraft.metric === o.id ? 'selected' : ''}>${U.esc(o.name)}</option>`).join('')}
          </select>
        </div>
        <label class="list-row" id="hcDeltaRow">
          <div class="grow"><b>Change Badge (▲ / ▼)</b><small class="muted block">Shows how this year moved your GPA</small></div>
          <span class="switch"><input type="checkbox" id="hcDelta" ${heroDraft.showDelta ? 'checked' : ''}/><span></span></span>
        </label>
      </div>

      <p class="tiny muted" style="margin:12px 0 6px;font-weight:700;text-transform:uppercase;letter-spacing:.05em">Activity Rings</p>
      <div class="inset-list" style="margin-bottom:12px">
        <label class="list-row">
          <div class="grow"><b>Show 3-Ring Tracker</b></div>
          <span class="switch"><input type="checkbox" id="hcShowRings" ${heroDraft.showRings ? 'checked' : ''}/><span></span></span>
        </label>
        <label class="list-row hc-ring-dep">
          <div class="grow"><b>Show Ring Legend</b></div>
          <span class="switch"><input type="checkbox" id="hcShowLegend" ${heroDraft.showRingLegend ? 'checked' : ''}/><span></span></span>
        </label>
        ${slotMeta.map(sm => `<div class="list-row hc-ring-dep">
          <span class="ring-slot-dot" style="background:${sm.col}" aria-hidden="true"></span>
          <div class="grow"><b>${sm.title}</b></div>
          <select class="mini-sel ring-slot-sel" data-slot="${sm.idx}" aria-label="${sm.title} metric">
            ${opts.map(o => `<option value="${U.esc(o.id)}" ${ringDraft[sm.idx] === o.id ? 'selected' : ''}>${U.esc(o.name)}</option>`).join('')}
          </select>
        </div>`).join('')}
      </div>

      <p class="tiny muted" style="margin:12px 0 6px;font-weight:700;text-transform:uppercase;letter-spacing:.05em">Quick Buttons</p>
      <div class="inset-list" style="margin-bottom:14px">
        <label class="list-row">
          <div class="grow"><b>Show Action Buttons</b></div>
          <span class="switch"><input type="checkbox" id="hcShowActs" ${heroDraft.showActions ? 'checked' : ''}/><span></span></span>
        </label>
        <div class="list-row hc-act-dep">
          <div class="grow"><b>Primary Button</b></div>
          <select class="mini-sel" id="hcPriAct" aria-label="Primary hero button">
            ${HERO_ACTION_OPTS.map(o => `<option value="${U.esc(o.id)}" ${heroDraft.primaryAction === o.id ? 'selected' : ''}>${U.esc(o.name)}</option>`).join('')}
          </select>
        </div>
        <div class="list-row hc-act-dep">
          <div class="grow"><b>Secondary Button</b></div>
          <select class="mini-sel" id="hcSecAct" aria-label="Secondary hero button">
            ${HERO_ACTION_OPTS.map(o => `<option value="${U.esc(o.id)}" ${heroDraft.secondaryAction === o.id ? 'selected' : ''}>${U.esc(o.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="sheet-actions">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="saveHeroCfg">Save Daily Summary</button>
        <button type="button" class="btn btn-secondary btn-block" id="resetHeroCfg">Reset Default</button>
      </div>`, { wide: true });

    const syncDeps = () => {
      const box = m.querySelector('#ringPrevBox');
      if (box) box.innerHTML = previewHtml();
      m.querySelectorAll('.hc-ring-dep').forEach(el => { el.style.display = heroDraft.showRings ? '' : 'none'; });
      m.querySelectorAll('.hc-act-dep').forEach(el => { el.style.display = heroDraft.showActions ? '' : 'none'; });
      const dRow = m.querySelector('#hcDeltaRow');
      if (dRow) dRow.style.display = (heroDraft.metric === 'auto' || heroDraft.metric === 'weighted') ? '' : 'none';
    };
    syncDeps();

    m.querySelector('#hcMetric').onchange = e => { heroDraft.metric = e.target.value; SFX.tap(); syncDeps(); };
    m.querySelector('#hcDelta').onchange = e => { heroDraft.showDelta = !!e.target.checked; SFX.tap(); };
    m.querySelector('#hcShowRings').onchange = e => { heroDraft.showRings = !!e.target.checked; SFX.tap(); syncDeps(); };
    m.querySelector('#hcShowLegend').onchange = e => { heroDraft.showRingLegend = !!e.target.checked; SFX.tap(); };
    m.querySelector('#hcShowActs').onchange = e => { heroDraft.showActions = !!e.target.checked; SFX.tap(); syncDeps(); };
    m.querySelector('#hcPriAct').onchange = e => { heroDraft.primaryAction = e.target.value; SFX.tap(); };
    m.querySelector('#hcSecAct').onchange = e => { heroDraft.secondaryAction = e.target.value; SFX.tap(); };
    m.querySelectorAll('.ring-slot-sel').forEach(sel => {
      sel.onchange = () => {
        ringDraft[Number(sel.dataset.slot)] = sel.value;
        SFX.tap();
        syncDeps();
      };
    });
    m.querySelector('#resetHeroCfg').onclick = () => {
      ringDraft = [...(Game.RING_DEFAULT || ['study', 'grades', 'streak'])];
      heroDraft = { ...HERO_CONFIG_DEFAULT };
      m.querySelector('#hcMetric').value = heroDraft.metric;
      m.querySelector('#hcDelta').checked = heroDraft.showDelta;
      m.querySelector('#hcShowRings').checked = heroDraft.showRings;
      m.querySelector('#hcShowLegend').checked = heroDraft.showRingLegend;
      m.querySelector('#hcShowActs').checked = heroDraft.showActions;
      m.querySelector('#hcPriAct').value = heroDraft.primaryAction;
      m.querySelector('#hcSecAct').value = heroDraft.secondaryAction;
      m.querySelectorAll('.ring-slot-sel').forEach(sel => { sel.value = ringDraft[Number(sel.dataset.slot)]; });
      SFX.tap();
      syncDeps();
    };
    m.querySelector('#saveHeroCfg').onclick = () => {
      Store.s.settings ||= {};
      Store.s.settings.ringConfig = [...ringDraft];
      Store.s.settings.heroConfig = { ...HERO_CONFIG_DEFAULT, ...heroDraft };
      if (!heroDraft.showRings) this.ringFocus = -1;
      SFX.ring();
      window.LiquidGlass?.sparkle?.();
      Store.saveNow();
      UI.close();
      UI.toast('Daily Summary updated!', 'success', 2200);
      App.refresh();
    };
  },
  addWidgetModal() {
    const layout = this.getLayout();
    const allKeys = [...HOME_DEFAULT_ORDER, ...HOME_EXTRA_KEYS];
    const visibleSet = new Set(layout.order.filter(k => !layout.hidden[k]));
    const visibleKeys = layout.order.filter(k => visibleSet.has(k));
    const addableKeys = allKeys.filter(k => k !== 'hero' && !visibleSet.has(k));
    const m = UI.modal(`<h2>Widget Gallery</h2>
      <p class="muted small">Tap any card to add it to Today — just like iPhone Home Screen.</p>
      ${addableKeys.length ? `<p class="tiny muted" style="margin:12px 0 8px;font-weight:700;text-transform:uppercase;letter-spacing:.05em">Available Widgets</p>
      <div class="wg-grid" style="margin-bottom:14px">${addableKeys.map(k => {
        const meta = HOME_SECTIONS[k];
        return `<button type="button" class="wg-card" data-add-w="${k}">
          <div class="wg-card-top">${UI.appIcon(meta.icon, meta.tone, 'sm')}<span class="wg-plus" aria-hidden="true">${Ico.plus()}</span></div>
          <b class="wg-title">${U.esc(meta.label)}</b>
          <small class="muted wg-desc">${U.esc(meta.desc)}</small>
        </button>`;
      }).join('')}</div>` : ''}
      ${visibleKeys.length ? `<p class="tiny muted" style="margin:12px 0 6px;font-weight:700;text-transform:uppercase;letter-spacing:.05em">On Your Today Screen</p>
      <div class="inset-list" style="margin-bottom:14px">${visibleKeys.map(k => {
        const meta = HOME_SECTIONS[k];
        const autoNote = (k === 'absences' || k === 'missing' || k === 'announcements') ? '<small class="tiny muted">Auto-shows when you have items</small>' : '';
        return `<div class="list-row">
          ${UI.appIcon(meta.icon, meta.tone, 'sm')}
          <div class="grow"><b class="block ellipsis">${U.esc(meta.label)}</b>${k === 'hero' ? '<small class="tiny muted">Locked at top · Customize inside</small>' : autoNote}</div>
          ${k === 'hero'
            ? '<button type="button" class="btn btn-sm btn-primary" data-open-hero="1">Customize</button>'
            : `<button type="button" class="btn btn-sm btn-secondary" data-rm-w="${k}">Remove</button>`}
        </div>`;
      }).join('')}</div>` : ''}
      <button type="button" class="btn btn-secondary btn-block" data-close>Done</button>`, { wide: true });
    m.querySelectorAll('[data-add-w]').forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.addW;
        if (k === 'hero') return;
        const lay = this.getLayout();
        delete lay.hidden[k];
        if (!lay.order.includes(k)) lay.order.splice(1, 0, k);
        SFX.good();
        this.saveLayout(lay);
        UI.close();
        App.refresh();
      };
    });
    m.querySelectorAll('[data-rm-w]').forEach(btn => {
      btn.onclick = () => {
        const rk = btn.dataset.rmW;
        if (rk === 'hero') return;
        const lay = this.getLayout();
        lay.hidden[rk] = true;
        SFX.tap();
        this.saveLayout(lay);
        UI.close();
        App.refresh();
      };
    });
    m.querySelector('[data-open-hero]')?.addEventListener('click', () => {
      SFX.tap();
      UI.close(true);
      this.customizeHeroModal();
    });
  },
  bindDragSort(root) {
    if (this._dragAbort) { try { this._dragAbort.abort(); } catch { } this._dragAbort = null; }
    document.querySelectorAll('.home-drag-ghost').forEach(g => g.remove());
    document.body.classList.remove('home-dragging');
    const stage = root.querySelector('#homeWidgetStage');
    if (!stage) return;

    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    this._dragAbort = ac;
    const opt = ac ? { signal: ac.signal } : undefined;
    const optNoPass = ac ? { signal: ac.signal, passive: false } : { passive: false };
    let drag = null;
    let rafId = 0;
    let glideRaf = 0;
    let dropTimer = 0;
    let settling = null;

    const stopAutoScroll = () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    };
    const stopGlide = () => {
      if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = 0; }
    };
    const flushSettle = () => {
      if (dropTimer) { clearTimeout(dropTimer); dropTimer = 0; }
      if (settling) {
        const { ghost, el } = settling;
        settling = null;
        try { ghost?.remove(); } catch { }
        if (stage.isConnected) stage.classList.remove('is-dragging-any');
        if (el?.isConnected) {
          el.classList.remove('is-placeholder');
          el.style.height = '';
          el.style.overflow = '';
        }
      }
      document.querySelectorAll('.home-drag-ghost').forEach(g => g.remove());
    };
    if (ac) ac.signal.addEventListener('abort', () => {
      stopAutoScroll();
      stopGlide();
      if (drag?.pressTimer) clearTimeout(drag.pressTimer);
      if (drag?.holdTimer) clearTimeout(drag.holdTimer);
      drag = null;
      flushSettle();
      document.body.classList.remove('home-dragging');
    });

    const scrollDocBy = delta => {
      if (!delta) return false;
      const scEl = document.scrollingElement || document.documentElement;
      const prevY = scEl ? scEl.scrollTop : scrollY;
      const maxY = Math.max(0, (scEl ? scEl.scrollHeight : document.documentElement.scrollHeight) - innerHeight);
      const nextY = U.clamp(prevY + delta, 0, maxY);
      if (Math.abs(nextY - prevY) < 0.25) return false;
      if (scEl) scEl.scrollTop = nextY;
      else window.scrollTo(0, nextY);
      return true;
    };

    const commitOrder = () => {
      const domOrder = [...stage.querySelectorAll(':scope > .home-jiggle-slot')]
        .map(el => el.dataset.widget)
        .filter(k => k && k !== 'hero');
      if (!domOrder.length) return;
      const layout = this.getLayout();
      const visibleSet = new Set(domOrder);
      let vi = 0;
      const restOrder = layout.order.filter(k => k !== 'hero').map(k => (visibleSet.has(k) ? domOrder[vi++] : k));
      for (const k of domOrder) if (!restOrder.includes(k)) restOrder.push(k);
      layout.order = ['hero', ...restOrder];
      this.saveLayout(layout);
    };

    const flipMovePlaceholder = (placeholderEl, targetEl, before) => {
      const siblings = [...stage.querySelectorAll(':scope > .home-jiggle-slot')].filter(el => el !== placeholderEl);
      const firstTops = new Map(siblings.map(el => [el, el.getBoundingClientRect().top]));
      if (before) stage.insertBefore(placeholderEl, targetEl);
      else stage.insertBefore(placeholderEl, targetEl.nextSibling);
      siblings.forEach(el => {
        const dy = (firstTops.get(el) || 0) - el.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) {
          el.style.transition = 'none';
          el.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
          void el.offsetWidth;
          el.style.transition = 'transform 0.24s cubic-bezier(0.22, 1.18, 0.36, 1)';
          el.style.transform = 'translate3d(0, 0, 0)';
        }
      });
      SFX.tap();
      try { navigator.vibrate?.(8); } catch { }
    };

    const getGhostTop = () => {
      if (!drag) return 60;
      const dock = root.querySelector('.home-edit-dock');
      const minY = dock ? Math.max(52, Math.round(dock.getBoundingClientRect().top)) : 56;
      const maxY = Math.max(minY, innerHeight - Math.min(drag.rectH * 0.65, 110));
      return U.clamp(drag.clientY - drag.grabOffY, minY, maxY);
    };

    const updateGhostPos = (tiltDeg = 0) => {
      if (!drag?.ghost) return;
      const y = getGhostTop();
      const tilt = U.clamp(tiltDeg, -2.5, 2.5).toFixed(2);
      drag.ghost.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(1.025) rotate(${tilt}deg)`;
    };

    const checkSwap = (scrollDir = 0) => {
      if (!drag || drag.mode !== 'drag' || !drag.el.isConnected) return;
      const now = performance.now();
      if (now - drag.lastSwapAt < 105) return;
      const siblings = [...stage.querySelectorAll(':scope > .home-jiggle-slot')];
      const myIdx = siblings.indexOf(drag.el);
      if (myIdx < 0) return;
      const ghostTop = getGhostTop();
      const ghostCenter = ghostTop + drag.rectH * 0.5;
      const ghostBot = ghostTop + drag.rectH;

      if (myIdx > 0 && scrollDir <= 0) {
        const prev = siblings[myIdx - 1];
        const pr = prev.getBoundingClientRect();
        const canSwapUp = prev !== drag.lastSwappedEl || scrollDir < 0 || drag.clientY < drag.lastSwapY - 18;
        if (canSwapUp && ghostCenter < pr.top + pr.height * 0.56 && ghostTop < pr.bottom - 10) {
          drag.lastSwapAt = now;
          drag.lastSwappedEl = prev;
          drag.lastSwapY = drag.clientY;
          flipMovePlaceholder(drag.el, prev, true);
          return;
        }
      }
      if (myIdx < siblings.length - 1 && scrollDir >= 0) {
        const next = siblings[myIdx + 1];
        const nr = next.getBoundingClientRect();
        const canSwapDown = next !== drag.lastSwappedEl || scrollDir > 0 || drag.clientY > drag.lastSwapY + 18;
        if (canSwapDown && ghostCenter > nr.top + nr.height * 0.44 && ghostBot > nr.top + 10) {
          drag.lastSwapAt = now;
          drag.lastSwappedEl = next;
          drag.lastSwapY = drag.clientY;
          flipMovePlaceholder(drag.el, next, false);
        }
      }
    };

    const tickAutoScroll = () => {
      rafId = 0;
      if (!drag || drag.mode !== 'drag' || !stage.isConnected) return;
      const dock = root.querySelector('.home-edit-dock');
      const dockBot = dock ? dock.getBoundingClientRect().bottom : 86;
      const topZone = U.clamp(dockBot + 54, 126, Math.round(innerHeight * 0.28));
      const botZone = innerHeight - U.clamp(innerWidth <= 860 ? 170 : 136, 118, Math.round(innerHeight * 0.27));
      let delta = 0;
      if (drag.clientY > botZone) {
        const ratio = U.clamp((drag.clientY - botZone) / Math.max(40, innerHeight - botZone), 0.08, 1);
        delta = Math.round(4 + 16 * ratio * ratio);
      } else if (drag.clientY < topZone) {
        const ratio = U.clamp((topZone - drag.clientY) / Math.max(40, topZone - 40), 0.08, 1);
        delta = -Math.round(4 + 16 * ratio * ratio);
      }
      if (delta !== 0 && scrollDocBy(delta)) {
        checkSwap(Math.sign(delta));
      }
      drag.tilt *= 0.82;
      updateGhostPos(drag.tilt);
      rafId = requestAnimationFrame(tickAutoScroll);
    };

    const activateDrag = () => {
      if (!drag || drag.mode !== 'pending' || !drag.el.isConnected) return;
      if (drag.pressTimer) { clearTimeout(drag.pressTimer); drag.pressTimer = 0; }
      if (drag.holdTimer) { clearTimeout(drag.holdTimer); drag.holdTimer = 0; }
      drag.mode = 'drag';
      drag.el.classList.remove('is-pressing');
      const r = drag.el.getBoundingClientRect();
      drag.rectLeft = r.left;
      drag.rectW = r.width;
      drag.rectH = Math.max(64, r.height);
      drag.grabOffY = U.clamp(drag.clientY - r.top, 16, Math.max(20, drag.rectH - 16));

      const ghost = drag.el.cloneNode(true);
      ghost.className = 'home-drag-ghost';
      ghost.style.left = `${drag.rectLeft.toFixed(1)}px`;
      ghost.style.top = '0px';
      ghost.style.width = `${drag.rectW.toFixed(1)}px`;
      ghost.style.height = `${Math.round(drag.rectH)}px`;
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      updateGhostPos(0);

      drag.el.style.height = `${Math.round(drag.rectH)}px`;
      drag.el.style.overflow = 'hidden';
      drag.el.classList.add('is-placeholder');
      stage.classList.add('is-dragging-any');
      document.body.classList.add('home-dragging');
      SFX.tap();
      try { navigator.vibrate?.(14); } catch { }
      if (!rafId) rafId = requestAnimationFrame(tickAutoScroll);
    };

    const startScrollGlide = initialVelPxPerFrame => {
      let v = U.clamp(initialVelPxPerFrame, -46, 46);
      if (Math.abs(v) < 1.2) return;
      const step = () => {
        glideRaf = 0;
        if (!stage.isConnected || drag) return;
        if (!scrollDocBy(v)) return;
        v *= 0.94;
        if (Math.abs(v) >= 0.6) glideRaf = requestAnimationFrame(step);
      };
      glideRaf = requestAnimationFrame(step);
    };

    const endDrag = e => {
      if (!drag) return;
      if (e && e.pointerId != null && e.pointerId !== drag.pointerId) return;
      const d = drag;
      drag = null;
      if (d.pressTimer) { clearTimeout(d.pressTimer); d.pressTimer = 0; }
      if (d.holdTimer) { clearTimeout(d.holdTimer); d.holdTimer = 0; }
      d.el.classList.remove('is-pressing');
      stopAutoScroll();
      document.body.classList.remove('home-dragging');
      try { if (d.el.hasPointerCapture?.(d.pointerId)) d.el.releasePointerCapture(d.pointerId); } catch { }
      if (d.mode === 'scroll') {
        startScrollGlide(d.scrollVel);
        return;
      }
      if (d.mode !== 'drag') return;

      commitOrder();
      const targetRect = d.el.getBoundingClientRect();
      if (d.ghost) {
        const g = d.ghost;
        settling = { ghost: g, el: d.el };
        g.style.transition = 'transform 0.19s cubic-bezier(0.22, 1.2, 0.36, 1), opacity 0.16s ease';
        g.style.transform = `translate3d(0, ${U.clamp(targetRect.top, 48, innerHeight - 60).toFixed(1)}px, 0) scale(1)`;
        g.style.opacity = '0.94';
        dropTimer = setTimeout(() => flushSettle(), 195);
      } else {
        if (stage.isConnected) stage.classList.remove('is-dragging-any');
        if (d.el.isConnected) {
          d.el.classList.remove('is-placeholder');
          d.el.style.height = '';
          d.el.style.overflow = '';
        }
      }
      window.LiquidGlass?.sparkle?.(d.el);
    };

    // Single unified Pointer Events state machine (zero touchmove double-firing!):
    // - Hold ANYWHERE on any sortable card below Daily Summary (200ms touch / 5px mouse) -> drag & auto-scroll!
    // - Quick vertical touch swipe (<200ms, >9px) -> instant 1:1 scroll + smooth iOS momentum glide!
    stage.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('button, a, input, select')) return;
      const slot = e.target.closest('.home-jiggle-slot');
      if (!slot || slot.parentElement !== stage || slot.dataset.widget === 'hero') return;
      stopGlide();
      flushSettle();
      if (drag) endDrag();
      const isTouch = e.pointerType === 'touch';
      drag = {
        el: slot,
        pointerId: e.pointerId,
        isTouch,
        mode: 'pending',
        startY: e.clientY,
        startX: e.clientX,
        clientY: e.clientY,
        lastY: e.clientY,
        lastT: performance.now(),
        tilt: 0,
        scrollVel: 0,
        grabOffY: 36,
        rectLeft: 0,
        rectW: 0,
        rectH: 0,
        ghost: null,
        pressTimer: 0,
        holdTimer: 0,
        lastSwapAt: 0,
        lastSwappedEl: null,
        lastSwapY: e.clientY,
      };
      try { slot.setPointerCapture?.(e.pointerId); } catch { }
      if (isTouch) {
        drag.pressTimer = setTimeout(() => {
          if (drag && drag.mode === 'pending' && drag.el.isConnected) drag.el.classList.add('is-pressing');
        }, 65);
        drag.holdTimer = setTimeout(() => {
          if (drag && drag.mode === 'pending') activateDrag();
        }, 200);
      }
    }, opt);

    window.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const nowT = performance.now();
      const dt = Math.max(1, nowT - (drag.lastT || nowT));
      const stepY = e.clientY - (drag.lastY ?? e.clientY);
      const totalDy = e.clientY - drag.startY;
      const totalDx = e.clientX - drag.startX;
      drag.clientY = e.clientY;

      if (drag.mode === 'pending') {
        if (drag.isTouch) {
          // Quick swipe before 200ms -> immediate 1:1 scroll applying full accumulated delta (zero dead-zone jump!)
          if (Math.abs(totalDy) > 9 || Math.abs(totalDx) > 12) {
            if (drag.pressTimer) { clearTimeout(drag.pressTimer); drag.pressTimer = 0; }
            if (drag.holdTimer) { clearTimeout(drag.holdTimer); drag.holdTimer = 0; }
            drag.el.classList.remove('is-pressing');
            drag.mode = 'scroll';
            scrollDocBy(-totalDy);
            drag.scrollVel = (-stepY / dt) * 16;
          }
          drag.lastY = e.clientY;
          drag.lastT = nowT;
          return;
        }
        if (Math.abs(totalDy) < 5 && Math.abs(totalDx) < 5) return;
        activateDrag();
      }

      if (drag.mode === 'scroll') {
        if (e.cancelable) e.preventDefault();
        scrollDocBy(-stepY);
        drag.scrollVel = drag.scrollVel * 0.42 + ((-stepY / dt) * 16) * 0.58;
        drag.lastY = e.clientY;
        drag.lastT = nowT;
        return;
      }

      if (e.cancelable) e.preventDefault();
      drag.lastY = e.clientY;
      drag.lastT = nowT;
      drag.tilt = U.clamp((stepY / dt) * 2.0, -2.5, 2.5);
      updateGhostPos(drag.tilt);
      checkSwap(0);
    }, optNoPass);

    // Passive:false touchmove blocker ONLY — never mutates drag coords (avoids iOS double-fire bugs!)
    window.addEventListener('touchmove', e => {
      if (drag && e.cancelable) e.preventDefault();
    }, optNoPass);

    window.addEventListener('pointerup', endDrag, opt);
    window.addEventListener('pointercancel', endDrag, opt);
    window.addEventListener('blur', () => endDrag(), opt);
  },
  bind(root) {
    if (this.editing) this.bindDragSort(root);
    else {
      // Apple iPhone-style long-press (520ms) on any Today widget enters Jiggle Edit Mode!
      let lpT = 0, lpX = 0, lpY = 0;
      const cancelLp = () => { if (lpT) { clearTimeout(lpT); lpT = 0; } };
      root.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest('button, a, input, select')) return;
        if (!e.target.closest('[data-home-w]')) return;
        lpX = e.clientX; lpY = e.clientY;
        cancelLp();
        lpT = setTimeout(() => {
          lpT = 0;
          if (!this.editing && root.isConnected) {
            SFX.good();
            this.editing = true;
            App.refresh();
          }
        }, 520);
      }, { passive: true });
      root.addEventListener('pointermove', e => {
        if (lpT && (Math.abs(e.clientX - lpX) > 9 || Math.abs(e.clientY - lpY) > 9)) cancelLp();
      }, { passive: true });
      root.addEventListener('pointerup', cancelLp, { passive: true });
      root.addEventListener('pointercancel', cancelLp, { passive: true });
    }
    const completeReminder = t => {
      const ev = Store.s.events.find(x => x.id === t.dataset.id);
      if (!ev || ev.done) return;
      const doneTs = Date.now();
      ev.done = true; ev.updatedAt = doneTs;
      SFX.good(); Game.logCheck(); Game.addXP?.(10);
      triggerCelebrate(t, true);
      Store.saveNow();
      t.classList.add('checked');
      t.setAttribute('aria-pressed', 'true');
      const row = t.closest('.list-row');
      if (row) {
        row.classList.add('is-done');
        const h = row.offsetHeight;
        if (h) { row.style.maxHeight = `${h}px`; row.style.overflow = 'hidden'; }
        setTimeout(() => {
          if (!row.isConnected) return;
          row.style.transition = 'opacity 0.24s ease, transform 0.24s ease, max-height 0.26s ease, padding-top 0.26s ease, padding-bottom 0.26s ease';
          row.style.opacity = '0';
          row.style.transform = 'translate3d(14px, 0, 0)';
          row.style.maxHeight = '0px';
          row.style.paddingTop = '0px';
          row.style.paddingBottom = '0px';
        }, 240);
        setTimeout(() => {
          if (!row.isConnected) return;
          const list = row.closest('.inset-list');
          row.remove();
          if (list && !list.children.length) App.refresh();
        }, 520);
      }
      const evId = ev.id;
      UI.toast('Reminder completed', 'ok', {
        duration: 4200,
        undo: () => {
          const target = Store.s.events.find(x => x.id === evId);
          if (!target) return;
          target.done = false;
          target.updatedAt = Math.max(Date.now(), doneTs + 1);
          SFX.tap();
          Store.saveNow();
          App.refresh();
        },
      });
    };
    UI.delegate(root, {
      click: {
        ringTap: t => {
          SFX.tap();
          this.ringFocus = this.ringFocus >= 2 ? -1 : this.ringFocus + 1;
          const rect = t.getBoundingClientRect ? t.getBoundingClientRect() : null;
          const ox = rect && innerWidth ? (rect.left + rect.width / 2) / innerWidth : 0.5;
          const oy = rect && innerHeight ? (rect.top + rect.height / 2) / innerHeight : 0.3;
          window.FX?.pop?.(t);
          if (this.ringFocus === 0) window.FX?.confetti?.({ count: 36, originX: ox, originY: oy, spread: 70 });
          App.refresh();
        },
        editHero: (t, e) => {
          e?.stopPropagation?.();
          SFX.tap();
          this.customizeHeroModal();
        },
        editRings: (t, e) => {
          e?.stopPropagation?.();
          SFX.tap();
          this.customizeHeroModal();
        },
        addWidgetSheet: () => {
          SFX.tap();
          this.addWidgetModal();
        },
        hideHome: (t, e) => {
          e?.stopPropagation?.();
          const k = t.dataset.k;
          if (!HOME_SECTIONS[k] || k === 'hero') return;
          const slot = t.closest('.home-jiggle-slot');
          const layout = this.getLayout();
          layout.hidden[k] = true;
          SFX.tap();
          this.saveLayout(layout);
          if (slot && slot.isConnected) {
            const h = slot.offsetHeight;
            slot.style.maxHeight = `${h}px`;
            slot.style.overflow = 'hidden';
            void slot.offsetWidth;
            slot.classList.add('is-removing');
            const allKeys = [...HOME_DEFAULT_ORDER, ...HOME_EXTRA_KEYS];
            const addableCount = allKeys.filter(x => x !== 'hero' && (!layout.order.includes(x) || !!layout.hidden[x])).length;
            const addPill = root.querySelector('.home-add-pill');
            if (addPill) {
              addPill.innerHTML = `${Ico.plus()} Add${addableCount ? ` <span class="home-add-count">${addableCount}</span>` : ''}`;
            }
            setTimeout(() => {
              if (!slot.isConnected) return;
              const stageEl = slot.parentElement;
              slot.remove();
              if (stageEl && !stageEl.querySelector('.home-jiggle-slot')) App.refresh();
            }, 220);
          } else {
            App.refresh();
          }
        },
        upFilter: t => {
          SFX.tap();
          this.upFilter = t.dataset.f || 'all';
          App.refresh();
        },
        checkEv: completeReminder,
        doneRem: completeReminder,
        mailTeacher: (t, e) => {
          e.preventDefault(); e.stopPropagation();
          SFX.tap();
          emailTeacherModal(t.dataset.id, { q: Book.currentQuarter() });
        },
        editHome: () => {
          SFX.tap();
          this.editing = !this.editing;
          App.refresh();
        },
        moveHome: t => {
          const k = t.dataset.k, dir = Number(t.dataset.dir) || 0;
          if (k === 'hero') return;
          const layout = this.getLayout();
          const i = layout.order.indexOf(k), j = i + dir;
          if (i <= 0 || j <= 0 || j >= layout.order.length) return;
          [layout.order[i], layout.order[j]] = [layout.order[j], layout.order[i]];
          SFX.tap();
          this.saveLayout(layout);
          App.refresh();
        },
        resetHome: () => {
          SFX.good();
          Store.s.settings ||= {};
          Store.s.settings.ringConfig = [...(Game.RING_DEFAULT || ['study', 'grades', 'streak'])];
          Store.s.settings.heroConfig = { ...HERO_CONFIG_DEFAULT };
          this.saveLayout({ order: [...HOME_DEFAULT_ORDER], hidden: {} });
          UI.toast('Today reset to default.', 'info');
          App.refresh();
        },
      },
      change: {
        toggleHome: t => {
          if (t.dataset.k === 'hero') return;
          const layout = this.getLayout();
          if (t.checked) delete layout.hidden[t.dataset.k];
          else layout.hidden[t.dataset.k] = true;
          SFX.tap();
          this.saveLayout(layout);
          App.refresh();
        },
      },
    });
  },
};

/* ================================ GRADES / CLASSES ================================ */
Views.grades = {
  q: null, tab: 'asg', whatIf: false, sortBy: null, asgFilter: 'all', lastClassId: '',
  emailTeacherModal, suggestTeacherEmail, buildTeacherEmailDraft, EMAIL_TEMPLATES,
  // Postel's Law (Reel 11 #1): accept "95", "95%", "94.5", "48/50", or separate score + out-of total
  parseWhatIfScore(raw, fallbackTotal = 100) {
    const s = String(raw ?? '').trim().replace(/%/g, '').trim();
    if (!s) return null;
    const frac = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
    if (frac) {
      const score = Number(frac[1]), total = Number(frac[2]);
      if (Number.isFinite(score) && Number.isFinite(total) && score >= 0 && total > 0 && score <= total * 2.5) {
        return { score, total };
      }
      return null;
    }
    const n = Number(s);
    const totStr = String(fallbackTotal ?? '').trim();
    const tot = totStr === '' ? 100 : Number(totStr);
    if (Number.isFinite(n) && Number.isFinite(tot) && n >= 0 && tot > 0 && n <= Math.max(200, tot * 2.5)) {
      return { score: n, total: tot };
    }
    return null;
  },
  key(c, q) { return `${c.id}:${q}`; },
  getSort(s = Store.s) {
    return this.sortBy || s?.settings?.gradeSort || 'period';
  },
  sortOptions(level = getSchoolLevel()) {
    const opts = [
      { id: 'period', label: 'Schedule Order', short: 'Sort', desc: 'Period 1–8 order' },
      { id: 'high', label: 'Highest Grade First', short: 'High', desc: 'Top averages on top' },
      { id: 'low', label: 'Lowest Grade First', short: 'Low', desc: 'Classes needing a boost first' },
      { id: 'name', label: 'Class Name (A–Z)', short: 'A–Z', desc: 'Alphabetical order' },
    ];
    if (level === 'high') opts.push({ id: 'tier', label: 'Course Tier (AP / Adv)', short: 'Tier', desc: 'Tier III & II weighted classes first' });
    return opts;
  },
  sortModal() {
    const level = getSchoolLevel();
    const cur = this.getSort();
    const opts = this.sortOptions(level);
    const m = UI.modal(`<h2>Re-Order Classes</h2>
      <p class="muted small">Choose how your classes are sorted.</p>
      <div class="inset-list" style="margin:12px 0 14px">${opts.map(o => `<button type="button" class="list-row" data-pick-sort="${o.id}" style="width:100%;text-align:left;cursor:pointer">
        <div class="grow"><b class="block">${U.esc(o.label)}</b><small class="muted block">${U.esc(o.desc)}</small></div>
        ${cur === o.id ? `<span class="blue" aria-label="Selected">${Ico.check()}</span>` : ''}
      </button>`).join('')}</div>
      <button type="button" class="btn btn-secondary btn-block" data-close>Cancel</button>`);
    m.querySelectorAll('[data-pick-sort]').forEach(btn => {
      btn.onclick = () => {
        const next = btn.dataset.pickSort || 'period';
        this.sortBy = next;
        Store.s.settings ||= {};
        Store.s.settings.gradeSort = next;
        SFX.tap();
        Store.saveNow();
        UI.close();
        App.refresh();
      };
    });
  },
  render(params) {
    if (params[0]) return this.detail(params[0], params[1]);
    const s = Store.s, level = getSchoolLevel(s), cq = Book.currentQuarter(), q = this.q || cq;
    const have = k => s.classes.some(c => classQuarterRaw(c, k) != null);
    const hasAnySim = App.hasAnyWhatIf();
    const active = s.classes.filter(c => !c.isWaiver);
    const marks = active.map(c => classQuarterMark(c, q, App.getWhatIf(this.key(c, q))));
    const nums = marks.filter(m => m.numeric != null).map(m => m.numeric);
    const overallAvg = nums.length ? U.sum(nums) / nums.length : null;
    const greatCount = marks.filter(m => m.tone === 'great').length;
    const gradedCount = marks.filter(m => m.display !== '—').length;

    const sortMode = this.getSort(s);
    const sortMeta = this.sortOptions(level).find(o => o.id === sortMode) || { id: 'period', short: 'Sort' };
    const numOf = c => {
      const m = classQuarterMark(c, q, App.getWhatIf(this.key(c, q)));
      return m.numeric != null ? m.numeric : null;
    };
    const shownClasses = [...s.classes].sort((a, b) => {
      if (sortMode === 'high') {
        const na = numOf(a), nb = numOf(b);
        if (na == null && nb == null) return (a.period ?? 99) - (b.period ?? 99);
        if (na == null) return 1;
        if (nb == null) return -1;
        return nb - na || (a.period ?? 99) - (b.period ?? 99);
      }
      if (sortMode === 'low') {
        const na = numOf(a), nb = numOf(b);
        if (na == null && nb == null) return (a.period ?? 99) - (b.period ?? 99);
        if (na == null) return 1;
        if (nb == null) return -1;
        return na - nb || (a.period ?? 99) - (b.period ?? 99);
      }
      if (sortMode === 'name') return U.cleanClassName(a.name).localeCompare(U.cleanClassName(b.name));
      if (sortMode === 'tier') {
        const ta = a.isWaiver ? 0 : GPA.effectiveTier(a, s.profile.gradYear);
        const tb = b.isWaiver ? 0 : GPA.effectiveTier(b, s.profile.gradYear);
        return tb - ta || (a.period ?? 99) - (b.period ?? 99);
      }
      return (a.period ?? 99) - (b.period ?? 99);
    });

    const isSyncingNow = !!App.isSyncing?.();
    return `
    <div class="grades-top-bar">
      <div class="grades-top-row">
        <div class="segmented q-seg" role="tablist" aria-label="Quarter">${Book.QUARTERS.map(x => `<button role="tab" data-a="q" data-q="${x.key}" class="${x.key === q ? 'active' : ''}" ${have(x.key) || x.key === cq ? '' : 'disabled'}>${x.name}</button>`).join('')}</div>
        <div class="grades-summary">
          <button type="button" class="g-sort-chip ${sortMode !== 'period' ? 'is-on' : ''}" data-a="openSort" aria-label="Re-order classes" title="Re-order classes">${Ico.sort ? Ico.sort() : '⇅'}<span>${U.esc(sortMeta.short)}</span></button>
          <button type="button" class="grades-avg-btn" data-a="sparkAvg" data-avg="${overallAvg != null ? overallAvg : ''}" title="Quarter average summary">
            ${overallAvg != null
              ? `<span class="muted tiny">Avg</span><b class="grades-avg ${U.gradeClass(overallAvg)}" data-count="${overallAvg}" data-dec="1" data-fmt-dec="1">${fmtDec(overallAvg, 1)}</b>`
              : `<b class="grades-avg ${greatCount ? 'g-a' : 'g-none'}">${gradedCount ? `${greatCount}/${gradedCount}` : '—'}</b>`}
          </button>
        </div>
      </div>
    </div>
    ${hasAnySim ? `<div class="whatif-gpa-banner">
      <div class="grow"><b>What-If Active</b><small class="muted block">${level === 'high' ? 'Reflected live in your What-If GPA.' : 'Exploring hypothetical scores without changing real grades.'}</small></div>
      <div class="btn-row">${level === 'high' ? '<a class="btn btn-sm btn-primary" href="#/gpa">What-If GPA</a>' : ''}<button type="button" class="btn btn-sm btn-secondary" data-a="clearAllOv">Reset</button></div>
    </div>` : ''}
    ${shownClasses.length ? `<div class="grade-cards-grid">${shownClasses.map(c => {
      const ov = App.getWhatIf(this.key(c, q)), hasOv = Book.hasOverlay(ov);
      const rawM = classQuarterRaw(c, q, ov), mk = fmtGradeMark(rawM, Store.s?.profile?.schoolLevel || level);
      const actMk = hasOv ? classQuarterMark(c, q, null) : null;
      const n = Book.qData(c, q)?.assignments?.length || 0;
      const d = !hasOv ? Book.visibleDelta(c, q) : null;
      const barCol = c.isWaiver ? 'var(--sep-strong)' : toneColor(mk.tone);
      const cname = U.cleanClassName(c.name);
      const effTier = GPA.effectiveTier(c, s.profile.gradYear);
      const showTier = level === 'high' && !c.isWaiver;
      const showHsChip = level === 'middle' && isHsCreditCourse(c);
      const hasPeriod = c.period != null && String(c.period).trim() !== '' && c.period !== '·';
      const teacherShort = c.teacher ? U.fullName(c.teacher).split(/\s+/).slice(-1)[0] : '';
      const statusHint = c.isWaiver
        ? 'Waiver'
        : (hasOv && actMk?.numeric != null && mk.numeric != null)
          ? `Act ${U.fix(actMk.numeric, 1)} → ${U.fix(mk.numeric, 1)}`
          : (mk.numeric != null && mk.numeric < 90 && mk.numeric >= 70)
            ? `${teacherShort ? `${teacherShort} · ` : ''}${U.fix(90 - mk.numeric, 1)} to A`
            : (teacherShort || (n ? `${n} graded` : 'Active'));
      const toneCls = c.isWaiver ? 'tone-neutral' : `tone-${mk.tone}`;
      return `<a class="card grade-card grade-row ${toneCls}" href="#/grades/${c.id}/${q}">
        <span class="grade-card-stripe" style="background:${barCol}" aria-hidden="true"></span>
        <div class="grade-card-main">
          <div class="grade-card-badges">
            ${hasPeriod ? `<span class="grade-period-chip">P${U.esc(c.period)}</span>` : ''}
            ${showTier ? `<span class="tier-mini t${effTier}">T${effTier}</span>` : ''}
            ${showHsChip ? '<span class="tag tag-blue">HS</span>' : ''}
            ${hasOv ? '<span class="tag tag-warn">Sim</span>' : deltaPill(d?.delta, d?.label || '')}
          </div>
          <b class="grade-card-name">${U.esc(cname)}</b>
          <div class="grade-card-meter">
            <div class="grade-card-track">
              <i class="grade-card-fill" style="width:${toneMeterPct(mk)}%;background:${barCol}"></i>
              ${!c.isWaiver && mk.numeric != null ? '<span class="grade-card-mark90" aria-hidden="true"></span>' : ''}
            </div>
          </div>
          <div class="grade-card-foot">
            <span class="muted ellipsis">${U.esc(statusHint)}</span>
            <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" data-q="${q}" aria-label="Email ${U.esc(c.teacher || cname)} teacher" title="Email teacher">${Ico.mail()}</button>
          </div>
        </div>
        <div class="grade-card-right">
          <span class="grade-card-score stock-pill ${c.isWaiver ? 'g-none' : mk.gradeClass}">${fmtMarkHtml(mk)}</span>
          <span class="grade-card-chev" aria-hidden="true">${Ico.chev()}</span>
        </div>
      </a>`; }).join('')}</div>`
    : (isSyncingNow && typeof UI.skeleton === 'function'
      ? `<div class="card">${UI.skeleton('rows', 5)}</div>`
      : `<div class="card">${UI.empty('', 'No classes found', 'Tap Sync to pull your schedule from HAC.', '<button class="btn btn-primary" data-a="sync">Sync Now</button>')}</div>`)}`;
  },

  detail(id, qParam) {
    const s = Store.s, level = getSchoolLevel(s), c = s.classes.find(x => x.id === id);
    if (!c) return UI.empty('', 'Class not found', '', '<a class="btn btn-primary" href="#/grades">Back to Classes</a>');
    const cq = Book.currentQuarter(), q = qParam || cq;
    const rawOv = App.getWhatIf(this.key(c, q));
    if (this.lastClassId !== `${c.id}:${q}`) {
      this.lastClassId = `${c.id}:${q}`;
      this.asgFilter = 'all';
      this.whatIf = Book.hasOverlay(rawOv);
    }
    const ov = this.whatIf ? rawOv : null;
    const hasOv = Book.hasOverlay(ov);
    const tab = ['asg', 'cfg'].includes(this.tab) ? this.tab : 'asg';
    const data = Book.withOverlay(Book.qData(c, q), ov), { breakdown } = Book.average(data);
    const shownRaw = classQuarterRaw(c, q, ov), realRaw = classQuarterRaw(c, q);
    const shownMk = fmtGradeMark(shownRaw, Store.s?.profile?.schoolLevel || level), realMk = fmtGradeMark(realRaw, Store.s?.profile?.schoolLevel || level);
    const shown = shownMk.numeric, real = realMk.numeric;
    const tier = GPA.effectiveTier(c, s.profile.gradYear);
    const b1 = Book.semesterBreakdown(c, 's1', App.whatIfMap), b2 = Book.semesterBreakdown(c, 's2', App.whatIfMap);
    const anyClassSim = b1.simulated || b2.simulated;
    const baseAsgs = Book.qData(c, q)?.assignments || [];
    const baseKeys = Book.asgKeys ? Book.asgKeys(baseAsgs) : null;
    const baseLen = baseAsgs.length;
    // Show added What-If assignments right at the TOP so users immediately see what they just added!
    const list = data.assignments.map((a, i) => ({
      ...a,
      i,
      hypoIdx: a.hypo ? (i - baseLen) : -1,
      key: a.hypo ? '' : (baseKeys?.[i] != null ? String(baseKeys[i]) : (Book.asgKey ? String(Book.asgKey(a)) : String(i))),
    })).sort((a, b) => {
      if (!!a.hypo !== !!b.hypo) return a.hypo ? -1 : 1;
      if (a.hypo && b.hypo) return b.hypoIdx - a.hypoIdx;
      return (b.date || '').localeCompare(a.date || '');
    });
    const clsDelta = !hasOv ? Book.visibleDelta(c, q) : null;
    const cname = U.cleanClassName(c.name);
    const optAllowed = isOptOutAllowed(c, s.profile.grade);
    const hsCourse = level === 'high' || (level === 'middle' && isHsCreditCourse(c));

    const emptyAsgMsg = c.isWaiver
      ? 'No assignments — this is a zero-credit district waiver.'
      : c.rc?.[q] != null
        ? 'Final quarter mark posted in HAC. Individual assignment details are no longer listed for this completed quarter.'
        : (q !== cq && realRaw == null)
          ? `${q.toUpperCase()} has not opened yet.`
          : 'No assignments posted yet for this quarter.';

    const defTier = c.defaultTier || FISD.guessCourse(cname, c.code).tier;
    const isOverridden = !!c.tierSet && c.tier !== defTier;
    const backLbl = level === 'elementary' ? 'Classes' : 'Grades';
    const secondTabLbl = level === 'elementary' ? 'Progress' : level === 'middle' ? 'Quarters' : `Quarters${anyClassSim ? ' · Sim' : ''}`;

    // Identify weighted categories vs 0%-weight / Non-graded categories (e.g. "Outcomes Non-graded")
    const weightedCats = (data.categories || []).filter(k => Number(k.weight) > 0);
    const nonGradedSet = new Set((data.categories || []).filter(k => Number(k.weight) === 0).map(k => String(k.name || '').trim().toLowerCase()));
    const isNonGradedCat = nm => {
      const low = String(nm || '').trim().toLowerCase();
      return (weightedCats.length > 0 && nonGradedSet.has(low)) || /non[- ]?grad/i.test(low);
    };
    const addCats = weightedCats.length
      ? weightedCats
      : (data.categories?.length ? data.categories : [{ name: 'Assessment of Learning', weight: 60 }, { name: 'Progress Check for Learning', weight: 40 }]);

    // Next-milestone motivation hook in What-If!
    let whatIfMilestone = '';
    if (this.whatIf && shown != null) {
      if (shown < 90) whatIfMilestone = `<span class="tag tag-blue">${U.fix(90 - shown, 1)} to A</span>`;
      else if (hasOv && (real == null || real < 90)) whatIfMilestone = `<span class="tag tag-good">A Unlocked</span>`;
    }

    const safeCanvasUrl = c.canvasUrl ? U.safeHref(c.canvasUrl) : '';
    const shortCatName = nm => String(nm || '').replace(/\s+of\s+Learning|\s+for\s+Learning/ig, '').trim() || 'Classwork';
    const catNames = [...new Set(list.map(a => a.category).filter(Boolean))];
    const activeAsgCat = (this.asgFilter !== 'all' && catNames.includes(this.asgFilter)) ? this.asgFilter : 'all';
    const shownAsgs = activeAsgCat === 'all' ? list : list.filter(a => a.category === activeAsgCat);
    const barColMain = c.isWaiver ? 'var(--sep-strong)' : toneColor(shownMk.tone);

    return `
    <div class="detail-nav">
      <a href="#/grades" class="back-link">${Ico.back()} ${backLbl}</a>
      <div class="btn-row">
        <button type="button" class="text-link" data-a="mailTeacher" data-id="${c.id}" data-q="${q}">${Ico.mail()} Email</button>
        ${safeCanvasUrl ? `<a class="text-link" href="${U.esc(safeCanvasUrl)}" target="_blank" rel="noopener">Canvas ${Ico.ext()}</a>` : ''}
      </div>
    </div>
    <div class="card class-banner is-compact hero-living hero-flare">
      <span class="grade-card-stripe" id="clsBannerStripe" style="background:${barColMain}" aria-hidden="true"></span>
      <div class="class-banner-top">
        <div class="grow" style="min-width:0">
          <div class="row gap wrap-row" style="margin-bottom:4px">
            ${hsCourse ? tierTag(c.tier, c.dual, c.isWaiver) : (level === 'middle' ? '<span class="tag">Middle School</span>' : '<span class="tag tag-good">Elementary</span>')}
            ${level === 'middle' && isHsCreditCourse(c) ? '<span class="tag tag-blue">HS Credit</span>' : ''}
            <span class="tag tag-warn" id="clsSimTag" ${hasOv ? '' : 'hidden'}>What-If</span>
            ${!hasOv && c.rc?.[q] != null ? '<span class="tag tag-good">Final</span>' : ''}
            ${!hasOv && clsDelta ? deltaPill(clsDelta.delta, clsDelta.label) : ''}
          </div>
          <h2 class="class-banner-title">${U.esc(cname)}</h2>
          <p class="muted tiny" style="margin:2px 0 0">${[c.teacher, c.period ? `P${c.period}` : '', c.room ? `Rm ${c.room}` : ''].filter(Boolean).map(U.esc).join(' · ')}</p>
        </div>
        <div class="class-banner-score-col">
          <span class="class-banner-score stock-pill ${c.isWaiver ? 'g-none' : shownMk.gradeClass}" id="clsBannerScore">${fmtMarkHtml(shownMk)}</span>
          <small class="tiny ${hasOv && shown != null && real != null ? 'warn' : 'muted'}" id="clsBannerSub">${hasOv && shown != null && real != null ? `Act ${U.fix(real, 1)}` : q.toUpperCase()}</small>
        </div>
      </div>
      <div class="grade-card-meter" style="margin:6px 0 8px">
        <div class="grade-card-track">
          <i class="grade-card-fill" id="clsBannerFill" style="width:${toneMeterPct(shownMk)}%;background:${barColMain}"></i>
          ${!c.isWaiver && shown != null ? '<span class="grade-card-mark90" aria-hidden="true"></span>' : ''}
        </div>
      </div>
      <div class="class-banner-bar">
        <div class="segmented sm" role="tablist">${Book.QUARTERS.map(x => {
          const avail = classQuarterRaw(c, x.key) != null || x.key === cq;
          return avail
            ? `<a role="tab" aria-selected="${x.key === q}" href="#/grades/${c.id}/${x.key}" class="${x.key === q ? 'active' : ''}">${x.name}</a>`
            : `<button type="button" role="tab" disabled title="Available when ${x.name} opens">${x.name}</button>`;
        }).join('')}</div>
        <div class="segmented sm" role="tablist">
          <button data-a="tab" data-t="asg" class="${tab === 'asg' ? 'active' : ''}">Grades (${list.length})</button>
          <button data-a="tab" data-t="cfg" class="${tab === 'cfg' ? 'active' : ''}">${secondTabLbl}</button>
        </div>
      </div>
      ${c.ipr?.comment ? `<p class="tiny muted" style="margin:6px 0 0">Note: ${U.esc(c.ipr.comment)}</p>` : ''}
    </div>

    ${tab === 'asg' ? `
    <label class="card whatif-cta-bar ${this.whatIf ? 'is-on' : ''}">
      <span class="whatif-cta-ico" aria-hidden="true">${Ico.wand()}</span>
      <span class="whatif-cta-copy grow">
        <b>What-If Calculator</b>
        <small class="muted block">${this.whatIf ? 'Active — edit any score or add a test below' : 'Test scores without changing real grades'}</small>
      </span>
      <span class="switch whatif-cta-sw"><input type="checkbox" data-a="whatif" ${this.whatIf ? 'checked' : ''} aria-label="Toggle What-If Calculator"/><span></span></span>
    </label>

    ${breakdown.length > 1 ? `<div class="asg-toolbar">
      <div class="cat-pills-strip" role="tablist" aria-label="Filter by category">
        <button type="button" role="tab" aria-selected="${activeAsgCat === 'all'}" class="cat-pill ${activeAsgCat === 'all' ? 'active' : ''}" data-a="asgCat" data-cat="all">All <b>${list.length}</b></button>
        ${breakdown.map(b => `<button type="button" role="tab" aria-selected="${activeAsgCat === b.name}" class="cat-pill ${activeAsgCat === b.name ? 'active' : ''}" data-a="asgCat" data-cat="${U.esc(b.name)}"><span>${U.esc(shortCatName(b.name))}${b.weight ? ` · ${b.weight}%` : ''}</span><b class="${U.gradeClass(b.pct)}" data-cat-avg="${U.esc(b.name)}">${U.fix(b.pct, 0)}</b></button>`).join('')}
      </div>
    </div>` : ''}

    ${this.whatIf ? `<div class="card asg-whatif-panel">
      <div class="whatif-bar" id="wiStatusBar" ${(whatIfMilestone || hasOv) ? '' : 'hidden'} style="margin-bottom:8px">
        <span id="wiMilestone">${whatIfMilestone}</span>
        <div class="btn-row" id="wiActionBtns">${hasOv && level === 'high' ? '<a class="btn btn-sm btn-primary" href="#/gpa">What-If GPA</a>' : ''}${hasOv ? '<button type="button" class="btn btn-sm btn-secondary" data-a="clearOv">Reset</button>' : ''}</div>
      </div>
      <form class="add-asg add-asg-simple" data-a="addAsg" autocomplete="off">
        ${addCats.length > 1
          ? `<select name="category" aria-label="Category" class="add-asg-cat">${addCats.map(k => `<option value="${U.esc(k.name)}">${U.esc(shortCatName(k.name))}${k.weight ? ` (${k.weight}%)` : ''}</option>`).join('')}</select>`
          : `<input type="hidden" name="category" value="${U.esc(addCats[0]?.name || 'Assessment of Learning')}"/>`}
        <div class="add-asg-row">
          <div class="wi-score-wrap" style="position:relative;flex:1;min-width:0;display:flex;align-items:center">
            <input name="score" type="text" placeholder="Score" aria-label="Score" autocomplete="off" required inputmode="decimal" data-a="wiScoreIn"/>
            <span class="in-valid-mark" id="wiScoreValid" aria-hidden="true" hidden>✓</span>
          </div>
          <span class="wi-slash muted" aria-hidden="true">/</span>
          <input name="total" type="text" inputmode="decimal" placeholder="100" value="100" class="wi-tot-in" aria-label="Out of" autocomplete="off" data-a="wiScoreIn"/>
          <button type="submit" class="btn btn-primary">${Ico.plus()} Add</button>
        </div>
      </form>
    </div>` : ''}

    ${shownAsgs.length ? `<div class="asg-cards-grid">${shownAsgs.map(a => {
      const pct = a.score != null && a.total ? a.score / a.total * 100 : null;
      const nonGraded = !a.hypo && isNonGradedCat(a.category);
      const imp = this.whatIf && !nonGraded ? Book.assignmentImpact(data, a.i) : null;
      const rawStatus = String(a.status || '');
      const isMissing = /miss|zero|msg/i.test(rawStatus);
      const isLate = !isMissing && /late|inc/i.test(rawStatus);
      const toneCol = a.dropped || nonGraded ? 'var(--sep-strong)' : pct != null ? U.gradeColor(pct) : isMissing ? 'var(--red)' : isLate ? 'var(--orange)' : 'var(--sep-strong)';
      const cleanTitle = String(a.name || 'Assignment').replace(/\s*\*+$/, '').trim();
      const scoreLabel = pct != null ? `${U.fix(pct, 0)}%` : '—';
      const scoreCls = nonGraded ? 'g-none' : pct != null ? U.gradeClass(pct) : (isMissing ? 'g-f' : 'g-none');
      const showRawRatio = a.score != null && Number(a.total) && Number(a.total) !== 100;
      const metaText = [shortCatName(a.category), a.date ? U.fmtDate(a.date) : '', showRawRatio ? `${a.score}/${a.total}` : ''].filter(Boolean).join(' · ');
      return `<div class="card asg-card ${a.hypo ? 'hypo' : ''} ${a.dropped ? 'dropped' : ''}" data-a="sparkAsg" data-pct="${pct ?? ''}">
        <span class="grade-card-stripe" style="background:${toneCol}" aria-hidden="true"></span>
        <div class="asg-card-info">
          <b class="asg-card-title">${U.esc(cleanTitle)}</b>
          <div class="asg-card-sub">
            <span class="muted tiny ellipsis">${U.esc(metaText)}</span>
            ${nonGraded ? '<span class="tag">0% Weight</span>' : (isMissing ? '<span class="tag tag-bad">Missing</span>' : isLate ? '<span class="tag tag-warn">Late</span>' : '')}
            ${a.hypo ? '<span class="tag tag-warn">What-If</span>' : ''}
            ${this.whatIf && !nonGraded ? `<span class="asg-imp-slot" data-imp-i="${a.i}">${deltaPill(imp, 'Impact on quarter average')}</span>` : ''}
          </div>
        </div>
        <div class="asg-card-right">
          ${this.whatIf && !nonGraded
            ? (a.hypo
              ? `<div class="asg-edit-pill"><input class="score-in" type="number" step="any" min="0" max="200" data-a="editHypo" data-hi="${a.hypoIdx}" value="${a.score ?? ''}" placeholder="—" aria-label="${U.esc(cleanTitle)} score out of ${a.total}" autocomplete="off" inputmode="decimal"/><small>/${a.total}</small></div>`
              : `<div class="asg-edit-pill"><input class="score-in" type="number" step="any" min="0" max="200" data-a="edit" data-i="${a.i}" data-key="${U.esc(a.key)}" value="${a.score ?? ''}" placeholder="—" aria-label="${U.esc(cleanTitle)} score out of ${a.total}" autocomplete="off" inputmode="decimal"/><small>/${a.total}</small></div>`)
            : `<span class="asg-card-score stock-pill ${scoreCls}">${U.esc(scoreLabel)}</span>`}
          ${!a.hypo ? `<button type="button" class="icon-btn sm mail-quick-btn asg-mail-btn" data-a="mailTeacher" data-id="${c.id}" data-q="${q}" data-asg="${a.i}" aria-label="Email teacher about ${U.esc(cleanTitle)}" title="Email teacher">${Ico.mail()}</button>` : ''}
          ${this.whatIf && !nonGraded ? (a.hypo ? `<button type="button" class="icon-btn sm" data-a="delHypo" data-hi="${a.hypoIdx}" aria-label="Delete ${U.esc(cleanTitle)}">✕</button>` : `<button type="button" class="icon-btn sm" data-a="drop" data-i="${a.i}" data-key="${U.esc(a.key)}" aria-label="${a.dropped ? 'Restore' : 'Exclude'} ${U.esc(cleanTitle)}" title="${a.dropped ? 'Restore' : 'Exclude'}">${a.dropped ? '↩' : '⊘'}</button>`) : ''}
        </div>
      </div>`;
    }).join('')}</div>` : `<div class="card"><p class="muted center small" style="padding:14px">${U.esc(emptyAsgMsg)}</p></div>`}` : ''}
    ${tab === 'cfg' ? (level === 'elementary' ? `
    <div class="card">
      <h3>Quarter-by-Quarter Progress</h3>
      <p class="muted small">Here’s how you’re doing in ${U.esc(cname)} across the school year!</p>
      <div class="year-grid" style="margin-top:10px">${Book.QUARTERS.map(x => {
        const mk = classQuarterMark(c, x.key);
        const avail = mk.display !== '—' || x.key === cq;
        const inner = `<small>${x.name}</small><b class="${mk.gradeClass}">${U.esc(mk.numeric != null ? String(Math.round(mk.numeric)) : mk.display)}</b>`;
        return avail ? `<a href="#/grades/${c.id}/${x.key}" class="${x.key === q ? 'sel' : ''}">${inner}</a>` : `<div class="q-unavail">${inner}</div>`;
      }).join('')}</div>
      <div style="margin-top:14px">
        <label>Study Folder<select data-a="setSub">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${c.subject === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      </div>
    </div>` : `
    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Semesters</h3>${anyClassSim ? '<div class="btn-row"><span class="tag tag-warn">What-If Active</span><button type="button" class="btn btn-sm btn-secondary" data-a="clearClassOv">Reset</button></div>' : ''}</div>
        <div class="year-grid">${Book.QUARTERS.map(x => {
          const qOv = App.getWhatIf(this.key(c, x.key)), qSim = Book.hasOverlay(qOv);
          const v = Book.quarterGrade(c, x.key, qOv), vAct = Book.quarterGrade(c, x.key);
          const avail = vAct != null || x.key === cq;
          const inner = `<small>${x.name}${qSim ? ' · Sim' : ''}</small><b class="${U.gradeClass(v)}">${v == null ? '—' : Math.round(v)}</b>${qSim && vAct != null ? `<small class="tiny warn">Act ${Math.round(vAct)}</small>` : ''}`;
          return avail
            ? `<a href="#/grades/${c.id}/${x.key}" class="${x.key === q ? 'sel' : ''} ${qSim ? 'sim-box' : ''}">${inner}</a>`
            : `<div class="q-unavail" title="Available when ${x.name} opens">${inner}</div>`;
        }).join('')}
          ${[['Semester 1', b1], ['Semester 2', b2]].map(([lbl, b]) => `<div class="sem ${b.simulated ? 'sim-box' : ''}">
            <small>${lbl}${b.simulated ? ' · What-If' : ''}</small>
            <b class="${U.gradeClass(b.grade)}">${b.grade ?? '—'}</b>
            ${(hsCourse && (c.isWaiver || c.passfail)) ? '<small class="muted">Excluded</small>' : (b.simulated && b.actualGrade != null ? `<small class="muted">Actual ${b.actualGrade}</small>` : '')}
          </div>`).join('')}</div>
      </div>
      <div class="card"><h3>${hsCourse ? 'Course Settings' : 'Class & Study Folder'}</h3>
        ${hsCourse ? `
          <p class="tiny muted" style="margin:0 0 10px">Default: <b>${FISD.TIERS[defTier].name}</b>${isOverridden ? ` · <span class="warn">Custom</span> <button type="button" class="text-link tiny" data-a="resetTier" style="font-size:12px">Reset</button>` : ''}</p>
          <label>FISD Tier<select data-a="set" data-k="tier" ${c.isWaiver ? 'disabled' : ''}>${[1, 2, 3].map(t => `<option value="${t}" ${c.tier == t ? 'selected' : ''}>${FISD.TIERS[t].name}</option>`).join('')}</select></label>
        ` : `<p class="muted small" style="margin:0 0 10px">Middle school course — grades track toward your Overall Average. Turn on High School Credit below if this class appears on your HS transcript.</p>`}
        <label>Subject &amp; Study Folder<select data-a="setSub">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${c.subject === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        ${level === 'high' ? `
          <label>Credits<select data-a="set" data-k="credits">${c.isWaiver || Number(c.credits) === 0 ? '<option value="0" selected>0 credits (Waiver)</option>' : ''}<option value="0.5" ${Number(c.credits) > 0 && c.credits < 1 ? 'selected' : ''}>1 credit/year</option><option value="1" ${c.credits >= 1 ? 'selected' : ''}>2 credits/year (×2)</option></select></label>
          <details class="fold-inline" style="margin-top:10px">
            <summary class="text-link small">More GPA options</summary>
            <div class="inset-list" style="margin-top:8px">
              <label class="list-row"><span class="grow">Dual Credit${s.profile.gradYear >= 2030 ? ' (Tier III)' : ''}</span><span class="switch"><input type="checkbox" data-a="setb" data-k="dual" ${c.dual ? 'checked' : ''} ${c.isWaiver ? 'disabled' : ''}/><span></span></span></label>
              <label class="list-row"><div class="grow"><span>GPA Opt-Out (11th–12th)</span><small class="muted block">${optAllowed ? 'Weighted GPA only.' : '11th–12th Fine Arts/Athletics only.'}</small></div><span class="switch"><input type="checkbox" data-a="setb" data-k="optOut" ${c.optOut ? 'checked' : ''} ${optAllowed || c.optOut ? '' : 'disabled'}/><span></span></span></label>
            </div>
          </details>`
        : `<div class="inset-list" style="margin-top:8px">
            <label class="list-row"><div class="grow"><span>High School Credit Course</span><small class="muted block">Highlights this course on your Progress tab (e.g. Algebra I Adv, Spanish I)</small></div><span class="switch"><input type="checkbox" data-a="setb" data-k="hsCredit" ${isHsCreditCourse(c) ? 'checked' : ''}/><span></span></span></label>
          </div>`}
      </div>
    </div>`) : ''}`;
  },

  bind(root, params) {
    const s = Store.s;
    if (!params[0]) {
      UI.delegate(root, { click: {
        q: t => { SFX.tap(); this.q = t.dataset.q; App.refresh(); },
        openSort: () => { SFX.tap(); this.sortModal(); },
        sparkAvg: t => {
          const rawAvg = t.dataset.avg;
          const avg = rawAvg !== '' && rawAvg != null ? Number(rawAvg) : null;
          if (avg == null || Number.isNaN(avg)) {
            SFX.tap();
            triggerCelebrate(t, false);
            UI.toast('Tap any class to view assignments and What-If.', 'info', 2200);
          } else if (avg >= 90) {
            SFX.ring();
            triggerCelebrate(t, true);
            UI.toast('All-A territory!', 'success', 2200);
          } else if (avg >= 80) {
            SFX.good();
            triggerCelebrate(t, false);
            UI.toast('Solid average, close to an A!', 'success', 2200);
          } else {
            SFX.tap();
            triggerCelebrate(t, false);
            UI.toast('Tap any class to plan a What-If boost.', 'info', 2400);
          }
        },
        clearAllOv: () => { SFX.tap(); App.clearWhatIf(); App.refresh(); },
        sync: () => App.sync(),
        mailTeacher: (t, e) => {
          e.preventDefault(); e.stopPropagation();
          SFX.tap();
          this.emailTeacherModal(t.dataset.id, { q: t.dataset.q || this.q || Book.currentQuarter() });
        },
      } });
      return;
    }
    const c = s.classes.find(x => x.id === params[0]); if (!c) return;
    const q = params[1] || Book.currentQuarter(), k = this.key(c, q), level = getSchoolLevel(s);
    const ov = () => App.ensureWhatIf(k);
    const save = () => { c.updatedAt = Date.now(); Store.saveNow(); App.refresh(); };
    const maybeCelebrateA = (prevAvg, el) => {
      const nextAvg = Book.quarterGrade(c, q, App.getWhatIf(k));
      if (typeof nextAvg === 'number' && nextAvg >= 90 && (prevAvg == null || prevAvg < 90)) {
        SFX.ring();
        triggerCelebrate(el, true);
        UI.toast('What-If hit an A average (90+)', 'success', 3200);
      }
    };
    const updateWhatIfLive = () => {
      const curOv = App.getWhatIf(k), hasSim = Book.hasOverlay(curOv);
      const liveData = Book.withOverlay(Book.qData(c, q), curOv);
      const { breakdown: liveBr } = Book.average(liveData);
      const shownRaw = classQuarterRaw(c, q, curOv), realRaw = classQuarterRaw(c, q);
      const shownMk = fmtGradeMark(shownRaw, Store.s?.profile?.schoolLevel || level);
      const realMk = fmtGradeMark(realRaw, Store.s?.profile?.schoolLevel || level);
      const col = c.isWaiver ? 'var(--sep-strong)' : toneColor(shownMk.tone);
      const scEl = root.querySelector('#clsBannerScore');
      if (scEl) {
        const prevTxt = scEl.textContent;
        scEl.innerHTML = fmtMarkHtml(shownMk);
        scEl.className = `class-banner-score stock-pill ${c.isWaiver ? 'g-none' : shownMk.gradeClass}`;
        if (prevTxt !== shownMk.display) window.FX?.flash?.(scEl);
      }
      const subEl = root.querySelector('#clsBannerSub');
      if (subEl) {
        const showAct = hasSim && shownMk.numeric != null && realMk.numeric != null;
        subEl.textContent = showAct ? `Act ${U.fix(realMk.numeric, 1)}` : q.toUpperCase();
        subEl.className = `tiny ${showAct ? 'warn' : 'muted'}`;
      }
      const simTag = root.querySelector('#clsSimTag');
      if (simTag) simTag.hidden = !hasSim;
      const fillEl = root.querySelector('#clsBannerFill');
      if (fillEl) { fillEl.style.width = `${toneMeterPct(shownMk)}%`; fillEl.style.background = col; }
      const stripeEl = root.querySelector('#clsBannerStripe');
      if (stripeEl) stripeEl.style.background = col;
      for (const b of liveBr) {
        root.querySelectorAll('[data-cat-avg]').forEach(el => {
          if (el.dataset.catAvg === b.name) { el.textContent = U.fix(b.pct, 0); el.className = U.gradeClass(b.pct); }
        });
      }
      root.querySelectorAll('[data-imp-i]').forEach(slot => {
        const idx = Number(slot.dataset.impI);
        if (!Number.isInteger(idx) || idx < 0) return;
        const liveImp = Book.assignmentImpact(liveData, idx);
        slot.innerHTML = deltaPill(liveImp, 'Impact on quarter average');
      });
      const msEl = root.querySelector('#wiMilestone');
      if (msEl) {
        if (shownMk.numeric != null && shownMk.numeric < 90) msEl.innerHTML = `<span class="tag tag-blue">${U.fix(90 - shownMk.numeric, 1)} to A</span>`;
        else if (hasSim && shownMk.numeric != null && shownMk.numeric >= 90 && (realMk.numeric == null || realMk.numeric < 90)) msEl.innerHTML = '<span class="tag tag-good">A Unlocked</span>';
        else msEl.innerHTML = '';
      }
      const actBtns = root.querySelector('#wiActionBtns');
      if (actBtns) {
        actBtns.innerHTML = `${hasSim && level === 'high' ? '<a class="btn btn-sm btn-primary" href="#/gpa">What-If GPA</a>' : ''}${hasSim ? '<button type="button" class="btn btn-sm btn-secondary" data-a="clearOv">Reset</button>' : ''}`;
      }
      const statusBar = root.querySelector('#wiStatusBar');
      if (statusBar) statusBar.hidden = !(hasSim || (msEl && msEl.innerHTML));
    };
    const applyScoreEdit = (t, commit = false) => {
      const prev = Book.quarterGrade(c, q, App.getWhatIf(k));
      const rawStr = String(t.value ?? '').trim();
      const cardEl = t.closest('.asg-card');
      const stripe = cardEl?.querySelector('.grade-card-stripe');
      if (t.dataset.a === 'editHypo') {
        const hi = Number(t.dataset.hi);
        const o = ov();
        if (Number.isInteger(hi) && hi >= 0 && hi < (o.added || []).length) {
          if (rawStr === '') {
            o.added[hi].score = null;
          } else {
            const val = Number(rawStr);
            if (!Number.isNaN(val) && val >= 0) o.added[hi].score = val;
          }
          const tot = Number(o.added[hi].total) || 100;
          if (stripe && o.added[hi].score != null) stripe.style.background = U.gradeColor((o.added[hi].score / tot) * 100);
        }
      } else {
        const o = ov(); o.edits ||= {};
        const baseAsgs = Book.qData(c, q)?.assignments || [];
        const idxKey = String(t.dataset.i);
        const idxNum = Number(idxKey);
        const fpKey = t.dataset.key || (baseAsgs[idxNum] ? String(Book.asgKeys ? Book.asgKeys(baseAsgs)[idxNum] : (Book.asgKey ? Book.asgKey(baseAsgs[idxNum]) : idxKey)) : idxKey);
        if (rawStr === '') {
          delete o.edits[fpKey];
          if (fpKey !== idxKey) delete o.edits[idxKey];
        } else {
          const val = Number(rawStr);
          if (!Number.isNaN(val) && val >= 0) {
            o.edits[fpKey] = val;
            if (fpKey !== idxKey) delete o.edits[idxKey];
            const tot = Number(baseAsgs[idxNum]?.total) || 100;
            if (stripe) stripe.style.background = U.gradeColor((val / tot) * 100);
          }
        }
      }
      updateWhatIfLive();
      if (commit) maybeCelebrateA(prev, t);
    };
    UI.delegate(root, {
      click: {
        tab: t => { SFX.tap(); this.tab = t.dataset.t; App.refresh(); },
        asgCat: t => { SFX.tap(); this.asgFilter = t.dataset.cat || 'all'; App.refresh(); },
        sparkAsg: (t, e) => {
          if (e.target.closest('button, input, a, .asg-edit-pill')) return;
          const pct = Number(t.dataset.pct);
          if (!Number.isNaN(pct) && pct >= 90) {
            SFX.good();
            triggerCelebrate(t, pct >= 100);
          } else {
            window.RubberBand?.bounce?.(t);
          }
        },
        clearOv: () => { SFX.tap(); App.clearWhatIf(k); App.refresh(); },
        clearClassOv: () => { SFX.tap(); Book.QUARTERS.forEach(x => App.clearWhatIf(this.key(c, x.key))); App.refresh(); },
        resetTier: () => { const g = FISD.guessCourse(U.cleanClassName(c.name), c.code); c.tier = g.tier; c.dual = g.dual; c.credits = g.credits ?? 0.5; c.tierSet = false; c.updatedAt = Date.now(); SFX.tap(); save(); },
        drop: t => {
          const prev = Book.quarterGrade(c, q, App.getWhatIf(k));
          const o = ov(); o.dropped ||= {};
          const baseAsgs = Book.qData(c, q)?.assignments || [];
          const idxKey = String(t.dataset.i);
          const idxNum = Number(idxKey);
          const fpKey = t.dataset.key || (baseAsgs[idxNum] ? String(Book.asgKeys ? Book.asgKeys(baseAsgs)[idxNum] : (Book.asgKey ? Book.asgKey(baseAsgs[idxNum]) : idxKey)) : idxKey);
          const curDropped = o.dropped[fpKey] !== undefined ? !!o.dropped[fpKey] : !!o.dropped[idxKey];
          if (curDropped) delete o.dropped[fpKey];
          else o.dropped[fpKey] = true;
          if (fpKey !== idxKey) delete o.dropped[idxKey];
          SFX.tap();
          maybeCelebrateA(prev, t); App.refresh();
        },
        delHypo: t => {
          const o = ov();
          const hi = t.dataset.hi != null ? Number(t.dataset.hi) : (Number(t.dataset.i) - (Book.qData(c, q)?.assignments || []).length);
          if (Number.isInteger(hi) && hi >= 0 && hi < (o.added || []).length) { o.added.splice(hi, 1); SFX.tap(); App.refresh(); }
        },
        mailTeacher: (t, e) => {
          e.preventDefault(); e.stopPropagation();
          SFX.tap();
          const asg = t.dataset.asg != null && t.dataset.asg !== '' ? Number(t.dataset.asg) : null;
          this.emailTeacherModal(t.dataset.id || c.id, { assignmentIdx: asg, q: t.dataset.q || q });
        },
      },
      input: {
        edit: t => applyScoreEdit(t, false),
        editHypo: t => applyScoreEdit(t, false),
        wiScoreIn: t => {
          const f = t.closest('form');
          if (!f) return;
          const scIn = f.querySelector('input[name="score"]');
          const totIn = f.querySelector('input[name="total"]');
          const mark = f.querySelector('#wiScoreValid');
          const scVal = scIn?.value ?? '';
          const totVal = totIn?.value ?? '100';
          const valid = !!this.parseWhatIfScore(scVal, totVal);
          if (mark) {
            mark.hidden = !valid;
            mark.classList.toggle('is-valid', valid);
          }
          if (scIn) scIn.classList.toggle('is-valid', valid);
          if (totIn) totIn.style.opacity = String(scVal).includes('/') ? '0.45' : '';
        },
      },
      change: {
        whatif: t => {
          SFX.tap();
          this.whatIf = t.checked;
          if (!t.checked) App.clearWhatIf(k);
          App.refresh();
        },
        edit: t => applyScoreEdit(t, true),
        editHypo: t => applyScoreEdit(t, true),
        set: t => {
          const key = t.dataset.k;
          c[key] = ['tier', 'credits'].includes(key) ? Number(t.value) : t.value;
          if (key === 'tier' || key === 'credits') c.tierSet = true;
          if (key === 'credits') c.isWaiver = Number(t.value) === 0;
          save();
        },
        setSub: t => {
          c.subject = t.value;
          c.subjectSet = true;
          if (!c.isWaiver) App.ensureFolder(App.folderKey(c.subject));
          SFX.tap(); save();
        },
        setb: t => { c[t.dataset.k] = t.checked; if (t.dataset.k === 'dual') c.tierSet = true; save(); },
      },
      submit: {
        addAsg: f => {
          const prev = Book.quarterGrade(c, q, App.getWhatIf(k));
          const d = Object.fromEntries(new FormData(f));
          const parsed = this.parseWhatIfScore(d.score, d.total);
          if (!parsed) {
            SFX.bad();
            window.FX?.shake?.(f);
            UI.toast('Enter a valid score (e.g. 95, 95%, or 48/50).', 'error');
            return;
          }
          const shortCat = String(d.category || 'Test').replace(/\s+of\s+Learning|\s+for\s+Learning/ig, '').trim() || 'Test';
          const nextNum = (ov().added?.length || 0) + 1;
          const title = String(d.title || d.name || '').trim() || `What-If ${shortCat} #${nextNum}`;
          ov().added.push({ name: title, category: d.category, score: parsed.score, total: parsed.total });
          SFX.good();
          maybeCelebrateA(prev, f);
          App.refresh();
        },
      },
    });
  },
};

/* ================================ GPA (HS) / PROGRESS (ELEM & MIDDLE) ================================ */
Views.gpa = {
  tab: 'overview',
  semView: null,
  compareActual: false,
  paceMode: 'current',
  selectedPtId: null,
  rankCache: {},
  rankFetching: '',
  render(params) {
    const s = Store.s, level = getSchoolLevel(s);
    if (level === 'elementary') return this.renderElementary(s);
    if (level === 'middle') return this.renderMiddle(s);
    return this.renderHigh(s, params);
  },

  renderElementary(s) {
    const cq = Book.currentQuarter();
    const xpInfo = getStudyXp(s);
    const stars = Math.round(U.sum((s.service || []).map(x => Number(x.hours) || 0)));
    const active = (s.classes || []).filter(c => !c.isWaiver);
    const marks = active.map(c => ({ c, raw: classQuarterRaw(c, cq), mk: classQuarterMark(c, cq) }));
    const nums = marks.filter(x => x.mk.numeric != null).map(x => x.mk.numeric);
    const avg = nums.length ? U.sum(nums) / nums.length : null;
    const excelling = marks.filter(x => x.mk.tone === 'great').length;
    const graded = marks.filter(x => x.mk.display !== '—').length;
    const heroNum = avg != null ? `${Math.round(avg)}%` : (graded ? (excelling >= Math.ceil(graded * 0.6) ? 'E' : 'S') : `Lvl ${xpInfo.level}`);
    const starGoal = stars < 10 ? 10 : stars < 25 ? 25 : 50;

    return `
    <div class="card hero-apple hero-living hero-flare">${UI.heroStars()}
      <div class="hero-copy">
        <p class="subhead">My Progress${s.profile.grade ? ` · Grade ${s.profile.grade}` : ''}</p>
        <div class="row gap wrap-row" style="align-items:baseline;margin:6px 0">
          <b class="big-num" ${avg != null ? `data-count="${Math.round(avg)}" data-dec="0" data-suffix="%"` : ''}>${U.esc(heroNum)}</b>
          <span class="muted">${graded ? `${excelling} of ${graded} classes Excelling!` : 'Keep going strong!'}</span>
        </div>
        <div class="hero-stats-grid">
          <a class="stat-pop" href="#/study"><b>${(s.packs || []).length}</b><small>📚 Study Packs</small></a>
          <a class="stat-pop" href="#/study"><b>🔥 ${xpInfo.streak}d</b><small>Study Streak</small></a>
          <a class="stat-pop" href="#/service"><b>⭐ ${stars}</b><small>Badges &amp; Stars</small></a>
        </div>
      </div>
      <div class="hero-rings">${UI.ring(Math.min(100, Math.round(stars / starGoal * 100)), 116, 9, 'var(--accent)', `<b>${stars}/${starGoal}</b><small>Stars</small>`)}</div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Goals &amp; Stars</h3><a class="text-link small" href="#/study">Study Studio</a></div>
        <div class="cat-block">
          <div class="row-between"><span>Today’s Study Goal</span><b>${xpInfo.cardsToday} / 15 cards</b></div>
          ${UI.bar(Math.min(100, Math.round(xpInfo.cardsToday / 15 * 100)), 'var(--accent)')}
          <small class="muted">Play flashcards &amp; quizzes to close your daily Study ring!</small>
        </div>
        <div class="cat-block" style="margin-top:12px">
          <div class="row-between"><span>Reading &amp; Kindness Stars</span><b>${stars} / ${starGoal} ⭐</b></div>
          ${UI.bar(Math.min(100, Math.round(stars / starGoal * 100)), 'var(--green)')}
          <small class="muted"><a class="text-link tiny" href="#/service">Log a book or kind act ›</a></small>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h3>My Classes · ${cq.toUpperCase()}</h3><a class="text-link small" href="#/grades">See All</a></div>
        ${marks.length ? `<div class="inset-list">${marks.map(({ c, raw, mk }) => `<a class="list-row" href="#/grades/${c.id}">
          <span class="period-dot ${mk.gradeClass}">${c.period ?? '·'}</span>
          <div class="grow"><b class="ellipsis block">${U.esc(U.cleanClassName(c.name))}</b><small class="muted ellipsis block">${U.esc(c.teacher || 'Active class')}</small></div>
          ${gradePill(raw)}
          <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(U.cleanClassName(c.name))} teacher" title="Email teacher">${Ico.mail()}</button>
        </a>`).join('')}</div>` : '<p class="muted small">Tap Sync to load your classes from HAC.</p>'}
      </div>
    </div>`;
  },

  renderMiddle(s) {
    const cq = Book.currentQuarter();
    const xpInfo = getStudyXp(s);
    const active = (s.classes || []).filter(c => !c.isWaiver);
    const marks = active.map(c => ({ c, raw: classQuarterRaw(c, cq, App.getWhatIf(`${c.id}:${cq}`)), mk: classQuarterMark(c, cq, App.getWhatIf(`${c.id}:${cq}`)) }));
    const nums = marks.filter(x => x.mk.numeric != null).map(x => x.mk.numeric);
    const avg = nums.length ? U.sum(nums) / nums.length : null;
    const aCount = marks.filter(x => x.mk.tone === 'great').length;
    const hsActive = active.filter(isHsCreditCourse);
    const hsDone = (s.transcript || []).filter(t => t.status !== 'planned' && !t.isWaiver);
    const hrs = U.sum((s.service || []).map(x => Number(x.hours) || 0));

    return `
    <div class="card hero-apple hero-living hero-flare">${UI.heroStars()}
      <div class="hero-copy">
        <p class="subhead">Middle School Progress${s.profile.grade ? ` · Grade ${s.profile.grade}` : ''}</p>
        <div class="row gap wrap-row" style="align-items:baseline;margin:6px 0">
          <b class="big-num" ${avg != null ? `data-count="${avg}" data-dec="1" data-fmt-dec="1"` : ''}>${avg != null ? fmtDec(avg, 1) : '—'}</b>
          <span class="muted">${nums.length ? `Overall Avg · ${aCount}/${nums.length} A’s` : 'Quarter Progress'}</span>
        </div>
        <div class="hero-stats-grid">
          <a class="stat-pop" href="#/study"><b>🔥 ${xpInfo.streak}d</b><small>Study Streak</small></a>
          <a class="stat-pop" href="#/study"><b>${(s.packs || []).length}</b><small>📚 Study Packs</small></a>
          ${hsActive.length ? `<div class="stat-pop"><b>🎓 ${hsActive.length}</b><small>HS Credit${hsActive.length === 1 ? '' : 's'}</small></div>` : ''}
          <a class="stat-pop" href="#/service"><b>${U.fix(hrs, hrs % 1 ? 1 : 0)}/20h</b><small>🤝 NJHS Service</small></a>
        </div>
      </div>
      <div class="hero-rings">${UI.ring(avg ?? 0, 116, 9, U.gradeColor(avg), `<b class="${U.gradeClass(avg)}">${avg != null ? U.fix(avg, 0) : '—'}</b><small>${cq.toUpperCase()} Avg</small>`)}</div>
    </div>

    ${hsActive.length || hsDone.length ? `<div class="card">
      <div class="card-head">
        <div>
          <h3>High School Credit Courses <span class="tag tag-blue">${hsActive.length + hsDone.length}</span></h3>
          <p class="muted small">These classes earn real High School credit and count toward your future FISD weighted GPA!</p>
        </div>
      </div>
      <div class="inset-list">
        ${hsActive.map(c => {
          const b = Book.semesterBreakdown(c, Book.semOf(cq), App.whatIfMap);
          const g = b.grade ?? classQuarterMark(c, cq).numeric;
          const effTier = GPA.effectiveTier(c, s.profile.gradYear);
          return `<a class="list-row" href="#/grades/${c.id}">
            <div class="grow">
              <div class="row gap wrap-row"><b>${U.esc(U.cleanClassName(c.name))}</b>${tierTag(effTier, c.dual)}</div>
              <small class="muted block">High school credit · ${cq.toUpperCase()}</small>
            </div>
            ${gradePill(g)}
            <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(U.cleanClassName(c.name))} teacher" title="Email teacher">${Ico.mail()}</button>
          </a>`;
        }).join('')}
        ${hsDone.map(t => `<div class="list-row">
          <div class="grow">
            <div class="row gap wrap-row"><b>${U.esc(t.name)}</b>${tierTag(GPA.effectiveTier(t, s.profile.gradYear), t.dual)}<span class="tag tag-good">Earned</span></div>
            <small class="muted block">${U.esc(t.year || 'Completed HS Credit')}</small>
          </div>
          ${gradePill(t.s2 ?? t.s1)}
        </div>`).join('')}
      </div>
    </div>` : ''}

    <div class="card">
      <div class="card-head"><h3>Classes · ${cq.toUpperCase()}</h3><a class="text-link small" href="#/grades">Open Gradebook</a></div>
      ${marks.length ? `<div class="inset-list">${marks.map(({ c, raw, mk }) => `<a class="list-row" href="#/grades/${c.id}">
        <span class="period-dot ${mk.gradeClass}">${c.period ?? '·'}</span>
        <div class="grow"><b class="ellipsis block">${U.esc(U.cleanClassName(c.name))}${isHsCreditCourse(c) ? ' <span class="tag tag-blue">HS Credit</span>' : ''}</b><small class="muted ellipsis block">${U.esc(c.teacher || `Period ${c.period ?? '—'}`)}</small></div>
        ${gradePill(raw)}
        <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(U.cleanClassName(c.name))} teacher" title="Email teacher">${Ico.mail()}</button>
      </a>`).join('')}</div>` : '<p class="muted small">Tap Sync to pull your schedule from HAC.</p>'}
    </div>`;
  },

  renderHigh(s, params) {
    const rawTab = params?.[0];
    const routeTab = rawTab === 'forecast' ? 'rank' : rawTab;
    this.tab = ['overview', 'rank', 'courses', 'credits'].includes(routeTab) ? routeTab : 'overview';

    const yr = s.profile.gradYear;
    const hasSim = App.hasAnyWhatIf();
    const showingSim = hasSim && !this.compareActual;
    const actualGpa = App.gpaNow({ useWhatIf: false });
    const simGpa = hasSim ? App.gpaNow({ useWhatIf: true }) : actualGpa;
    const gpa = showingSim ? simGpa : actualGpa;
    const curCourses = App.currentAsCourses({ useWhatIf: showingSim }), sem = Book.semOf(Book.currentQuarter());
    const wDiff = hasSim && simGpa.weighted != null && actualGpa.weighted != null ? simGpa.weighted - actualGpa.weighted : null;

    const doneAll = s.transcript.filter(t => t.status !== 'planned');
    const simCourses = (s.settings.includeCurrent && showingSim) ? curCourses.filter(c => c.b1?.simulated || c.b2?.simulated) : [];
    const normCode = code => String(code || '').trim().split(/[\s\-._/]/)[0].toUpperCase()
      .replace(/(?:Y[12]|YR|HY|HA|HB|SM|[SF][12]|[AB][12]|[YSABHP12])$/, '');
    const normYr = y => String(y || '').replace(/\s+/g, '').trim();
    const curYrNorm = normYr(U.schoolYear());
    const trajDone = simCourses.length ? doneAll.map(t => {
      if (t.source !== 'hac' || normYr(t.year) !== curYrNorm) return t;
      const tCode = normCode(t.code), tNorm = U.normalize(U.cleanClassName(t.name || ''));
      const match = simCourses.find(c => {
        const cCode = normCode(c.code);
        return (tCode && cCode && tCode === cCode) || (tNorm && tNorm === U.normalize(U.cleanClassName(c.name || '')));
      });
      if (!match) return t;
      const copy = { ...t };
      if (match.b1?.simulated && match.s1 != null) copy.s1 = null;
      if (match.b2?.simulated && match.s2 != null) copy.s2 = null;
      if (copy.s1 == null && copy.s2 == null && (t.s1 != null || t.s2 != null)) return null;
      return copy;
    }).filter(Boolean) : doneAll;
    const traj = GPA.buildTrajectory(trajDone, curCourses, {
      gradYear: yr,
      grade: s.profile.grade,
      profile: s.profile,
      classes: s.classes,
      includeCurrent: s.settings.includeCurrent,
      currentSem: sem,
      paceMode: this.paceMode,
      simulated: showingSim && s.settings.includeCurrent,
    });
    const pts = traj.points || [];
    const defaultSel = pts.find(p => p.isLatestActual) || pts[pts.length - 1] || null;
    const selPt = pts.find(p => p.id === this.selectedPtId) || defaultSel;
    const detectedGrade = traj.currentGrade || GPA.detectGrade(s.profile, doneAll, s.classes);
    const activeCampus = this.campusOverride || s.profile.schoolName || 'Frisco ISD High School';
    const rankKey = `${s.auth.accountId || 'acct'}|${activeCampus}|${detectedGrade}|${U.fix(gpa.weighted, 3)}|${U.fix(traj.projectedFinal, 3)}|${this.paceMode}`;
    // Instant deterministic FISD estimate eliminates flicker & random rank drift across sessions!
    const localEst = (gpa.weighted != null && typeof GPA.estimateRank === 'function')
      ? GPA.estimateRank({ gpa: gpa.weighted, projectedGpa: traj.projectedFinal, schoolName: activeCampus, grade: detectedGrade })
      : null;
    const rankEst = this.rankCache[rankKey] || localEst;
    this._lastTraj = traj;
    this._lastRankEst = rankEst;
    this._lastRankReq = (this.tab === 'rank' && gpa.weighted != null && gpa.weighted > 0) ? {
      key: rankKey,
      gpa: gpa.weighted,
      projectedGpa: traj.projectedFinal,
      schoolName: activeCampus,
      grade: detectedGrade,
      gradYear: yr,
      classes: (s.classes || []).map(c => ({ code: c.code || '', name: c.name || '', isWaiver: !!c.isWaiver })),
      transcript: doneAll.map(t => ({ year: t.year || '', gradeLevel: t.gradeLevel ?? null })),
    } : null;

    const cbeCourses = doneAll.filter(t => t.cbe);
    const cbeCreds = U.sum(cbeCourses.map(c => Number(c.earnedCredits) > 0 ? Number(c.earnedCredits) : ((Number(c.credits) || 0.5) * (c.fullYear === false ? 1 : 2))));
    const byGroup = {};
    for (const t of doneAll) {
      const k = t.cbe
        ? 'CBE (Credit by Exam)'
        : (t.year || (t.gradeLevel === 8 ? 'Middle School (HS Credit)' : t.gradeLevel ? `${t.gradeLevel}th Grade` : 'Added Courses'));
      (byGroup[k] ||= []).push(t);
    }
    const txRow = c => {
      const tier = GPA.effectiveTier(c, yr), isManual = c.source === 'manual', isCbe = !!c.cbe;
      const excluded = !!(c.passfail || isCbe || c.isWaiver || Number(c.credits) === 0);
      const optOk = isOptOutAllowed(c, c.gradeLevel);
      const ptLabel = g => (g == null || !excluded) ? '' : 'Excl.';
      const crAmt = Number(c.earnedCredits) > 0 ? Number(c.earnedCredits) : ((Number(c.credits) || 0.5) * (c.fullYear === false ? 1 : (c.s1 != null && c.s2 != null ? 2 : (isCbe ? 2 : 1))));
      const scoreChip = (lbl, val, cls, sub) => `<span class="tx-score ${cls}"><small>${lbl}</small><b>${val}</b>${sub ? `<em>${sub}</em>` : ''}</span>`;
      const actions = isManual
        ? `<button type="button" class="icon-btn sm" data-a="editCourse" data-id="${c.id}" aria-label="Edit ${U.esc(c.name)}">${Ico.pen()}</button><button type="button" class="icon-btn sm" data-a="del" data-id="${c.id}" aria-label="Delete ${U.esc(c.name)}">${Ico.trash()}</button>`
        : `<button type="button" class="btn btn-sm btn-secondary" data-a="toggleCbe" data-id="${c.id}" title="${isCbe ? 'Switch back to graded course' : 'Mark as Credit by Exam (CBE) — earns credit with 0 GPA impact'}">${isCbe ? 'Unmark CBE' : 'CBE'}</button>`;
      if (isCbe) {
        const s1Disp = c.s1 != null ? `${c.s1}` : 'CBE';
        const s2Disp = c.fullYear === false ? null : (c.s2 != null ? `${c.s2}` : 'CBE');
        return `<div class="list-row tx-row">
          <div class="tx-top">
            <div class="tx-title"><b>${U.esc(c.name)}</b><span class="tag tag-cbe">CBE · ${U.fix(crAmt, 1)} cr</span>${c.gradeLevel ? `<small class="muted">${c.gradeLevel === 8 ? 'MS' : `${c.gradeLevel}th`}</small>` : ''}</div>
            <div class="tx-scores">
              ${scoreChip('S1', s1Disp, 'good', 'No GPA')}
              ${s2Disp != null ? scoreChip('S2', s2Disp, 'good', 'No GPA') : ''}
            </div>
          </div>
          <div class="tx-ctrls">
            <span class="muted tiny grow">Credit earned · Excluded from GPA</span>
            <div class="tx-act">${actions}</div>
          </div>
        </div>`;
      }
      const s1Val = c.s1 ?? (c.passfail ? 'P' : '—');
      const s2Val = c.s2 ?? (c.passfail && c.fullYear !== false ? 'P' : '—');
      const showS2 = c.s2 != null || (c.passfail && c.fullYear !== false) || c.s1 == null;
      return `<div class="list-row tx-row">
        <div class="tx-top">
          <div class="tx-title"><b>${U.esc(c.name)}</b>${isManual ? '<span class="tag tag-blue">Added</span>' : ''}${excluded ? '<span class="tag">Excluded</span>' : ''}${c.credits >= 1 ? '<span class="tag">×2</span>' : ''}</div>
          <div class="tx-scores">
            ${scoreChip('S1', s1Val, U.gradeClass(c.s1), ptLabel(c.s1))}
            ${showS2 ? scoreChip('S2', s2Val, U.gradeClass(c.s2), ptLabel(c.s2)) : ''}
          </div>
        </div>
        <div class="tx-ctrls">
          <select class="mini-sel" data-a="t" data-k="tier" data-id="${c.id}" aria-label="Tier for ${U.esc(c.name)}" ${excluded ? 'disabled' : ''}>${[1, 2, 3].map(t => `<option value="${t}" ${c.tier == t ? 'selected' : ''}>Tier ${FISD.TIERS[t].short}</option>`).join('')}</select>
          <label class="tx-chk ${excluded ? 'is-dis' : ''}"><input type="checkbox" data-a="tb" data-k="dual" data-id="${c.id}" ${c.dual ? 'checked' : ''} ${excluded ? 'disabled' : ''} aria-label="Dual credit for ${U.esc(c.name)}"/><span>DC</span></label>
          <label class="tx-chk ${optOk || c.optOut ? '' : 'is-dis'}" title="${optOk ? 'Exclude from weighted GPA only' : 'Requires 11th–12th grade in eligible Fine Arts/Athletics'}"><input type="checkbox" data-a="tb" data-k="optOut" data-id="${c.id}" ${c.optOut ? 'checked' : ''} ${optOk || c.optOut ? '' : 'disabled'} aria-label="Opt-out for ${U.esc(c.name)}"/><span>Opt-Out</span></label>
          <div class="tx-act">${actions}</div>
        </div>
      </div>`;
    };

    const creds = App.creditSummary();
    const activeSem = this.semView || sem;

    return `
    ${hasSim ? `<div class="whatif-gpa-banner">
      <div class="grow">
        <b>${showingSim ? 'What-If GPA' : 'Actual GPA'}</b>
        <small class="muted block">${U.fix(simGpa.weighted, 3)} vs ${U.fix(actualGpa.weighted, 3)}${wDiff != null ? ` (<span class="${wDiff >= 0 ? 'good' : 'danger'}">${wDiff >= 0 ? '+' : ''}${U.fix(wDiff, 3)}</span>)` : ''}</small>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-sm btn-secondary" data-a="toggleSimView">${showingSim ? 'Actual' : 'What-If'}</button>
        <button type="button" class="btn btn-sm btn-secondary" data-a="clearAllOv">Reset</button>
      </div>
    </div>` : ''}

    <div class="card gpa-unified hero-living hero-flare">
      <div class="gpa-pair">
        <button type="button" class="gpa-col gpa-col-btn" data-a="sparkGpa" title="Tap to celebrate!">
          <span class="m-label">Weighted GPA${showingSim ? ' <span class="tag tag-warn">What-If</span>' : ''}</span>
          <b class="gpa-big big-num" ${gpa.weighted != null ? `data-count="${gpa.weighted}" data-dec="3" data-fmt-dec="1"` : ''}>${fmtDec(gpa.weighted, 3)}</b>
        </button>
        <div class="gpa-div" aria-hidden="true"></div>
        <button type="button" class="gpa-col gpa-col-btn" data-a="sparkGpa" title="Tap to celebrate!">
          <span class="m-label">Unweighted</span>
          <b class="gpa-big big-num" ${gpa.unweighted != null ? `data-count="${gpa.unweighted}" data-dec="3" data-fmt-dec="1"` : ''}>${fmtDec(gpa.unweighted, 3)}</b>
        </button>
      </div>
      <div class="gpa-foot">
        <label class="switch"><input type="checkbox" data-a="incl" ${s.settings.includeCurrent ? 'checked' : ''}/><span></span> Include current year</label>
        <div class="btn-row">
          <button class="btn btn-sm btn-secondary" data-a="ref">Scale</button>
          <button class="btn btn-sm btn-primary" data-a="addCourse">${Ico.plus()} Course</button>
        </div>
      </div>
    </div>

    <div class="segmented full" role="tablist">
      <button role="tab" aria-selected="${this.tab === 'overview'}" data-a="gtab" data-t="overview" class="${this.tab === 'overview' ? 'active' : ''}">Semesters</button>
      <button role="tab" aria-selected="${this.tab === 'rank'}" data-a="gtab" data-t="rank" class="${this.tab === 'rank' ? 'active' : ''}">Rank</button>
      <button role="tab" aria-selected="${this.tab === 'courses'}" data-a="gtab" data-t="courses" class="${this.tab === 'courses' ? 'active' : ''}">Courses</button>
      <button role="tab" aria-selected="${this.tab === 'credits'}" data-a="gtab" data-t="credits" class="${this.tab === 'credits' ? 'active' : ''}">Credits</button>
    </div>

    ${this.tab === 'rank' ? this.renderForecastTab(traj, selPt, rankEst, s, detectedGrade, gpa.weighted, showingSim) : ''}

    ${this.tab === 'overview' ? `
    ${curCourses.length ? `<div class="card">
      <div class="card-head">
        <h3>${activeSem === 's1' ? 'Semester 1' : 'Semester 2'}${showingSim ? ' <span class="tag tag-warn">What-If</span>' : ''}</h3>
        <div class="segmented sm" role="tablist" aria-label="Choose semester">
          <button type="button" role="tab" aria-selected="${activeSem === 's1'}" data-a="semPick" data-sem="s1" class="${activeSem === 's1' ? 'active' : ''}">Sem 1</button>
          <button type="button" role="tab" aria-selected="${activeSem === 's2'}" data-a="semPick" data-sem="s2" class="${activeSem === 's2' ? 'active' : ''}">Sem 2</button>
        </div>
      </div>
      <div class="inset-list">${curCourses.map(c => {
        const b = activeSem === 's1' ? c.b1 : c.b2, t = GPA.effectiveTier(c, yr);
        return `<a class="list-row sem-row" href="#/grades/${c.id}">
          <div class="grow">
            <div class="sem-top"><b class="ellipsis">${U.esc(U.cleanClassName(c.name))}</b>${tierTag(t, c.dual)}${c.passfail ? '<span class="tag">Excluded</span>' : c.optOut ? '<span class="tag">Opt-Out</span>' : ''}${b.simulated ? '<span class="tag tag-warn">What-If</span>' : ''}</div>
          </div>
          <span class="stock-pill lg ${U.gradeClass(b.grade)}">${b.grade ?? '—'}</span>
          <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(U.cleanClassName(c.name))} teacher" title="Email teacher">${Ico.mail()}</button>
        </a>`;
      }).join('')}</div>
    </div>` : (App.isSyncing?.() && typeof UI.skeleton === 'function'
      ? `<div class="card">${UI.skeleton('rows', 5)}</div>`
      : `<div class="card">${UI.empty('', 'No active classes', 'Tap Sync to load your classes.')}</div>`)}` : ''}

    ${this.tab === 'courses' ? `
    <div class="card">
      <div class="card-head courses-head">
        <h3>Courses Taken (${doneAll.length})</h3>
        <div class="btn-row">
          <button class="btn btn-secondary btn-sm" data-a="addCbe">${Ico.wand()} Add CBE</button>
          <button class="btn btn-primary btn-sm" data-a="addCourse">${Ico.plus()} Course</button>
        </div>
      </div>
      <div class="cbe-banner">
        ${cbeCourses.length
          ? `<span class="tag tag-cbe">✓ ${cbeCourses.length} CBE</span><span class="small muted grow"><b>+${U.fix(cbeCreds, 1)} cr</b> earned · 0 GPA impact</span>`
          : `<span class="tag tag-cbe">CBE</span><span class="small muted grow">Credit by Exam (Spanish, Algebra I, Health) — tap <b>Add CBE</b>.</span>`}
      </div>
      ${Object.keys(byGroup).length ? Object.entries(byGroup).sort((a, b) => (a[0].startsWith('CBE') ? -1 : b[0].startsWith('CBE') ? 1 : a[0].localeCompare(b[0]))).map(([y, cs]) => {
        const g = GPA.calc(cs, yr);
        const isCbeGrp = y.startsWith('CBE');
        const grpCreds = U.sum(cs.map(c => Number(c.earnedCredits) > 0 ? Number(c.earnedCredits) : ((Number(c.credits) || 0.5) * (c.fullYear === false ? 1 : 2))));
        return `<div class="year-sec"><div class="year-hdr"><h4>${U.esc(y)}</h4><span class="muted small">${isCbeGrp ? `+${U.fix(grpCreds, 1)} cr · No GPA impact` : `${U.fix(g.weighted, 3)} GPA`}</span></div>
        <div class="inset-list tx-list">${cs.map(txRow).join('')}</div></div>`;
      }).join('')
      : `<div class="empty"><p class="muted">No past courses yet — add a CBE credit or prior course above.</p></div>`}
    </div>` : ''}

    ${this.tab === 'credits' ? `
    <div class="card">
      <div class="card-head"><div><h3>Credits</h3><p class="muted tiny" style="margin-top:2px">Official Frisco ISD 2026–28 Course Catalog · Tap any subject</p></div><span class="tag tag-good">${U.fix(creds.total.earned, 1)} / 26</span></div>
      <div class="cred-list">${FISD.GRAD_REQS.map(r => {
        const o = creds.out[r.key], tot = o.earned + o.prog;
        const hasWaiver = (o.waivedBy || []).length > 0;
        return `<details class="cred-details">
          <summary class="cred-row">
            <div class="row-between"><span>${FISD.SUBJECTS[r.key]}${hasWaiver ? ' <span class="waiver-chip">Waiver</span>' : ''}</span><small class="${tot >= r.need || hasWaiver ? 'good' : 'muted'}"><b>${U.fix(o.earned, 1)}</b>${o.prog ? ` + ${U.fix(o.prog, 1)}` : ''} / ${r.need}</small></div>
            <div class="stack-bar"><i style="width:${Math.min(100, o.earned / r.need * 100)}%;background:var(--green)"></i><i style="width:${Math.min(100, o.prog / r.need * 100)}%;background:var(--blue)"></i></div>
          </summary>
          <div class="cred-items">
            ${o.items.length ? o.items.map(it => `<div class="cred-item"><span class="grow ellipsis">${U.esc(it.name)}${it.code ? ` <small class="muted">(${U.esc(it.code)})</small>` : ''}</span>${it.id && it.srcKind ? `<select class="mini-sel" data-a="setCreditSub" data-kind="${it.srcKind}" data-id="${it.id}" aria-label="Credit area for ${U.esc(it.name)}">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${(it.subject || r.key) === k ? 'selected' : ''}>${v}</option>`).join('')}</select>` : ''}<small class="${it.status === 'earned' ? 'good' : 'blue'}">+${U.fix(it.credits, 1)} cr</small></div>`).join('') : '<small class="muted block">None yet.</small>'}
            ${hasWaiver ? o.waivedBy.map(w => `<div class="cred-item"><span class="grow ellipsis">${U.esc(w)}</span><small class="good">Waiver · 0 cr</small></div>`).join('') : ''}
          </div>
        </details>`;
      }).join('')}</div>
    </div>` : ''}`;
  },

  estimateStandingAtPoint(pt, est) {
    if (!pt || pt.cumWeighted == null || !est) return null;
    if (pt.isLatestActual) return { topPct: est.topPct, rank: est.estimatedRank };
    if (pt.isProjected && pt.shortLabel === '12th S2' && est.projectedTopPct != null) {
      return { topPct: est.projectedTopPct, rank: est.projectedRank };
    }
    const cv = est.curve;
    if (!cv) return null;
    const SHIFTS = { 8: { d: -0.28, s: 0.88 }, 9: { d: -0.24, s: 0.90 }, 10: { d: -0.14, s: 0.94 }, 11: { d: -0.05, s: 0.98 }, 12: { d: 0, s: 1.0 } };
    const sh = SHIFTS[pt.gradeLevel] || SHIFTS[10];
    const med = cv.med12 + sh.d;
    const sd = (pt.cumWeighted >= med ? cv.sdUp12 : cv.sdLo12) * sh.s;
    const z = (pt.cumWeighted - med) / Math.max(0.25, sd);
    const sign = z < 0 ? -1 : 1, x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
    const topPct = Math.round(U.clamp((1 - 0.5 * (1 + sign * erf)) * 100, 0.2, 99.5) * 10) / 10;
    const rank = Math.max(1, Math.min(cv.classSize, Math.round((topPct / 100) * cv.classSize)));
    return { topPct, rank };
  },

  renderInspectorInner(pt, traj, est = null) {
    if (!pt) return '';
    const st = this.estimateStandingAtPoint(pt, est);
    const tag = pt.isProjected ? '<span class="tag tier-hard">Projected</span>' : pt.isLatestActual ? '<span class="tag tag-good">Now</span>' : '';
    const deltaHtml = pt.delta != null && Math.abs(pt.delta) >= 0.001
      ? `<span class="${pt.delta >= 0 ? 'good' : 'danger'} tiny">${pt.delta >= 0 ? '+' : ''}${U.fix(pt.delta, 3)}</span>`
      : '';
    const subBits = [];
    if (pt.isProjected && pt.rigorNote) subBits.push(pt.rigorNote);
    else if (pt.courseCount) subBits.push(`${pt.courseCount} ${pt.courseCount === 1 ? 'course' : 'courses'}`);
    const modeTag = pt.isProjected ? 'Estimate' : pt.isLatestActual ? 'Standing' : 'Completed';
    const allPts = traj?.points || [];
    const nowPt = allPts.find(p => p.isLatestActual);
    const gradPt = allPts.filter(p => p.isProjected).slice(-1)[0] || null;
    const jumpBtn = (!pt.isLatestActual && nowPt)
      ? `<button type="button" class="text-link tiny fc-ctx-act" data-a="jumpPt" data-pt-id="${U.esc(nowPt.id)}">Back to Now</button>`
      : (pt.isLatestActual && gradPt)
        ? `<button type="button" class="text-link tiny fc-ctx-act" data-a="jumpPt" data-pt-id="${U.esc(gradPt.id)}">View ${U.esc(gradPt.shortLabel)}</button>`
        : '';
    return `<div class="fc-readout">
      <div class="fc-readout-top">
        <div class="row gap" style="align-items:center;min-width:0">
          <b>${U.esc(pt.shortLabel)}</b>${tag}${deltaHtml}
        </div>
        <div class="fc-readout-vals">
          <span><b>${U.fix(pt.cumWeighted, 3)}</b> GPA</span>
          ${st ? `<span class="muted">·</span><span class="${st.topPct <= 10 ? 'good' : 'blue'}"><b>Top ${U.fix(st.topPct, 1)}%</b> <small class="muted">(~#${st.rank})</small></span>` : ''}
        </div>
      </div>
      ${subBits.length ? `<div class="fc-insp-sub tiny muted">${U.esc(subBits.join(' · '))}</div>` : ''}
      <div class="fc-insp-ctx row-between tiny muted" style="gap:8px;margin-top:2px">
        <span class="ellipsis">Viewing ${U.esc(pt.shortLabel)} ${modeTag} · Tap any dot to inspect</span>
        ${jumpBtn}
      </div>
    </div>`;
  },

  renderForecastTab(traj, selPt, est, s, grade, curGpa, showingSim) {
    const pts = traj.points || [];
    if (curGpa == null || !pts.length) {
      return `<div class="card hero-flare" id="forecastCard">${UI.empty('', 'Sync grades to unlock Rank', 'Once you have semester grades, DeetWiz maps your GPA path and standing through 12th grade.')}</div>`;
    }
    const actualCampus = s.profile.schoolName || 'Frisco ISD High School';
    const school = this.campusOverride || actualCampus;
    const campusChanged = !!(this.campusOverride && this.campusOverride.toLowerCase() !== actualCampus.toLowerCase());
    const campusList = Object.values(GPA.CAMPUSES || {}).map(c => c.name);
    const targetCampus = this.campusOverride || GPA.CAMPUSES?.[est?.campusKey]?.name || est?.schoolName || school;
    const matchedCampus = campusList.find(n => n.toLowerCase() === String(targetCampus || '').toLowerCase()) || '';
    const campusSel = `<select class="grade-chip-sel fc-campus-sel" data-a="setCampus" aria-label="Frisco ISD high school campus">${!matchedCampus ? `<option value="" selected>${U.esc(school.replace(/\s+High\s+School$/i, ''))}</option>` : ''}${campusList.map(n => `<option value="${U.esc(n)}" ${n === matchedCampus ? 'selected' : ''}>${U.esc(n.replace(/\s+High\s+School$/i, ''))}</option>`).join('')}</select>`;
    const campusResetBtn = campusChanged ? `<button type="button" class="btn btn-sm btn-secondary fc-reset-campus" data-a="resetCampus" aria-label="Reset campus to ${U.esc(actualCampus)}">Reset</button>` : '';
    const gradeSel = `<select class="grade-chip-sel" data-a="setGrade" aria-label="Grade level">${[9, 10, 11, 12].map(g => `<option value="${g}" ${g === grade ? 'selected' : ''}>${g}th</option>`).join('')}</select>`;
    const isUnranked = !(curGpa > 0);
    const qTagCls = est ? (est.topPct <= 10 ? 'tag-good' : est.topPct <= 25 ? 'tag-blue' : 'tier-hard') : 'tier-hard';
    const qLabel = est ? est.quartileLabel : (isUnranked ? 'Unranked' : 'Estimating…');

    const isNarrow = typeof innerWidth === 'number' && innerWidth > 0 && innerWidth <= 520;
    const W = isNarrow ? 540 : 620, H = isNarrow ? 174 : 164;
    const padL = isNarrow ? 50 : 48, padR = isNarrow ? 22 : 24, padT = 20, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const hasProj = pts.some(p => p.isProjected);
    const refTop10 = hasProj ? (est?.seniorTop10Cutoff ?? est?.top10Cutoff ?? null) : (est?.top10Cutoff ?? null);
    const refLabel = refTop10 != null ? (hasProj ? `12th Top 10% (~${refTop10.toFixed(2)})` : `${grade}th Top 10% (~${refTop10.toFixed(2)})`) : '';
    const vals = pts.flatMap(p => [p.cumWeighted, p.bandLow, p.bandHigh].filter(v => v != null && Number.isFinite(v)));
    if (refTop10 != null && Math.abs(refTop10 - (pts[pts.length - 1]?.cumWeighted ?? 5)) < 0.72) vals.push(refTop10);
    const minValRaw = vals.length ? Math.min(...vals) : 0;
    const minFloor = minValRaw < 1.5 ? 0 : 1.5;
    let minV = minValRaw, maxV = vals.length ? Math.max(...vals) : 1.0;
    const pad = Math.max(0.16, (maxV - minV) * 0.24);
    minV = Math.max(minFloor, Math.floor((minV - pad) * 10) / 10);
    maxV = Math.min(6.05, Math.ceil((maxV + pad) * 10) / 10);
    if (maxV - minV < 0.4) { minV = Math.max(minFloor, minV - 0.2); maxV = Math.min(6.05, maxV + 0.2); }

    const sx = i => padL + (pts.length === 1 ? plotW / 2 : (i / (pts.length - 1)) * plotW);
    const sy = v => padT + plotH - ((v - minV) / (maxV - minV || 1)) * plotH;
    const coords = pts.map((p, i) => ({ ...p, idx: i, x: sx(i), y: sy(p.cumWeighted) }));
    const actualCoords = coords.filter(p => p.isActual);
    const projCoords = coords.filter(p => p.isProjected);
    const lastAct = actualCoords[actualCoords.length - 1] || null;
    const selCoord = coords.find(c => c.id === selPt?.id) || lastAct || coords[coords.length - 1];

    const smoothPath = arr => {
      if (arr.length < 2) return '';
      let d = `M ${arr[0].x.toFixed(1)} ${arr[0].y.toFixed(1)}`;
      for (let i = 1; i < arr.length; i++) {
        const p0 = arr[i - 1], p1 = arr[i], mx = ((p0.x + p1.x) / 2).toFixed(1);
        d += ` C ${mx} ${p0.y.toFixed(1)}, ${mx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };
    const actPath = smoothPath(actualCoords);
    const actArea = actualCoords.length >= 2
      ? `${actPath} L ${actualCoords[actualCoords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${actualCoords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';
    const projSeries = lastAct && projCoords.length ? [lastAct, ...projCoords] : projCoords;
    const projPath = smoothPath(projSeries);
    // Subtle projected confidence cone (bandHigh -> bandLow) so forecast range is clear at a glance
    let bandPoly = '';
    if (lastAct && projCoords.length >= 1) {
      const hiPts = [{ x: lastAct.x, y: lastAct.y }, ...projCoords.map(c => ({ x: c.x, y: sy(c.bandHigh ?? c.cumWeighted) }))];
      const loPts = [{ x: lastAct.x, y: lastAct.y }, ...projCoords.map(c => ({ x: c.x, y: sy(c.bandLow ?? c.cumWeighted) }))].reverse();
      bandPoly = [...hiPts, ...loPts].map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    }

    const tickFontSize = isNarrow ? '12.5' : '11.5';
    const ticks = [0, 0.5, 1].map(f => {
      const v = maxV - (maxV - minV) * f, y = padT + plotH * f;
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--sep)" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-size="${tickFontSize}" font-family="ui-monospace,'SF Mono',Menlo,monospace">${v.toFixed(2)}</text>`;
    }).join('');
    let top10Rule = '', top10Pill = '';
    if (refTop10 != null && refTop10 >= minV && refTop10 <= maxV) {
      const ty = sy(refTop10);
      const pillFont = isNarrow ? 12 : 11.5;
      const pillW = Math.max(138, Math.ceil(refLabel.length * (isNarrow ? 7.3 : 7.0)) + 16), pillH = 22;
      const clearanceAt = (xMin, xMax, cy) => coords
        .filter(c => c.x >= xMin - 24 && c.x <= xMax + 24)
        .reduce((minD, c) => Math.min(minD, Math.abs(c.y - cy)), 999);
      const candidates = [
        { x: W - padR - pillW, y: ty - pillH - 4 },
        { x: W - padR - pillW, y: ty + 4 },
        { x: padL + 6, y: ty - pillH - 4 },
        { x: padL + 6, y: ty + 4 },
      ].filter(p => p.y >= padT - 4 && p.y + pillH <= padT + plotH + 2);
      let best = candidates[0] || { x: W - padR - pillW, y: Math.max(padT - 2, ty - pillH - 4) };
      let bestScore = -1;
      for (const cand of candidates) {
        const sc = clearanceAt(cand.x, cand.x + pillW, cand.y + pillH / 2);
        if (sc > bestScore) { bestScore = sc; best = cand; }
      }
      top10Rule = `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="var(--green)" stroke-opacity="0.45" stroke-dasharray="4 4" stroke-width="1.2"/>`;
      top10Pill = `<g class="traj-top10-pill" aria-hidden="true">
          <rect x="${best.x.toFixed(1)}" y="${best.y.toFixed(1)}" width="${pillW}" height="${pillH}" rx="6" fill="var(--surface-solid)" fill-opacity="0.96" stroke="var(--green)" stroke-opacity="0.38" stroke-width="1"/>
          <text x="${(best.x + pillW / 2).toFixed(1)}" y="${(best.y + 14.8).toFixed(1)}" text-anchor="middle" fill="var(--green-text, var(--green))" font-size="${pillFont}" font-weight="700">${U.esc(refLabel)}</text>
        </g>`;
    }

    const compactAxisLbl = lbl => {
      if (coords.length < (isNarrow ? 6 : 7)) return lbl;
      const m = String(lbl).match(/^(\d+)(?:st|nd|rd|th)\s+S([12])$/i);
      return m ? `${m[1]}·${m[2]}` : lbl;
    };
    const curGap = est?.gapToTop10;
    const inTop10Now = !!(est && (est.topPct != null ? est.topPct <= 10 : (curGap != null && curGap <= 0)));
    const showSeniorCutoff = hasProj && Number(grade) < 12 && est?.seniorTop10Cutoff != null;
    const top10Left = inTop10Now
      ? `✓ In ${grade}th Top 10%`
      : (curGap != null && curGap > 0 ? `${U.fix(curGap, 3)} GPA to ${grade}th Top 10%` : `Near ${grade}th Top 10%`);
    const top10Right = inTop10Now
      ? (curGap != null && curGap <= 0 ? `+${U.fix(Math.abs(curGap), 3)} above ~${U.fix(est.top10Cutoff, 2)} cutoff` : `At ~${U.fix(est.top10Cutoff, 2)} cutoff`)
      : `Est. cutoff ~${U.fix(est.top10Cutoff, 2)}${showSeniorCutoff ? ` · 12th ~${U.fix(est.seniorTop10Cutoff, 2)}` : ''}`;
    const top10Strip = est ? `<div class="fc-top10-bar ${inTop10Now ? 'is-in' : ''}">
      <span class="${inTop10Now ? 'good' : 'blue'}"><b>${top10Left}</b></span>
      <span class="tiny muted">${top10Right}</span>
    </div>` : '';
    const nowSemLbl = lastAct
      ? (lastAct.shortLabel === 'What-If'
        ? `${lastAct.gradeLevel || grade}th ${String(lastAct.sem || traj.currentSem || 's1').toUpperCase()}`
        : lastAct.shortLabel)
      : `${grade}th ${String(traj.currentSem || 's1').toUpperCase()}`;
    const modes = [['current', 'Steady'], ['boost', '+APs'], ['high95', '95+']];
    const projStroke = 'var(--accent-2-text, var(--accent-2))';
    const peerCount = est?.peerCount ?? est?.deetwizPeers?.peerCount ?? 0;
    const peerLineHtml = peerCount > 0
      ? `<span class="tiny muted">Calibrated with ${peerCount} DeetWiz campus ${peerCount === 1 ? 'peer' : 'peers'}</span>`
      : '';

    return `<div class="card forecast-card hero-living hero-flare" id="cohortRankCard">
      <div class="fc-hdr-stack">
        <div class="card-head fc-head">
          <h3>${Ico.wand()} Hypothetical Rank${showingSim ? ' <span class="tag tag-warn">What-If</span>' : ''}</h3>
          <span class="tag ${qTagCls}">${isUnranked && !est ? U.esc(qLabel) : `✦ ${U.esc(qLabel)}`}</span>
        </div>
        <div class="fc-controls-row">
          ${campusSel}
          ${campusResetBtn}
          ${gradeSel}
        </div>
      </div>

      <div class="fc-stats">
        <div class="fc-stat">
          <small class="muted">Now (${U.esc(nowSemLbl)})</small>
          <b class="big-num-sm">${est ? `Top ${U.fix(est.topPct, 1)}%` : '—'}</b>
          <span class="tiny muted">${est ? `~#${est.estimatedRank} of ~${est.estimatedClassSize}` : (isUnranked ? 'Needs passing GPA (> 0.00)' : 'Estimating…')}</span>
        </div>
        <div class="fc-div" aria-hidden="true"></div>
        ${hasProj ? `<div class="fc-stat">
          <small class="muted">12th Grade Est.</small>
          <b class="big-num-sm">${est?.projectedTopPct != null ? `Top ${U.fix(est.projectedTopPct, 1)}%` : (traj.projectedFinal != null ? U.fix(traj.projectedFinal, 2) : U.fix(curGpa, 2))}</b>
          <span class="tiny muted">${traj.projectedFinal != null ? `${U.fix(traj.projectedFinal, 2)} GPA` : ''}${est?.projectedRank != null ? ` · ~#${est.projectedRank}` : ''}</span>
        </div>` : `<div class="fc-stat">
          <small class="muted">Top 10% Cutoff</small>
          <b class="big-num-sm">${est?.top10Cutoff != null ? `~${U.fix(est.top10Cutoff, 2)}` : '—'}</b>
          <span class="tiny muted">${est ? (inTop10Now ? (curGap != null && curGap <= 0 ? `+${U.fix(Math.abs(curGap), 3)} cushion` : 'At cutoff') : (curGap != null && curGap > 0 ? `${U.fix(curGap, 3)} GPA gap` : 'Near cutoff')) : '—'}</span>
        </div>`}
      </div>

      ${top10Strip}

      <div id="trajInspector">${this.renderInspectorInner(selCoord, traj, est)}</div>

      <div class="traj-svg-box" id="trajChartBox">
        <svg viewBox="0 0 ${W} ${H}" data-vw="${W}" class="traj-svg" role="img" aria-label="Interactive Hypothetical Rank and GPA chart">
          ${ticks}
          ${top10Rule}
          ${bandPoly ? `<polygon points="${bandPoly}" fill="var(--accent-2)" fill-opacity="0.18"/>` : ''}
          ${actArea ? `<path d="${actArea}" fill="var(--accent)" fill-opacity="0.11"/>` : ''}
          ${actPath ? `<path d="${actPath}" class="gpa-draw-path" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          ${projPath ? `<path d="${projPath}" fill="none" stroke="var(--accent-2)" stroke-opacity="0.34" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          ${projPath ? `<path d="${projPath}" class="gpa-draw-path is-projected" fill="none" stroke="${projStroke}" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          <line id="trajGuide" x1="${selCoord.x.toFixed(1)}" y1="${padT}" x2="${selCoord.x.toFixed(1)}" y2="${padT + plotH}" stroke="${selCoord.isProjected ? projStroke : 'var(--accent)'}" stroke-width="1.4" stroke-opacity="0.54"/>
          ${top10Pill}
          <circle id="trajHalo" class="traj-halo" cx="${selCoord.x.toFixed(1)}" cy="${selCoord.y.toFixed(1)}" r="11" fill="${selCoord.isProjected ? 'var(--accent-2)' : 'var(--accent)'}" fill-opacity="0.28"/>
          ${coords.map(c => {
            const isSel = c.id === selCoord.id;
            const strokeCol = c.isProjected ? projStroke : 'var(--accent)';
            const fillCol = c.isProjected ? (isSel ? 'var(--accent-2)' : 'var(--surface-solid)') : 'var(--accent)';
            return `<g class="traj-pt ${isSel ? 'is-sel' : ''}" data-pt-id="${c.id}" data-x="${c.x.toFixed(1)}" data-y="${c.y.toFixed(1)}" data-proj="${c.isProjected ? '1' : '0'}" tabindex="0" role="button" aria-label="${U.esc(c.shortLabel)}: ${U.fix(c.cumWeighted, 3)}">
              <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="20" fill="transparent" class="traj-hit"/>
              <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isSel ? 6.2 : 4.6}" fill="${fillCol}" stroke="${strokeCol}" stroke-width="${isSel ? 2.6 : 2.2}" class="traj-dot"/>
              <text x="${c.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="${isSel ? 'var(--text)' : 'var(--muted)'}" font-size="${isSel ? '13' : '12'}" font-weight="${isSel ? '700' : '500'}" class="traj-lbl">${U.esc(compactAxisLbl(c.shortLabel))}</text>
            </g>`;
          }).join('')}
        </svg>
      </div>

      ${projCoords.length ? `<div class="fc-pace">
        <span class="tiny muted">Pace</span>
        <div class="segmented sm" role="tablist" aria-label="Hypothetical Rank pace">
          ${modes.map(([k, lbl]) => `<button type="button" role="tab" aria-selected="${this.paceMode === k}" class="${this.paceMode === k ? 'active' : ''}" data-a="pace" data-mode="${k}">${lbl}</button>`).join('')}
        </div>
      </div>` : ''}

      <div id="cohortPeerLine" class="fc-peer-line"${peerLineHtml ? '' : ' hidden'}>${peerLineHtml}</div>
      <p class="tiny muted fc-note">Tap or drag any semester · Unofficial estimate</p>
    </div>`;
  },

  async loadCohortRank(root) {
    const req = this._lastRankReq;
    if (!req || this.rankCache[req.key] || this.rankFetching === req.key) return;
    const reqKey = req.key, reqCampus = req.schoolName, reqGrade = req.grade;
    if (this._rankAbort) { try { this._rankAbort.abort(); } catch { } }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    this._rankAbort = ctrl;
    this.rankFetching = reqKey;
    const peerEl = root?.querySelector('#cohortPeerLine');
    if (peerEl && typeof UI.skeleton === 'function') {
      peerEl.hidden = false;
      peerEl.innerHTML = UI.skeleton('rows', 1);
    }
    const syncPeerLine = est => {
      if (!peerEl || !peerEl.isConnected) return;
      const cnt = est?.peerCount ?? est?.deetwizPeers?.peerCount ?? 0;
      if (cnt > 0) {
        peerEl.hidden = false;
        peerEl.innerHTML = `<span class="tiny muted">Calibrated with ${cnt} DeetWiz campus ${cnt === 1 ? 'peer' : 'peers'}</span>`;
      } else {
        peerEl.hidden = true;
        peerEl.innerHTML = '';
      }
    };
    try {
      const res = await fetch('/api/gpa/rank-estimate', {
        method: 'POST',
        signal: ctrl?.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: Store.s?.auth?.token || null,
          gpa: req.gpa,
          projectedGpa: req.projectedGpa,
          schoolName: reqCampus,
          grade: reqGrade,
          gradYear: req.gradYear,
          classes: req.classes,
          transcript: req.transcript,
        }),
      });
      if (!res.ok) { syncPeerLine(this._lastRankEst); return; }
      const curAfterFetch = this._lastRankReq;
      if (!curAfterFetch || curAfterFetch.key !== reqKey || curAfterFetch.schoolName !== reqCampus || curAfterFetch.grade !== reqGrade) return;
      const data = await res.json();
      const cur = this._lastRankReq;
      if (!cur || cur.key !== reqKey || cur.schoolName !== reqCampus || cur.grade !== reqGrade) return;
      if (data?.estimate) {
        const prev = this._lastRankEst;
        const next = data.estimate;
        this.rankCache[reqKey] = next;
        this._lastRankEst = next;
        const changed = !prev
          || prev.estimatedRank !== next.estimatedRank
          || prev.projectedRank !== next.projectedRank
          || prev.topPct !== next.topPct
          || prev.estimatedClassSize !== next.estimatedClassSize
          || prev.projectedTopPct !== next.projectedTopPct
          || prev.top10Cutoff !== next.top10Cutoff
          || prev.seniorTop10Cutoff !== next.seniorTop10Cutoff
          || prev.quartileLabel !== next.quartileLabel
          || prev.schoolName !== next.schoolName
          || (prev.peerCount ?? prev.deetwizPeers?.peerCount ?? 0) !== (next.peerCount ?? next.deetwizPeers?.peerCount ?? 0);
        if (changed && this.tab === 'rank' && root?.querySelector('#cohortRankCard')?.isConnected) {
          App.refresh();
        } else {
          syncPeerLine(next);
        }
      } else {
        syncPeerLine(this._lastRankEst);
      }
    } catch {
      syncPeerLine(this._lastRankEst);
    } finally {
      if (this.rankFetching === reqKey) this.rankFetching = '';
    }
  },

  applyGradeOverride(g) {
    if (![9, 10, 11, 12].includes(g)) return;
    const s = Store.s;
    s.profile.grade = g;
    s.profile.gradeOverride = g;
    s.profile.gradeAutoDetected = false;
    const endYear = Number(U.schoolYear().split('-')[1]);
    s.profile.gradYear = endYear + (12 - g);
    if (s.student) s.student.grade = g;
    this.rankCache = {};
    this.selectedPtId = null;
    SFX.tap();
    Store.saveNow();
    App.refresh();
  },

  bind(root) {
    const s = Store.s, save = () => { Store.saveNow(); App.refresh(); };
    // Bind interactive clickable/scrubbable GPA + Standing Forecast chart without full rerender
    const chartBox = root.querySelector('#trajChartBox');
    const traj = this._lastTraj;
    let selectTrajPt = null;
    if (chartBox && traj?.points?.length) {
      const projStroke = 'var(--accent-2-text, var(--accent-2))';
      const selectPt = (ptId, playTap = true) => {
        const pt = traj.points.find(p => p.id === ptId);
        if (!pt || this.selectedPtId === pt.id) return;
        this.selectedPtId = pt.id;
        if (playTap) SFX.tap();
        const insp = root.querySelector('#trajInspector');
        if (insp) insp.innerHTML = this.renderInspectorInner(pt, traj, this._lastRankEst);
        const guide = chartBox.querySelector('#trajGuide');
        const halo = chartBox.querySelector('#trajHalo');
        chartBox.querySelectorAll('.traj-pt').forEach(g => {
          const on = g.dataset.ptId === pt.id;
          const isProj = g.dataset.proj === '1';
          g.classList.toggle('is-sel', on);
          const dot = g.querySelector('.traj-dot');
          const lbl = g.querySelector('.traj-lbl');
          if (dot) {
            dot.setAttribute('r', on ? '6.2' : '4.6');
            dot.setAttribute('stroke-width', on ? '2.6' : '2.2');
            if (isProj) dot.setAttribute('fill', on ? 'var(--accent-2)' : 'var(--surface-solid)');
          }
          if (lbl) { lbl.setAttribute('fill', on ? 'var(--text)' : 'var(--muted)'); lbl.setAttribute('font-size', on ? '13' : '12'); lbl.setAttribute('font-weight', on ? '700' : '500'); }
          if (on) {
            const cx = g.dataset.x, cy = g.dataset.y;
            if (guide) { guide.setAttribute('x1', cx); guide.setAttribute('x2', cx); guide.setAttribute('stroke', isProj ? projStroke : 'var(--accent)'); }
            if (halo) { halo.setAttribute('cx', cx); halo.setAttribute('cy', cy); halo.setAttribute('fill', isProj ? 'var(--accent-2)' : 'var(--accent)'); }
          }
        });
      };
      selectTrajPt = selectPt;
      const pickNearest = clientX => {
        const svg = chartBox.querySelector('svg');
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        if (!rect.width) return;
        const vw = Number(svg.dataset.vw) || 620;
        const svgX = ((clientX - rect.left) / rect.width) * vw;
        let bestId = null, bestD = Infinity;
        chartBox.querySelectorAll('.traj-pt').forEach(g => {
          const d = Math.abs(Number(g.dataset.x) - svgX);
          if (d < bestD) { bestD = d; bestId = g.dataset.ptId; }
        });
        if (bestId) selectPt(bestId, true);
      };
      let dragging = false, activePid = null;
      chartBox.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragging = true;
        activePid = e.pointerId;
        try { chartBox.setPointerCapture?.(e.pointerId); } catch {}
        pickNearest(e.clientX);
      });
      chartBox.addEventListener('pointermove', e => {
        if (!dragging || (activePid != null && e.pointerId !== activePid)) return;
        pickNearest(e.clientX);
      });
      const stopDrag = e => {
        if (activePid != null && e?.pointerId === activePid) {
          try { if (chartBox.hasPointerCapture?.(activePid)) chartBox.releasePointerCapture(activePid); } catch {}
        }
        dragging = false;
        activePid = null;
      };
      chartBox.addEventListener('pointerup', stopDrag);
      chartBox.addEventListener('pointercancel', stopDrag);
      chartBox.addEventListener('keydown', e => {
        const g = e.target.closest('.traj-pt');
        if (!g) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectPt(g.dataset.ptId, true); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const idx = traj.points.findIndex(p => p.id === (this.selectedPtId || g.dataset.ptId));
          const next = traj.points[idx + (e.key === 'ArrowRight' ? 1 : -1)];
          if (next) {
            selectPt(next.id, true);
            Array.from(chartBox.querySelectorAll('.traj-pt')).find(el => el.dataset.ptId === next.id)?.focus?.();
          }
        }
      });
    }
    this.loadCohortRank(root);

    UI.delegate(root, {
      click: {
        gtab: t => {
          SFX.tap();
          this.selectedPtId = null;
          const target = t.dataset.t === 'overview' ? '#/gpa' : `#/gpa/${t.dataset.t}`;
          if (location.hash === target) { this.tab = t.dataset.t; App.refresh(); }
          else if (App.navigate) App.navigate(target);
          else location.hash = target;
        },
        semPick: t => {
          SFX.tap();
          this.semView = t.dataset.sem || 's1';
          App.refresh();
        },
        sparkGpa: t => {
          SFX.ring();
          triggerCelebrate(t, true);
        },
        pace: t => {
          SFX.tap();
          this.paceMode = t.dataset.mode || 'current';
          this.selectedPtId = null;
          App.refresh();
        },
        jumpPt: t => {
          if (selectTrajPt && t.dataset.ptId) selectTrajPt(t.dataset.ptId, true);
        },
        resetCampus: () => {
          this.campusOverride = '';
          this.rankCache = {};
          SFX.tap();
          App.refresh();
        },
        toggleSimView: () => { SFX.tap(); this.compareActual = !this.compareActual; App.refresh(); },
        clearAllOv: () => { SFX.tap(); this.compareActual = false; App.clearWhatIf(); App.refresh(); },
        ref: () => this.tierChart(),
        addCourse: () => this.courseModal(null, { presetMode: 'course' }),
        addCbe: () => this.courseModal(null, { presetMode: 'cbe' }),
        editCourse: t => this.courseModal(s.transcript.find(c => c.id === t.dataset.id)),
        toggleCbe: t => {
          const c = s.transcript.find(x => x.id === t.dataset.id);
          if (!c) return;
          c.cbe = !c.cbe;
          c.passfail = c.cbe ? true : (/^(?:P|PASS|S)$/i.test(c.rawS1 || '') || /^(?:P|PASS|S)$/i.test(c.rawS2 || ''));
          if (c.cbe && !c.earnedCredits) c.earnedCredits = (c.s1 != null && c.s2 != null) ? 1.0 : ((Number(c.credits) || 0.5) * 2);
          c.updatedAt = Date.now();
          SFX.good();
          save();
          UI.toast(c.cbe ? `${U.esc(c.name)} marked as CBE (credit earned, excluded from GPA).` : `${U.esc(c.name)} restored to graded GPA.`, 'success', 2800);
        },
        del: t => {
          const id = t.dataset.id;
          const idx = s.transcript.findIndex(c => c.id === id);
          if (idx < 0) return;
          const removed = { ...s.transcript[idx] };
          Store.markDeleted('transcript', id);
          const delTs = Number(Store.s.deletedIds?.transcript?.[id] || Date.now());
          s.transcript = s.transcript.filter(c => c.id !== id);
          SFX.tap();
          Store.saveNow();
          const row = t.closest('.tx-row');
          if (row) {
            const h = row.offsetHeight;
            if (h) { row.style.maxHeight = `${h}px`; row.style.overflow = 'hidden'; }
            row.style.transition = 'opacity 0.22s ease, transform 0.22s ease, max-height 0.24s ease, padding-top 0.24s ease, padding-bottom 0.24s ease';
            requestAnimationFrame(() => {
              row.style.opacity = '0';
              row.style.transform = 'translate3d(-12px, 0, 0)';
              row.style.maxHeight = '0px';
              row.style.paddingTop = '0px';
              row.style.paddingBottom = '0px';
            });
            setTimeout(() => { if (row.isConnected) App.refresh(); }, 230);
          } else {
            App.refresh();
          }
          UI.toast('Course removed', 'ok', {
            duration: 4200,
            undo: () => {
              if (Store.s.deletedIds?.transcript) delete Store.s.deletedIds.transcript[id];
              if (!Store.s.transcript.some(c => c.id === id)) {
                removed.updatedAt = Math.max(Date.now(), delTs + 1);
                Store.s.transcript.splice(Math.min(idx, Store.s.transcript.length), 0, removed);
              }
              SFX.good();
              Store.saveNow();
              App.refresh();
            },
          });
        },
        mailTeacher: (t, e) => {
          e.preventDefault(); e.stopPropagation();
          SFX.tap();
          emailTeacherModal(t.dataset.id, { q: Book.currentQuarter() });
        },
      },
      change: {
        t: t => { const c = s.transcript.find(x => x.id === t.dataset.id); c[t.dataset.k] = Number(t.value); c.tierSet = true; c.updatedAt = Date.now(); save(); },
        tb: t => { const c = s.transcript.find(x => x.id === t.dataset.id); c[t.dataset.k] = t.checked; if (t.dataset.k === 'dual') c.tierSet = true; c.updatedAt = Date.now(); save(); },
        incl: t => {
          s.settings.includeCurrent = t.checked;
          this.selectedPtId = null;
          Store.saveNow();
          const sw = t.closest('.switch');
          if (sw) sw.classList.add('is-squashing');
          clearTimeout(this._inclTimer);
          this._inclTimer = setTimeout(() => {
            if (sw?.isConnected) sw.classList.remove('is-squashing');
            App.refresh();
          }, 165);
        },
        setGrade: t => this.applyGradeOverride(Number(t.value)),
        setCampus: t => {
          this.campusOverride = t.value || '';
          this.rankCache = {};
          SFX.tap();
          App.refresh();
        },
        setCreditSub: t => {
          const list = t.dataset.kind === 'class' ? s.classes : s.transcript;
          const item = (list || []).find(x => x.id === t.dataset.id);
          if (!item) return;
          item.subject = t.value;
          item.subjectSet = true;
          item.creditAreaEdited = true;
          item.updatedAt = Date.now();
          SFX.good();
          save();
          UI.toast(`${U.esc(U.cleanClassName(item.name))} moved to ${U.esc(FISD.SUBJECTS[t.value] || t.value)}.`, 'success', 2400);
        },
      },
    });
  },
  cleanup() {
    clearTimeout(this._inclTimer);
    if (typeof location !== 'undefined' && !location.hash.startsWith('#/gpa')) {
      this.selectedPtId = null;
    }
  },

  courseModal(existing = null, { presetMode = null } = {}) {
    const s = Store.s, yr = s.profile.gradYear, isEdit = !!existing;
    let kind = presetMode || (existing?.cbe ? 'cbe' : existing?.passfail ? 'pf' : 'course');
    let mode = isEdit && !existing.qGrades ? 'semesters' : 'quarters';
    const qg = existing?.qGrades || {};
    const CBE_PRESETS = [
      { name: 'Spanish I', subject: 'lote', cr: 1.0 },
      { name: 'Spanish II', subject: 'lote', cr: 1.0 },
      { name: 'Spanish III', subject: 'lote', cr: 1.0 },
      { name: 'Algebra I', subject: 'math', cr: 1.0 },
      { name: 'Geometry', subject: 'math', cr: 1.0 },
      { name: 'Health', subject: 'health', cr: 0.5 },
      { name: 'World Geography', subject: 'social', cr: 1.0 },
      { name: 'IPC (Integrated Physics & Chem)', subject: 'science', cr: 1.0 },
    ];
    const initEarnedCr = existing?.earnedCredits ?? (existing?.fullYear === false ? 0.5 : 1.0);
    const m = UI.modal(`<h2>${isEdit ? 'Edit Course' : kind === 'cbe' ? 'Add CBE Credit' : 'Add Course to GPA'}</h2>
      <p class="muted small">Log prior courses, middle school HS credits, or Frisco ISD CBEs.</p>
      <div class="segmented sm full" style="margin:8px 0 12px">
        <button type="button" data-ck="course" class="${kind === 'course' ? 'active' : ''}">Regular Course</button>
        <button type="button" data-ck="cbe" class="${kind === 'cbe' ? 'active' : ''}">CBE (Exam)</button>
        <button type="button" data-ck="pf" class="${kind === 'pf' ? 'active' : ''}">Pass / Fail</button>
      </div>
      <form id="cf">
        <div id="ck-cbe-presets" ${kind !== 'cbe' ? 'hidden' : ''}>
          <small class="muted block" style="margin-bottom:6px">Popular Frisco ISD CBEs (tap to fill):</small>
          <div class="cbe-chips">${CBE_PRESETS.map((p, i) => `<button type="button" class="demo-chip cbe-chip" data-cbe-i="${i}">${U.esc(p.name)}</button>`).join('')}</div>
        </div>
        <label>Course Name<input name="name" id="c-name" list="catalog" autocomplete="off" value="${U.esc(existing?.name || '')}" placeholder="${kind === 'cbe' ? 'e.g. Spanish II, Algebra I, Health' : 'e.g. Algebra I Advanced'}" required/></label>
        <datalist id="catalog">${[...new Set([...(FISD.OFFICIAL_LIST || []).map(x => x.name), ...FISD.CATALOG.map(x => x.name)])].map(nm => `<option value="${U.esc(nm)}">`).join('')}</datalist>

        <div id="ck-cbe-fields" ${kind === 'course' ? 'hidden' : ''}>
          <div class="grid2">
            <label>Subject Area<select id="c-cbe-sub">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${(existing?.subject || 'lote') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
            <label>Credits Earned<select id="c-cbe-cr"><option value="1" ${initEarnedCr >= 1 ? 'selected' : ''}>1.0 cr (Full Year)</option><option value="0.5" ${initEarnedCr < 1 ? 'selected' : ''}>0.5 cr (Half Year)</option></select></label>
          </div>
          <div class="grid2">
            <label>Grade Taken<select id="c-cbe-lvl">${[[8, 'Middle School (HS Credit)'], [9, '9th Grade'], [10, '10th Grade'], [11, '11th Grade'], [12, '12th Grade']].map(([v, l]) => `<option value="${v}" ${(existing?.gradeLevel || 8) == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
            <label>Exam Score (optional)<input type="number" id="c-cbe-score" min="70" max="100" value="${existing?.s1 ?? ''}" placeholder="e.g. 92 or leave blank" inputmode="numeric"/></label>
          </div>
        </div>

        <div id="ck-reg-fields" ${kind !== 'course' ? 'hidden' : ''}>
          <div class="grid2">
            <label>Credit Area<select id="c-sub">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${(existing?.subject || 'elective') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
            <label>FISD Tier<select id="c-tier">${[1, 2, 3].map(t => `<option value="${t}" ${(existing?.tier || 1) == t ? 'selected' : ''}>${FISD.TIERS[t].name}</option>`).join('')}</select></label>
          </div>
          <div class="grid2">
            <label>Grade Level<select id="c-lvl">${[[8, 'Middle School (HS Credit)'], [9, '9th Grade'], [10, '10th Grade'], [11, '11th Grade'], [12, '12th Grade']].map(([v, l]) => `<option value="${v}" ${(existing?.gradeLevel || 9) == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
            <label>Credits<select id="c-cr"><option value="0.5" ${(existing?.credits || 0.5) < 1 ? 'selected' : ''}>1 cr/yr (standard)</option><option value="1" ${(existing?.credits || 0.5) >= 1 ? 'selected' : ''}>2 cr/yr (×2)</option></select></label>
          </div>
          <div class="segmented sm full" style="margin:6px 0 12px"><button type="button" data-cm="quarters" class="${mode === 'quarters' ? 'active' : ''}">Quarters</button><button type="button" data-cm="semesters" class="${mode === 'semesters' ? 'active' : ''}">Semesters</button></div>
          <div id="cm-quarters" ${mode !== 'quarters' ? 'hidden' : ''}>
            <div class="grid4">
              <label>Q1<input type="number" id="c-q1" min="0" max="105" value="${qg.q1 ?? ''}" placeholder="—" inputmode="numeric"/></label>
              <label>Q2<input type="number" id="c-q2" min="0" max="105" value="${qg.q2 ?? ''}" placeholder="—" inputmode="numeric"/></label>
              <label>Q3<input type="number" id="c-q3" min="0" max="105" value="${qg.q3 ?? ''}" placeholder="—" inputmode="numeric"/></label>
              <label>Q4<input type="number" id="c-q4" min="0" max="105" value="${qg.q4 ?? ''}" placeholder="—" inputmode="numeric"/></label>
            </div>
          </div>
          <div id="cm-semesters" ${mode !== 'semesters' ? 'hidden' : ''}>
            <div class="grid2">
              <label>Semester 1<input type="number" id="c-s1" min="0" max="105" value="${existing?.s1 ?? ''}" placeholder="94" inputmode="numeric"/></label>
              <label>Semester 2<input type="number" id="c-s2" min="0" max="105" value="${existing?.s2 ?? ''}" placeholder="96" inputmode="numeric"/></label>
            </div>
            <label>Transfer Letter Grade<select id="c-ltr"><option value="">Convert letter grade…</option>${Object.entries(FISD.LETTER_TO_NUM).map(([k, v]) => `<option value="${v}">${k} → ${v}</option>`).join('')}</select></label>
          </div>
          <details class="fold-inline" style="margin:10px 0"><summary class="small muted">Additional Options</summary>
            <div class="inset-list" style="margin-top:8px">
              <label class="list-row"><span class="grow">Dual Credit${yr >= 2030 ? ' (Tier III)' : ''}</span><span class="switch"><input type="checkbox" id="c-dual" ${existing?.dual ? 'checked' : ''}/><span></span></span></label>
              <label class="list-row"><div class="grow"><span>GPA Opt-Out</span><small class="muted block" id="c-opt-note">11th–12th grade in eligible Fine Arts/Athletics only (FISD Guide p. 33).</small></div><span class="switch"><input type="checkbox" id="c-opt" ${existing?.optOut ? 'checked' : ''}/><span></span></span></label>
            </div>
          </details>
        </div>

        <div class="preview-strip" id="c-prev"></div>
        <button class="btn btn-primary btn-lg btn-block" id="c-submit">${isEdit ? 'Save Changes' : kind === 'cbe' ? 'Add CBE Credit' : 'Add to GPA'}</button>
      </form>`, { wide: true });

    const $ = sel => m.querySelector(sel), valNum = sel => { const v = $(sel)?.value; return v === '' || v == null ? null : Number(v); };
    const computeSems = () => mode === 'quarters'
      ? { s1: GPA.avgQuarters(valNum('#c-q1'), valNum('#c-q2')), s2: GPA.avgQuarters(valNum('#c-q3'), valNum('#c-q4')) }
      : { s1: valNum('#c-s1') != null ? Math.round(valNum('#c-s1')) : null, s2: valNum('#c-s2') != null ? Math.round(valNum('#c-s2')) : null };
    const syncOptEligibility = () => {
      const lvl = Number($('#c-lvl').value);
      const guess = FISD.guessCourse($('#c-name').value);
      const sub = $('#c-sub').value;
      const eligible = lvl >= 11 && kind === 'course' && (guess.optOutEligible || sub === 'finearts' || sub === 'pe');
      const optEl = $('#c-opt');
      optEl.disabled = !eligible && !optEl.checked;
      if (!eligible && optEl.checked && !existing?.optOut) optEl.checked = false;
      $('#c-opt-note').textContent = eligible
        ? 'Eligible — excludes from weighted GPA only (limit 1 credit/year).'
        : 'Requires 11th–12th grade in an eligible Fine Arts or Athletics program (FISD Guide p. 33).';
    };
    const updatePreview = () => {
      syncOptEligibility();
      if (kind !== 'course') {
        const cr = Number($('#c-cbe-cr').value) || 1.0;
        const subName = FISD.SUBJECTS[$('#c-cbe-sub').value] || 'Elective';
        const sc = valNum('#c-cbe-score');
        $('#c-prev').innerHTML = `<div class="prev-row"><span class="good">✓ <b>+${cr.toFixed(1)} ${U.esc(subName)} credit</b></span><span>·</span><span class="muted">${kind === 'cbe' ? 'CBE' : 'Pass/Fail'} excluded from FISD GPA${sc != null ? ` (Exam: ${sc})` : ''}</span></div>`;
        return;
      }
      const { s1, s2 } = computeSems();
      const draft = { tier: Number($('#c-tier').value), dual: $('#c-dual').checked, credits: Number($('#c-cr').value), passfail: false, optOut: $('#c-opt').checked, s1, s2 };
      if (s1 == null && s2 == null) { $('#c-prev').innerHTML = '<span class="muted small">Enter grades to preview your GPA impact.</span>'; return; }
      const before = App.gpaNow().weighted, base = [...(s.settings.includeCurrent ? App.currentAsCourses({ useWhatIf: App.hasAnyWhatIf() }) : []), ...App.completedCourses().filter(x => x.id !== existing?.id)];
      const after = GPA.calc([...base, draft], yr).weighted, diff = before != null && after != null ? after - before : null;
      $('#c-prev').innerHTML = `<div class="prev-row">${s1 != null ? `<span>Sem 1: <b>${s1}</b></span>` : ''}${s2 != null ? `<span>Sem 2: <b>${s2}</b></span>` : ''}${after != null ? `<span class="prev-gpa">GPA <b>${U.fix(after, 3)}</b>${diff != null ? ` <small class="${diff >= 0 ? 'good' : 'danger'}">(${diff >= 0 ? '+' : ''}${U.fix(diff, 3)})</small>` : ''}</span>` : ''}</div>`;
    };
    const syncKindUi = () => {
      m.querySelectorAll('[data-ck]').forEach(x => x.classList.toggle('active', x.dataset.ck === kind));
      $('#ck-cbe-presets').hidden = kind !== 'cbe';
      $('#ck-cbe-fields').hidden = kind === 'course';
      $('#ck-reg-fields').hidden = kind !== 'course';
      $('#c-submit').textContent = isEdit ? 'Save Changes' : kind === 'cbe' ? 'Add CBE Credit' : kind === 'pf' ? 'Add Pass/Fail Credit' : 'Add to GPA';
      $('#c-name').placeholder = kind === 'cbe' ? 'e.g. Spanish II, Algebra I, Health' : 'e.g. Algebra I Advanced';
      updatePreview();
    };
    m.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => { kind = b.dataset.ck; SFX.tap(); syncKindUi(); });
    m.querySelectorAll('[data-cbe-i]').forEach(b => b.onclick = () => {
      const p = CBE_PRESETS[Number(b.dataset.cbeI)];
      if (!p) return;
      SFX.tap();
      $('#c-name').value = p.name;
      $('#c-cbe-sub').value = p.subject;
      $('#c-cbe-cr').value = String(p.cr);
      m.querySelectorAll('[data-cbe-i]').forEach(x => x.classList.toggle('active', x === b));
      updatePreview();
    });
    m.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { mode = b.dataset.cm; SFX.tap(); m.querySelectorAll('[data-cm]').forEach(x => x.classList.toggle('active', x === b)); $('#cm-quarters').hidden = mode !== 'quarters'; $('#cm-semesters').hidden = mode !== 'semesters'; updatePreview(); });
    let subTouched = isEdit, tierTouched = isEdit, dualTouched = isEdit;
    $('#c-sub').addEventListener('change', () => { subTouched = true; updatePreview(); });
    $('#c-cbe-sub').addEventListener('change', () => { subTouched = true; updatePreview(); });
    $('#c-tier').addEventListener('change', () => { tierTouched = true; updatePreview(); });
    $('#c-dual').addEventListener('change', () => { dualTouched = true; updatePreview(); });
    const applyAutoGuess = () => {
      if ($('#c-name').value.trim().length >= 2) {
        const g = FISD.guessCourse($('#c-name').value);
        if (!tierTouched) $('#c-tier').value = g.tier;
        if (!subTouched || $('#c-sub').value === 'elective') $('#c-sub').value = g.subject;
        if (!subTouched) $('#c-cbe-sub').value = g.subject;
        if (!dualTouched) $('#c-dual').checked = g.dual;
        $('#c-cr').value = g.credits || 0.5;
        if (g.totalCredits === 0.5) $('#c-cbe-cr').value = '0.5';
      }
      updatePreview();
    };
    $('#c-name').oninput = applyAutoGuess;
    $('#c-name').onchange = applyAutoGuess;
    $('#c-ltr').onchange = e => { if (!e.target.value) return; if (!$('#c-s1').value) $('#c-s1').value = e.target.value; else $('#c-s2').value = e.target.value; e.target.value = ''; updatePreview(); };
    m.querySelectorAll('input,select').forEach(el => el.addEventListener('input', updatePreview));
    syncKindUi();

    $('#cf').onsubmit = e => {
      e.preventDefault(); const name = $('#c-name').value.trim(); if (!name) return;
      const guess = FISD.guessCourse(name);
      if (kind !== 'course') {
        const earnedCr = Number($('#c-cbe-cr').value) || 1.0;
        const lvl = Number($('#c-cbe-lvl').value) || 8;
        const rawSub = $('#c-cbe-sub').value || 'elective';
        const sub = (!subTouched && guess?.subject && guess.subject !== 'elective') ? guess.subject : rawSub;
        const score = valNum('#c-cbe-score');
        const fullYear = earnedCr >= 1;
        const obj = {
          id: existing?.id || U.uid(),
          source: 'manual',
          name,
          tier: 1,
          tierSet: true,
          dual: false,
          subject: sub,
          subjectSet: subTouched,
          creditAreaEdited: subTouched,
          credits: 0.5,
          earnedCredits: earnedCr,
          fullYear,
          gradeLevel: lvl,
          year: kind === 'cbe' ? 'CBE (Credit by Exam)' : (lvl === 8 ? 'Middle School (HS Credit)' : `${lvl}th Grade`),
          s1: score,
          s2: fullYear ? score : null,
          qGrades: null,
          cbe: kind === 'cbe',
          passfail: true,
          optOut: false,
          status: 'completed',
          updatedAt: Date.now(),
        };
        if (isEdit) Object.assign(existing, obj); else s.transcript.push(obj);
        SFX.ring(); triggerCelebrate(null, true); Store.saveNow(); UI.close();
        if (location.hash === '#/gpa/courses') App.refresh(); else if (App.navigate) App.navigate('#/gpa/courses'); else location.hash = '#/gpa/courses';
        UI.toast(`${U.esc(name)} (+${earnedCr.toFixed(1)} ${U.esc(FISD.SUBJECTS[sub] || 'cr')}) saved — excluded from GPA!`, 'success', 3200);
        return;
      }
      const { s1, s2 } = computeSems(); if (s1 == null && s2 == null) return UI.toast('Enter at least one grade.', 'error');
      const lvl = Number($('#c-lvl').value);
      const regSub = (!subTouched && guess?.subject && guess.subject !== 'elective') ? guess.subject : $('#c-sub').value;
      const regTier = (!tierTouched && guess?.tier) ? guess.tier : Number($('#c-tier').value);
      const obj = { id: existing?.id || U.uid(), source: 'manual', name, tier: regTier, tierSet: true, dual: $('#c-dual').checked, subject: regSub, subjectSet: subTouched, creditAreaEdited: subTouched, optOutEligible: guess.optOutEligible || regSub === 'finearts' || regSub === 'pe', credits: Number($('#c-cr').value), totalCredits: guess.totalCredits || (Number($('#c-cr').value) >= 1 ? 2 : 1), gradeLevel: lvl, year: lvl === 8 ? 'Middle School (HS Credit)' : `${lvl}th Grade`, s1, s2, qGrades: mode === 'quarters' ? { q1: valNum('#c-q1'), q2: valNum('#c-q2'), q3: valNum('#c-q3'), q4: valNum('#c-q4') } : null, cbe: false, passfail: false, optOut: $('#c-opt').checked, status: 'completed', updatedAt: Date.now() };
      if (isEdit) Object.assign(existing, obj); else s.transcript.push(obj);
      SFX.good(); triggerCelebrate(null, (s1 != null && s1 >= 90) || (s2 != null && s2 >= 90)); Store.saveNow(); UI.close();
      if (location.hash === '#/gpa/courses') App.refresh(); else location.hash = '#/gpa/courses';
      UI.toast(`${U.esc(name)} saved to your GPA.`, 'success');
    };
  },

  tierChart() {
    const rows = []; for (let g = 100; g >= 70; g--) rows.push(`<tr><td>${g}</td><td>${GPA.weightedPoints(g, 3)}</td><td>${GPA.weightedPoints(g, 2)}</td><td>${GPA.weightedPoints(g, 1)}</td><td>${GPA.unweightedPoints(g)}.0</td></tr>`);
    UI.modal(`<h2>FISD Course Grade Weights</h2><p class="muted small">2026–27 / 2027–28 Academic Guide, pp. 35–37. Below 70 earns 0 points.</p>
      <div class="tier-list">${[3, 2, 1].map(t => `<div>${tierTag(t)}<small class="muted">${FISD.TIERS[t].desc}</small></div>`).join('')}</div>
      <p class="tiny muted">PLTW Intro to Engineering Design (IED) and Principles of Engineering (POE) are Tier I; upper-level PLTW (DE, AE, CEA, EDD) are Tier II. Dual credit becomes Tier III starting with the Class of 2030.</p>
      <div class="table-wrap tall"><table class="table center"><thead><tr><th>Grade</th><th>Tier III</th><th>Tier II</th><th>Tier I</th><th>4.0</th></tr></thead><tbody>${rows.join('')}<tr><td>&lt;70</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></tbody></table></div>`, { wide: true });
  },
};
