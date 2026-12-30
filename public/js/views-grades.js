/* =========================================================================
   DeetWiz v5 — Home, Grades (Q1–Q4 + One-Time Deltas + What-If + Canvas),
   GPA (Q→S breakdown + Add Course + Auto-Computed Credits & HAC Test Scores)
   Goals & Goal Coach removed for pure Apple simplicity.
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
const tierTag = (t, dual) => `<span class="tag tag-t${t}">${FISD.TIERS[t].name}${dual ? ' · DC' : ''}</span>`;
const gradePill = g => `<span class="g-bubble ${U.gradeClass(g)}">${g == null ? '—' : U.fix(g, 1)}</span>`;
function deltaPill(delta, title = '') {
  if (delta == null || isNaN(delta) || Math.abs(delta) < 0.05) return '';
  const up = delta > 0, txt = `${up ? '+' : ''}${U.fix(delta, 1)}`;
  return `<span class="delta-pill ${up ? 'up' : 'down'}"${title ? ` title="${U.esc(title)}"` : ''}>${txt}</span>`;
}

/* ================================ HOME ================================ */
Views.home = {
  render() {
    const s = Store.s, h = new Date().getHours(), cq = Book.currentQuarter();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const gpa = App.gpaNow(), creds = App.creditSummary(), due = SRS.dueCount(), fresh = SRS.newCount();
    const hrs = U.sum(s.service.map(x => Number(x.hours) || 0));
    const rings = Game.rings();
    const today = U.dateKey(), week = U.dateKey(new Date(Date.now() + 7 * 864e5));
    const upcoming = [
      ...(s.canvas.items || []).filter(i => !i.submitted && i.due && i.due >= today && i.due <= week).map(i => ({ title: i.title, sub: i.courseName, due: i.due, kind: 'Canvas', url: i.url })),
      ...s.classes.flatMap(c => (c.upcoming || []).filter(u => !u.done && u.source !== 'canvas' && u.date && u.date >= today && u.date <= week).map(u => ({ title: u.name, sub: U.cleanClassName(c.name), due: u.date, kind: 'HAC', href: `#/grades/${c.id}` }))),
      ...(s.events || []).filter(e => !e.done && e.date && e.date >= today && e.date <= week).map(e => ({ id: e.id, title: e.title, sub: U.cleanClassName(s.classes.find(c => c.id === e.classId)?.name || '') || 'Reminder', due: e.date, kind: 'Personal', checkable: true })),
    ].sort((a, b) => a.due.localeCompare(b.due));
    const missing = s.canvas.missing || [];
    const anns = s.canvas.announcements || [];
    const unrep = Notif.unreportedAbsences();
    const nextBreak = FISD.CALENDAR.find(e => e.type === 'holiday' && e.date > today);

    return `
    <div class="card hero-apple">
      <div class="hero-copy">
        <p class="subhead">${U.esc(s.profile.schoolName || 'Frisco ISD')}${s.profile.grade ? ` · Grade ${s.profile.grade}` : ''}${nextBreak ? ` · ${U.daysBetween(new Date(), U.parseDate(nextBreak.date))} days to break` : ''}</p>
        <h2>${greet}, ${U.esc(s.profile.firstName || 'there')}.</h2>
        <p class="muted">${Game.LINES[U.hashStr(today) % Game.LINES.length]}</p>
        <div class="ring-legend">
          <span><i style="background:var(--ring-study)"></i>Study <b>${rings.study.label}</b></span>
          <span><i style="background:var(--ring-goals)"></i>Standing <b>${rings.standing.label}</b></span>
          <span><i style="background:var(--ring-move)"></i>Streak <b>${rings.move.label}</b></span>
        </div>
        <div class="hero-actions">
          ${due || fresh ? `<a class="btn btn-primary" href="#/study/smart/all">${due ? `Review ${due} Card${due > 1 ? 's' : ''}` : `Start Studying`}</a>` : `<a class="btn btn-primary" href="#/study">New Study Pack</a>`}
          <a class="btn btn-secondary" href="#/service">Service · ${hrs}h</a>
        </div>
      </div>
      <div class="hero-rings">${UI.activityRings(rings.study.pct, rings.standing.pct, rings.move.pct, 134)}</div>
    </div>

    ${unrep.length ? `<div class="card alert-card">
      <div class="card-head"><h3>${Ico.alert()} Unreported Absence${unrep.length > 1 ? 's' : ''} <span class="tag tag-bad">${unrep.length}</span></h3><a href="#/calendar" class="text-link small">Calendar</a></div>
      <div class="inset-list">${unrep.slice(0, 3).map(ab => {
        const left = Math.max(0, 3 - U.schoolDaysSince(ab.date));
        return `<a class="list-row" href="${ab.date ? `#/calendar/absence/${ab.date}` : '#/calendar'}"><div class="grow"><b class="block">${ab.date ? U.fmtDate(ab.date, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Recent Absence'} · ${U.esc(ab.label)}</b><small class="muted">${left > 0 ? `${left} school day${left === 1 ? '' : 's'} left in FISD 3-day window` : 'Report on your school’s website ASAP'}</small></div><span class="btn btn-sm btn-danger">Report</span></a>`;
      }).join('')}</div>
    </div>` : ''}

    <div class="metrics-4">
      <a class="metric card" href="#/gpa"><span class="m-label">Weighted GPA</span><b class="m-val">${U.fix(gpa.weighted, 3)}</b><span class="m-sub">FISD 6.0 Scale</span></a>
      <a class="metric card" href="#/gpa"><span class="m-label">Unweighted</span><b class="m-val">${U.fix(gpa.unweighted, 3)}</b><span class="m-sub">4.0 Scale</span></a>
      <a class="metric card" href="#/gpa/credits"><span class="m-label">Credits</span><b class="m-val">${U.fix(creds.total.earned, 1)}<small>/26</small></b><span class="m-sub">+${U.fix(creds.total.prog, 1)} in progress</span></a>
      <a class="metric card" href="#/service"><span class="m-label">Service</span><b class="m-val">${hrs}<small>/100h</small></b><span class="m-sub">Graduation cord</span></a>
    </div>

    ${missing.length ? `<div class="card alert-card">
      <div class="card-head"><h3>${Ico.alert()} Missing in Canvas <span class="tag tag-bad">${missing.length}</span></h3></div>
      <div class="inset-list">${missing.slice(0, 4).map(m => `<a class="list-row" href="${U.esc(m.url || '#')}" target="_blank" rel="noopener"><div class="grow"><b class="block ellipsis">${U.esc(m.title)}</b><small class="muted">${U.esc(m.course)}${m.due ? ` · Due ${U.fmtDate(m.due)}` : ''}</small></div>${Ico.ext()}</a>`).join('')}</div>
    </div>` : ''}

    <div class="grid-home">
      <div class="card">
        <div class="card-head"><h3>Classes <span class="muted small">${cq.toUpperCase()}</span></h3><a href="#/grades" class="text-link">See All</a></div>
        ${s.classes.length ? `<div class="inset-list">${s.classes.map(c => { const a = Book.quarterGrade(c, cq), d = Book.visibleDelta(c, cq), cname = U.cleanClassName(c.name); return `<a class="list-row" href="#/grades/${c.id}">
          <span class="dot" style="background:${U.gradeColor(a)}"></span><div class="grow"><b class="ellipsis block">${U.esc(cname)}</b><small class="muted ellipsis block">${U.esc(c.teacher || `Period ${c.period ?? '—'}`)}</small></div>
          <div class="row-grade">${deltaPill(d?.delta, d?.label || '')}${gradePill(a)}</div>${Ico.chev()}</a>`; }).join('')}</div>`
        : UI.empty('', 'No classes synced', 'Tap Sync to pull your schedule from HAC.')}
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h3>Coming Up</h3><a href="#/calendar" class="text-link">Calendar</a></div>
          ${upcoming.length ? `<div class="inset-list">${upcoming.slice(0, 6).map(it => it.checkable
            ? `<div class="list-row"><button class="check-circle" data-a="checkEv" data-id="${it.id}" aria-label="Complete"></button><div class="grow"><b class="ellipsis block">${U.esc(it.title)}</b><small class="muted">${U.esc(it.sub)} · ${U.relDay(it.due)}</small></div></div>`
            : `<a class="list-row" href="${U.esc(it.url || it.href || '#/calendar')}" ${it.url ? 'target="_blank" rel="noopener"' : ''}><div class="grow"><b class="ellipsis block">${U.esc(it.title)}</b><small class="muted">${U.esc(it.sub)} · ${U.relDay(it.due)}</small></div><span class="tag">${it.kind}</span>${it.url ? Ico.ext() : Ico.chev()}</a>`).join('')}</div>`
          : `<p class="muted small">Clear schedule for the next 7 days.</p>`}
        </div>

        ${anns.length ? `<div class="card"><div class="card-head"><h3>Canvas Announcements</h3></div>
          <div class="inset-list">${anns.slice(0, 3).map(a => `<a class="list-row" href="${U.esc(a.url || '#')}" target="_blank" rel="noopener"><div class="grow"><b class="ellipsis block">${U.esc(a.title)}</b><small class="muted block">${U.esc(a.course)}${a.date ? ` · ${U.fmtDate(a.date)}` : ''}</small>${a.message ? `<p class="ann-body">${U.esc(a.message)}</p>` : ''}</div>${Ico.ext()}</a>`).join('')}</div></div>` : ''}
      </div>
    </div>`;
  },
  bind(root) {
    UI.delegate(root, { click: { checkEv: t => { const e = Store.s.events.find(x => x.id === t.dataset.id); if (e) { e.done = true; SFX.good(); Game.logCheck(); Store.save(); App.refresh(); } } } });
  },
};

