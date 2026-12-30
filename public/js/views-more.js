/* =========================================================================
   DeetWiz v3 — Dedicated Community Service Hub (with Xello Submission Bridge)
   & Apple-style Account Settings (HAC · Canvas · DeetWiz Cloud)
   ========================================================================= */
window.Views = window.Views || {};

const XELLO_URL = 'https://launchpad.classlink.com/friscoisd';

/* =========================== COMMUNITY SERVICE =========================== */
Views.service = {
  render() {
    const s = Store.s, list = [...s.service].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = U.sum(list.map(x => Number(x.hours) || 0));
    const logged = U.sum(list.filter(x => x.xello).map(x => Number(x.hours) || 0));
    const pending = U.round(total - logged, 1);
    const deadline = s.profile.gradYear ? `${s.profile.gradYear}-04-01` : '2027-04-01';
    const daysLeft = U.daysBetween(new Date(), U.parseDate(deadline));

    return `
    <div class="card hero-apple">
      <div class="hero-copy">
        <p class="subhead">FISD Community Service Cord · 100 Hours</p>
        <h2>${U.fix(total, 1)} of 100 Hours</h2>
        <p class="muted">${logged ? `${U.fix(logged, 1)}h verified in Xello` : 'Log hours below, then submit straight to Frisco ISD Xello.'}${pending > 0 ? ` · ${U.fix(pending, 1)}h pending Xello submission` : ''}${daysLeft > 0 ? ` · ${daysLeft} days until Apr 1, ${deadline.slice(0, 4)}` : ''}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-a="add">${Ico.plus()} Log Service Hours</button>
          <a class="btn btn-secondary" href="${XELLO_URL}" target="_blank" rel="noopener">Open FISD Xello ${Ico.ext()}</a>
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
      : UI.empty('', 'No hours logged yet', 'Log your volunteer hours here — DeetWiz saves them to your cloud account and formats every field for one-tap submission into Frisco ISD Xello.', `<button class="btn btn-primary" data-a="add">${Ico.plus()} Log Your First Hours</button>`)}
    </div>

    <div class="card">
      <h3>FISD Guidelines</h3>
      <ul class="bullet-list muted small">
        <li>Complete <b>100 hours</b> during grades 9–12 (including summers) outside the school day for a non-profit or community organization to earn a graduation cord.</li>
        <li>Official approval happens in <b>Xello</b> (via Frisco ISD ClassLink) no later than <b>April 1</b> of senior year. Because Xello uses ClassLink SSO with no public student write API, use <b>Submit to Xello</b> on any entry to copy every required field and open Xello directly.</li>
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
        <button class="btn btn-primary btn-lg btn-block">Save & Prepare for Xello</button>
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
      const entry = { id: U.uid(), org: d.org.trim(), activity: d.activity.trim(), hours: Number(d.hours), date: d.date, supervisor: d.supervisor.trim(), contact: d.contact.trim(), desc: d.desc.trim(), xello: false };
      Store.s.service.push(entry); Game.markActive(); SFX.good(); Store.save(); UI.close(); App.refresh();
      this.xelloSheet(entry);
    };
  },

  xelloSheet(x) {
    const fields = [
      ['Organization', x.org],
      ['Activity', x.activity || 'Community Service'],
      ['Date', x.date],
      ['Hours', String(x.hours)],
      ['Supervisor / Contact', [x.supervisor, x.contact].filter(Boolean).join(' · ') || '—'],
      ['Description', x.desc || `${x.activity || 'Volunteered'} at ${x.org}.`],
    ];
    const summary = fields.map(([k, v]) => `${k}: ${v}`).join('\n');
    const m = UI.modal(`<h2>Submit to Frisco ISD Xello</h2>
      <p class="muted small">Tap any field to copy it, open Xello via ClassLink, paste into your Experience / Community Service log, then mark it verified below.</p>
      <div class="inset-list">${fields.map(([k, v]) => `<div class="list-row"><div class="grow"><small class="muted block">${k}</small><b>${U.esc(v)}</b></div><button type="button" class="btn btn-sm btn-secondary" data-copy="${U.esc(v)}">${Ico.copy()} Copy</button></div>`).join('')}</div>
      <div class="btn-row" style="margin-top:16px">
        <a class="btn btn-primary grow" href="${XELLO_URL}" target="_blank" rel="noopener">Open FISD Xello (ClassLink) ${Ico.ext()}</a>
        <button type="button" class="btn btn-secondary" id="copyAll">${Ico.copy()} Copy All</button>
      </div>
      <button type="button" class="btn btn-good btn-block" style="margin-top:10px" id="markDone">${Ico.check()} Mark as Submitted in Xello</button>`, { wide: true });

    m.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.copy); SFX.tap(); b.textContent = 'Copied ✓'; setTimeout(() => b.innerHTML = `${Ico.copy()} Copy`, 1200); });
    m.querySelector('#copyAll').onclick = () => { navigator.clipboard?.writeText(summary); SFX.tap(); UI.toast('All fields copied.', 'success'); };
    m.querySelector('#markDone').onclick = () => {
      const target = Store.s.service.find(e => e.id === x.id);
      if (target) { target.xello = true; target.xelloAt = Date.now(); SFX.ring(); Store.save(); UI.close(); UI.toast('Marked as submitted in Xello.', 'success'); App.refresh(); }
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
      <div class="btn-row no-print" style="margin-top:14px">
        <button type="button" class="btn btn-primary grow" id="sheetPrint">Print / Save PDF</button>
        <button type="button" class="btn btn-secondary" id="sheetCopy">${Ico.copy()} Copy</button>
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
        del: t => { if (confirm('Remove this entry?')) { Store.s.service = Store.s.service.filter(e => e.id !== t.dataset.id); SFX.tap(); Store.save(); App.refresh(); } },
        print: () => this.exportSheet(),
      },
    });
  },
};

/* =========================== APPLE-STYLE ACCOUNT =========================== */
Views.account = {
  render() {
    const s = Store.s, cv = s.canvas || {};
    const app = s.profile.appearance || 'auto';
    return `
    <div class="card acct-hero">
      <div class="avatar-lg">${U.esc((s.profile.firstName || '?')[0].toUpperCase())}</div>
      <div class="grow">
        <h2>${U.esc(s.profile.name || 'Student')}</h2>
        <p class="muted">${U.esc(s.profile.schoolName || 'Frisco ISD')}${s.profile.grade ? ` · Grade ${s.profile.grade}` : ''}${s.profile.gradYear ? ` · Class of ${s.profile.gradYear}` : ''}</p>
        <small class="muted">ID ${U.esc(s.auth.user || '—')}${s.profile.counselor ? ` · Counselor: ${U.esc(s.profile.counselor)}` : ''}</small>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>Connected Services</h3>
        <div class="inset-list">
          <div class="list-row"><div class="grow"><b>Home Access Center</b><small class="muted block">Synced ${s.auth.lastSync ? U.ago(s.auth.lastSync) : '—'}</small></div><span class="tag tag-good">Connected</span></div>
          <div class="list-row"><div class="grow"><b>Canvas LMS</b><small class="muted block">${cv.connected ? `${cv.courses.length} courses · ${cv.items.length} planner items` : 'Uses ClassLink SSO — connect with token'}</small></div>${cv.connected ? '<span class="tag tag-good">Connected</span>' : '<button class="btn btn-sm btn-primary" data-a="canvasTok">Connect</button>'}</div>
          <div class="list-row"><div class="grow"><b>DeetWiz Cloud Account</b><small class="muted block">${s.auth.cloudSavedAt ? `Backed up ${U.ago(s.auth.cloudSavedAt)}` : 'Encrypted & synced automatically'}</small></div><span class="tag tag-good">Active</span></div>
          <div class="list-row"><div class="grow"><b>Install App on Phone</b><small class="muted block">${App.isStandalone() ? 'Running as Home Screen app' : 'Add DeetWiz to your iPhone or Android Home Screen'}</small></div>${App.isStandalone() ? '<span class="tag tag-good">Installed ✓</span>' : ''}<button class="btn btn-sm btn-secondary" data-a="installGuide">${Ico.phone()} Guide</button></div>
        </div>
        <div class="btn-row" style="margin-top:14px">
          <button class="btn btn-primary btn-sm" data-a="sync">Sync All Now</button>
          <button class="btn btn-secondary btn-sm" data-a="reconnect">Update Password</button>
        </div>
      </div>

      <div class="card">
        <h3>Preferences</h3>
        <label>Appearance
          <div class="segmented full" style="margin-top:6px">
            ${[['auto', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button type="button" data-a="appear" data-v="${k}" class="${app === k ? 'active' : ''}">${l}</button>`).join('')}
          </div>
        </label>
        <div class="grid2" style="margin-top:10px">
          <label>Class Year<select data-a="p" data-k="gradYear">${[2027, 2028, 2029, 2030, 2031, 2032].map(y => `<option ${s.profile.gradYear == y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
          <label>New Cards / Session<input type="number" data-a="set" data-k="newPerDay" value="${s.settings.newPerDay}" min="1" max="100" inputmode="numeric"/></label>
        </div>
        <div class="inset-list" style="margin-top:6px">
          <label class="list-row"><span class="grow">Subtle Sound Feedback</span><span class="switch"><input type="checkbox" data-a="sound" ${s.settings.sound ? 'checked' : ''}/><span></span></span></label>
        </div>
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
      </div>
      <button class="btn btn-sm btn-danger" data-a="signout">Sign Out</button>
    </div>`;
  },
  canvasModal() {
    const m = UI.modal(`<h2>Connect Frisco ISD Canvas</h2>
      <p class="muted small">DeetWiz tries your HAC password automatically first. If Frisco ISD’s ClassLink SSO requires interactive sign-in, paste a personal Canvas Access Token once and DeetWiz will sync your assignments, announcements, and missing work automatically:</p>
      <ol class="bullet-list small muted"><li>Open <a class="text-link" href="https://friscoisd.instructure.com/profile/settings" target="_blank" rel="noopener">Canvas → Account → Settings</a></li><li>Scroll to <b>Approved Integrations</b> and click <b>+ New Access Token</b></li><li>Copy the token and paste it below</li></ol>
      <form id="cvf"><label>Canvas Access Token<input name="tok" placeholder="Paste token…" required/></label><button class="btn btn-primary btn-block">Connect Canvas</button><p class="tiny danger" id="cvm"></p></form>`);
    m.querySelector('#cvf').onsubmit = async e => {
      e.preventDefault(); const btn = e.target.querySelector('button'), msg = m.querySelector('#cvm');
      btn.disabled = true; btn.textContent = 'Connecting…'; msg.textContent = '';
      try {
        const r = await App.api('/api/canvas/connect', { token: Store.s.auth.token, canvasToken: new FormData(e.target).get('tok') });
        Store.s.canvas = r.canvas; Store.saveNow(); UI.close(); SFX.ring(); UI.toast('Canvas connected.', 'success'); App.sync({ quiet: true }); App.refresh();
      } catch (err) { msg.textContent = err.message; btn.disabled = false; btn.textContent = 'Connect Canvas'; }
    };
  },
  faqModal() {
    const m = UI.modal(`<h2>Frisco ISD Academic FAQ</h2><input id="fq" placeholder="Search GPA, opt-out, dual credit, Top 10%…" style="margin-bottom:12px"/><div id="fl"></div>`, { wide: true });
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
        installGuide: () => { SFX.tap(); App.installGuide({ manual: true }); },
        faq: () => this.faqModal(),
        signout: () => App.signOut(),
        appear: t => { s.profile.appearance = t.dataset.v; SFX.tap(); Store.save(); App.applyTheme(); App.refresh(); },
        export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' })); a.download = `deetwiz-account-${U.dateKey()}.json`; a.click(); },
      },
      change: {
        p: t => { s.profile[t.dataset.k] = Number(t.value); Store.save(); App.refresh(); },
        set: t => { s.settings[t.dataset.k] = Number(t.value); Store.save(); App.refresh(); },
        sound: t => { s.settings.sound = t.checked; Store.save(); if (t.checked) SFX.tap(); },
        import: t => { const f = t.files[0]; if (!f) return; f.text().then(txt => { try { Store.importJSON(txt); App.applyTheme(); App.refresh(); UI.toast('Backup restored.', 'success'); } catch { UI.toast('Invalid backup file.', 'error'); } }); },
      },
    });
  },
};
