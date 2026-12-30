/* =========================================================================
   DeetWiz v5 — Dedicated Community Service Hub (Frisco ISD Portal → Xello
   with Visual 2-Step Guide) & Apple Account Settings (Multi-User Switcher,
   Notifications, Auto-Connect Canvas fisd.instructure.com + Visual Guides,
   No Counselor)
   ========================================================================= */
window.Views = window.Views || {};

const PORTAL_URL = FISD.PORTAL_URL || 'https://portal.friscoisd.org/ui/dashboard';
const CANVAS_URL = FISD.CANVAS_URL || 'https://fisd.instructure.com';

/* =========================== COMMUNITY SERVICE =========================== */
Views.service = {
  render() {
    const s = Store.s, list = [...s.service].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = U.sum(list.map(x => Number(x.hours) || 0));
    const logged = U.sum(list.filter(x => x.xello).map(x => Number(x.hours) || 0));
    const pending = U.round(total - logged, 1);
    const deadline = s.profile.gradYear ? `${s.profile.gradYear}-04-01` : null;
    const daysLeft = deadline ? U.daysBetween(new Date(), U.parseDate(deadline)) : null;

    return `
    <div class="card hero-apple hero-magic">
      <div class="wiz-stars" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
      <div class="hero-copy">
        <p class="subhead wiz-eyebrow"><span class="wiz-glyph" aria-hidden="true">✦</span> FISD Community Service Cord · 100 Hours</p>
        <h2>${U.fix(total, 1)} of 100 Hours</h2>
        <p class="muted">${logged ? `${U.fix(logged, 1)}h marked submitted in Xello` : 'Personal tracker — log hours below, then submit officially in Frisco ISD Portal → Xello.'}${pending > 0 ? ` · ${U.fix(pending, 1)}h pending Xello` : ''}${daysLeft != null && daysLeft > 0 ? ` · ${daysLeft} days until Apr 1, ${deadline.slice(0, 4)}` : ''}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-a="add">${Ico.plus()} Log Service Hours</button>
          <a class="btn btn-secondary" href="${PORTAL_URL}" target="_blank" rel="noopener">Open FISD Portal ${Ico.ext()}</a>
          ${list.length ? `<button class="btn btn-secondary" data-a="print">Export Sheet</button>` : ''}
        </div>
      </div>
      <div class="hero-rings">${UI.ring(Math.min(100, total), 124, 10, 'var(--green)', `<b>${Math.min(100, Math.round(total))}%</b><small>Cord</small>`)}</div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Service Log</h3><span class="muted small">${list.length} entr${list.length === 1 ? 'y' : 'ies'}</span></div>
      ${list.length ? `<div class="inset-list">${list.map(x => `<div class="list-row svc-item">
        <div class="svc-hrs"><b>${x.hours}h</b></div>
        <div class="grow">
          <b class="block">${U.esc(x.org)}${x.activity ? ` · ${U.esc(x.activity)}` : ''}</b>
          <small class="muted block">${x.date ? U.fmtDate(x.date, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}${x.supervisor ? ` · Supervisor: ${U.esc(x.supervisor)}` : ''}</small>
          ${x.desc ? `<small class="muted block">${U.esc(x.desc)}</small>` : ''}
        </div>
        ${x.xello ? `<span class="tag tag-good">In Xello ✓</span>` : `<button class="btn btn-sm btn-primary" data-a="xello" data-id="${x.id}">Submit to Xello</button>`}
        <button class="icon-btn sm" data-a="del" data-id="${x.id}" aria-label="Delete">${Ico.trash()}</button>
      </div>`).join('')}</div>`
      : UI.empty('', 'No hours logged yet', 'Log your volunteer hours here — DeetWiz saves them to your cloud account and guides you straight through Frisco ISD Portal → Xello.', `<button class="btn btn-primary" data-a="add">${Ico.plus()} Log Your First Hours</button>`)}
    </div>

    <div class="card">
      <h3>FISD Guidelines</h3>
      <ul class="bullet-list muted small">
        <li>Complete <b>100 hours</b> during grades 9–12 (including summers) outside the school day for a non-profit or community organization to earn a graduation cord.</li>
        <li>Official approval happens inside <b>Xello</b> via the <a class="text-link" href="${PORTAL_URL}" target="_blank" rel="noopener">Frisco ISD Portal</a> by <b>April 1</b> of senior year (use your HAC login, then tap Xello and sign in with your FISD school email if prompted).</li>
        <li>Not eligible: donations of money/goods, unpaid babysitting, or tutoring a sibling.</li>
      </ul>
    </div>`;
  },

  addModal() {
    const m = UI.modal(`<h2>Log Community Service</h2>
      <p class="muted small">Captured with the exact fields Frisco ISD Xello requires.</p>
      <form id="sf">
        <label>Organization Name<input name="org" placeholder="e.g. Frisco Family Services, Red Cross" required/></label>
        <div class="grid2">
          <label>Activity / Role<input name="activity" placeholder="Food pantry volunteer" required/></label>
          <label>Hours<input name="hours" type="number" step="0.5" min="0.5" max="200" placeholder="2.5" inputmode="decimal" required/></label>
        </div>
        <div class="grid2">
          <label>Date Completed<input name="date" type="date" value="${U.dateKey()}" required/></label>
          <label>Supervisor Name<input name="supervisor" placeholder="Coordinator name"/></label>
        </div>
        <label>Supervisor Email or Phone<input name="contact" placeholder="coordinator@org.org"/></label>
        <label>Description / Reflection<textarea name="desc" rows="3" placeholder="What you did and how it helped the community…"></textarea></label>
        <p class="tiny warn" id="sf-warn" hidden></p>
        <button class="btn btn-primary btn-lg btn-block">Save & Submit to Xello</button>
      </form>`, { wide: true });

    const checkElig = () => {
      const txt = (m.querySelector('[name=org]').value + ' ' + m.querySelector('[name=activity]').value + ' ' + m.querySelector('[name=desc]').value).toLowerCase();
      const w = m.querySelector('#sf-warn');
      if (/babysit|donat|sibling|brother|sister/.test(txt)) { w.hidden = false; w.textContent = 'Heads up: FISD guidelines generally exclude donations, babysitting, or tutoring siblings.'; }
      else w.hidden = true;
    };
    m.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', checkElig));

    m.querySelector('#sf').onsubmit = e => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
      const entry = { id: U.uid(), org: d.org.trim(), activity: d.activity.trim(), hours: Number(d.hours), date: d.date, supervisor: d.supervisor.trim(), contact: d.contact.trim(), desc: d.desc.trim(), xello: false, updatedAt: Date.now() };
      Store.s.service.push(entry); Game.markActive(); SFX.good(); window.LiquidGlass?.sparkle(); Store.saveNow(); UI.close(); App.refresh();
      this.xelloSheet(entry);
    };
  },

  xelloVisualSteps() {
    return `<div class="install-steps" style="margin:10px 0 14px">
      <div class="install-step">
        <div class="step-meta"><span class="step-num">1</span><div class="grow"><b>Open Frisco ISD Portal & Tap Xello</b><small class="muted block">Sign in with your HAC ID & password (then school email if Xello asks)</small></div></div>
        <div class="mock-frame" aria-hidden="true">
          <svg viewBox="0 0 320 62" class="mock-svg">
            <rect x="6" y="6" width="308" height="50" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
            <text x="18" y="24" fill="var(--muted)" font-size="10.5" font-weight="600" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">portal.friscoisd.org/ui/dashboard</text>
            <rect x="18" y="31" width="54" height="18" rx="6" fill="var(--surface-2)"/>
            <text x="29" y="43" fill="var(--muted)" font-size="10" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">HAC</text>
            <rect x="80" y="31" width="60" height="18" rx="6" fill="var(--surface-2)"/>
            <text x="90" y="43" fill="var(--muted)" font-size="10" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">Canvas</text>
            <rect x="148" y="29" width="76" height="22" rx="7" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.6"/>
            <text x="169" y="44" fill="var(--blue)" font-size="11" font-weight="700" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">Xello</text>
          </svg>
        </div>
      </div>
      <div class="install-step">
        <div class="step-meta"><span class="step-num">2</span><div class="grow"><b>Paste into Community Service & Verify</b><small class="muted block">Copy any field below, submit in Xello, then tap Mark as Submitted</small></div></div>
      </div>
    </div>`;
  },

  xelloSheet(x) {
    const s = Store.s;
    const fields = [
      ['Organization', x.org],
      ['Activity', x.activity || 'Community Service'],
      ['Date', x.date],
      ['Hours', String(x.hours)],
      ['Supervisor / Contact', [x.supervisor, x.contact].filter(Boolean).join(' · ') || '—'],
      ['Description', x.desc || `${x.activity || 'Volunteered'} at ${x.org}.`],
    ];
    const summary = fields.map(([k, v]) => `${k}: ${v}`).join('\n');
    const m = UI.modal(`<h2>Submit to Xello</h2>
      ${this.xelloVisualSteps()}
      ${s.profile.schoolEmail ? `<div class="inset-list" style="margin-bottom:10px"><div class="list-row"><div class="grow"><small class="muted block">FISD School Email (if Xello asks)</small><b>${U.esc(s.profile.schoolEmail)}</b></div><button type="button" class="btn btn-sm btn-secondary" data-copy="${U.esc(s.profile.schoolEmail)}">${Ico.copy()} Copy</button></div></div>` : ''}
      <div class="inset-list">${fields.map(([k, v]) => `<div class="list-row"><div class="grow"><small class="muted block">${k}</small><b>${U.esc(v)}</b></div><button type="button" class="btn btn-sm btn-secondary" data-copy="${U.esc(v)}">${Ico.copy()} Copy</button></div>`).join('')}</div>
      <div class="sheet-actions" style="margin-top:14px">
        <a class="btn btn-primary btn-lg btn-block" href="${PORTAL_URL}" target="_blank" rel="noopener">Open FISD Portal → Xello ${Ico.ext()}</a>
        <div class="sheet-actions-2">
          <button type="button" class="btn btn-secondary btn-block" id="copyAll">${Ico.copy()} Copy All</button>
          <button type="button" class="btn btn-good btn-block" id="markDone">${Ico.check()} Submitted</button>
        </div>
      </div>`, { wide: true });

    m.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.copy); SFX.tap(); b.textContent = 'Copied ✓'; setTimeout(() => b.innerHTML = `${Ico.copy()} Copy`, 1200); });
    m.querySelector('#copyAll').onclick = () => { navigator.clipboard?.writeText(summary); SFX.tap(); UI.toast('All fields copied.', 'success'); };
    m.querySelector('#markDone').onclick = () => {
      const target = Store.s.service.find(e => e.id === x.id);
      if (target) { target.xello = true; target.xelloAt = Date.now(); target.updatedAt = Date.now(); SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow(); UI.close(); UI.toast('Marked as submitted in Xello.', 'success'); App.refresh(); }
    };
  },

  exportSheet() {
    const s = Store.s, total = U.sum(s.service.map(x => Number(x.hours) || 0));
    const rowsHtml = s.service.map(x => `<tr><td>${U.esc(x.date || '')}</td><td>${U.esc(x.org)}</td><td>${U.esc(x.activity || x.desc || '')}</td><td><b>${x.hours}</b></td><td>${U.esc([x.supervisor, x.contact].filter(Boolean).join(' · '))}</td><td>${x.xello ? 'Submitted' : 'Pending'}</td></tr>`).join('');
    const plain = `FISD Community Service Verification Log\n${s.profile.name} · ${s.profile.schoolName || 'Frisco ISD'} · Total: ${U.fix(total, 1)} hours\n\n` +
      s.service.map(x => `${x.date || ''} | ${x.org} | ${x.activity || x.desc || ''} | ${x.hours}h | ${x.xello ? 'In Xello' : 'Pending'}`).join('\n');
    const m = UI.modal(`<div class="print-sheet">
      <h2>Community Service Log</h2>
      <p class="muted small">${U.esc(s.profile.name)} · ${U.esc(s.profile.schoolName || 'Frisco ISD')}${s.profile.gradYear ? ` · Class of ${s.profile.gradYear}` : ''} · Total: <b>${U.fix(total, 1)} hours</b></p>
      <div class="table-wrap tall"><table class="table"><thead><tr><th>Date</th><th>Organization</th><th>Activity</th><th>Hours</th><th>Supervisor</th><th>Xello</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
      <div class="sheet-actions no-print" style="margin-top:14px">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="sheetPrint">Print / Save PDF</button>
        <button type="button" class="btn btn-secondary btn-block" id="sheetCopy">${Ico.copy()} Copy Text</button>
      </div>
    </div>`, { wide: true });
    m.querySelector('#sheetPrint').onclick = () => { SFX.tap(); window.print(); };
    m.querySelector('#sheetCopy').onclick = () => { navigator.clipboard?.writeText(plain); SFX.good(); UI.toast('Service log copied.', 'success'); };
  },

  bind(root) {
    UI.delegate(root, {
      click: {
        add: () => this.addModal(),
        xello: t => { const x = Store.s.service.find(e => e.id === t.dataset.id); if (x) this.xelloSheet(x); },
        del: async t => {
          const ok = await UI.confirm({ title: 'Remove Service Entry?', message: 'This entry will be removed from your personal service log.', confirmText: 'Remove', danger: true });
          if (ok) { Store.markDeleted('service', t.dataset.id); Store.s.service = Store.s.service.filter(e => e.id !== t.dataset.id); SFX.tap(); Store.saveNow(); App.refresh(); }
        },
        print: () => this.exportSheet(),
      },
    });
  },
};