/* ================================ GRADES ================================ */
Views.grades = {
  q: null, tab: 'asg', whatIf: false, ov: {},
  render(params) {
    if (params[0]) return this.detail(params[0], params[1]);
    const s = Store.s, cq = Book.currentQuarter(), q = this.q || cq;
    const have = k => s.classes.some(c => Book.quarterGrade(c, k) != null);
    const avgs = s.classes.map(c => Book.quarterGrade(c, q)).filter(v => v != null);
    return `
    <div class="toolbar">
      <div class="segmented" role="tablist">${Book.QUARTERS.map(x => `<button role="tab" data-a="q" data-q="${x.key}" class="${x.key === q ? 'active' : ''}" ${have(x.key) || x.key === cq ? '' : 'disabled'}>${x.name}</button>`).join('')}</div>
      <div class="muted small">Average <b class="${U.gradeClass(avgs.length ? U.sum(avgs) / avgs.length : null)}">${avgs.length ? U.fix(U.sum(avgs) / avgs.length, 2) : '—'}</b></div>
    </div>
    ${s.classes.length ? `<div class="class-grid">${s.classes.map(c => {
      const g = Book.quarterGrade(c, q), n = Book.qData(c, q)?.assignments?.length || 0;
      const d = Book.visibleDelta(c, q), barCol = U.gradeColor(g);
      const cname = U.cleanClassName(c.name);
      return `<a class="class-tile card" href="#/grades/${c.id}/${q}">
        <div class="row-between tile-meta"><span class="period-lbl">Period ${c.period ?? '—'}</span>${tierTag(c.tier, c.dual)}</div>
        <div class="tile-main">
          <div class="tile-head">
            <span class="period-chip">P${c.period ?? '—'}</span>
            <h3 class="ellipsis">${U.esc(cname)}</h3>
          </div>
          <small class="muted ellipsis block tile-teacher">${U.esc(c.teacher || '')}</small>
          <div class="tile-grade">
            ${deltaPill(d?.delta, d?.label || '')}
            <span class="g-bubble lg ${U.gradeClass(g)}">${U.fix(g, 1)}</span>
          </div>
        </div>
        ${UI.bar(g ?? 0, barCol)}
        <div class="tile-foot">
          <small class="muted ellipsis">${c.teacher ? `<span class="mob-only">${U.esc(c.teacher)} · </span>` : ''}${n} assignment${n === 1 ? '' : 's'}</small>
        </div>
      </a>`; }).join('')}</div>`
    : `<div class="card">${UI.empty('', 'No classes found', 'Tap Sync to pull your current classes from HAC.', '<button class="btn btn-primary" data-a="sync">Sync Now</button>')}</div>`}`;
  },

  key(c, q) { return `${c.id}:${q}`; },
  detail(id, qParam) {
    const s = Store.s, c = s.classes.find(x => x.id === id);
    if (!c) return UI.empty('', 'Class not found', '', '<a class="btn btn-primary" href="#/grades">Back to Grades</a>');
    const cq = Book.currentQuarter(), q = qParam || cq, ov = this.ov[this.key(c, q)];
    const tab = ['asg', 'cfg'].includes(this.tab) ? this.tab : 'asg';
    const data = Book.withOverlay(Book.qData(c, q), ov), { breakdown } = Book.average(data);
    const shown = Book.quarterGrade(c, q, ov), real = Book.quarterGrade(c, q);
    const tier = GPA.effectiveTier(c, s.profile.gradYear);
    const b1 = Book.semesterBreakdown(c, 's1'), b2 = Book.semesterBreakdown(c, 's2');
    const list = data.assignments.map((a, i) => ({ ...a, i })).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const clsDelta = Book.visibleDelta(c, q);
    const cname = U.cleanClassName(c.name);

    return `
    <div class="detail-nav"><a href="#/grades" class="back-link">${Ico.back()} Grades</a><div class="btn-row">${c.teacherEmail ? `<a class="text-link" href="mailto:${U.esc(c.teacherEmail)}">${Ico.mail()} Email</a>` : ''}${c.canvasUrl ? `<a class="text-link" href="${U.esc(c.canvasUrl)}" target="_blank" rel="noopener">Canvas ${Ico.ext()}</a>` : ''}</div></div>
    <div class="card class-banner">
      <div class="grow">
        <div class="row gap">${tierTag(c.tier, c.dual)}${c.credits >= 1 ? '<span class="tag">2-Credit</span>' : ''}${c.rc?.[q] != null ? '<span class="tag tag-good">Final</span>' : ''}${c.ipr?.mark != null ? `<span class="tag">IPR ${c.ipr.mark}</span>` : ''}</div>
        <h2>${U.esc(cname)}</h2>
        <p class="muted small">${[c.teacher, c.period ? `Period ${c.period}` : '', c.room ? `Room ${c.room}` : ''].filter(Boolean).map(U.esc).join(' · ')}</p>
        ${c.ipr?.comment ? `<p class="tiny muted">Teacher note: ${U.esc(c.ipr.comment)}</p>` : ''}
        <div class="segmented sm">${Book.QUARTERS.map(x => `<a href="#/grades/${c.id}/${x.key}" class="${x.key === q ? 'active' : ''} ${Book.quarterGrade(c, x.key) == null && x.key !== cq ? 'disabled' : ''}">${x.name}</a>`).join('')}</div>
      </div>
      <div class="banner-grade">
        ${UI.ring(shown ?? 0, 114, 9, U.gradeColor(shown), `<b class="${U.gradeClass(shown)}">${U.fix(shown, 1)}</b><small>${q.toUpperCase()}</small>`)}
        ${Book.hasOverlay(ov) && shown != null && real != null ? `<small class="warn">Actual ${U.fix(real, 1)} (${shown - real >= 0 ? '+' : ''}${U.fix(shown - real, 1)})</small>`
        : clsDelta ? `<div class="banner-delta">${deltaPill(clsDelta.delta)}<small class="muted ellipsis">${U.esc(clsDelta.label)}</small></div>` : ''}
      </div>
    </div>

    <div class="segmented full">
      <button data-a="tab" data-t="asg" class="${tab === 'asg' ? 'active' : ''}">Assignments (${list.length})</button>
      <button data-a="tab" data-t="cfg" class="${tab === 'cfg' ? 'active' : ''}">Quarters & GPA</button>
    </div>

    ${tab === 'asg' ? `
    <div class="grid-2-1">
      <div class="card">
        <div class="card-head"><h3>Assignments · ${q.toUpperCase()}</h3>
          <label class="switch"><input type="checkbox" data-a="whatif" ${this.whatIf ? 'checked' : ''}/><span></span> What-If</label></div>
        ${this.whatIf ? `<div class="whatif-bar"><span>Edit scores or add hypothetical assignments. Nothing real changes.</span>${Book.hasOverlay(ov) ? '<button class="btn btn-sm btn-secondary" data-a="clearOv">Reset</button>' : ''}</div>
        <form class="add-asg" data-a="addAsg"><input name="name" placeholder="Assignment name" required/>
          <select name="category">${(data.categories.length ? data.categories : [{ name: 'Assessment of Learning' }, { name: 'Progress Check for Learning' }]).map(k => `<option>${U.esc(k.name)}</option>`).join('')}</select>
          <input name="score" type="number" step="any" placeholder="Score" required inputmode="decimal"/><input name="total" type="number" step="any" value="100" required inputmode="decimal"/><button class="btn btn-primary">Add</button></form>` : ''}
        <div class="inset-list">${list.length ? list.map(a => {
          const pct = a.score != null && a.total ? a.score / a.total * 100 : null;
          const imp = Book.assignmentImpact(data, a.i);
          return `<div class="list-row ${a.hypo ? 'hypo' : ''} ${a.dropped ? 'dropped' : ''}">
            <div class="grow"><b class="block asg-title">${U.esc(a.name)}</b><small class="muted">${a.date ? U.fmtDate(a.date) + ' · ' : ''}${U.esc(a.category)}${a.status ? ` · ${U.esc(a.status)}` : ''}</small></div>
            <div class="asg-sc">${this.whatIf && !a.hypo ? `<input class="score-in" type="number" step="any" data-a="edit" data-i="${a.i}" value="${a.score ?? ''}" placeholder="—" inputmode="decimal"/>` : `<b>${a.score ?? '—'}</b>`}<small class="muted">/${a.total}</small></div>
            <span class="asg-pct ${U.gradeClass(pct)}">${pct == null ? '' : U.fix(pct, 0) + '%'}</span>
            ${deltaPill(imp, 'Impact on quarter average')}
            ${this.whatIf ? (a.hypo ? `<button class="icon-btn sm" data-a="delHypo" data-i="${a.i}">✕</button>` : `<button class="icon-btn sm" data-a="drop" data-i="${a.i}" title="${a.dropped ? 'Restore' : 'Exclude'}">${a.dropped ? '↩' : '⊘'}</button>`) : ''}
          </div>`; }).join('') : '<p class="muted center small" style="padding:16px">No assignments posted yet.</p>'}</div>
      </div>
      <div class="card"><h3>Categories</h3>
        ${breakdown.length ? breakdown.map(b => `<div class="cat-block"><div class="row-between"><span>${U.esc(b.name)}</span><span class="g-bubble sm ${U.gradeClass(b.pct)}">${U.fix(b.pct, 1)}</span></div>${UI.bar(b.pct, U.gradeColor(b.pct))}<small class="muted">${b.weight ? `${b.weight}% weight · ` : ''}${b.n} graded</small></div>`).join('') : '<p class="muted small">No category breakdown.</p>'}
      </div>
    </div>` : ''}
    ${tab === 'cfg' ? `
    <div class="grid-2">
      <div class="card"><h3>Quarters to Semesters</h3><p class="muted small">FISD averages two quarters into a whole-number semester grade for GPA.</p>
        <div class="year-grid">${Book.QUARTERS.map(x => { const v = Book.quarterGrade(c, x.key); return `<a href="#/grades/${c.id}/${x.key}" class="${x.key === q ? 'sel' : ''}"><small>${x.name}</small><b class="${U.gradeClass(v)}">${v == null ? '—' : Math.round(v)}</b></a>`; }).join('')}
          ${[['Semester 1', b1], ['Semester 2', b2]].map(([lbl, b]) => `<div class="sem"><small>${lbl}${b.qa != null && b.qb != null ? ` (${b.qa}+${b.qb})/2` : ''}</small><b class="${U.gradeClass(b.grade)}">${b.grade ?? '—'}</b><small class="muted">${b.grade != null ? GPA.weightedPoints(b.grade, tier) + ' pts' : ''}</small></div>`).join('')}</div>
      </div>
      <div class="card"><h3>Course GPA Settings</h3>
        <label>FISD Tier<select data-a="set" data-k="tier">${[1, 2, 3].map(t => `<option value="${t}" ${c.tier == t ? 'selected' : ''}>${FISD.TIERS[t].name} (max ${FISD.TIERS[t].max})</option>`).join('')}</select></label>
        <label>Credits<select data-a="set" data-k="credits"><option value="0.5" ${c.credits < 1 ? 'selected' : ''}>1 credit/year (standard)</option><option value="1" ${c.credits >= 1 ? 'selected' : ''}>2 credits/year (counts ×2)</option></select></label>
        <div class="inset-list" style="margin-top:8px">
          <label class="list-row"><span class="grow">Dual Credit${s.profile.gradYear >= 2030 ? ' (Tier III)' : ''}</span><span class="switch"><input type="checkbox" data-a="setb" data-k="dual" ${c.dual ? 'checked' : ''}/><span></span></span></label>
          <label class="list-row"><span class="grow">GPA Opt-Out (11th–12th)</span><span class="switch"><input type="checkbox" data-a="setb" data-k="optOut" ${c.optOut ? 'checked' : ''}/><span></span></span></label>
        </div>
      </div>
    </div>` : ''}`;
  },

  bind(root, params) {
    const s = Store.s;
    if (!params[0]) { UI.delegate(root, { click: { q: t => { SFX.tap(); this.q = t.dataset.q; App.refresh(); }, sync: () => App.sync() } }); return; }
    const c = s.classes.find(x => x.id === params[0]); if (!c) return;
    const q = params[1] || Book.currentQuarter(), k = this.key(c, q);
    const ov = () => (this.ov[k] ||= { added: [], edits: {}, dropped: {} });
    const save = () => { Store.save(); App.refresh(); };
    UI.delegate(root, {
      click: {
        tab: t => { SFX.tap(); this.tab = t.dataset.t; App.refresh(); },
        clearOv: () => { delete this.ov[k]; App.refresh(); },
        drop: t => { const o = ov(); o.dropped[t.dataset.i] = !o.dropped[t.dataset.i]; App.refresh(); },
        delHypo: t => { const o = ov(), base = (Book.qData(c, q)?.assignments || []).length; o.added.splice(Number(t.dataset.i) - base, 1); App.refresh(); },
      },
      change: {
        whatif: t => { SFX.tap(); this.whatIf = t.checked; App.refresh(); },
        edit: t => { const o = ov(); if (t.value === '') delete o.edits[t.dataset.i]; else o.edits[t.dataset.i] = Number(t.value); App.refresh(); },
        set: t => { const key = t.dataset.k; c[key] = ['tier', 'credits'].includes(key) ? Number(t.value) : t.value; save(); },
        setb: t => { c[t.dataset.k] = t.checked; save(); },
      },
      submit: { addAsg: f => { const d = Object.fromEntries(new FormData(f)); ov().added.push({ name: d.name, category: d.category, score: Number(d.score), total: Number(d.total) || 100 }); SFX.tap(); App.refresh(); } },
    });
  },
};

