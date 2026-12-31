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

function fmtGradeMark(val) {
  const F = fisdRef();
  if (typeof F.formatGradeMark === 'function') return F.formatGradeMark(val);
  if (val == null || val === '' || val === '—') return { display: '—', tone: 'neutral', numeric: null, gradeClass: 'g-none' };
  const num = Number(val);
  if (!isNaN(num) && String(val).trim() !== '') {
    const tone = num >= 90 ? 'great' : num >= 80 ? 'good' : num >= 70 ? 'warn' : 'bad';
    return { display: U.fix(num, 1), tone, numeric: num, gradeClass: U.gradeClass(num) };
  }
  const s = String(val).trim().toUpperCase();
  if (/^(E|M|4|A\+|A|A-|P)$/.test(s)) return { display: s, tone: 'great', numeric: null, gradeClass: 'g-a' };
  if (/^(S|3|B\+|B|B-)$/.test(s)) return { display: s, tone: 'good', numeric: null, gradeClass: 'g-b' };
  if (/^(N|D|2|C\+|C|C-)$/.test(s)) return { display: s, tone: 'warn', numeric: null, gradeClass: 'g-c' };
  if (/^(U|1|F)$/.test(s)) return { display: s, tone: 'bad', numeric: null, gradeClass: 'g-f' };
  return { display: s, tone: 'neutral', numeric: null, gradeClass: 'g-none' };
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
  return fmtGradeMark(classQuarterRaw(c, q, ov));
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
  const m = fmtGradeMark(g);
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
  const cleanTo = String(to || '').trim();
  const su = encodeURIComponent(subject || '');
  const bo = encodeURIComponent(body || '');
  const toEnc = encodeURIComponent(cleanTo);
  return {
    mailto: `mailto:${encodeURI(cleanTo)}?subject=${su}&body=${bo}`,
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
const HOME_SECTIONS = {
  hero: { label: 'Daily Summary & Rings', desc: 'Big number spotlight, seasonal badge & Activity Rings', icon: 'home', tone: 'blue' },
  absences: { label: 'Unreported Absences', desc: '3-day FISD absence alerts when present', icon: 'alert', tone: 'red', autoHide: true },
  metrics: { label: 'Key Stats & Goals', desc: 'GPA or Average, Credits & Service', icon: 'gpa', tone: 'green' },
  missing: { label: 'Missing in Canvas', desc: 'Overdue Canvas assignments when present', icon: 'alert', tone: 'orange', autoHide: true },
  classes: { label: 'Classes', desc: 'Current quarter schedule, grades & teacher email', icon: 'grades', tone: 'indigo' },
  upcoming: { label: 'Up Next', desc: 'Next 7 days of Canvas, HAC & personal reminders', icon: 'calendar', tone: 'purple' },
  announcements: { label: 'Announcements', desc: 'Recent Canvas announcements when present', icon: 'bell', tone: 'pink', autoHide: true },
};

Views.home = {
  editing: false,
  cleanup() {
    if (typeof location !== 'undefined') {
      const id = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
      const knownOther = ['grades', 'classes', 'gpa', 'progress', 'study', 'calendar', 'service', 'badges', 'activities', 'account', 'planner', 'grad', 'college', 'resources', 'roadmap', 'me', 'focus'].includes(id);
      if (!knownOther) return;
    }
    this.editing = false;
  },
  getLayout(s = Store.s) {
    const raw = s?.settings?.homeLayout;
    const seen = new Set(), order = [];
    if (Array.isArray(raw?.order)) {
      for (const k of raw.order) if (HOME_SECTIONS[k] && !seen.has(k)) { seen.add(k); order.push(k); }
    }
    for (const k of HOME_DEFAULT_ORDER) if (!seen.has(k)) { seen.add(k); order.push(k); }
    const hidden = {};
    if (raw?.hidden && typeof raw.hidden === 'object') {
      for (const [k, v] of Object.entries(raw.hidden)) if (HOME_SECTIONS[k] && v) hidden[k] = true;
    }
    return { order, hidden };
  },
  saveLayout(layout) {
    const s = Store.s;
    s.settings ||= {};
    const hidden = {};
    for (const [k, v] of Object.entries(layout.hidden || {})) if (HOME_SECTIONS[k] && v) hidden[k] = true;
    s.settings.homeLayout = { order: [...layout.order], hidden };
    Store.saveNow();
  },
  render() {
    const s = Store.s, h = new Date().getHours(), cq = Book.currentQuarter();
    const level = getSchoolLevel(s);
    const nowD = new Date(), md = `${nowD.getMonth() + 1}-${nowD.getDate()}`, dow = nowD.getDay();
    const greet = md === '12-31' ? 'Happy New Year’s Eve' : md === '1-1' ? 'Happy New Year' : (dow === 5 && h >= 12) ? 'Happy Friday' : h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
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
    let heroVal = '—', heroDec = 0, heroCountAttr = '', heroSub = '', heroHref = '#/gpa';
    if (level === 'high') {
      heroVal = U.fix(gpa.weighted, 3);
      if (gpa.weighted != null) { heroCountAttr = `data-count="${gpa.weighted}" data-dec="3"`; }
      heroSub = simActive ? 'Weighted GPA · What-If' : 'FISD Weighted GPA (6.0)';
      heroHref = '#/gpa';
    } else if (level === 'middle') {
      heroVal = overallAvg != null ? `${U.fix(overallAvg, 1)}%` : (gradedCount ? `${greatCount}/${gradedCount}` : '—');
      if (overallAvg != null) { heroCountAttr = `data-count="${overallAvg}" data-dec="1" data-suffix="%"`; }
      heroSub = overallAvg != null ? `Overall Average · ${greatCount}/${gradedCount} A's` : 'Quarter Progress';
      heroHref = '#/gpa';
    } else {
      if (overallAvg != null) {
        heroVal = `${Math.round(overallAvg)}%`;
        heroCountAttr = `data-count="${Math.round(overallAvg)}" data-dec="0" data-suffix="%"`;
        heroSub = `${greatCount}/${gradedCount} Excelling!`;
      } else if (gradedCount) {
        const topMark = greatCount >= Math.ceil(gradedCount * 0.6) ? 'E' : 'S';
        heroVal = topMark;
        heroSub = `${greatCount}/${gradedCount} Excelling Marks`;
      } else {
        heroVal = `Lvl ${xpInfo.level}`;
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
    let heroDelta = '';
    if (level === 'high' && s.settings.includeCurrent && !simActive) {
      const prevW = App.gpaNow({ includeCurrent: false, useWhatIf: false }).weighted;
      if (prevW != null && gpa.weighted != null) {
        const d = gpa.weighted - prevW;
        if (Math.abs(d) >= 0.005) heroDelta = `<span class="delta-chip ${d > 0 ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${U.fix(Math.abs(d), 3)}</span>`;
      }
    }
    const seasonEdge = window.Theme?.edgeHtml?.() || '';
    const weekCard = `<a class="metric card" href="#/calendar"><div class="m-top">${UI.appIcon('calendar', 'orange', 'sm')}<span class="m-label">This Week</span></div><b class="m-val big-num-sm">${upcoming.length}</b><span class="m-sub">${dueSoonCount ? `${dueSoonCount} due by tomorrow` : upcoming.length ? 'Nothing due tomorrow' : 'Nothing due'}</span></a>`;

    const widgets = {
      hero: () => `<div class="card hero-apple hero-living hero-flare">${seasonEdge}${UI.heroStars()}
        <div class="hero-copy">
          <p class="subhead" style="margin:0">${U.esc(campusTitle)}${gradeLbl ? ` · ${U.esc(gradeLbl)}` : ''}</p>
          <h2>${level === 'elementary' ? `Hi ${U.esc(s.profile.firstName || 'there')}!` : `${greet}, ${U.esc(s.profile.firstName || 'there')}.`}</h2>
          <a class="hero-metric" href="${heroHref}">
            <b class="big-num" ${heroCountAttr}>${U.esc(heroVal)}</b>
            <span class="hero-metric-meta">${heroDelta}<span>${U.esc(heroSub)}${heroDelta ? ' · vs. last year' : ''}</span></span>
          </a>
          <p class="hero-summary">${U.esc(heroSummary)}</p>
          <div class="ring-legend">
            <span><i style="background:var(--ring-study)"></i>Study <b>${rings.study.label}</b></span>
            <span><i style="background:var(--ring-goals)"></i>Standing <b>${gradedCount ? `${greatCount}/${gradedCount} ${level === 'elementary' ? 'Great' : 'A’s'}` : rings.standing.label}</b></span>
            <span><i style="background:var(--ring-move)"></i>Streak <b>${xpInfo.streak}-day</b></span>
          </div>
          <div class="hero-actions">
            ${due || fresh ? `<a class="btn btn-primary" href="#/study/smart/all">${due ? `Review ${due} Card${due > 1 ? 's' : ''}` : 'Start Studying'}</a>` : `<a class="btn btn-primary" href="#/study">New Study Pack</a>`}
            <a class="btn btn-secondary" href="#/service">${U.esc(serviceCta)}</a>
          </div>
        </div>
        <div class="hero-rings">${UI.activityRings(rings.study.pct, rings.standing.pct, rings.move.pct, 134)}</div>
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
        return `<div class="metrics-4 apple-metrics">
          ${weekCard}
          <a class="metric card" href="#/gpa"><div class="m-top">${UI.appIcon('grades', 'green', 'sm')}<span class="m-label">Unweighted</span></div><b class="m-val big-num-sm" ${gpa.unweighted != null ? `data-count="${gpa.unweighted}" data-dec="3"` : ''}>${U.fix(gpa.unweighted, 3)}</b><span class="m-sub">4.0 Scale</span></a>
          <a class="metric card" href="#/gpa/credits"><div class="m-top">${UI.appIcon('study', 'teal', 'sm')}<span class="m-label">Credits</span></div><b class="m-val big-num-sm">${U.fix(creds.total.earned, 1)}<small>/26</small></b><span class="m-sub">+${U.fix(creds.total.prog, 1)} active</span></a>
          <a class="metric card" href="#/service"><div class="m-top">${UI.appIcon('service', 'pink', 'sm')}<span class="m-label">Service</span></div><b class="m-val big-num-sm">${U.fix(hrs, hrs % 1 ? 1 : 0)}<small>/100h</small></b><span class="m-sub">${hrs >= 100 ? 'Cord earned! 🎉' : `${U.fix(Math.max(0, 100 - hrs), 0)}h to Cord`}</span></a>
        </div>`;
      },

      missing: () => `<div class="card alert-card">
        <div class="card-head"><h3>${Ico.alert()} Missing in Canvas <span class="tag tag-bad">${missing.length}</span></h3></div>
        <div class="inset-list">${missing.slice(0, 4).map(m => `<a class="list-row" href="${U.esc(m.url || '#')}" target="_blank" rel="noopener"><div class="grow"><b class="block ellipsis">${U.esc(m.title)}</b><small class="muted">${U.esc(m.course)}${m.due ? ` · Due ${U.fmtDate(m.due)}` : ''}</small></div>${Ico.ext()}</a>`).join('')}</div>
      </div>`,

      classes: () => `<div class="card">
        <div class="card-head"><h3>${level === 'elementary' ? 'My Classes' : 'Classes'} <span class="muted small">${cq.toUpperCase()}</span></h3><a href="#/grades" class="text-link">See All</a></div>
        ${s.classes.length ? `<div class="inset-list">${s.classes.map(c => {
          const ov = App.getWhatIf(`${c.id}:${cq}`), hasOv = Book.hasOverlay(ov);
          const rawM = classQuarterRaw(c, cq, ov), mk = fmtGradeMark(rawM);
          const d = !hasOv ? Book.visibleDelta(c, cq) : null, cname = U.cleanClassName(c.name);
          const hsTag = level === 'middle' && isHsCreditCourse(c) ? ' <span class="tag tag-blue">HS Credit</span>' : '';
          return `<a class="list-row" href="#/grades/${c.id}">
          <span class="period-dot ${c.isWaiver ? 'g-none' : mk.gradeClass}">${c.period ?? '·'}</span><div class="grow"><b class="ellipsis block">${U.esc(cname)}${hsTag}</b><small class="muted ellipsis block">${c.isWaiver ? 'District waiver' : U.esc(c.teacher || `Period ${c.period ?? '—'}`)}</small></div>
          <div class="row-grade row gap">${hasOv ? '<span class="tag tag-warn">Sim</span>' : deltaPill(d?.delta, d?.label || '')}${gradePill(rawM)}</div>
          <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(c.teacher || cname)} teacher" title="Email teacher">${Ico.mail()}</button>
          ${Ico.chev()}</a>`;
        }).join('')}</div>`
        : UI.empty('', 'No classes synced', 'Tap Sync to pull your schedule from HAC.')}
      </div>`,

      upcoming: () => `<div class="card">
        <div class="card-head"><h3>Up Next${dueSoonCount ? ` <span class="tag tag-warn">${dueSoonCount} soon</span>` : ''}</h3><a href="#/calendar" class="text-link">Calendar</a></div>
        ${upcoming.length ? `<div class="inset-list">${upcoming.slice(0, 5).map(it => {
          const urgent = it.due === today ? '<span class="tag tag-bad">Today</span>' : it.due === tmrw ? '<span class="tag tag-warn">Tomorrow</span>' : `<span class="tag">${it.kind}</span>`;
          return it.checkable
            ? `<div class="list-row"><button class="check-circle" data-a="checkEv" data-id="${it.id}" aria-label="Complete ${U.esc(it.title)}"></button><div class="grow"><b class="ellipsis block">${U.esc(it.title)}</b><small class="muted">${U.esc(it.sub)} · ${U.relDay(it.due)}</small></div>${urgent}</div>`
            : `<a class="list-row" href="${U.esc(it.url || it.href || '#/calendar')}" ${it.url ? 'target="_blank" rel="noopener"' : ''}><div class="grow"><b class="ellipsis block">${U.esc(it.title)}</b><small class="muted">${U.esc(it.sub)} · ${U.relDay(it.due)}</small></div>${urgent}${it.url ? Ico.ext() : Ico.chev()}</a>`;
        }).join('')}</div>
          ${!s.canvas.connected ? '<p class="tiny muted" style="margin-top:10px"><a class="text-link tiny" href="#/account">Connect Canvas ›</a> to sync due dates.</p>' : ''}`
        : (!s.canvas.connected
          ? `<div class="inset-list"><a class="list-row" href="#/account">${UI.appIcon('calendar', 'orange', 'sm')}<div class="grow"><b class="block">No local reminders</b><small class="muted block">Connect Canvas to check assignments</small></div>${Ico.chev()}</a></div>`
          : `<p class="muted small">Clear for the next 7 days — enjoy the breathing room! ✨</p>`)}
      </div>`,

      announcements: () => `<div class="card"><div class="card-head"><h3>Announcements</h3></div>
        <div class="inset-list">${anns.slice(0, 3).map(a => `<a class="list-row" href="${U.esc(a.url || '#')}" target="_blank" rel="noopener"><div class="grow"><b class="ellipsis block">${U.esc(a.title)}</b><small class="muted block">${U.esc(a.course)}${a.date ? ` · ${U.fmtDate(a.date)}` : ''}</small>${a.message ? `<p class="ann-body">${U.esc(a.message)}</p>` : ''}</div>${Ico.ext()}</a>`).join('')}</div>
      </div>`,
    };

    if (this.editing) {
      return `
      <div class="card home-cust-bar is-editing row-between wrap-row" style="padding:12px 16px">
        <div class="row gap grow" style="min-width:190px">
          <span class="ios-ico ios-blue sm" aria-hidden="true">${penIco}</span>
          <div class="grow">
            <b class="block" style="font-size:14.5px">Editing Today</b>
            <small class="muted block ellipsis">Reorder or hide widgets — saves automatically</small>
          </div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-sm btn-secondary" data-a="resetHome">Reset Default</button>
          <button type="button" class="btn btn-sm btn-primary" data-a="editHome">Done</button>
        </div>
      </div>
      ${layout.order.map((k, idx) => {
        const meta = HOME_SECTIONS[k];
        const isHidden = !!layout.hidden[k];
        const isEmpty = !hasContent[k];
        return `<div class="card widget-edit-card ${isHidden ? 'is-hidden' : ''}" data-widget="${k}" style="${isHidden ? 'opacity:0.68' : ''}">
          <div class="row-between wrap-row" style="${!isHidden && !isEmpty ? 'margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--sep)' : ''}">
            <div class="row gap grow" style="min-width:180px">
              ${UI.appIcon(meta.icon, meta.tone, 'sm')}
              <div class="grow">
                <div class="row gap">
                  <b class="ellipsis">${U.esc(meta.label)}</b>
                  ${isHidden ? '<span class="tag">Hidden</span>' : isEmpty ? '<span class="tag">Empty · Auto-hidden</span>' : ''}
                </div>
                <small class="muted block ellipsis">${U.esc(meta.desc)}</small>
              </div>
            </div>
            <div class="row gap">
              <button type="button" class="icon-btn sm" data-a="moveHome" data-k="${k}" data-dir="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Move ${U.esc(meta.label)} up" title="Move up">↑</button>
              <button type="button" class="icon-btn sm" data-a="moveHome" data-k="${k}" data-dir="1" ${idx === layout.order.length - 1 ? 'disabled' : ''} aria-label="Move ${U.esc(meta.label)} down" title="Move down">↓</button>
              <label class="switch" aria-label="Toggle ${U.esc(meta.label)}">
                <input type="checkbox" data-a="toggleHome" data-k="${k}" ${!isHidden ? 'checked' : ''}/><span></span>
              </label>
            </div>
          </div>
          ${!isHidden && !isEmpty ? `<div class="widget-edit-body">${widgets[k]()}</div>` : ''}
        </div>`;
      }).join('')}`;
    }

    const visibleKeys = layout.order.filter(k => !layout.hidden[k] && hasContent[k]);
    const blocks = [];
    for (let i = 0; i < visibleKeys.length; i++) {
      const k = visibleKeys[i], nxt = visibleKeys[i + 1], nxt2 = visibleKeys[i + 2];
      if (k === 'classes' && nxt === 'upcoming') {
        if (nxt2 === 'announcements') {
          blocks.push(`<div class="grid-home">${widgets.classes()}<div class="stack">${widgets.upcoming()}${widgets.announcements()}</div></div>`);
          i += 2;
        } else {
          blocks.push(`<div class="grid-home">${widgets.classes()}${widgets.upcoming()}</div>`);
          i += 1;
        }
      } else if (k === 'upcoming' && nxt === 'classes') {
        blocks.push(`<div class="grid-home">${widgets.upcoming()}${widgets.classes()}</div>`);
        i += 1;
      } else {
        blocks.push(widgets[k]());
      }
    }

    const topBar = `<div class="home-cust-bar row-between">
      ${layout.hidden.hero ? `<span class="muted small ellipsis">${U.esc(campusTitle)}${gradeLbl ? ` · ${U.esc(gradeLbl)}` : ''}${breakChip ? ` · ${U.esc(breakChip)}` : ''}</span>` : '<span class="grow"></span>'}
      <button type="button" class="pill-btn home-edit-btn" data-a="editHome" aria-label="Customize Today">${penIco}<span>Customize</span></button>
    </div>`;

    return `${topBar}
    ${blocks.length ? blocks.join('\n') : `<div class="card">${UI.empty('', 'All Today widgets hidden', 'Tap Customize to turn sections back on or reset your layout.', `<button type="button" class="btn btn-primary" data-a="editHome">${penIco} Customize Today</button>`)}</div>`}`;
  },
  bind(root) {
    UI.delegate(root, {
      click: {
        checkEv: t => {
          const e = Store.s.events.find(x => x.id === t.dataset.id);
          if (e) {
            e.done = true; e.updatedAt = Date.now();
            SFX.good(); Game.logCheck(); Game.addXP?.(10);
            triggerCelebrate(t, true);
            UI.toast('Nice! +10 XP ✨', 'success', 2200);
            Store.saveNow(); App.refresh();
          }
        },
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
          const layout = this.getLayout();
          const i = layout.order.indexOf(k), j = i + dir;
          if (i < 0 || j < 0 || j >= layout.order.length) return;
          [layout.order[i], layout.order[j]] = [layout.order[j], layout.order[i]];
          SFX.tap();
          this.saveLayout(layout);
          App.refresh();
        },
        resetHome: () => {
          SFX.good();
          this.saveLayout({ order: [...HOME_DEFAULT_ORDER], hidden: {} });
          UI.toast('Today layout reset to default.', 'info');
          App.refresh();
        },
      },
      change: {
        toggleHome: t => {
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
  q: null, tab: 'asg', whatIf: false,
  emailTeacherModal, suggestTeacherEmail, buildTeacherEmailDraft, EMAIL_TEMPLATES,
  key(c, q) { return `${c.id}:${q}`; },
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

    return `
    <div class="grades-top">
      <div class="segmented" role="tablist">${Book.QUARTERS.map(x => `<button role="tab" data-a="q" data-q="${x.key}" class="${x.key === q ? 'active' : ''}" ${have(x.key) || x.key === cq ? '' : 'disabled'}>${x.name}</button>`).join('')}</div>
      <div class="grades-summary">
        ${gradedCount ? `<span class="muted small">${greatCount}/${gradedCount} ${level === 'elementary' ? 'Excelling' : 'A’s'}</span><span class="muted small">·</span>` : ''}
        ${overallAvg != null
          ? `<span class="muted small">Avg</span><b class="grades-avg big-num-sm ${U.gradeClass(overallAvg)}" data-count="${overallAvg}" data-dec="1">${U.fix(overallAvg, 1)}</b>`
          : `<b class="grades-avg big-num-sm ${greatCount ? 'g-a' : 'g-none'}">${gradedCount ? `${greatCount}/${gradedCount}` : '—'}</b>`}
      </div>
    </div>
    ${hasAnySim ? `<div class="whatif-gpa-banner">
      <div class="grow"><b>What-If Active</b><small class="muted block">${level === 'high' ? 'Reflected live in your What-If GPA.' : 'Exploring hypothetical scores — nothing real changes.'}</small></div>
      <div class="btn-row">${level === 'high' ? '<a class="btn btn-sm btn-primary" href="#/gpa">What-If GPA</a>' : ''}<button type="button" class="btn btn-sm btn-secondary" data-a="clearAllOv">Reset</button></div>
    </div>` : ''}
    ${s.classes.length ? `<div class="card grade-sheet"><div class="inset-list">${s.classes.map(c => {
      const ov = App.getWhatIf(this.key(c, q)), hasOv = Book.hasOverlay(ov);
      const rawM = classQuarterRaw(c, q, ov), mk = fmtGradeMark(rawM);
      const n = Book.qData(c, q)?.assignments?.length || 0;
      const d = !hasOv ? Book.visibleDelta(c, q) : null;
      const barCol = c.isWaiver ? 'var(--sep-strong)' : toneColor(mk.tone);
      const cname = U.cleanClassName(c.name);
      const meta = c.isWaiver ? 'District waiver · 0 cr' : [c.teacher, n ? `${n} graded` : (mk.numeric == null && mk.display !== '—' ? 'Standards mark' : '')].filter(Boolean).join(' · ');
      const showTier = level === 'high' && !c.isWaiver && c.tier > 1;
      const showHsChip = level === 'middle' && isHsCreditCourse(c);
      return `<a class="list-row grade-row" href="#/grades/${c.id}/${q}">
        <span class="period-dot lg ${c.isWaiver ? 'g-none' : mk.gradeClass}">${c.period ?? '·'}</span>
        <div class="grow">
          <div class="grade-row-top">
            <b class="ellipsis">${U.esc(cname)}</b>
            ${showTier ? `<span class="tier-mini t${c.tier}">${c.tier === 3 ? 'T3' : 'T2'}</span>` : ''}
            ${showHsChip ? '<span class="tag tag-blue">HS Credit</span>' : ''}
          </div>
          <small class="muted ellipsis block">${U.esc(meta || 'Active class')}</small>
          <div class="grade-meter"><i style="width:${toneMeterPct(mk)}%;background:${barCol}"></i></div>
        </div>
        <div class="grade-row-right">
          ${hasOv ? '<span class="tag tag-warn">Sim</span>' : deltaPill(d?.delta, d?.label || '')}
          <span class="stock-pill lg ${c.isWaiver ? 'g-none' : mk.gradeClass}">${U.esc(mk.display)}</span>
          <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" data-q="${q}" aria-label="Email ${U.esc(c.teacher || cname)} teacher" title="Email teacher">${Ico.mail()}</button>
        </div>
        ${Ico.chev()}
      </a>`; }).join('')}</div></div>`
    : `<div class="card">${UI.empty('', 'No classes found', 'Tap Sync to pull your schedule from HAC.', '<button class="btn btn-primary" data-a="sync">Sync Now</button>')}</div>`}`;
  },

  detail(id, qParam) {
    const s = Store.s, level = getSchoolLevel(s), c = s.classes.find(x => x.id === id);
    if (!c) return UI.empty('', 'Class not found', '', '<a class="btn btn-primary" href="#/grades">Back to Classes</a>');
    const cq = Book.currentQuarter(), q = qParam || cq, ov = App.getWhatIf(this.key(c, q));
    const hasOv = Book.hasOverlay(ov);
    const tab = ['asg', 'cfg'].includes(this.tab) ? this.tab : 'asg';
    const data = Book.withOverlay(Book.qData(c, q), ov), { breakdown } = Book.average(data);
    const shownRaw = classQuarterRaw(c, q, ov), realRaw = classQuarterRaw(c, q);
    const shownMk = fmtGradeMark(shownRaw), realMk = fmtGradeMark(realRaw);
    const shown = shownMk.numeric, real = realMk.numeric;
    const tier = GPA.effectiveTier(c, s.profile.gradYear);
    const b1 = Book.semesterBreakdown(c, 's1', App.whatIfMap), b2 = Book.semesterBreakdown(c, 's2', App.whatIfMap);
    const anyClassSim = b1.simulated || b2.simulated;
    const list = data.assignments.map((a, i) => ({ ...a, i })).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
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
    const secondTabLbl = level === 'elementary' ? 'Quarter Progress' : level === 'middle' ? 'Quarters & Credit' : `Quarters & GPA${anyClassSim ? ' · What-If' : ''}`;

    // Next-milestone motivation hook in What-If!
    let whatIfMilestone = '';
    if (this.whatIf && shown != null) {
      if (shown < 90) whatIfMilestone = `<span class="tag tag-blue">${U.fix(90 - shown, 1)} pts to an A (90.0)</span>`;
      else if (hasOv && (real == null || real < 90)) whatIfMilestone = `<span class="tag tag-good">🎉 A Average Unlocked!</span>`;
    }

    return `
    <div class="detail-nav"><a href="#/grades" class="back-link">${Ico.back()} ${backLbl}</a><div class="btn-row"><button type="button" class="text-link" data-a="mailTeacher" data-id="${c.id}" data-q="${q}">${Ico.mail()} Email Teacher</button>${c.canvasUrl ? `<a class="text-link" href="${U.esc(c.canvasUrl)}" target="_blank" rel="noopener">Canvas ${Ico.ext()}</a>` : ''}</div></div>
    <div class="card class-banner hero-living hero-flare">${UI.heroStars()}
      <div class="grow">
        <div class="row gap wrap-row">
          ${hsCourse ? tierTag(c.tier, c.dual, c.isWaiver) : (level === 'middle' ? '<span class="tag">Middle School</span>' : '<span class="tag tag-good">Elementary</span>')}
          ${level === 'middle' && isHsCreditCourse(c) ? '<span class="tag tag-blue">Counts for HS Credit</span>' : ''}
          ${c.code && level !== 'elementary' ? `<span class="tag">${U.esc(c.code)}</span>` : ''}
          ${level === 'high' && c.credits >= 1 ? '<span class="tag">2-Credit</span>' : ''}
          ${c.rc?.[q] != null ? '<span class="tag tag-good">Final</span>' : ''}
          ${c.ipr?.mark != null ? `<span class="tag">IPR ${U.esc(c.ipr.mark)}</span>` : ''}
          ${hasOv ? '<span class="tag tag-warn">What-If</span>' : ''}
        </div>
        <h2>${U.esc(cname)}</h2>
        <p class="muted small">${[c.teacher, c.period ? `Period ${c.period}` : '', c.room ? `Room ${c.room}` : ''].filter(Boolean).map(U.esc).join(' · ')}</p>
        ${c.ipr?.comment ? `<p class="tiny muted">Teacher note: ${U.esc(c.ipr.comment)}</p>` : ''}
        <div class="segmented sm" role="tablist">${Book.QUARTERS.map(x => {
          const avail = classQuarterRaw(c, x.key) != null || x.key === cq;
          return avail
            ? `<a role="tab" aria-selected="${x.key === q}" href="#/grades/${c.id}/${x.key}" class="${x.key === q ? 'active' : ''}">${x.name}</a>`
            : `<button type="button" role="tab" disabled title="Available when ${x.name} opens">${x.name}</button>`;
        }).join('')}</div>
      </div>
      <div class="banner-grade">
        ${UI.ring(toneMeterPct(shownMk), 114, 9, c.isWaiver ? 'var(--sep-strong)' : toneColor(shownMk.tone), `<b class="${shownMk.gradeClass}">${U.esc(shownMk.display)}</b><small>${hasOv ? 'WHAT-IF' : q.toUpperCase()}</small>`)}
        ${hasOv && shown != null && real != null ? `<small class="warn">Actual ${U.fix(real, 1)} (${shown - real >= 0 ? '+' : ''}${U.fix(shown - real, 1)})</small>`
        : clsDelta ? `<div class="banner-delta">${deltaPill(clsDelta.delta)}<small class="muted ellipsis">${U.esc(clsDelta.label)}</small></div>` : ''}
      </div>
    </div>

    <div class="segmented full">
      <button data-a="tab" data-t="asg" class="${tab === 'asg' ? 'active' : ''}">Assignments (${list.length})</button>
      <button data-a="tab" data-t="cfg" class="${tab === 'cfg' ? 'active' : ''}">${secondTabLbl}</button>
    </div>

    ${tab === 'asg' ? `
    <div class="grid-2-1">
      <div class="card">
        <div class="card-head"><h3>Assignments · ${q.toUpperCase()}</h3>
          <label class="switch"><input type="checkbox" data-a="whatif" ${this.whatIf ? 'checked' : ''}/><span></span> What-If</label></div>
        ${this.whatIf ? `<div class="whatif-bar"><div class="row gap wrap-row"><span>Edit scores or add hypothetical assignments — nothing real changes.</span>${whatIfMilestone}</div><div class="btn-row">${hasOv && level === 'high' ? '<a class="btn btn-sm btn-primary" href="#/gpa">What-If GPA</a>' : ''}${hasOv ? '<button type="button" class="btn btn-sm btn-secondary" data-a="clearOv">Reset</button>' : ''}</div></div>
        <form class="add-asg" data-a="addAsg"><input name="name" placeholder="Assignment name" aria-label="Assignment name" required/>
          <select name="category" aria-label="Category">${(data.categories.length ? data.categories : [{ name: 'Assessment of Learning' }, { name: 'Progress Check for Learning' }]).map(k => `<option>${U.esc(k.name)}</option>`).join('')}</select>
          <input name="score" type="number" step="any" placeholder="Score" aria-label="Score" required inputmode="decimal"/><input name="total" type="number" step="any" value="100" aria-label="Total points" required inputmode="decimal"/><button class="btn btn-primary">Add</button></form>` : ''}
        <div class="inset-list">${list.length ? list.map(a => {
          const pct = a.score != null && a.total ? a.score / a.total * 100 : null;
          const imp = Book.assignmentImpact(data, a.i);
          return `<div class="list-row ${a.hypo ? 'hypo' : ''} ${a.dropped ? 'dropped' : ''}">
            <div class="grow"><b class="block asg-title">${U.esc(a.name)}</b><small class="muted">${a.date ? U.fmtDate(a.date) + ' · ' : ''}${U.esc(a.category)}${a.status ? ` · ${U.esc(a.status)}` : ''}</small></div>
            <div class="asg-sc">${this.whatIf && !a.hypo ? `<input class="score-in" type="number" step="any" data-a="edit" data-i="${a.i}" value="${a.score ?? ''}" placeholder="—" aria-label="${U.esc(a.name)} score out of ${a.total}" inputmode="decimal"/>` : `<b>${a.score ?? '—'}</b>`}<small class="muted">/${a.total}</small></div>
            <span class="asg-pct ${U.gradeClass(pct)}">${pct == null ? '' : U.fix(pct, 0) + '%'}</span>
            ${deltaPill(imp, 'Impact on quarter average')}
            ${!a.hypo ? `<button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" data-q="${q}" data-asg="${a.i}" aria-label="Email teacher about ${U.esc(a.name)}" title="Email teacher about ${U.esc(a.name)}">${Ico.mail()}</button>` : ''}
            ${this.whatIf ? (a.hypo ? `<button type="button" class="icon-btn sm" data-a="delHypo" data-i="${a.i}" aria-label="Delete ${U.esc(a.name)}">✕</button>` : `<button type="button" class="icon-btn sm" data-a="drop" data-i="${a.i}" aria-label="${a.dropped ? 'Restore' : 'Exclude'} ${U.esc(a.name)}" title="${a.dropped ? 'Restore' : 'Exclude'}">${a.dropped ? '↩' : '⊘'}</button>`) : ''}
          </div>`; }).join('') : `<p class="muted center small" style="padding:16px">${U.esc(emptyAsgMsg)}</p>`}</div>
      </div>
      <div class="card"><h3>Categories</h3>
        ${breakdown.length ? breakdown.map(b => `<div class="cat-block"><div class="row-between"><span>${U.esc(b.name)}</span><span class="g-bubble sm ${U.gradeClass(b.pct)}">${U.fix(b.pct, 1)}</span></div>${UI.bar(b.pct, U.gradeColor(b.pct))}<small class="muted">${b.weight ? `${b.weight}% weight · ` : ''}${b.n} graded</small></div>`).join('') : '<p class="muted small">No category breakdown.</p>'}
      </div>
    </div>` : ''}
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
        <div class="card-head"><h3>Quarters to Semesters</h3>${anyClassSim ? '<div class="btn-row"><span class="tag tag-warn">What-If Active</span><button type="button" class="btn btn-sm btn-secondary" data-a="clearClassOv">Reset</button></div>' : ''}</div>
        <p class="muted small">FISD averages two quarters into a whole-number semester grade.${anyClassSim ? ' What-If scores below update live.' : ''}</p>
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
            <small>${lbl}${b.qa != null && b.qb != null ? ` (${b.qa}+${b.qb})/2` : ''}${b.simulated ? ' · What-If' : ''}</small>
            <b class="${U.gradeClass(b.grade)}">${b.grade ?? '—'}</b>
            <small class="muted">${hsCourse ? (c.isWaiver || c.passfail ? 'Excluded' : (b.grade != null ? GPA.weightedPoints(b.grade, tier) + ' pts' : '')) : 'Semester avg'}${b.simulated && b.actualGrade != null ? ` · Act ${b.actualGrade}` : ''}</small>
          </div>`).join('')}</div>
      </div>
      <div class="card"><h3>${hsCourse ? 'Course GPA & Subject Settings' : 'Class & Study Folder'}</h3>
        ${hsCourse ? `
          <p class="tiny muted" style="margin:0 0 10px">Default: <b>${FISD.TIERS[defTier].name}</b> · ${U.esc(c.ruleSource || 'FISD Catalog')}${isOverridden ? ` · <span class="warn">Custom override</span> <button type="button" class="text-link tiny" data-a="resetTier" style="font-size:12px">Reset</button>` : ''}</p>
          <label>FISD Tier<select data-a="set" data-k="tier" ${c.isWaiver ? 'disabled' : ''}>${[1, 2, 3].map(t => `<option value="${t}" ${c.tier == t ? 'selected' : ''}>${FISD.TIERS[t].name} (max ${FISD.TIERS[t].max})</option>`).join('')}</select></label>
        ` : `<p class="muted small" style="margin:0 0 10px">Middle school course — grades track toward your Overall Average. Turn on High School Credit below if this class appears on your HS transcript.</p>`}
        <label>Subject &amp; Study Folder<select data-a="setSub">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${c.subject === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        ${level === 'high' ? `
          <label>Credits<select data-a="set" data-k="credits">${c.isWaiver || Number(c.credits) === 0 ? '<option value="0" selected>0 credits (District Waiver · Excluded)</option>' : ''}<option value="0.5" ${Number(c.credits) > 0 && c.credits < 1 ? 'selected' : ''}>1 credit/year (standard)</option><option value="1" ${c.credits >= 1 ? 'selected' : ''}>2 credits/year (counts ×2)</option></select></label>
          <div class="inset-list" style="margin-top:8px">
            <label class="list-row"><span class="grow">Dual Credit${s.profile.gradYear >= 2030 ? ' (Tier III)' : ''}</span><span class="switch"><input type="checkbox" data-a="setb" data-k="dual" ${c.dual ? 'checked' : ''} ${c.isWaiver ? 'disabled' : ''}/><span></span></span></label>
            <label class="list-row"><div class="grow"><span>GPA Opt-Out (11th–12th)</span><small class="muted block">${optAllowed ? 'Eligible Fine Arts/Athletics — excludes from weighted GPA only.' : 'Requires 11th–12th grade in eligible Fine Arts/Athletics (FISD Guide p. 33).'}</small></div><span class="switch"><input type="checkbox" data-a="setb" data-k="optOut" ${c.optOut ? 'checked' : ''} ${optAllowed || c.optOut ? '' : 'disabled'}/><span></span></span></label>
          </div>`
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
    const q = params[1] || Book.currentQuarter(), k = this.key(c, q);
    const ov = () => App.ensureWhatIf(k);
    const save = () => { c.updatedAt = Date.now(); Store.saveNow(); App.refresh(); };
    const maybeCelebrateA = (prevAvg, el) => {
      const nextAvg = Book.quarterGrade(c, q, App.getWhatIf(k));
      if (typeof nextAvg === 'number' && nextAvg >= 90 && (prevAvg == null || prevAvg < 90)) {
        SFX.ring();
        triggerCelebrate(el, true);
        UI.toast('🎉 What-If hit an A average (90+)!', 'success', 3200);
      }
    };
    UI.delegate(root, {
      click: {
        tab: t => { SFX.tap(); this.tab = t.dataset.t; App.refresh(); },
        clearOv: () => { SFX.tap(); App.clearWhatIf(k); App.refresh(); },
        clearClassOv: () => { SFX.tap(); Book.QUARTERS.forEach(x => App.clearWhatIf(this.key(c, x.key))); App.refresh(); },
        resetTier: () => { const g = FISD.guessCourse(U.cleanClassName(c.name), c.code); c.tier = g.tier; c.dual = g.dual; c.credits = g.credits ?? 0.5; c.tierSet = false; c.updatedAt = Date.now(); SFX.tap(); save(); },
        drop: t => { const prev = Book.quarterGrade(c, q, App.getWhatIf(k)); const o = ov(); o.dropped[t.dataset.i] = !o.dropped[t.dataset.i]; maybeCelebrateA(prev, t); App.refresh(); },
        delHypo: t => { const o = ov(), base = (Book.qData(c, q)?.assignments || []).length; o.added.splice(Number(t.dataset.i) - base, 1); App.refresh(); },
        mailTeacher: (t, e) => {
          e.preventDefault(); e.stopPropagation();
          SFX.tap();
          const asg = t.dataset.asg != null && t.dataset.asg !== '' ? Number(t.dataset.asg) : null;
          this.emailTeacherModal(t.dataset.id || c.id, { assignmentIdx: asg, q: t.dataset.q || q });
        },
      },
      change: {
        whatif: t => { SFX.tap(); this.whatIf = t.checked; App.refresh(); },
        edit: t => {
          const prev = Book.quarterGrade(c, q, App.getWhatIf(k));
          const o = ov();
          if (t.value === '') delete o.edits[t.dataset.i];
          else o.edits[t.dataset.i] = Number(t.value);
          maybeCelebrateA(prev, t);
          App.refresh();
        },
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
          ov().added.push({ name: d.name, category: d.category, score: Number(d.score), total: Number(d.total) || 100 });
          SFX.tap();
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
          <b class="big-num" ${avg != null ? `data-count="${avg}" data-dec="1"` : ''}>${avg != null ? U.fix(avg, 1) : '—'}</b>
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
          const pts = g != null ? GPA.weightedPoints(Math.round(g), c.tier || 1) : null;
          return `<a class="list-row" href="#/grades/${c.id}">
            <div class="grow">
              <div class="row gap wrap-row"><b>${U.esc(U.cleanClassName(c.name))}</b>${tierTag(c.tier || 1, c.dual)}</div>
              <small class="muted block">${cq.toUpperCase()} · ${pts != null ? `Est. ${pts} FISD GPA pts` : 'In progress for HS credit'}</small>
            </div>
            ${gradePill(g)}
            <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(U.cleanClassName(c.name))} teacher" title="Email teacher">${Ico.mail()}</button>
          </a>`;
        }).join('')}
        ${hsDone.map(t => `<div class="list-row">
          <div class="grow">
            <div class="row gap wrap-row"><b>${U.esc(t.name)}</b>${tierTag(t.tier || 1, t.dual)}<span class="tag tag-good">Earned</span></div>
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
    const routeTab = params?.[0];
    this.tab = ['overview', 'courses', 'credits'].includes(routeTab) ? routeTab : 'overview';

    const yr = s.profile.gradYear;
    const hasSim = App.hasAnyWhatIf();
    const showingSim = hasSim && !this.compareActual;
    const actualGpa = App.gpaNow({ useWhatIf: false });
    const simGpa = hasSim ? App.gpaNow({ useWhatIf: true }) : actualGpa;
    const gpa = showingSim ? simGpa : actualGpa;
    const curCourses = App.currentAsCourses({ useWhatIf: showingSim }), sem = Book.semOf(Book.currentQuarter());
    const wDiff = hasSim && simGpa.weighted != null && actualGpa.weighted != null ? simGpa.weighted - actualGpa.weighted : null;

    const doneAll = s.transcript.filter(t => t.status !== 'planned');
    const traj = GPA.buildTrajectory(doneAll, curCourses, {
      gradYear: yr,
      grade: s.profile.grade,
      profile: s.profile,
      classes: s.classes,
      includeCurrent: s.settings.includeCurrent,
      currentSem: sem,
      paceMode: this.paceMode,
      simulated: showingSim,
    });
    const pts = traj.points || [];
    const defaultSel = pts.find(p => p.isLatestActual) || pts[pts.length - 1] || null;
    const selPt = pts.find(p => p.id === this.selectedPtId) || defaultSel;
    const detectedGrade = traj.currentGrade || GPA.detectGrade(s.profile, doneAll, s.classes);
    const rankKey = `${s.auth.accountId || 'demo'}|${s.profile.schoolName || ''}|${detectedGrade}|${U.fix(gpa.weighted, 3)}|${U.fix(traj.projectedFinal, 3)}|${this.paceMode}`;
    const rankEst = this.rankCache[rankKey] || null;
    this._lastTraj = traj;
    this._lastRankReq = gpa.weighted != null ? {
      key: rankKey,
      gpa: gpa.weighted,
      projectedGpa: traj.projectedFinal,
      schoolName: s.profile.schoolName || 'Frisco ISD High School',
      grade: detectedGrade,
      gradYear: yr,
      classes: (s.classes || []).map(c => ({ code: c.code || '', name: c.name || '', isWaiver: !!c.isWaiver })),
      transcript: doneAll.map(t => ({ year: t.year || '', gradeLevel: t.gradeLevel ?? null })),
    } : null;

    const byGroup = {};
    for (const t of doneAll) { const k = t.year || (t.gradeLevel === 8 ? 'Middle School (HS Credit)' : t.gradeLevel ? `${t.gradeLevel}th Grade` : 'Added Courses'); (byGroup[k] ||= []).push(t); }
    const txRow = c => {
      const tier = GPA.effectiveTier(c, yr), isManual = c.source === 'manual';
      const excluded = !!(c.passfail || c.cbe || c.isWaiver || Number(c.credits) === 0);
      const optOk = isOptOutAllowed(c, c.gradeLevel);
      const ptLabel = g => g == null ? '' : excluded ? 'Excl.' : (GPA.weightedPoints(g, tier) ?? '');
      return `<tr>
      <td><b>${U.esc(c.name)}</b>${isManual ? ' <span class="tag tag-blue">Added</span>' : ''}${excluded ? ' <span class="tag">Excluded from GPA</span>' : ''}${c.credits >= 1 ? ' <span class="tag">×2</span>' : ''}</td>
      <td class="center ${U.gradeClass(c.s1)}">${c.s1 ?? (c.passfail ? 'P' : '—')}<small class="pts">${ptLabel(c.s1)}</small></td>
      <td class="center ${U.gradeClass(c.s2)}">${c.s2 ?? '—'}<small class="pts">${ptLabel(c.s2)}</small></td>
      <td><select class="mini-sel" data-a="t" data-k="tier" data-id="${c.id}" aria-label="Tier for ${U.esc(c.name)}" ${excluded ? 'disabled' : ''}>${[1, 2, 3].map(t => `<option value="${t}" ${c.tier == t ? 'selected' : ''}>Tier ${FISD.TIERS[t].short}</option>`).join('')}</select></td>
      <td class="center"><input type="checkbox" data-a="tb" data-k="dual" data-id="${c.id}" ${c.dual ? 'checked' : ''} ${excluded ? 'disabled' : ''} aria-label="Dual credit for ${U.esc(c.name)}"/></td>
      <td class="center"><input type="checkbox" data-a="tb" data-k="optOut" data-id="${c.id}" ${c.optOut ? 'checked' : ''} ${optOk || c.optOut ? '' : 'disabled'} title="${optOk ? 'Exclude from weighted GPA only' : 'Requires 11th–12th grade in eligible Fine Arts/Athletics'}" aria-label="Opt-out for ${U.esc(c.name)}"/></td>
      <td class="nowrap">${isManual ? `<button class="icon-btn sm" data-a="editCourse" data-id="${c.id}" aria-label="Edit ${U.esc(c.name)}">✎</button><button class="icon-btn sm" data-a="del" data-id="${c.id}" aria-label="Delete ${U.esc(c.name)}">${Ico.trash()}</button>` : ''}</td></tr>`;
    };

    const creds = App.creditSummary();

    return `
    ${hasSim ? `<div class="whatif-gpa-banner">
      <div class="grow">
        <b>${showingSim ? 'What-If GPA Active' : 'Viewing Actual GPA (What-If paused)'}</b>
        <small class="muted block">What-If ${U.fix(simGpa.weighted, 3)} vs Actual ${U.fix(actualGpa.weighted, 3)}${wDiff != null ? ` (<span class="${wDiff >= 0 ? 'good' : 'danger'}">${wDiff >= 0 ? '+' : ''}${U.fix(wDiff, 3)}</span>)` : ''}${!s.settings.includeCurrent ? ' · Turn on “Include current year” below to apply' : ''}</small>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-sm btn-secondary" data-a="toggleSimView">${showingSim ? 'Compare Actual' : 'Show What-If'}</button>
        <button type="button" class="btn btn-sm btn-secondary" data-a="clearAllOv">Reset What-If</button>
      </div>
    </div>` : ''}

    <div class="card gpa-unified hero-living hero-flare">${UI.heroStars()}
      <div class="gpa-pair">
        <div class="gpa-col">
          <span class="m-label">Weighted GPA${showingSim ? ' <span class="tag tag-warn">What-If</span>' : ''}</span>
          <b class="gpa-big big-num" ${gpa.weighted != null ? `data-count="${gpa.weighted}" data-dec="3"` : ''}>${U.fix(gpa.weighted, 3)}</b>
          <span class="muted tiny">${showingSim && actualGpa.weighted != null ? `Actual ${U.fix(actualGpa.weighted, 3)} (${wDiff >= 0 ? '+' : ''}${U.fix(wDiff, 3)}) · ` : ''}FISD 6.0 · ${U.fix(gpa.weighted, 5)}</span>
        </div>
        <div class="gpa-div" aria-hidden="true"></div>
        <div class="gpa-col">
          <span class="m-label">Unweighted</span>
          <b class="gpa-big big-num" ${gpa.unweighted != null ? `data-count="${gpa.unweighted}" data-dec="3"` : ''}>${U.fix(gpa.unweighted, 3)}</b>
          <span class="muted tiny">${showingSim && actualGpa.unweighted != null ? `Actual ${U.fix(actualGpa.unweighted, 3)} · ` : ''}4.0 Scale · ${U.fix(creds.total.earned, 1)}/26 cr</span>
        </div>
      </div>
      ${pts.length >= 2 ? this.renderTrajectoryChart(traj, selPt, rankEst) : ''}
      <div class="gpa-foot">
        <label class="switch"><input type="checkbox" data-a="incl" ${s.settings.includeCurrent ? 'checked' : ''}/><span></span> Include current year${s.settings.includeCurrent && curCourses.length ? ` <small class="muted">(${curCourses.length})</small>` : ''}</label>
        <div class="btn-row">
          <button class="btn btn-sm btn-secondary" data-a="ref">FISD Scale</button>
          <button class="btn btn-sm btn-primary" data-a="addCourse">${Ico.plus()} Add Course</button>
        </div>
      </div>
    </div>

    ${gpa.weighted != null ? this.renderCohortRankCard(rankEst, s, detectedGrade, gpa.weighted, traj.projectedFinal, showingSim) : ''}

    <div class="segmented full" role="tablist">
      <button role="tab" aria-selected="${this.tab === 'overview'}" data-a="gtab" data-t="overview" class="${this.tab === 'overview' ? 'active' : ''}">Semesters</button>
      <button role="tab" aria-selected="${this.tab === 'courses'}" data-a="gtab" data-t="courses" class="${this.tab === 'courses' ? 'active' : ''}">Courses (${doneAll.length})</button>
      <button role="tab" aria-selected="${this.tab === 'credits'}" data-a="gtab" data-t="credits" class="${this.tab === 'credits' ? 'active' : ''}">Credits</button>
    </div>

    ${this.tab === 'overview' ? `
    ${curCourses.length ? `<div class="card">
      <div class="card-head"><div><h3>Semester Averages${showingSim ? ' <span class="tag tag-warn">What-If</span>' : ''}</h3><p class="muted small">${sem === 's1' ? '(Q1 + Q2) ÷ 2 → Semester 1' : '(Q3 + Q4) ÷ 2 → Semester 2'}</p></div></div>
      <div class="inset-list">${curCourses.map(c => {
        const b = sem === 's1' ? c.b1 : c.b2, t = GPA.effectiveTier(c, yr), pts = b.grade != null && !c.passfail ? GPA.weightedPoints(b.grade, t) : null;
        const qaLbl = sem === 's1' ? 'Q1' : 'Q3', qbLbl = sem === 's1' ? 'Q2' : 'Q4';
        return `<a class="list-row sem-row" href="#/grades/${c.id}">
          <div class="grow">
            <div class="sem-top"><b class="ellipsis">${U.esc(U.cleanClassName(c.name))}</b>${tierTag(t, c.dual)}${b.simulated ? '<span class="tag tag-warn">What-If</span>' : ''}</div>
            <div class="sem-meta">
              <span>${qaLbl} <b class="${U.gradeClass(b.qa)}">${b.qa ?? '—'}</b></span>
              <span class="muted">·</span>
              <span>${qbLbl} <b class="${U.gradeClass(b.qb)}">${b.qb ?? '—'}</b></span>
              ${c.passfail ? '<span class="muted">·</span><span class="muted">Excluded</span>' : pts != null ? `<span class="muted">·</span><span class="sem-pts"><b>${pts}</b> pts</span>` : ''}
              ${b.simulated && b.actualGrade != null ? `<span class="muted">·</span><span class="warn">Actual ${b.actualGrade}</span>` : ''}
            </div>
          </div>
          <span class="stock-pill lg ${U.gradeClass(b.grade)}">${b.grade ?? '—'}</span>
          <button type="button" class="icon-btn sm mail-quick-btn" data-a="mailTeacher" data-id="${c.id}" aria-label="Email ${U.esc(U.cleanClassName(c.name))} teacher" title="Email teacher">${Ico.mail()}</button>
        </a>`;
      }).join('')}</div>
    </div>` : `<div class="card">${UI.empty('', 'No active classes synced', 'Tap Sync to calculate your semester grades toward FISD GPA.')}</div>`}` : ''}

    ${this.tab === 'courses' ? `
    <div class="card">
      <div class="card-head"><div><h3>Transcript &amp; Added Courses</h3><p class="muted small">Synced from HAC plus any courses you add (middle school HS credit, summer, Frisco Flex, transfer).</p></div>
        <button class="btn btn-primary btn-sm" data-a="addCourse">${Ico.plus()} Add Course</button></div>
      ${Object.keys(byGroup).length ? Object.entries(byGroup).sort().map(([y, cs]) => { const g = GPA.calc(cs, yr); return `<div class="year-sec"><div class="year-hdr"><h4>${U.esc(y)}</h4><span class="muted small">${U.fix(g.weighted, 3)} W · ${U.fix(g.unweighted, 3)} UW</span></div>
        <div class="table-wrap"><table class="table"><thead><tr><th>Course</th><th class="center">S1</th><th class="center">S2</th><th>Tier</th><th class="center">DC</th><th class="center">Opt-Out</th><th></th></tr></thead><tbody>${cs.map(txRow).join('')}</tbody></table></div></div>`; }).join('')
      : `<div class="empty"><p class="muted">No past transcript courses yet. Add any HS-credit courses you’ve taken above.</p></div>`}
    </div>` : ''}

    ${this.tab === 'credits' ? `
    <div class="card">
      <div class="card-head"><h3>Credits Toward Graduation</h3><span class="tag tag-good">${U.fix(creds.total.earned, 1)} / 26 earned</span></div>
      <p class="muted small">Tap any subject to inspect its exact courses, credits, and waivers. Each course counts once toward 26 credits; zero-credit waivers never inflate totals.</p>
      <div class="cred-list">${FISD.GRAD_REQS.map(r => {
        const o = creds.out[r.key], tot = o.earned + o.prog;
        const hasWaiver = (o.waivedBy || []).length > 0;
        return `<details class="cred-details">
          <summary class="cred-row">
            <div class="row-between"><span>${FISD.SUBJECTS[r.key]}${hasWaiver ? ' <span class="waiver-chip">Waiver</span>' : ''}</span><small class="${tot >= r.need || hasWaiver ? 'good' : 'muted'}"><b>${U.fix(o.earned, 1)}</b>${o.prog ? ` + ${U.fix(o.prog, 1)}` : ''} / ${r.need}</small></div>
            <div class="stack-bar"><i style="width:${Math.min(100, o.earned / r.need * 100)}%;background:var(--green)"></i><i style="width:${Math.min(100, o.prog / r.need * 100)}%;background:var(--blue)"></i></div>
          </summary>
          <div class="cred-items">
            ${o.items.length ? o.items.map(it => `<div class="cred-item"><span class="grow ellipsis">${U.esc(it.name)}${it.code ? ` <small class="muted">(${U.esc(it.code)})</small>` : ''}</span><small class="${it.status === 'earned' ? 'good' : 'blue'}">+${U.fix(it.credits, 1)} cr · ${it.status === 'earned' ? 'Earned' : 'In progress'}</small></div>`).join('') : '<small class="muted block">No credits recorded in this category yet.</small>'}
            ${hasWaiver ? o.waivedBy.map(w => `<div class="cred-item"><span class="grow ellipsis">${U.esc(w)}</span><small class="good">Requirement waiver · 0 cr added</small></div>`).join('') : ''}
            <small class="tiny muted block" style="margin-top:4px">${U.esc(r.note)}</small>
          </div>
        </details>`;
      }).join('')}</div>
      <p class="tiny muted" style="margin-top:12px">Verify endorsement sequences, same-language LOTE progression, and final graduation eligibility with your counselor and official HAC transcript.</p>
    </div>` : ''}`;
  },

  renderInspectorInner(pt, traj) {
    if (!pt) return '';
    const tag = pt.isProjected
      ? '<span class="tag tier-hard">Hypothetical</span>'
      : pt.isCurrent
        ? '<span class="tag tag-good">Current</span>'
        : '<span class="tag tag-blue">Completed</span>';
    const dTxt = pt.delta != null && Math.abs(pt.delta) >= 0.0005
      ? `<span class="delta-chip ${pt.delta >= 0 ? 'up' : 'down'}">${pt.delta >= 0 ? '▲' : '▼'} ${U.fix(Math.abs(pt.delta), 3)}</span>`
      : '';
    const coursesStrip = pt.courses?.length
      ? `<div class="traj-courses">${pt.courses.slice(0, 6).map(c => `<span class="traj-chip"><span>${U.esc(c.name)}</span><b class="${U.gradeClass(c.grade)}">${c.grade}</b></span>`).join('')}${pt.courseCount > 6 ? `<span class="traj-chip muted">+${pt.courseCount - 6} more</span>` : ''}</div>`
      : pt.isProjected
        ? `<p class="tiny muted" style="margin:6px 0 0">${pt.rigorNote ? `<b>${U.esc(pt.rigorNote)}</b> · ` : ''}~${U.fix(pt.termWeighted, 2)} term pace (${U.fix(pt.bandLow, 2)}–${U.fix(pt.bandHigh, 2)} range)</p>`
        : '';
    return `<div class="traj-insp-top">
      <div class="row gap wrap-row" style="align-items:center">
        <b>${U.esc(pt.label)}</b>${tag}
      </div>
      <div class="traj-insp-nums">
        <span>Cum. <b>${U.fix(pt.cumWeighted, 3)}</b> ${dTxt}</span>
        ${pt.termWeighted != null ? `<span class="muted">·</span><span>Term <b>${U.fix(pt.termWeighted, 3)}</b></span>` : ''}
        ${pt.cumUnweighted != null ? `<span class="muted">·</span><span>UW <b>${U.fix(pt.cumUnweighted, 3)}</b></span>` : ''}
      </div>
    </div>${coursesStrip}`;
  },

  renderTrajectoryChart(traj, selPt, rankEst = null) {
    const pts = traj.points || [];
    if (pts.length < 2) return '';
    const W = 640, H = 196, padL = 42, padR = 22, padT = 20, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const refTop10 = rankEst?.seniorTop10Cutoff ?? rankEst?.top10Cutoff ?? null;
    const vals = pts.flatMap(p => [p.cumWeighted, p.bandLow, p.bandHigh].filter(v => v != null && Number.isFinite(v)));
    if (refTop10 != null && Math.abs(refTop10 - (pts[pts.length - 1]?.cumWeighted || 5)) < 0.7) vals.push(refTop10);
    let minV = Math.min(...vals), maxV = Math.max(...vals);
    const pad = Math.max(0.18, (maxV - minV) * 0.25);
    minV = Math.max(1.5, Math.floor((minV - pad) * 10) / 10);
    maxV = Math.min(6.05, Math.ceil((maxV + pad) * 10) / 10);
    if (maxV - minV < 0.4) { minV = Math.max(1.5, minV - 0.2); maxV = Math.min(6.05, maxV + 0.2); }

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
        const p0 = arr[i - 1], p1 = arr[i];
        const mx = ((p0.x + p1.x) / 2).toFixed(1);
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

    let bandPoly = '';
    if (lastAct && projCoords.length) {
      const topPts = [`${lastAct.x.toFixed(1)},${lastAct.y.toFixed(1)}`, ...projCoords.map(c => `${c.x.toFixed(1)},${sy(c.bandHigh ?? c.cumWeighted).toFixed(1)}`)];
      const botPts = [...projCoords].reverse().map(c => `${c.x.toFixed(1)},${sy(c.bandLow ?? c.cumWeighted).toFixed(1)}`);
      botPts.push(`${lastAct.x.toFixed(1)},${lastAct.y.toFixed(1)}`);
      bandPoly = `${topPts.join(' ')} ${botPts.join(' ')}`;
    }

    const ticks = [0, 0.5, 1].map(f => {
      const v = maxV - (maxV - minV) * f;
      const y = padT + plotH * f;
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--sep)" stroke-width="1"/>
        <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-size="10.5" font-family="ui-monospace,'SF Mono',Menlo,monospace">${v.toFixed(2)}</text>`;
    }).join('');

    const top10Line = (refTop10 != null && refTop10 >= minV && refTop10 <= maxV)
      ? `<line x1="${padL}" y1="${sy(refTop10).toFixed(1)}" x2="${W - padR}" y2="${sy(refTop10).toFixed(1)}" stroke="var(--green)" stroke-opacity="0.42" stroke-dasharray="4 4" stroke-width="1.2"/>
         <text x="${W - padR}" y="${(sy(refTop10) - 4).toFixed(1)}" text-anchor="end" fill="var(--green-text)" font-size="9.5" font-weight="600" opacity="0.85">Est. 12th Top 10% (${refTop10.toFixed(2)})</text>`
      : '';

    const modes = [
      ['current', 'Current Pace'],
      ['boost', '+AP Step-Up'],
      ['high95', '95+ Lock-In'],
    ];

    return `<div class="gpa-traj-wrap">
      <div class="traj-head">
        <div>
          <span class="tiny muted" style="font-weight:600;text-transform:uppercase;letter-spacing:0.05em">Semester Progression</span>
          <small class="muted block">Tap or drag any point · Dashed projects to 12th S2</small>
        </div>
        ${traj.projectedFinal != null && projCoords.length ? `<span class="traj-finish-pill">✦ Est. 12th S2 <b>${U.fix(traj.projectedFinal, 3)}</b></span>` : ''}
      </div>

      <div class="traj-inspector" id="trajInspector">${this.renderInspectorInner(selCoord, traj)}</div>

      <div class="traj-svg-box" id="trajChartBox">
        <svg viewBox="0 0 ${W} ${H}" class="traj-svg" role="img" aria-label="Interactive semester-by-semester GPA progression and hypothetical graduation trajectory">
          <defs>
            <linearGradient id="gpaActFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.26"/>
              <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.01"/>
            </linearGradient>
          </defs>
          ${ticks}
          ${top10Line}
          ${lastAct && projCoords.length ? `<line x1="${lastAct.x.toFixed(1)}" y1="${padT}" x2="${lastAct.x.toFixed(1)}" y2="${padT + plotH}" stroke="var(--sep-strong)" stroke-dasharray="3 3" stroke-width="1"/>` : ''}
          ${bandPoly ? `<polygon points="${bandPoly}" fill="var(--violet)" fill-opacity="0.13"/>` : ''}
          ${actArea ? `<path d="${actArea}" fill="url(#gpaActFill)"/>` : ''}
          ${actPath ? `<path d="${actPath}" class="gpa-draw-path" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          ${projPath ? `<path d="${projPath}" class="gpa-draw-path is-projected" fill="none" stroke="var(--violet)" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
          <line id="trajGuide" x1="${selCoord.x.toFixed(1)}" y1="${padT}" x2="${selCoord.x.toFixed(1)}" y2="${padT + plotH}" stroke="${selCoord.isProjected ? 'var(--violet)' : 'var(--accent)'}" stroke-width="1.3" stroke-opacity="0.48"/>
          <circle id="trajHalo" class="traj-halo" cx="${selCoord.x.toFixed(1)}" cy="${selCoord.y.toFixed(1)}" r="10.5" fill="${selCoord.isProjected ? 'var(--violet)' : 'var(--accent)'}" fill-opacity="0.24"/>
          ${coords.map(c => {
            const isSel = c.id === selCoord.id;
            const col = c.isProjected ? 'var(--violet)' : 'var(--accent)';
            return `<g class="traj-pt ${isSel ? 'is-sel' : ''}" data-pt-id="${c.id}" data-x="${c.x.toFixed(1)}" data-y="${c.y.toFixed(1)}" data-proj="${c.isProjected ? '1' : '0'}" tabindex="0" role="button" aria-label="${U.esc(c.label)}: ${U.fix(c.cumWeighted, 3)}">
              <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="18" fill="transparent" class="traj-hit"/>
              <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${isSel ? 5.6 : 4.2}" fill="${c.isProjected ? 'var(--surface-solid)' : col}" stroke="${col}" stroke-width="${isSel ? 2.6 : 2.1}" class="traj-dot"/>
              <text x="${c.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="${isSel ? 'var(--text)' : 'var(--muted)'}" font-size="${isSel ? '10.5' : '9.5'}" font-weight="${isSel ? '700' : '500'}" class="traj-lbl">${U.esc(c.shortLabel)}</text>
            </g>`;
          }).join('')}
        </svg>
      </div>

      ${projCoords.length ? `<div class="traj-controls">
        <span class="tiny muted">Pace:</span>
        <div class="traj-modes" role="group" aria-label="Hypothetical pace preset">
          ${modes.map(([k, lbl]) => `<button type="button" class="demo-chip ${this.paceMode === k ? 'active' : ''}" data-a="pace" data-mode="${k}">${lbl}</button>`).join('')}
        </div>
      </div>` : ''}
    </div>`;
  },

  renderCohortRankCard(est, s, grade, curGpa, projGpa, showingSim) {
    const school = s.profile.schoolName || 'Frisco ISD High School';
    const shortSchool = school.replace(/\s+High\s+School$/i, '');
    const gradeLbl = `${grade}th Grade`;
    const gradeSel = `<select class="grade-chip-sel" data-a="setGrade" aria-label="Grade level for standing estimate">${[9, 10, 11, 12].map(g => `<option value="${g}" ${g === grade ? 'selected' : ''}>${g}th Grade</option>`).join('')}</select>`;
    if (!est) {
      return `<div class="card rank-card hero-flare" id="cohortRankCard">${UI.heroStars()}
        <div class="card-head">
          <div>
            <h3>Hypothetical Standing</h3>
            <div class="row gap wrap-row" style="margin-top:3px"><span class="muted small">${U.esc(shortSchool)}</span>${gradeSel}</div>
          </div>
          <span class="tag tier-hard">Estimating…</span>
        </div>
        <div class="rank-skel"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>`;
    }
    const minG = 2.5, maxG = 6.0;
    const pctPos = v => U.clamp(((v - minG) / (maxG - minG)) * 100, 3, 97).toFixed(1);
    const youX = pctPos(est.gpa);
    const top10X = est.top10Cutoff != null ? pctPos(est.top10Cutoff) : null;
    const projX = est.projectedGpa != null && Math.abs(est.projectedGpa - est.gpa) >= 0.03 ? pctPos(est.projectedGpa) : null;
    const qTagCls = est.topPct <= 10 ? 'tag-good' : est.topPct <= 25 ? 'tag-blue' : 'tier-hard';
    const peerTxt = est.deetwizPeers?.peerCount > 0
      ? `<b>#${est.deetwizPeers.rank}/${est.deetwizPeers.total}</b> ${U.esc(shortSchool)} ${grade}th peers on DeetWiz`
      : `Calibrated to ${U.esc(shortSchool)} (~${est.estimatedClassSize}/grade)`;
    const gapTxt = est.top10Cutoff != null
      ? (est.gapToTop10 <= 0
        ? `Above est. ${grade}th Top 10% (~${U.fix(est.top10Cutoff, 2)})`
        : `${U.fix(est.gapToTop10, 2)} pts to est. ${grade}th Top 10% (~${U.fix(est.top10Cutoff, 2)})`)
      : '';
    const deltaChip = est.projectedRank != null && est.rankDelta !== 0
      ? `<span class="delta-chip ${est.rankDelta > 0 ? 'up' : 'down'}">${est.rankDelta > 0 ? `▲ +${est.rankDelta}` : `▼ ${Math.abs(est.rankDelta)}`}</span>`
      : '';

    return `<div class="card rank-card hero-flare" id="cohortRankCard">${UI.heroStars()}
      <div class="card-head">
        <div>
          <h3>Hypothetical Standing${showingSim ? ' <span class="tag tag-warn">What-If</span>' : ''}</h3>
          <div class="row gap wrap-row" style="margin-top:3px"><span class="muted small">${U.esc(shortSchool)}</span>${gradeSel}</div>
        </div>
        <span class="tag ${qTagCls}">✦ ${U.esc(est.quartileLabel || 'Hypothetical')}</span>
      </div>

      <div class="rank-hero-row">
        <div class="rank-big-block">
          <b class="big-num" data-count="${est.topPct}" data-dec="1" data-suffix="%">Top ${U.fix(est.topPct, 1)}%</b>
          <span class="muted small">Est. <b>~#${est.estimatedRank}</b> of ~${est.estimatedClassSize} · ${U.esc(gapTxt)}</span>
        </div>
        <div class="rank-side-meta">
          <div class="rank-peer-pill">${peerTxt}</div>
          ${est.projectedTopPct != null && grade < 12 ? `<div class="tiny muted" style="margin-top:5px">12th S2 (${U.fix(est.projectedGpa, 2)}): <b>Top ${U.fix(est.projectedTopPct, 1)}%</b> (~#${est.projectedRank}) ${deltaChip}</div>` : ''}
        </div>
      </div>

      <div class="rank-dist" aria-label="Hypothetical GPA distribution among same-school same-grade classmates">
        <div class="rank-bars">
          ${(est.buckets || []).map((b, idx) => {
            const atYou = est.gpa >= b.lo && (est.gpa < b.hi || (idx === est.buckets.length - 1 && est.gpa >= b.lo));
            return `<span class="rank-bar ${atYou ? 'is-you' : ''}" style="--h:${b.height}%;--i:${idx}" title="${b.lo.toFixed(2)}–${b.hi.toFixed(2)} GPA"></span>`;
          }).join('')}
        </div>
        ${top10X ? `<div class="rank-cutoff" style="left:${top10X}%" title="Estimated ${grade}th Grade Top 10% cutoff (${U.fix(est.top10Cutoff, 2)})"><span>Top 10%</span></div>` : ''}
        <div class="rank-pin is-you" style="left:${youX}%"><span>You · ${U.fix(est.gpa, 2)}</span></div>
        ${projX && Math.abs(Number(projX) - Number(youX)) > 11 ? `<div class="rank-pin is-proj" style="left:${projX}%"><span>12th · ${U.fix(est.projectedGpa, 2)}</span></div>` : ''}
        <div class="rank-axis"><span>2.5</span><span>3.4</span><span>4.25</span><span>5.1</span><span>6.0</span></div>
      </div>

      <p class="tiny muted" style="margin-top:4px">Estimate combines ${U.esc(shortSchool)} FISD grade-${grade} curves with anonymized classmates. Official rank is published by Frisco ISD.</p>
    </div>`;
  },

  async loadCohortRank(root) {
    const req = this._lastRankReq;
    if (!req || this.rankCache[req.key] || this.rankFetching === req.key) return;
    this.rankFetching = req.key;
    try {
      const res = await fetch('/api/gpa/rank-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: Store.s?.auth?.token || null,
          demo: Store.isDemo(),
          gpa: req.gpa,
          projectedGpa: req.projectedGpa,
          schoolName: req.schoolName,
          grade: req.grade,
          gradYear: req.gradYear,
          classes: req.classes,
          transcript: req.transcript,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.estimate) {
        this.rankCache[req.key] = data.estimate;
        const card = root?.querySelector('#cohortRankCard');
        if (card && card.isConnected) {
          const showingSim = App.hasAnyWhatIf() && !this.compareActual;
          card.outerHTML = this.renderCohortRankCard(data.estimate, Store.s, req.grade, req.gpa, req.projectedGpa, showingSim);
          const fresh = root.querySelector('#cohortRankCard');
          if (fresh) {
            window.FX?.pop?.(fresh.querySelector('.rank-pin.is-you'));
            fresh.querySelector('[data-a="setGrade"]')?.addEventListener('change', e => this.applyGradeOverride(Number(e.target.value)));
          }
        }
      }
    } catch { } finally {
      if (this.rankFetching === req.key) this.rankFetching = '';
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
    // Bind interactive clickable/scrubbable GPA semester chart without full-view rerender
    const chartBox = root.querySelector('#trajChartBox');
    const traj = this._lastTraj;
    if (chartBox && traj?.points?.length) {
      const selectPt = (ptId, playTap = true) => {
        const pt = traj.points.find(p => p.id === ptId);
        if (!pt || this.selectedPtId === pt.id) return;
        this.selectedPtId = pt.id;
        if (playTap) SFX.tap();
        const insp = root.querySelector('#trajInspector');
        if (insp) {
          insp.innerHTML = this.renderInspectorInner(pt, traj);
          window.FX?.pop?.(insp);
        }
        const guide = chartBox.querySelector('#trajGuide');
        const halo = chartBox.querySelector('#trajHalo');
        chartBox.querySelectorAll('.traj-pt').forEach(g => {
          const on = g.dataset.ptId === pt.id;
          g.classList.toggle('is-sel', on);
          const dot = g.querySelector('.traj-dot');
          const lbl = g.querySelector('.traj-lbl');
          if (dot) { dot.setAttribute('r', on ? '5.6' : '4.2'); dot.setAttribute('stroke-width', on ? '2.6' : '2.1'); }
          if (lbl) { lbl.setAttribute('fill', on ? 'var(--text)' : 'var(--muted)'); lbl.setAttribute('font-weight', on ? '700' : '500'); }
          if (on) {
            const cx = g.dataset.x, cy = g.dataset.y, col = g.dataset.proj === '1' ? 'var(--violet)' : 'var(--accent)';
            if (guide) { guide.setAttribute('x1', cx); guide.setAttribute('x2', cx); guide.setAttribute('stroke', col); }
            if (halo) { halo.setAttribute('cx', cx); halo.setAttribute('cy', cy); halo.setAttribute('fill', col); }
          }
        });
      };
      const pickNearest = clientX => {
        const svg = chartBox.querySelector('svg');
        if (!svg) return;
        const rect = svg.getBoundingClientRect();
        if (!rect.width) return;
        const svgX = ((clientX - rect.left) / rect.width) * 640;
        let bestId = null, bestD = Infinity;
        chartBox.querySelectorAll('.traj-pt').forEach(g => {
          const d = Math.abs(Number(g.dataset.x) - svgX);
          if (d < bestD) { bestD = d; bestId = g.dataset.ptId; }
        });
        if (bestId) selectPt(bestId, true);
      };
      let dragging = false;
      chartBox.addEventListener('pointerdown', e => { dragging = true; pickNearest(e.clientX); });
      chartBox.addEventListener('pointermove', e => { if (dragging) pickNearest(e.clientX); });
      const stopDrag = () => { dragging = false; };
      chartBox.addEventListener('pointerup', stopDrag);
      chartBox.addEventListener('pointercancel', stopDrag);
      chartBox.addEventListener('pointerleave', stopDrag);
      chartBox.addEventListener('keydown', e => {
        const g = e.target.closest('.traj-pt');
        if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectPt(g.dataset.ptId, true); }
      });
    }
    this.loadCohortRank(root);

    UI.delegate(root, {
      click: {
        gtab: t => {
          SFX.tap();
          const target = t.dataset.t === 'overview' ? '#/gpa' : `#/gpa/${t.dataset.t}`;
          if (location.hash === target) { this.tab = t.dataset.t; App.refresh(); }
          else location.hash = target;
        },
        pace: t => {
          SFX.tap();
          this.paceMode = t.dataset.mode || 'current';
          this.selectedPtId = null;
          App.refresh();
        },
        toggleSimView: () => { SFX.tap(); this.compareActual = !this.compareActual; App.refresh(); },
        clearAllOv: () => { SFX.tap(); this.compareActual = false; App.clearWhatIf(); App.refresh(); },
        ref: () => this.tierChart(),
        addCourse: () => this.courseModal(),
        editCourse: t => this.courseModal(s.transcript.find(c => c.id === t.dataset.id)),
        del: t => { Store.markDeleted('transcript', t.dataset.id); s.transcript = s.transcript.filter(c => c.id !== t.dataset.id); SFX.tap(); Store.saveNow(); App.refresh(); },
        mailTeacher: (t, e) => {
          e.preventDefault(); e.stopPropagation();
          SFX.tap();
          emailTeacherModal(t.dataset.id, { q: Book.currentQuarter() });
        },
      },
      change: {
        t: t => { const c = s.transcript.find(x => x.id === t.dataset.id); c[t.dataset.k] = Number(t.value); c.tierSet = true; c.updatedAt = Date.now(); save(); },
        tb: t => { const c = s.transcript.find(x => x.id === t.dataset.id); c[t.dataset.k] = t.checked; if (t.dataset.k === 'dual') c.tierSet = true; c.updatedAt = Date.now(); save(); },
        incl: t => { s.settings.includeCurrent = t.checked; save(); },
        setGrade: t => this.applyGradeOverride(Number(t.value)),
      },
    });
  },

  courseModal(existing = null) {
    const s = Store.s, yr = s.profile.gradYear, isEdit = !!existing;
    let mode = isEdit && !existing.qGrades ? 'semesters' : 'quarters';
    const qg = existing?.qGrades || {};
    const m = UI.modal(`<h2>${isEdit ? 'Edit Course' : 'Add Course to GPA'}</h2>
      <p class="muted small">Middle school HS credits, summer school, Frisco Flex, dual credit, or transfer courses.</p>
      <form id="cf">
        <label>Course Name<input name="name" id="c-name" list="catalog" value="${U.esc(existing?.name || '')}" placeholder="e.g. Algebra I Advanced" required/></label>
        <datalist id="catalog">${FISD.CATALOG.map(x => `<option value="${U.esc(x.name)}">`).join('')}</datalist>
        <div class="grid2">
          <label>FISD Tier<select id="c-tier">${[1, 2, 3].map(t => `<option value="${t}" ${(existing?.tier || 1) == t ? 'selected' : ''}>${FISD.TIERS[t].name} (${FISD.TIERS[t].max})</option>`).join('')}</select></label>
          <label>Grade Level<select id="c-lvl">${[[8, 'Middle School (HS Credit)'], [9, '9th Grade'], [10, '10th Grade'], [11, '11th Grade'], [12, '12th Grade']].map(([v, l]) => `<option value="${v}" ${(existing?.gradeLevel || 9) == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        </div>
        <div class="segmented sm full" style="margin:6px 0 12px"><button type="button" data-cm="quarters" class="${mode === 'quarters' ? 'active' : ''}">Q1–Q4 (Auto-Averages)</button><button type="button" data-cm="semesters" class="${mode === 'semesters' ? 'active' : ''}">Sem 1 &amp; Sem 2</button></div>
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
        <div class="preview-strip" id="c-prev"></div>
        <details style="margin:10px 0"><summary class="small muted">Additional Options</summary>
          <div class="grid2" style="margin-top:8px">
            <label>Subject<select id="c-sub">${Object.entries(FISD.SUBJECTS).map(([k, v]) => `<option value="${k}" ${(existing?.subject || 'elective') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
            <label>Credits<select id="c-cr"><option value="0.5" ${(existing?.credits || 0.5) < 1 ? 'selected' : ''}>1 cr/yr (standard)</option><option value="1" ${(existing?.credits || 0.5) >= 1 ? 'selected' : ''}>2 cr/yr (×2)</option></select></label>
          </div>
          <div class="inset-list">
            <label class="list-row"><span class="grow">Dual Credit${yr >= 2030 ? ' (Tier III)' : ''}</span><span class="switch"><input type="checkbox" id="c-dual" ${existing?.dual ? 'checked' : ''}/><span></span></span></label>
            <label class="list-row"><span class="grow">Pass/Fail or CBE (Excluded)</span><span class="switch"><input type="checkbox" id="c-pf" ${existing?.passfail ? 'checked' : ''}/><span></span></span></label>
            <label class="list-row"><div class="grow"><span>GPA Opt-Out</span><small class="muted block" id="c-opt-note">11th–12th grade in eligible Fine Arts/Athletics only (FISD Guide p. 33).</small></div><span class="switch"><input type="checkbox" id="c-opt" ${existing?.optOut ? 'checked' : ''}/><span></span></span></label>
          </div>
        </details>
        <button class="btn btn-primary btn-lg btn-block">${isEdit ? 'Save Course' : 'Add to GPA'}</button>
      </form>`, { wide: true });

    const $ = sel => m.querySelector(sel), valNum = sel => { const v = $(sel).value; return v === '' ? null : Number(v); };
    const computeSems = () => mode === 'quarters'
      ? { s1: GPA.avgQuarters(valNum('#c-q1'), valNum('#c-q2')), s2: GPA.avgQuarters(valNum('#c-q3'), valNum('#c-q4')) }
      : { s1: valNum('#c-s1') != null ? Math.round(valNum('#c-s1')) : null, s2: valNum('#c-s2') != null ? Math.round(valNum('#c-s2')) : null };
    const syncOptEligibility = () => {
      const lvl = Number($('#c-lvl').value);
      const guess = FISD.guessCourse($('#c-name').value);
      const sub = $('#c-sub').value;
      const eligible = lvl >= 11 && !$('#c-pf').checked && (guess.optOutEligible || sub === 'finearts' || sub === 'pe');
      const optEl = $('#c-opt');
      optEl.disabled = !eligible && !optEl.checked;
      if (!eligible && optEl.checked && !existing?.optOut) optEl.checked = false;
      $('#c-opt-note').textContent = eligible
        ? 'Eligible — excludes from weighted GPA only (limit 1 credit/year).'
        : 'Requires 11th–12th grade in an eligible Fine Arts or Athletics program (FISD Guide p. 33).';
    };
    const updatePreview = () => {
      syncOptEligibility();
      const { s1, s2 } = computeSems();
      const draft = { tier: Number($('#c-tier').value), dual: $('#c-dual').checked, credits: Number($('#c-cr').value), passfail: $('#c-pf').checked, optOut: $('#c-opt').checked, s1, s2 };
      const t = GPA.effectiveTier(draft, yr), p1 = GPA.weightedPoints(s1, t), p2 = GPA.weightedPoints(s2, t);
      if (s1 == null && s2 == null) { $('#c-prev').innerHTML = '<span class="muted small">Enter grades to preview your FISD GPA impact.</span>'; return; }
      const before = App.gpaNow().weighted, base = [...(s.settings.includeCurrent ? App.currentAsCourses({ useWhatIf: App.hasAnyWhatIf() }) : []), ...App.completedCourses().filter(x => x.id !== existing?.id)];
      const after = GPA.calc([...base, draft], yr).weighted, diff = before != null && after != null ? after - before : null;
      $('#c-prev').innerHTML = `<div class="prev-row">${s1 != null ? `<span>Sem 1: <b>${s1}</b> (${draft.passfail || draft.optOut ? 'excl.' : p1})</span>` : ''}${s2 != null ? `<span>Sem 2: <b>${s2}</b> (${draft.passfail || draft.optOut ? 'excl.' : p2})</span>` : ''}${after != null ? `<span class="prev-gpa">GPA <b>${U.fix(after, 3)}</b>${diff != null ? ` <small class="${diff >= 0 ? 'good' : 'danger'}">(${diff >= 0 ? '+' : ''}${U.fix(diff, 3)})</small>` : ''}</span>` : ''}</div>`;
    };
    m.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { mode = b.dataset.cm; SFX.tap(); m.querySelectorAll('[data-cm]').forEach(x => x.classList.toggle('active', x === b)); $('#cm-quarters').hidden = mode !== 'quarters'; $('#cm-semesters').hidden = mode !== 'semesters'; updatePreview(); });
    $('#c-name').oninput = () => { if ($('#c-name').value.trim().length >= 3) { const g = FISD.guessCourse($('#c-name').value); $('#c-tier').value = g.tier; $('#c-sub').value = g.subject; $('#c-dual').checked = g.dual; $('#c-cr').value = g.credits || 0.5; } updatePreview(); };
    $('#c-ltr').onchange = e => { if (!e.target.value) return; if (!$('#c-s1').value) $('#c-s1').value = e.target.value; else $('#c-s2').value = e.target.value; e.target.value = ''; updatePreview(); };
    m.querySelectorAll('input,select').forEach(el => el.addEventListener('input', updatePreview));
    updatePreview();

    $('#cf').onsubmit = e => {
      e.preventDefault(); const name = $('#c-name').value.trim(); if (!name) return;
      const { s1, s2 } = computeSems(); if (s1 == null && s2 == null) return UI.toast('Enter at least one grade.', 'error');
      const lvl = Number($('#c-lvl').value), guess = FISD.guessCourse(name);
      const obj = { id: existing?.id || U.uid(), source: 'manual', name, tier: Number($('#c-tier').value), tierSet: true, dual: $('#c-dual').checked, subject: $('#c-sub').value, optOutEligible: guess.optOutEligible || $('#c-sub').value === 'finearts' || $('#c-sub').value === 'pe', credits: Number($('#c-cr').value), gradeLevel: lvl, year: lvl === 8 ? 'Middle School (HS Credit)' : `${lvl}th Grade`, s1, s2, qGrades: mode === 'quarters' ? { q1: valNum('#c-q1'), q2: valNum('#c-q2'), q3: valNum('#c-q3'), q4: valNum('#c-q4') } : null, passfail: $('#c-pf').checked, optOut: $('#c-opt').checked, status: 'completed', updatedAt: Date.now() };
      if (isEdit) Object.assign(existing, obj); else s.transcript.push(obj);
      SFX.good(); triggerCelebrate(null, (s1 != null && s1 >= 90) || (s2 != null && s2 >= 90)); Store.saveNow(); UI.close(); location.hash = '#/gpa/courses'; UI.toast(`${U.esc(name)} saved to your GPA.`, 'success');
    };
  },

  tierChart() {
    const rows = []; for (let g = 100; g >= 70; g--) rows.push(`<tr><td>${g}</td><td>${GPA.weightedPoints(g, 3)}</td><td>${GPA.weightedPoints(g, 2)}</td><td>${GPA.weightedPoints(g, 1)}</td><td>${GPA.unweightedPoints(g)}.0</td></tr>`);
    UI.modal(`<h2>FISD Course Grade Weights</h2><p class="muted small">2026–27 Academic Guide, pp. 35–37. Below 70 earns 0 points.</p>
      <div class="tier-list">${[3, 2, 1].map(t => `<div>${tierTag(t)}<small class="muted">${FISD.TIERS[t].desc}</small></div>`).join('')}</div>
      <p class="tiny muted">PLTW Intro to Engineering Design (IED) and Principles of Engineering (POE) are Tier I; upper-level PLTW (DE, AE, CEA, EDD) are Tier II. Dual credit becomes Tier III starting with the Class of 2030.</p>
      <div class="table-wrap tall"><table class="table center"><thead><tr><th>Grade</th><th>Tier III</th><th>Tier II</th><th>Tier I</th><th>4.0</th></tr></thead><tbody>${rows.join('')}<tr><td>&lt;70</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></tbody></table></div>`, { wide: true });
  },
};