/* =========================== APPLE-STYLE ACCOUNT =========================== */
Views.account = {
  render() {
    const s = Store.s, cv = s.canvas || {}, accts = Store.listAccounts(), activeId = s.auth.accountId;
    const app = s.profile.appearance || 'auto', nPerm = Notif.permission();
    return `
    <div class="card acct-hero hero-magic">
      <div class="wiz-stars" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span><span>✦</span></div>
      <div class="avatar-stage">
        <div class="avatar-halo" aria-hidden="true"></div>
        <div class="avatar-lg">${U.esc(U.initials(s.profile.name || s.profile.firstName || 'DW'))}</div>
      </div>
      <div class="grow">
        <p class="eyebrow wiz-eyebrow" style="margin-bottom:4px"><span class="wiz-glyph" aria-hidden="true">✦</span> DEETWIZ STUDENT ACCOUNT</p>
        <h2>${U.esc(s.profile.name || 'Student')}</h2>
        <p class="muted">${U.esc(s.profile.schoolName || 'Frisco ISD')}${s.profile.grade ? ` · Grade ${s.profile.grade}` : ''}${s.profile.gradYear ? ` · Class of ${s.profile.gradYear}` : ''}</p>
        <small class="muted">Student ID ${U.esc(s.auth.user || '—')}${s.profile.homeroom && !/^homeroom:?$/i.test(s.profile.homeroom.trim()) ? ` · Homeroom ${U.esc(s.profile.homeroom)}` : ''}${s.profile.locker && !/^locker:?$/i.test(s.profile.locker.trim()) ? ` · Locker ${U.esc(s.profile.locker)}` : ''}</small>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>${Ico.users()} Switch Student Account</h3><button class="btn btn-sm btn-primary" data-a="addAcct">${Ico.plus()} Add Student</button></div>
      <div class="inset-list">${accts.map(a => `<div class="list-row">
        <span class="avatar-sm">${U.esc(U.initials(a.name || a.firstName || 'DW'))}</span>
        <div class="grow"><b class="block ellipsis">${U.esc(a.name)}</b><small class="muted block">${U.esc(a.schoolName || 'Frisco ISD')}${a.grade ? ` · Grade ${a.grade}` : ''}</small></div>
        ${a.accountId === activeId
          ? '<span class="tag tag-blue">Active</span>'
          : `<button class="btn btn-sm btn-secondary" data-a="swAcct" data-id="${a.accountId}">Switch</button><button class="icon-btn sm" data-a="rmAcct" data-id="${a.accountId}" aria-label="Remove">${Ico.trash()}</button>`}
      </div>`).join('')}</div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>Connected Services</h3>
        <div class="inset-list">
          <div class="list-row"><div class="grow"><b>Home Access Center</b><small class="muted block">Synced ${s.auth.lastSync ? U.ago(s.auth.lastSync) : '—'}</small></div><span class="tag tag-good">Connected</span></div>
          <div class="list-row"><div class="grow"><b>Canvas (fisd.instructure.com)</b><small class="muted block">${cv.connected ? `${cv.courses.length} courses · ${cv.items.length} items${cv.fetchedAt ? ` · Synced ${U.ago(cv.fetchedAt)}` : ''}` : 'Not connected — connect in 2 steps to sync due dates'}</small></div>${cv.connected ? '<span class="tag tag-good">Connected</span>' : '<button class="btn btn-sm btn-primary" data-a="canvasTok">Connect</button>'}</div>
          <div class="list-row"><div class="grow"><b>Xello (Frisco ISD Portal)</b><small class="muted block">portal.friscoisd.org · Uses HAC + school email</small></div><button class="btn btn-sm btn-secondary" data-a="xelloGuide">Connect Guide</button></div>
          <div class="list-row"><div class="grow"><b>DeetWiz Cloud Account</b><small class="muted block">${s.auth.cloudSavedAt ? `Backed up ${U.ago(s.auth.cloudSavedAt)}` : 'Encrypted & synced automatically'}</small></div><span class="tag tag-good">Active</span></div>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn btn-primary btn-sm" data-a="sync">Sync All Now</button>
          <button class="btn btn-secondary btn-sm" data-a="reconnect">Update Password</button>
        </div>
      </div>

      <div class="card">
        <h3>Notifications & Preferences</h3>
        <div class="inset-list" style="margin-bottom:12px">
          <div class="list-row"><div class="grow"><b>Phone Notification Bar</b><small class="muted block">${nPerm === 'granted' ? 'Enabled for grades, Canvas & unreported absences' : nPerm === 'denied' ? 'Blocked in browser / iPhone Settings' : 'Get alerts on your phone notification bar'}</small></div>${nPerm === 'granted' ? '<button class="btn btn-sm btn-secondary" data-a="testNotif">Test</button>' : `<button class="btn btn-sm btn-primary" data-a="reqNotif" ${nPerm === 'unsupported' ? 'disabled' : ''}>Enable</button>`}</div>
          <label class="list-row"><span class="grow">Alerts Active</span><span class="switch"><input type="checkbox" data-a="notifOn" ${s.settings.notifications ? 'checked' : ''}/><span></span></span></label>
          <label class="list-row"><span class="grow">Subtle Sound Feedback</span><span class="switch"><input type="checkbox" data-a="sound" ${s.settings.sound ? 'checked' : ''}/><span></span></span></label>
          <div class="list-row"><div class="grow"><b>Install App on Phone</b><small class="muted block">Add DeetWiz to Home Screen for full-screen + alerts</small></div><button class="btn btn-sm btn-secondary" data-a="install">Guide</button></div>
          <div class="list-row"><div class="grow"><b>Welcome Tour</b><small class="muted block">15-second silent visual tour of DeetWiz</small></div><button class="btn btn-sm btn-secondary" data-a="replayIntro">Watch</button></div>
        </div>
        <label>Appearance
          <div class="segmented full" style="margin-top:6px">
            ${[['auto', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button type="button" data-a="appear" data-v="${k}" class="${app === k ? 'active' : ''}">${l}</button>`).join('')}
          </div>
        </label>
        <label style="margin-top:10px">FISD School Email (for Xello)<input type="email" data-a="pStr" data-k="schoolEmail" value="${U.esc(s.profile.schoolEmail || '')}" placeholder="name@k12.friscoisd.org"/></label>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Quick Links & FISD Guide</h3><button class="text-link" data-a="faq">Search FISD FAQ</button></div>
      <div class="link-pills">${FISD.LINKS.slice(0, 10).map(l => `<a class="btn btn-sm btn-secondary" href="${l.url}" target="_blank" rel="noopener">${U.esc(l.name)} ${Ico.ext()}</a>`).join('')}</div>
    </div>

    <div class="card row-between wrap-row">
      <div class="btn-row">
        <button class="btn btn-sm btn-secondary" data-a="export">Export Backup</button>
        <label class="btn btn-sm btn-secondary">Import Backup<input type="file" accept=".json" data-a="import" hidden/></label>
        <button class="btn btn-sm btn-secondary" data-a="privacy">Privacy</button>
      </div>
      <button class="btn btn-sm btn-danger" data-a="signout">Sign Out</button>
    </div>`;
  },

  canvasModal() {
    const m = UI.modal(`<h2>Connect Frisco ISD Canvas</h2>
      <p class="muted small">DeetWiz tries your HAC password on <b>fisd.instructure.com</b> automatically first. When Frisco ISD’s Portal SSO requires browser sign-in, connect once in 2 quick steps:</p>
      <div class="install-steps" style="margin:12px 0">
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="grow"><b>Open Canvas Settings & Tap “+ New Access Token”</b><small class="muted block">Under Approved Integrations on fisd.instructure.com</small></div></div>
          <div class="mock-frame" aria-hidden="true">
            <svg viewBox="0 0 320 62" class="mock-svg">
              <rect x="6" y="6" width="308" height="50" rx="14" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
              <text x="18" y="25" fill="var(--text)" font-size="11.5" font-weight="600" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">Approved Integrations</text>
              <rect x="18" y="33" width="142" height="18" rx="6" fill="var(--blue-soft)" stroke="var(--blue)" stroke-width="1.5"/>
              <text x="29" y="45" fill="var(--blue)" font-size="10.5" font-weight="700" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">+ New Access Token</text>
              <text x="172" y="45" fill="var(--muted)" font-size="10" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">Purpose: DeetWiz</text>
            </svg>
          </div>
          <a class="btn btn-sm btn-secondary" href="${CANVAS_URL}/profile/settings" target="_blank" rel="noopener">Open fisd.instructure.com Settings ${Ico.ext()}</a>
        </div>
        <div class="install-step">
          <div class="step-meta"><span class="step-num">2</span><div class="grow"><b>Paste Token Below</b><small class="muted block">Saved encrypted in your DeetWiz account — never needed again</small></div></div>
          <form id="cvf" style="margin-top:4px"><input name="tok" placeholder="Paste Canvas access token…" required style="margin-bottom:8px"/><button class="btn btn-primary btn-block">Connect Canvas</button><p class="tiny danger" id="cvm"></p></form>
        </div>
      </div>`, { wide: true });
    m.querySelector('#cvf').onsubmit = async e => {
      e.preventDefault(); const btn = e.target.querySelector('button'), msg = m.querySelector('#cvm');
      btn.disabled = true; btn.textContent = 'Connecting…'; msg.textContent = '';
      try {
        const r = await App.api('/api/canvas/connect', { token: Store.s.auth.token, canvasToken: new FormData(e.target).get('tok') });
        Store.s.canvas = r.canvas; Store.saveNow(); UI.close(); SFX.ring(); window.LiquidGlass?.sparkle(); UI.toast('Canvas connected.', 'success'); App.sync({ quiet: true }); App.refresh();
      } catch (err) { msg.textContent = err.message; btn.disabled = false; btn.textContent = 'Connect Canvas'; }
    };
  },

  xelloGuideModal() {
    const s = Store.s;
    const m = UI.modal(`<h2>Connect Xello via Frisco ISD Portal</h2>
      <p class="muted small">Xello is accessed inside your Frisco ISD Portal using your HAC credentials (and school email if prompted).</p>
      ${Views.service.xelloVisualSteps()}
      <label>Save your FISD School Email for 1-tap copy<input id="xgMail" type="email" value="${U.esc(s.profile.schoolEmail || '')}" placeholder="firstname.lastname.123@k12.friscoisd.org"/></label>
      <div class="sheet-actions" style="margin-top:10px">
        <a class="btn btn-primary btn-lg btn-block" href="${PORTAL_URL}" target="_blank" rel="noopener">Open Frisco ISD Portal ${Ico.ext()}</a>
        <button type="button" class="btn btn-secondary btn-block" id="xgSave">Save Email</button>
      </div>`, { wide: true });
    m.querySelector('#xgSave').onclick = () => {
      Store.s.profile.schoolEmail = m.querySelector('#xgMail').value.trim();
      Store.saveNow(); SFX.good(); UI.close(); UI.toast('School email saved.', 'success'); App.refresh();
    };
  },

  faqModal() {
    const m = UI.modal(`<h2>Frisco ISD Academic FAQ</h2><input id="fq" placeholder="Search GPA, opt-out, dual credit, graduation…" style="margin-bottom:12px"/><div id="fl"></div>`, { wide: true });
    const draw = q => {
      const items = FISD.FAQ.filter(f => !q || (f.q + f.a).toLowerCase().includes(q.toLowerCase()));
      m.querySelector('#fl').innerHTML = items.map(f => `<details class="faq-item"><summary>${U.esc(f.q)}</summary><p class="muted small">${U.esc(f.a)}</p></details>`).join('') || '<p class="muted small">No matches.</p>';
    };
    draw(''); m.querySelector('#fq').oninput = e => draw(e.target.value);
  },

  bind(root) {
    const s = Store.s;
    UI.delegate(root, {
      click: {
        sync: () => App.sync(),
        reconnect: () => App.reloginModal(),
        canvasTok: () => this.canvasModal(),
        xelloGuide: () => this.xelloGuideModal(),
        addAcct: () => App.addAccountModal(),
        swAcct: t => App.switchUser(t.dataset.id),
        rmAcct: async t => {
          const ok = await UI.confirm({ title: 'Remove Saved Student?', message: 'This removes the account shortcut from this device. Their cloud account stays safe.', confirmText: 'Remove', danger: true });
          if (ok) { Store.removeAccount(t.dataset.id); SFX.tap(); App.refresh(); }
        },
        reqNotif: async () => { await Notif.request(); App.refresh(); },
        testNotif: async () => {
          const ok = await Notif.sendOS('DeetWiz Test Alert', 'Notifications are working on your device!', '#/home', 'deetwiz-test-' + Date.now());
          UI.toast(ok ? 'Test notification sent.' : 'Enable notification permission in settings first.', ok ? 'success' : 'error');
        },
        install: () => App.installGuide({ manual: true }),
        replayIntro: () => window.Intro?.play(),
        faq: () => this.faqModal(),
        privacy: () => App.privacyModal(),
        signout: () => App.signOut(),
        appear: t => { s.profile.appearance = t.dataset.v; SFX.tap(); Store.saveNow(); App.applyTheme(); App.refresh(); },
        export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' })); a.download = `deetwiz-account-${U.dateKey()}.json`; a.click(); },
      },
      change: {
        p: t => { s.profile[t.dataset.k] = Number(t.value); Store.saveNow(); App.refresh(); },
        pStr: t => { s.profile[t.dataset.k] = t.value.trim(); Store.saveNow(); },
        notifOn: t => { s.settings.notifications = t.checked; Store.saveNow(); SFX.tap(); },
        sound: t => { s.settings.sound = t.checked; Store.saveNow(); if (t.checked) SFX.tap(); },
        import: t => { const f = t.files[0]; if (!f) return; f.text().then(txt => { try { Store.importJSON(txt); App.applyTheme(); App.refresh(); UI.toast('Backup restored.', 'success'); } catch { UI.toast('Invalid backup file.', 'error'); } }); },
      },
    });
  },
};