/* ================================ GPA & AUTO-GRADUATION ================================ */
Views.gpa = {
  tab: 'overview',
  render(params) {
    if (params?.[0] && ['overview', 'courses', 'credits'].includes(params[0])) this.tab = params[0];
    const s = Store.s, yr = s.profile.gradYear;
    const gpa = App.gpaNow(), noCur = App.gpaNow({ includeCurrent: false }), hacG = s.hac.gpa || {};
    const curCourses = App.currentAsCourses(), sem = Book.semOf(Book.currentQuarter());
    const doneAll = s.transcript.filter(t => t.status !== 'planned');
    const gradeOrder = t => Number(t.gradeLevel) || (/\d{4}/.test(t.year || '') ? 9 : 13);
    const shortLbl = (y, gl) => /^\d{4}-\d{4}$/.test(y) ? y.slice(2, 4) + '–' + y.slice(7, 9) : gl === 8 || /middle/i.test(y) ? 'MS' : gl ? `${gl}th` : y.slice(0, 6);
    const buckets = [];
    for (const t of [...doneAll].sort((a, b) => gradeOrder(a) - gradeOrder(b) || String(a.year || '').localeCompare(String(b.year || '')))) {
      const k = t.year || (t.gradeLevel ? `${t.gradeLevel}th` : 'Added');
      let b = buckets.find(x => x.k === k); if (!b) { b = { k, label: shortLbl(k, Number(t.gradeLevel)), items: [] }; buckets.push(b); }
      b.items.push(t);
    }
    const hist = []; let acc = [];
    for (const b of buckets) { acc = acc.concat(b.items); hist.push({ label: b.label, v: GPA.calc(acc, yr).weighted }); }
    if (s.settings.includeCurrent && s.classes.length) hist.push({ label: 'Now', v: gpa.weighted });

    const byGroup = {};
    for (const t of doneAll) { const k = t.year || (t.gradeLevel === 8 ? 'Middle School (HS Credit)' : t.gradeLevel ? `${t.gradeLevel}th Grade` : 'Added Courses'); (byGroup[k] ||= []).push(t); }
    const txRow = c => { const tier = GPA.effectiveTier(c, yr), isManual = c.source === 'manual'; return `<tr>
      <td><b>${U.esc(c.name)}</b>${isManual ? ' <span class="tag tag-blue">Added</span>' : ''}${c.passfail ? ' <span class="tag">P/F</span>' : ''}${c.credits >= 1 ? ' <span class="tag">×2</span>' : ''}</td>
      <td class="center ${U.gradeClass(c.s1)}">${c.s1 ?? '—'}<small class="pts">${GPA.weightedPoints(c.s1, tier) ?? ''}</small></td>
      <td class="center ${U.gradeClass(c.s2)}">${c.s2 ?? '—'}<small class="pts">${GPA.weightedPoints(c.s2, tier) ?? ''}</small></td>
      <td><select class="mini-sel" data-a="t" data-k="tier" data-id="${c.id}">${[1, 2, 3].map(t => `<option value="${t}" ${c.tier == t ? 'selected' : ''}>Tier ${FISD.TIERS[t].short}</option>`).join('')}</select></td>
      <td class="center"><input type="checkbox" data-a="tb" data-k="dual" data-id="${c.id}" ${c.dual ? 'checked' : ''} aria-label="Dual credit"/></td>
      <td class="center"><input type="checkbox" data-a="tb" data-k="optOut" data-id="${c.id}" ${c.optOut ? 'checked' : ''} aria-label="Opt-out"/></td>
      <td class="nowrap">${isManual ? `<button class="icon-btn sm" data-a="editCourse" data-id="${c.id}" aria-label="Edit">✎</button><button class="icon-btn sm" data-a="del" data-id="${c.id}" aria-label="Delete">${Ico.trash()}</button>` : ''}</td></tr>`; };

    const creds = App.creditSummary(), eocs = s.hac.eocs || {}, scores = s.hac.testScores || [];
    const cut = s.rankCutoffs || {};
    const rank = (() => { if (gpa.weighted == null || !cut.top10) return null; const w = gpa.weighted;
      if (w >= cut.top10) return { cls: 'good', t: 'Top 10% — automatic Texas public university admission.' };
      if (cut.q1 && w >= cut.q1) return { cls: 'good', t: `1st quartile · ${U.fix(cut.top10 - w, 3)} from Top 10%.` };
      if (cut.q2 && w >= cut.q2) return { cls: 'warn', t: `2nd quartile · ${U.fix(cut.q1 - w, 3)} from 1st.` };
      return { cls: 'muted', t: 'Every semester strengthens your standing.' }; })();

    return `
    <div class="grid-2">
      <div class="card gpa-hero">
        <div class="row-between"><span class="m-label">FISD Weighted GPA</span><button class="btn btn-sm btn-primary" data-a="addCourse">${Ico.plus()} Add Course</button></div>
        <b class="gpa-big">${U.fix(gpa.weighted, 3)}</b>
        <span class="muted small">5 decimals ${U.fix(gpa.weighted, 5)}${hacG.weighted ? ` · HAC ${U.fix(hacG.weighted, 3)}` : ''}</span>
        ${UI.sparkline(hist.map(h => h.v))}<div class="hist-lbls">${hist.map(h => `<span>${h.label}</span>`).join('')}</div>
      </div>
      <div class="card gpa-hero">
        <div class="row-between"><span class="m-label">Unweighted GPA</span><button class="btn btn-sm btn-secondary" data-a="ref">FISD Scale</button></div>
        <b class="gpa-big">${U.fix(gpa.unweighted, 3)}</b>
        <span class="muted small">4.0 Scale · ${U.fix(creds.total.earned, 1)} credits earned${hacG.rank ? ` · Rank ${U.esc(hacG.rank)}` : ''}</span>
        <div class="row gap" style="margin-top:10px">
          <span class="tag ${gpa.weighted >= 4 ? 'tag-good' : ''}">${gpa.weighted >= 4 ? 'Honor Graduate Track (4.0+)' : 'Honor Grad needs 4.0'}</span>
          ${s.hac.attendance?.absences != null ? `<a class="tag" href="#/calendar">Attendance: ${s.hac.attendance.absences} abs · ${s.hac.attendance.tardies} tardy</a>` : ''}
        </div>
        <label class="switch" style="margin-top:12px"><input type="checkbox" data-a="incl" ${s.settings.includeCurrent ? 'checked' : ''}/><span></span> Include current year (${s.classes.length} classes)${s.settings.includeCurrent && s.classes.length ? ` <small class="muted">· transcript ${U.fix(noCur.weighted, 3)}</small>` : ''}</label>
      </div>
    </div>

    <div class="segmented full">
      <button data-a="gtab" data-t="overview" class="${this.tab === 'overview' ? 'active' : ''}">Semesters</button>
      <button data-a="gtab" data-t="courses" class="${this.tab === 'courses' ? 'active' : ''}">Courses (${doneAll.length})</button>
      <button data-a="gtab" data-t="credits" class="${this.tab === 'credits' ? 'active' : ''}">Credits & Exams</button>
    </div>

    ${this.tab === 'overview' ? `
    ${curCourses.length ? `<div class="card">
      <div class="card-head"><div><h3>Semester Averages</h3><p class="muted small">${sem === 's1' ? '(Q1 + Q2) ÷ 2 → Semester 1' : '(Q3 + Q4) ÷ 2 → Semester 2'}</p></div></div>
      <div class="inset-list">${curCourses.map(c => {
        const b = sem === 's1' ? c.b1 : c.b2, t = GPA.effectiveTier(c, yr), pts = b.grade != null ? GPA.weightedPoints(b.grade, t) : null;
        const qaLbl = sem === 's1' ? 'Q1' : 'Q3', qbLbl = sem === 's1' ? 'Q2' : 'Q4';
        return `<a class="list-row sem-row" href="#/grades/${c.id}">
          <div class="grow">
            <div class="sem-top"><b class="ellipsis">${U.esc(U.cleanClassName(c.name))}</b>${tierTag(t, c.dual)}</div>
            <div class="sem-meta">
              <span>${qaLbl} <b class="${U.gradeClass(b.qa)}">${b.qa ?? '—'}</b></span>
              <span class="muted">·</span>
              <span>${qbLbl} <b class="${U.gradeClass(b.qb)}">${b.qb ?? '—'}</b></span>
              ${pts != null ? `<span class="muted">·</span><span class="sem-pts"><b>${pts}</b> pts</span>` : ''}
            </div>
          </div>
          <span class="g-bubble ${U.gradeClass(b.grade)}">${b.grade ?? '—'}</span>
        </a>`;
      }).join('')}</div>
    </div>` : `<div class="card">${UI.empty('', 'No active classes synced', 'Tap Sync to calculate your semester grades toward FISD GPA.')}</div>`}` : ''}

    ${this.tab === 'courses' ? `
    <div class="card">
      <div class="card-head"><div><h3>Transcript & Added Courses</h3><p class="muted small">Synced from HAC plus any courses you add (middle school HS credit, summer, Frisco Flex, transfer).</p></div>
        <button class="btn btn-primary btn-sm" data-a="addCourse">${Ico.plus()} Add Course</button></div>
      ${Object.keys(byGroup).length ? Object.entries(byGroup).sort().map(([y, cs]) => { const g = GPA.calc(cs, yr); return `<div class="year-sec"><div class="year-hdr"><h4>${U.esc(y)}</h4><span class="muted small">${U.fix(g.weighted, 3)} W · ${U.fix(g.unweighted, 3)} UW</span></div>
        <div class="table-wrap"><table class="table"><thead><tr><th>Course</th><th class="center">S1</th><th class="center">S2</th><th>Tier</th><th class="center">DC</th><th class="center">Opt-Out</th><th></th></tr></thead><tbody>${cs.map(txRow).join('')}</tbody></table></div></div>`; }).join('')
      : `<div class="empty"><p class="muted">No past transcript courses yet. Add any HS-credit courses you’ve taken above.</p></div>`}
    </div>` : ''}

    ${this.tab === 'credits' ? `
    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Credits Toward Graduation</h3><span class="tag tag-good">${U.fix(creds.total.earned, 1)} / 26 earned</span></div>
        <p class="muted small">Automatically calculated from your HAC transcript, active classes, and added courses.</p>
        <div class="cred-list">${FISD.GRAD_REQS.map(r => { const o = creds.out[r.key], tot = o.earned + o.prog; return `<div class="cred-row">
          <div class="row-between"><span>${FISD.SUBJECTS[r.key]}</span><small class="${tot >= r.need ? 'good' : 'muted'}"><b>${U.fix(o.earned, 1)}</b>${o.prog ? ` + ${U.fix(o.prog, 1)}` : ''} / ${r.need}</small></div>
          <div class="stack-bar"><i style="width:${Math.min(100, o.earned / r.need * 100)}%;background:var(--green)"></i><i style="width:${Math.min(100, o.prog / r.need * 100)}%;background:var(--blue)"></i></div></div>`; }).join('')}</div>
      </div>

      <div class="stack">
        <div class="card">
          <h3>STAAR EOCs & Test Scores</h3>
          <p class="muted small">Pulled automatically from HAC Test Scores.</p>
          <div class="inset-list">${FISD.EOCS.map(e => { const hit = eocs[e.key]; return `<div class="list-row"><span class="grow">${e.name}</span>${hit ? `<span class="tag tag-good">${U.titleCase(hit.status)}${hit.score ? ` · ${hit.score}` : ''}</span>` : '<span class="tag">Pending in HAC</span>'}</div>`; }).join('')}</div>
          ${scores.length ? `<h4 style="margin-top:14px">Standardized Tests</h4><div class="inset-list">${scores.map(x => `<div class="list-row"><div class="grow"><b>${U.esc(x.name)}</b><small class="muted block">${U.esc(x.date || '')}${x.level ? ` · ${U.esc(x.level)}` : ''}</small></div><b>${x.score}</b></div>`).join('')}</div>` : ''}
        </div>

        <div class="card">
          <h3>Class Rank Cutoffs</h3>
          <p class="muted small">Optional: enter your campus Student Portal cutoffs (Top 10% = Texas auto-admit; UT Austin = Top 6%).</p>
          <div class="grid2">${[['top10', 'Top 10%'], ['q1', '1st Quartile'], ['q2', '2nd Quartile'], ['q3', '3rd Quartile']].map(([k, l]) => `<label>${l}<input type="number" step="0.001" data-a="cut" data-k="${k}" value="${cut[k] ?? ''}" inputmode="decimal"/></label>`).join('')}</div>
          ${rank ? `<p class="small ${rank.cls}"><b>${rank.t}</b></p>` : ''}
        </div>
      </div>
    </div>` : ''}`;
  },

  bind(root) {
    const s = Store.s, save = () => { Store.save(); App.refresh(); };
    UI.delegate(root, {
      click: {
        gtab: t => { SFX.tap(); this.tab = t.dataset.t; App.refresh(); },
        ref: () => this.tierChart(),
        addCourse: () => this.courseModal(),
        editCourse: t => this.courseModal(s.transcript.find(c => c.id === t.dataset.id)),
        del: t => { s.transcript = s.transcript.filter(c => c.id !== t.dataset.id); SFX.tap(); save(); },
      },
      change: {
        t: t => { const c = s.transcript.find(x => x.id === t.dataset.id); c[t.dataset.k] = Number(t.value); c.tierSet = true; save(); },
        tb: t => { const c = s.transcript.find(x => x.id === t.dataset.id); c[t.dataset.k] = t.checked; if (t.dataset.k === 'dual') c.tierSet = true; save(); },
        incl: t => { s.settings.includeCurrent = t.checked; save(); },
        cut: t => { s.rankCutoffs[t.dataset.k] = t.value === '' ? null : Number(t.value); save(); },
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
        <div class="segmented sm full" style="margin:6px 0 12px"><button type="button" data-cm="quarters" class="${mode === 'quarters' ? 'active' : ''}">Q1–Q4 (Auto-Averages)</button><button type="button" data-cm="semesters" class="${mode === 'semesters' ? 'active' : ''}">Sem 1 & Sem 2</button></div>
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
            <label class="list-row"><span class="grow">GPA Opt-Out</span><span class="switch"><input type="checkbox" id="c-opt" ${existing?.optOut ? 'checked' : ''}/><span></span></span></label>
          </div>
        </details>
        <button class="btn btn-primary btn-lg btn-block">${isEdit ? 'Save Course' : 'Add to GPA'}</button>
      </form>`, { wide: true });

    const $ = sel => m.querySelector(sel), valNum = sel => { const v = $(sel).value; return v === '' ? null : Number(v); };
    const computeSems = () => mode === 'quarters'
      ? { s1: GPA.avgQuarters(valNum('#c-q1'), valNum('#c-q2')), s2: GPA.avgQuarters(valNum('#c-q3'), valNum('#c-q4')) }
      : { s1: valNum('#c-s1') != null ? Math.round(valNum('#c-s1')) : null, s2: valNum('#c-s2') != null ? Math.round(valNum('#c-s2')) : null };
    const updatePreview = () => {
      const { s1, s2 } = computeSems();
      const draft = { tier: Number($('#c-tier').value), dual: $('#c-dual').checked, credits: Number($('#c-cr').value), passfail: $('#c-pf').checked, optOut: $('#c-opt').checked, s1, s2 };
      const t = GPA.effectiveTier(draft, yr), p1 = GPA.weightedPoints(s1, t), p2 = GPA.weightedPoints(s2, t);
      if (s1 == null && s2 == null) { $('#c-prev').innerHTML = '<span class="muted small">Enter grades to preview your FISD GPA impact.</span>'; return; }
      const before = App.gpaNow().weighted, base = [...(s.settings.includeCurrent ? App.currentAsCourses() : []), ...App.completedCourses().filter(x => x.id !== existing?.id)];
      const after = GPA.calc([...base, draft], yr).weighted, diff = before != null && after != null ? after - before : null;
      $('#c-prev').innerHTML = `<div class="prev-row">${s1 != null ? `<span>Sem 1: <b>${s1}</b> (${draft.passfail || draft.optOut ? 'excl.' : p1})</span>` : ''}${s2 != null ? `<span>Sem 2: <b>${s2}</b> (${draft.passfail || draft.optOut ? 'excl.' : p2})</span>` : ''}${after != null ? `<span class="prev-gpa">GPA <b>${U.fix(after, 3)}</b>${diff != null ? ` <small class="${diff >= 0 ? 'good' : 'danger'}">(${diff >= 0 ? '+' : ''}${U.fix(diff, 3)})</small>` : ''}</span>` : ''}</div>`;
    };
    m.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { mode = b.dataset.cm; SFX.tap(); m.querySelectorAll('[data-cm]').forEach(x => x.classList.toggle('active', x === b)); $('#cm-quarters').hidden = mode !== 'quarters'; $('#cm-semesters').hidden = mode !== 'semesters'; updatePreview(); });
    $('#c-name').oninput = () => { if ($('#c-name').value.trim().length >= 3) { const g = FISD.guessCourse($('#c-name').value); $('#c-tier').value = g.tier; $('#c-sub').value = g.subject; $('#c-dual').checked = g.dual; $('#c-cr').value = g.credits; } updatePreview(); };
    $('#c-ltr').onchange = e => { if (!e.target.value) return; if (!$('#c-s1').value) $('#c-s1').value = e.target.value; else $('#c-s2').value = e.target.value; e.target.value = ''; updatePreview(); };
    m.querySelectorAll('input,select').forEach(el => el.addEventListener('input', updatePreview));
    updatePreview();

    $('#cf').onsubmit = e => {
      e.preventDefault(); const name = $('#c-name').value.trim(); if (!name) return;
      const { s1, s2 } = computeSems(); if (s1 == null && s2 == null) return UI.toast('Enter at least one grade.', 'error');
      const lvl = Number($('#c-lvl').value);
      const obj = { id: existing?.id || U.uid(), source: 'manual', name, tier: Number($('#c-tier').value), tierSet: true, dual: $('#c-dual').checked, subject: $('#c-sub').value, credits: Number($('#c-cr').value), gradeLevel: lvl, year: lvl === 8 ? 'Middle School (HS Credit)' : `${lvl}th Grade`, s1, s2, qGrades: mode === 'quarters' ? { q1: valNum('#c-q1'), q2: valNum('#c-q2'), q3: valNum('#c-q3'), q4: valNum('#c-q4') } : null, passfail: $('#c-pf').checked, optOut: $('#c-opt').checked, status: 'completed' };
      if (isEdit) Object.assign(existing, obj); else s.transcript.push(obj);
      SFX.good(); Store.save(); UI.close(); this.tab = 'courses'; UI.toast(`${U.esc(name)} saved to your GPA.`, 'success'); App.refresh();
    };
  },

  tierChart() {
    const rows = []; for (let g = 100; g >= 70; g--) rows.push(`<tr><td>${g}</td><td>${GPA.weightedPoints(g, 3)}</td><td>${GPA.weightedPoints(g, 2)}</td><td>${GPA.weightedPoints(g, 1)}</td><td>${GPA.unweightedPoints(g)}.0</td></tr>`);
    UI.modal(`<h2>FISD Course Grade Weights</h2><p class="muted small">2026–27 Academic Guide, p.35. Below 70 earns 0 points.</p>
      <div class="tier-list">${[3, 2, 1].map(t => `<div>${tierTag(t)}<small class="muted">${FISD.TIERS[t].desc}</small></div>`).join('')}</div>
      <p class="tiny muted">Dual credit becomes Tier III starting with the Class of 2030.</p>
      <div class="table-wrap tall"><table class="table center"><thead><tr><th>Grade</th><th>Tier III</th><th>Tier II</th><th>Tier I</th><th>4.0</th></tr></thead><tbody>${rows.join('')}<tr><td>&lt;70</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></tbody></table></div>`, { wide: true });
  },
};
