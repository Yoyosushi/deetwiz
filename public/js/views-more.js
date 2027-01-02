/* =========================================================================
   DeetWiz v14.5 — Adaptive K-12 Service / NJHS / Kindness & Badges Hub
   & Account Settings (Seasonal Theme Selector, School Level Selector,
   Multi-User Switcher, Notifications, Canvas & Cloud Sync)
   ========================================================================= */
window.Views = window.Views || {};

const PORTAL_URL = FISD.PORTAL_URL || 'https://portal.friscoisd.org/ui/dashboard';
const CANVAS_URL = FISD.CANVAS_URL || 'https://fisd.instructure.com';

const FALLBACK_SEASONS = [
  { id: 'newyears', name: "New Year's", emoji: '✨' },
  { id: 'winter', name: 'Winter Frost', emoji: '❄️' },
  { id: 'valentines', name: "Valentine's Glow", emoji: '💖' },
  { id: 'spring', name: 'Spring Bloom', emoji: '🌸' },
  { id: 'finals', name: 'Exams Lock-In', emoji: '⚡' },
  { id: 'summer', name: 'Summer Break', emoji: '☀️' },
  { id: 'backtoschool', name: 'Back to School', emoji: '🎒' },
  { id: 'autumn', name: 'Autumn Harvest', emoji: '🍁' },
  { id: 'halloween', name: 'Spooky Season', emoji: '🎃' },
  { id: 'thanksgiving', name: 'Thanksgiving', emoji: '🍂' },
  { id: 'classic', name: 'Classic DeetWiz', emoji: '💎' },
];

function moreSchoolLevel(s = Store.s) {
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
  return 'high';
}

function moreSeasonList() {
  if (Array.isArray(window.SEASONAL_THEMES) && window.SEASONAL_THEMES.length) return window.SEASONAL_THEMES;
  if (window.SEASONAL_THEMES && typeof window.SEASONAL_THEMES === 'object') return Object.values(window.SEASONAL_THEMES);
  return FALLBACK_SEASONS;
}

function moreActiveSeason(override = Store.s?.settings?.seasonOverride || 'auto') {
  if (window.Theme?.getSeason && override === (Store.s?.settings?.seasonOverride || 'auto')) return window.Theme.getSeason();
  if (typeof window.getActiveSeason === 'function') return window.getActiveSeason(new Date(), override, Store.s?.profile?.birthday || '');
  return moreSeasonList().find(x => x.id === override) || { id: 'classic', name: 'Classic DeetWiz', emoji: '💎' };
}

function moreCelebrate(el = null, big = true) {
  try { window.FX?.pop?.(el); } catch { }
  if (big) {
    try {
      if (window.FX?.confetti) window.FX.confetti({ particleCount: 46 });
      else window.LiquidGlass?.sparkle?.(el);
    } catch { }
  }
}

async function copyText(text) {
  const str = String(text ?? '');
  if (!str) return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(str);
      return true;
    } catch { }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;font-size:16px';
    document.body.appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    ta.setSelectionRange(0, str.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return !!ok;
  } catch {
    return false;
  }
}

/* =========================== COMMUNITY SERVICE / NJHS / ELEMENTARY BADGES =========================== */
Views.service = {
  isUnderMaintenance(now = new Date()) {
    // Active through January 5, 2027 at 11:59:59 PM America/Chicago (unlocks automatically at 12:00 AM Jan 6, 2027)
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
      }).formatToParts(now);
      const y = parts.find(p => p.type === 'year')?.value;
      const m = parts.find(p => p.type === 'month')?.value;
      const d = parts.find(p => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}` <= '2027-01-05';
    } catch { }
    return U.dateKey(now) <= '2027-01-05';
  },
  maintenanceSticky() {
    if (!this.isUnderMaintenance()) return '';
    return `<aside class="svc-sticky svc-sticky-big" role="note" aria-label="Service maintenance notice">
      <span class="svc-sticky-tape tape-l" aria-hidden="true"></span>
      <span class="svc-sticky-tape tape-r" aria-hidden="true"></span>
      <div class="svc-sticky-head">
        <span class="svc-sticky-pin" aria-hidden="true">${Ico.pin ? Ico.pin() : '✦'}</span>
        <b>Pardon the Wizardry!</b>
      </div>
      <h3 class="svc-sticky-title">Under maintenance till January 6th</h3>
      <p class="svc-sticky-body">We’re tuning up Community Service logging &amp; Xello sync behind the scenes so every Frisco ISD detail works like magic. Your saved hours are safe — see you back at 100% on <b>Jan 6</b>!</p>
      <div class="svc-sticky-foot">
        <span class="svc-sticky-stamp">✦ Back Jan 6</span>
      </div>
    </aside>`;
  },
  render() {
    const s = Store.s, level = moreSchoolLevel(s);
    // Maintenance sticky note applies ONLY to Middle School & High School Community Service (never Elementary Badges!)
    const maint = level !== 'elementary' && this.isUnderMaintenance();
    const syncBanner = s.auth?.cloudNeedsRelogin
      ? `<div class="card alert-card" style="padding:12px 16px"><div class="row-between gap"><div><b>Cloud Sync paused on this device</b><small class="muted block">Sign in once so service hours sync between phone &amp; computer.</small></div><button class="btn btn-sm btn-primary" data-a="relogin">Reconnect</button></div></div>`
      : '';
    const inner = level === 'elementary' ? this.renderElementary(s) : level === 'middle' ? this.renderMiddle(s) : this.renderHigh(s);
    if (!maint) return syncBanner + inner;
    return `${syncBanner}<div class="svc-maint-stage">
      ${this.maintenanceSticky()}
      <div class="svc-maint-under">${inner}</div>
    </div>`;
  },

  renderElementary(s) {
    const list = [...(s.service || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const stars = Math.round(U.sum(list.map(x => Number(x.hours) || 1)));
    const nextGoal = stars < 5 ? 5 : stars < 10 ? 10 : stars < 20 ? 20 : stars < 35 ? 35 : 50;
    const pct = Math.min(100, Math.round(stars / nextGoal * 100));
    const streak = Math.max(Number(s.studyStats?.streak) || 0, Number(s.game?.streak) || 0);

    const catOf = x => {
      const txt = `${x.kind || ''} ${x.org || ''} ${x.activity || ''}`.toLowerCase();
      if (/read|book|library|story/.test(txt)) return { key: 'reading', emoji: '📚', label: 'Reading' };
      if (/kind|help|share|friend|volunteer|family|chore/.test(txt)) return { key: 'kindness', emoji: '💛', label: 'Kindness' };
      if (/art|music|sport|soccer|piano|club|swim|dance|lego|stem/.test(txt)) return { key: 'activity', emoji: '🎨', label: 'Activity' };
      return { key: 'star', emoji: '⭐', label: 'Awesome' };
    };

    const hasReading = list.some(x => catOf(x).key === 'reading');
    const hasKind = list.some(x => catOf(x).key === 'kindness');
    const hasAct = list.some(x => catOf(x).key === 'activity');
    const badges = [
      { emoji: '📚', name: 'Bookworm', desc: 'Log a reading session', earned: hasReading },
      { emoji: '💛', name: 'Kindness Hero', desc: 'Log a kind act or helping', earned: hasKind },
      { emoji: '🎨', name: 'Creative Star', desc: 'Log art, music, or sports', earned: hasAct },
      { emoji: '🔥', name: 'Streak Champ', desc: 'Reach a 3-day study streak', earned: streak >= 3 },
      { emoji: '🏆', name: 'Super Star', desc: 'Collect 10+ total stars', earned: stars >= 10 },
    ];
    const earnedCount = badges.filter(b => b.earned).length;

    return `
    <div class="card hero-apple hero-living hero-flare">${UI.heroStars()}
      <div class="hero-copy">
        <p class="subhead">Kindness, Reading &amp; Activities · ${earnedCount}/${badges.length} Badges</p>
        <div class="row gap wrap-row" style="align-items:baseline;margin:4px 0 6px">
          <b class="big-num" data-count="${stars}" data-dec="0">${stars}</b>
          <span style="font-size:20px;font-weight:700">⭐ Stars</span>
        </div>
        <p class="muted">${stars >= nextGoal ? 'Awesome job — you crushed your goal! 🎉' : `${nextGoal - stars} more star${nextGoal - stars === 1 ? '' : 's'} to reach your ${nextGoal}-star milestone!`}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-a="add">${Ico.plus()} Log Activity</button>
          <button class="btn btn-secondary" data-a="quickStar" data-kind="Reading" data-title="Read for 20 minutes">📚 +1 Read</button>
          <button class="btn btn-secondary" data-a="quickStar" data-kind="Kindness" data-title="Helped someone today">💛 +1 Kindness</button>
        </div>
      </div>
      <div class="hero-rings">${UI.ring(pct, 124, 10, 'var(--accent-2)', `<b>${stars}/${nextGoal}</b><small>Stars</small>`)}</div>
    </div>

    <div class="card">
      <div class="card-head"><h3>My Badges</h3><span class="tag tag-good">${earnedCount} Unlocked</span></div>
      <div class="grid2" style="gap:10px">${badges.map(b => `
        <div class="subcard row gap" style="padding:12px 14px;${b.earned ? 'border-color:var(--green)' : 'opacity:0.65'}">
          <span style="font-size:24px;line-height:1" aria-hidden="true">${b.emoji}</span>
          <div class="grow">
            <div class="row gap"><b class="ellipsis">${U.esc(b.name)}</b>${b.earned ? '<span class="tag tag-good">Earned ✓</span>' : ''}</div>
            <small class="muted block">${U.esc(b.desc)}</small>
          </div>
        </div>`).join('')}</div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Activity Log</h3><span class="muted small">${list.length} star entr${list.length === 1 ? 'y' : 'ies'}</span></div>
      ${list.length ? `<div class="inset-list">${list.map(x => {
        const cat = catOf(x);
        const st = Math.max(1, Math.round(Number(x.hours) || 1));
        return `<div class="list-row svc-item">
          <div class="svc-hrs" style="font-size:18px" aria-hidden="true">${cat.emoji}</div>
          <div class="grow">
            <b class="block">${U.esc(x.activity || x.org || 'Awesome Activity')}</b>
            <small class="muted block">${U.esc(x.kind || cat.label)}${x.date ? ` · ${U.fmtDate(x.date, { month: 'short', day: 'numeric' })}` : ''}${x.desc ? ` · ${U.esc(x.desc)}` : ''}</small>
          </div>
          <span class="tag tag-good">+${st} ⭐</span>
          <button class="icon-btn sm" data-a="del" data-id="${x.id}" aria-label="Delete">${Ico.trash()}</button>
        </div>`;
      }).join('')}</div>`
      : UI.empty('', 'Start your star collection!', 'Log reading, helping out, sports, or art to unlock fun badges.', `<button class="btn btn-primary" data-a="add">${Ico.plus()} Log Your First Star</button>`)}
    </div>`;
  },

  renderMiddle(s) {
    const list = [...(s.service || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = U.sum(list.map(x => Number(x.hours) || 0));
    const goal = 20;
    const pct = Math.min(100, Math.round(total / goal * 100));
    const left = Math.max(0, U.round(goal - total, 1));
    const verified = U.sum(list.filter(x => x.xello).map(x => Number(x.hours) || 0));

    return `
    <div class="card hero-apple hero-living hero-flare">${UI.heroStars()}
      <div class="hero-copy">
        <p class="subhead">NJHS &amp; Community Service · ${goal}-Hour Goal</p>
        <div class="row gap wrap-row" style="align-items:baseline;margin:4px 0 6px">
          <b class="big-num" data-count="${total}" data-dec="1">${U.fix(total, 1)}</b>
          <span class="muted" style="font-size:18px;font-weight:600">of ${goal} Hours</span>
        </div>
        <p class="muted">${left <= 0 ? '🎉 You crushed the 20-hour NJHS goal!' : `${U.fix(left, 1)}h left to hit your ${goal}-hour goal`}${verified ? ` · ${U.fix(verified, 1)}h verified` : ''}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-a="add">${Ico.plus()} Log Service Hours</button>
          ${list.length ? `<button class="btn btn-secondary" data-a="print">Export Log</button>` : ''}
        </div>
      </div>
      <div class="hero-rings">${UI.ring(pct, 124, 10, 'var(--accent-2)', `<b>${pct}%</b><small>NJHS</small>`)}</div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Community Service Log</h3><span class="muted small">${list.length} entr${list.length === 1 ? 'y' : 'ies'}</span></div>
      ${list.length ? `<div class="inset-list">${list.map(x => `<div class="list-row svc-item">
        <div class="svc-hrs"><b>${x.hours}h</b></div>
        <div class="grow">
          <b class="block">${U.esc(x.org)}${x.activity ? ` · ${U.esc(x.activity)}` : ''}</b>
          <small class="muted block">${x.date ? U.fmtDate(x.date, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}${x.supervisor ? ` · ${U.esc(x.supervisor)}` : ''}</small>
        </div>
        <button type="button" class="btn btn-sm ${x.xello ? 'btn-good' : 'btn-secondary'}" data-a="toggleVerify" data-id="${x.id}">${x.xello ? 'Signed ✓' : 'Mark Signed'}</button>
        <button class="icon-btn sm" data-a="del" data-id="${x.id}" aria-label="Delete">${Ico.trash()}</button>
      </div>`).join('')}</div>`
      : UI.empty('', 'No service hours logged yet', 'Track NJHS, school club, and community volunteer hours in one clean place.', `<button class="btn btn-primary" data-a="add">${Ico.plus()} Log Your First Hours</button>`)}
    </div>

    <details class="card fold-card">
      <summary class="row-between"><b>Middle School &amp; NJHS Service Ideas</b><span class="muted small">Tap to view</span></summary>
      <ul class="bullet-list muted small" style="margin-top:12px">
        <li><b>NJHS Chapters</b> typically look for 15–20 hours of school &amp; community volunteering each year.</li>
        <li>Great local ideas: Frisco Public Library, Frisco Family Services, campus cleanups, peer tutoring, and youth sports volunteering.</li>
        <li>Tap <b>Export Log</b> anytime to print or share your hours with your NJHS sponsor!</li>
      </ul>
    </details>`;
  },

  renderHigh(s) {
    const list = [...(s.service || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const total = U.sum(list.map(x => Number(x.hours) || 0));
    const logged = U.sum(list.filter(x => x.xello).map(x => Number(x.hours) || 0));
    const pending = U.round(total - logged, 1);
    const left = Math.max(0, U.round(100 - total, 1));
    const deadline = s.profile.gradYear ? `${s.profile.gradYear}-04-01` : null;
    const daysLeft = deadline ? U.daysBetween(new Date(), U.parseDate(deadline)) : null;

    return `
    <div class="card hero-apple hero-living hero-flare">${UI.heroStars()}
      <div class="hero-copy">
        <p class="subhead">Graduation Cord · 100 Hours${daysLeft != null && daysLeft > 0 ? ` · ${daysLeft}d left` : ''}</p>
        <div class="row gap wrap-row" style="align-items:baseline;margin:4px 0 6px">
          <b class="big-num" data-count="${total}" data-dec="1">${U.fix(total, 1)}</b>
          <span class="muted" style="font-size:18px;font-weight:600">of 100 Hours</span>
        </div>
        <p class="muted">${left <= 0 ? '🎉 Graduation Cord 100-hour goal reached!' : `${U.fix(left, 1)}h left to Graduation Cord`}${logged ? ` · ${U.fix(logged, 1)}h verified in Xello` : ''}${pending > 0 ? ` · ${U.fix(pending, 1)}h pending` : ''}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" data-a="add">${Ico.wand()} Log Hours</button>
          <a class="btn btn-secondary" href="${PORTAL_URL}" target="_blank" rel="noopener">FISD Portal ${Ico.ext()}</a>
          ${list.length ? `<button class="btn btn-secondary" data-a="print">Export</button>` : ''}
        </div>
      </div>
      <div class="hero-rings">${UI.ring(Math.min(100, total), 124, 10, 'var(--accent-2)', `<b>${Math.min(100, Math.round(total))}%</b><small>Cord</small>`)}</div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Service Log</h3><span class="muted small">${list.length} entr${list.length === 1 ? 'y' : 'ies'}</span></div>
      ${list.length ? `<div class="inset-list">${list.map(x => `<div class="list-row svc-item">
        <div class="svc-hrs"><b>${x.hours}h</b></div>
        <div class="grow">
          <b class="block">${U.esc(x.org)}${x.activity ? ` · ${U.esc(x.activity)}` : ''}</b>
          <small class="muted block">${x.date ? U.fmtDate(x.date, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}${x.supervisor ? ` · ${U.esc(x.supervisor)}` : ''}</small>
        </div>
        ${x.xello ? `<button type="button" class="tag tag-good" data-a="toggleVerify" data-id="${x.id}" title="Tap to unmark Xello submission" aria-label="In Xello — tap to undo">In Xello ✓</button>` : `<button class="btn btn-sm btn-primary" data-a="xello" data-id="${x.id}">Submit</button>`}
        <button class="icon-btn sm" data-a="del" data-id="${x.id}" aria-label="Delete">${Ico.trash()}</button>
      </div>`).join('')}</div>`
      : UI.empty('', 'No hours logged yet', 'Track your volunteer hours here and copy them straight into Xello.', `<button class="btn btn-primary" data-a="add">${Ico.plus()} Log Your First Hours</button>`)}
    </div>

    <details class="card fold-card">
      <summary class="row-between"><b>FISD 100-Hour Rules</b><span class="muted small">Tap to view</span></summary>
      <ul class="bullet-list muted small" style="margin-top:12px">
        <li>Complete <b>100 hours</b> during grades 9–12 for a non-profit or community organization to earn a graduation cord.</li>
        <li>Submit officially in <b>Xello</b> via the <a class="text-link" href="${PORTAL_URL}" target="_blank" rel="noopener">Frisco ISD Portal</a> by <b>April 1</b> of senior year.</li>
        <li>Not eligible: donations, unpaid babysitting, or tutoring a sibling.</li>
      </ul>
    </details>`;
  },

  addModal() {
    const level = moreSchoolLevel();
    if (level === 'elementary') {
      const m = UI.modal(`<h2>Log Kindness, Reading or Activity</h2>
        <p class="muted small">Earn ⭐ stars and unlock fun badges!</p>
        <form id="ef-act">
          <label>Category
            <select name="kind">
              <option value="Reading">📚 Reading</option>
              <option value="Kindness">💛 Kindness &amp; Helping</option>
              <option value="Sports &amp; Clubs">⚽ Sports &amp; Clubs</option>
              <option value="Art &amp; Music">🎨 Art &amp; Music</option>
              <option value="Family &amp; Chores">🏡 Family &amp; Chores</option>
            </select>
          </label>
          <label>What did you do?<input name="activity" placeholder="e.g. Read 2 chapters of Percy Jackson, helped a classmate" required/></label>
          <div class="grid2">
            <label>Stars Earned<select name="hours"><option value="1">1 ⭐ Star</option><option value="2">2 ⭐ Stars</option><option value="3">3 ⭐ Stars (Big Win!)</option></select></label>
            <label>Date<input name="date" type="date" value="${U.dateKey()}" required/></label>
          </div>
          <label>Fun Note (optional)<input name="desc" placeholder="What was your favorite part?"/></label>
          <button class="btn btn-primary btn-lg btn-block">Save &amp; Collect Stars ⭐</button>
        </form>`, { wide: true });
      m.querySelector('#ef-act').onsubmit = e => {
        e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
        const stars = Math.max(1, Number(d.hours) || 1);
        Store.s.service.push({ id: U.uid(), kind: d.kind, org: d.kind, activity: d.activity.trim(), hours: stars, date: d.date, desc: d.desc.trim(), xello: true, updatedAt: Date.now() });
        Game.markActive(); Game.addXP?.(stars * 15); SFX.ring(); moreCelebrate(null, true); Store.saveNow(); UI.close();
        UI.toast(`Awesome! +${stars} ⭐ earned!`, 'success', 3000);
        App.refresh();
      };
      return;
    }

    if (level === 'middle') {
      const m = UI.modal(`<h2>Log NJHS / Community Service</h2>
        <p class="muted small">Track your volunteer hours toward your 20-hour Middle School / NJHS goal.</p>
        <form id="msf">
          <label>Organization or Event<input name="org" placeholder="e.g. Frisco Public Library, School Cleanup" required/></label>
          <div class="grid2">
            <label>What You Did<input name="activity" placeholder="Shelved books, helped setup" required/></label>
            <label>Hours<input name="hours" type="number" step="0.5" min="0.5" max="100" placeholder="2" inputmode="decimal" required/></label>
          </div>
          <div class="grid2">
            <label>Date Completed<input name="date" type="date" value="${U.dateKey()}" required/></label>
            <label>Adult Supervisor / Sponsor<input name="supervisor" placeholder="Coordinator or teacher name"/></label>
          </div>
          <label>Notes (optional)<textarea name="desc" rows="2" placeholder="How did you help out?"></textarea></label>
          <button class="btn btn-primary btn-lg btn-block">Save Service Hours</button>
        </form>`, { wide: true });
      m.querySelector('#msf').onsubmit = e => {
        e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
        const entry = { id: U.uid(), org: d.org.trim(), activity: d.activity.trim(), hours: Number(d.hours), date: d.date, supervisor: d.supervisor.trim(), contact: '', desc: d.desc.trim(), xello: false, updatedAt: Date.now() };
        Store.s.service.push(entry); Game.markActive(); Game.addXP?.(20); SFX.ring(); moreCelebrate(null, true); Store.saveNow(); UI.close();
        UI.toast(`Logged ${entry.hours}h for ${U.esc(entry.org)}! 🎉`, 'success', 3200);
        App.refresh();
      };
      return;
    }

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
        <button class="btn btn-primary btn-lg btn-block">Save &amp; Submit to Xello</button>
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
      Store.s.service.push(entry); Game.markActive(); Game.addXP?.(20); SFX.good(); moreCelebrate(null, true); Store.saveNow(); UI.close(); App.refresh();
      this.xelloSheet(entry);
    };
  },

  xelloVisualSteps() {
    return `<div class="install-steps" style="margin:10px 0 14px">
      <div class="install-step">
        <div class="step-meta"><span class="step-num">1</span><div class="grow"><b>Open Frisco ISD Portal &amp; Tap Xello</b><small class="muted block">Sign in with your HAC ID &amp; password (then school email if Xello asks)</small></div></div>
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
        <div class="step-meta"><span class="step-num">2</span><div class="grow"><b>Paste into Community Service &amp; Verify</b><small class="muted block">Copy any field below, submit in Xello, then tap Mark as Submitted</small></div></div>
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

    m.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
      const ok = await copyText(b.dataset.copy);
      SFX.tap();
      b.textContent = ok ? 'Copied ✓' : 'Copy failed';
      setTimeout(() => b.innerHTML = `${Ico.copy()} Copy`, 1200);
    });
    m.querySelector('#copyAll').onclick = async () => {
      const ok = await copyText(summary);
      SFX.tap();
      UI.toast(ok ? 'All fields copied.' : 'Unable to copy on this device.', ok ? 'success' : 'error');
    };
    m.querySelector('#markDone').onclick = () => {
      const target = Store.s.service.find(e => e.id === x.id);
      if (target) { target.xello = true; target.xelloAt = Date.now(); target.updatedAt = Date.now(); SFX.ring(); moreCelebrate(null, true); Store.saveNow(); UI.close(); UI.toast('Marked as submitted in Xello! 🎉', 'success'); App.refresh(); }
    };
  },

  exportSheet() {
    const s = Store.s, level = moreSchoolLevel(s), total = U.sum(s.service.map(x => Number(x.hours) || 0));
    const colLbl = level === 'middle' ? 'Signed' : 'Xello';
    const rowsHtml = s.service.map(x => `<tr><td>${U.esc(x.date || '')}</td><td>${U.esc(x.org)}</td><td>${U.esc(x.activity || x.desc || '')}</td><td><b>${x.hours}</b></td><td>${U.esc([x.supervisor, x.contact].filter(Boolean).join(' · '))}</td><td>${x.xello ? (level === 'middle' ? 'Signed' : 'Submitted') : 'Pending'}</td></tr>`).join('');
    const plain = `FISD ${level === 'middle' ? 'NJHS / Middle School' : ''} Community Service Log\n${s.profile.name} · ${s.profile.schoolName || 'Frisco ISD'} · Total: ${U.fix(total, 1)} hours\n\n` +
      s.service.map(x => `${x.date || ''} | ${x.org} | ${x.activity || x.desc || ''} | ${x.hours}h | ${x.xello ? 'Verified' : 'Pending'}`).join('\n');
    const m = UI.modal(`<div class="print-sheet">
      <h2>${level === 'middle' ? 'NJHS / Community Service Log' : 'Community Service Log'}</h2>
      <p class="muted small">${U.esc(s.profile.name)} · ${U.esc(s.profile.schoolName || 'Frisco ISD')}${s.profile.gradYear && level === 'high' ? ` · Class of ${s.profile.gradYear}` : ''} · Total: <b>${U.fix(total, 1)} hours</b></p>
      <div class="table-wrap tall"><table class="table"><thead><tr><th>Date</th><th>Organization</th><th>Activity</th><th>Hours</th><th>Supervisor</th><th>${colLbl}</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>
      <div class="sheet-actions no-print" style="margin-top:14px">
        <button type="button" class="btn btn-primary btn-lg btn-block" id="sheetPrint">Print / Save PDF</button>
        <button type="button" class="btn btn-secondary btn-block" id="sheetCopy">${Ico.copy()} Copy Text</button>
      </div>
    </div>`, { wide: true });
    m.querySelector('#sheetPrint').onclick = () => { SFX.tap(); window.print(); };
    m.querySelector('#sheetCopy').onclick = async () => {
      const ok = await copyText(plain);
      if (ok) { SFX.good(); UI.toast('Service log copied.', 'success'); }
      else { SFX.bad(); UI.toast('Unable to copy on this device.', 'error'); }
    };
  },

  bind(root) {
    const isMaint = () => moreSchoolLevel() !== 'elementary' && this.isUnderMaintenance();
    if (isMaint()) {
      root.querySelectorAll('.svc-maint-under button, .svc-maint-under a').forEach(el => {
        if (el.tagName === 'BUTTON') el.disabled = true;
        if (el.tagName === 'A') {
          el.removeAttribute('href');
          el.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
        }
        el.setAttribute('aria-disabled', 'true');
        el.setAttribute('tabindex', '-1');
      });
    }
    const guard = fn => (...args) => {
      if (isMaint()) {
        SFX.tap();
        UI.toast('Service is under maintenance until Jan 6.', 'info', 2400);
        return;
      }
      return fn(...args);
    };
    UI.delegate(root, {
      click: {
        add: guard(() => this.addModal()),
        quickStar: guard(t => {
          const kind = t.dataset.kind || 'Kindness', title = t.dataset.title || 'Great job today!';
          Store.s.service.push({ id: U.uid(), kind, org: kind, activity: title, hours: 1, date: U.dateKey(), desc: '', xello: true, updatedAt: Date.now() });
          Game.markActive(); Game.addXP?.(15); SFX.ring(); moreCelebrate(t, true); Store.saveNow();
          UI.toast(`+1 ⭐ logged (${U.esc(title)})!`, 'success', 2600);
          App.refresh();
        }),
        toggleVerify: guard(t => {
          const x = Store.s.service.find(e => e.id === t.dataset.id);
          if (x) { x.xello = !x.xello; x.updatedAt = Date.now(); if (!x.xello) delete x.xelloAt; SFX.good(); if (x.xello) moreCelebrate(t, false); Store.saveNow(); App.refresh(); }
        }),
        xello: guard(t => { const x = Store.s.service.find(e => e.id === t.dataset.id); if (x) this.xelloSheet(x); }),
        relogin: () => App.reloginModal('Reconnect your DeetWiz account to sync service hours across devices.'),
        del: guard(async t => {
          const isElem = moreSchoolLevel() === 'elementary';
          const ok = await UI.confirm({ title: isElem ? 'Remove Activity?' : 'Remove Service Entry?', message: 'This entry will be removed from your log.', confirmText: 'Remove', danger: true });
          if (ok) { Store.markDeleted('service', t.dataset.id); Store.s.service = Store.s.service.filter(e => e.id !== t.dataset.id); SFX.tap(); Store.saveNow(); App.refresh(); }
        }),
        print: guard(() => this.exportSheet()),
      },
    });
  },
};

/* =========================== APPLE-STYLE ACCOUNT =========================== */
Views.account = {
  render() {
    const s = Store.s, cv = s.canvas || {}, accts = Store.listAccounts(), activeId = s.auth.accountId;
    const app = s.profile.appearance || 'light', nPerm = Notif.permission();
    const level = moreSchoolLevel(s);
    const levelOverride = s.settings?.schoolLevelOverride || 'auto';
    const seasonOverride = s.settings?.seasonOverride || 'auto';
    const activeSea = moreActiveSeason(seasonOverride);
    const autoSea = moreActiveSeason('auto');
    const seasons = moreSeasonList();
    const levelNames = { elementary: 'Elementary (K–5)', middle: 'Middle School (6–8)', high: 'High School (9–12)' };

    return `
    <div class="card acct-hero hero-living hero-flare">
      <div class="avatar-lg">${U.esc(U.initials(s.profile.name || s.profile.firstName || 'DW'))}</div>
      <div class="grow">
        <div class="row gap wrap-row" style="align-items:center">
          <h2>${U.esc(s.profile.name || 'Student')}</h2>
          <span class="tag tag-blue">${U.esc(levelNames[level] || 'High School')}</span>
        </div>
        <p class="muted small">${U.esc(s.profile.schoolName || 'Frisco ISD')}${s.profile.grade != null && s.profile.grade !== '' ? ` · Grade ${U.esc(s.profile.grade)}` : ''}${level === 'high' && s.profile.gradYear ? ` · ’${String(s.profile.gradYear).slice(-2)}` : ''}</p>
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-sm btn-primary" data-a="sync">${Ico.sync()} Sync</button>
          <button class="btn btn-sm btn-secondary" data-a="addAcct">${Ico.plus()} Add Student</button>
          <button class="btn btn-sm btn-secondary" data-a="signout">Sign Out</button>
        </div>
      </div>
    </div>

    ${accts.length > 1 ? `<div class="card">
      <div class="card-head"><h3>Switch Student</h3></div>
      <div class="inset-list">${accts.map(a => `<div class="list-row">
        <span class="avatar-sm">${U.esc(U.initials(a.name || a.firstName || 'DW'))}</span>
        <div class="grow"><b class="block ellipsis">${U.esc(a.name)}</b><small class="muted block">${U.esc(a.schoolName || 'Frisco ISD')}${a.grade ? ` · Grade ${U.esc(a.grade)}` : ''}</small></div>
        ${a.accountId === activeId
          ? '<span class="tag tag-blue">Active</span>'
          : `<button class="btn btn-sm btn-secondary" data-a="swAcct" data-id="${a.accountId}">Switch</button><button class="icon-btn sm" data-a="rmAcct" data-id="${a.accountId}" aria-label="Remove">${Ico.trash()}</button>`}
      </div>`).join('')}</div>
    </div>` : ''}

    <div class="grid-2">
      <div class="card">
        <h3>Connections</h3>
        <div class="inset-list">
          <div class="list-row">${UI.appIcon('grades', 'green')}<div class="grow"><b>HAC</b><small class="muted block">${s.auth.lastSync ? U.ago(s.auth.lastSync) : 'Ready'}</small></div><span class="tag tag-good">On</span></div>
          <div class="list-row">${UI.appIcon('calendar', 'orange')}<div class="grow"><b>Canvas</b><small class="muted block">${cv.connected ? `${cv.courses.length} classes` : 'Not connected'}</small></div>${cv.connected ? '<span class="tag tag-good">On</span>' : '<button class="btn btn-sm btn-primary" data-a="canvasTok">Connect</button>'}</div>
          <div class="list-row">${UI.appIcon('lock', 'blue')}<div class="grow"><b>Cloud Sync</b><small class="muted block">${s.auth.cloudNeedsRelogin ? 'Session expired' : s.auth.cloudSavedAt ? `Synced ${U.ago(s.auth.cloudSavedAt)}` : 'Active'}</small></div>${s.auth.cloudNeedsRelogin ? '<button class="btn btn-sm btn-primary" data-a="reconnect">Reconnect</button>' : '<button class="btn btn-sm btn-secondary" data-a="syncCloud">Sync</button>'}</div>
        </div>
      </div>

      <div class="card">
        <h3>App</h3>
        <div class="inset-list" style="margin-bottom:12px">
          <div class="list-row">${UI.appIcon('bell', 'red')}<div class="grow"><b>Alerts</b><small class="muted block">${nPerm === 'granted' ? 'On' : 'Off'}</small></div>${nPerm === 'granted' ? '<button class="btn btn-sm btn-secondary" data-a="testNotif">Test</button>' : `<button class="btn btn-sm btn-primary" data-a="reqNotif" ${nPerm === 'unsupported' ? 'disabled' : ''}>Enable</button>`}</div>
          <label class="list-row">${UI.appIcon('spark', 'pink')}<span class="grow">Sound</span><span class="switch"><input type="checkbox" data-a="sound" ${s.settings.sound ? 'checked' : ''}/><span></span></span></label>
          <div class="list-row">${UI.appIcon('phone', 'blue')}<div class="grow"><b>Install App</b><small class="muted block">Home Screen</small></div><button class="btn btn-sm btn-secondary" data-a="install">Steps</button></div>
          <div class="list-row">${UI.appIcon('wand', 'purple')}<div class="grow"><b>App Intro</b><small class="muted block">5-second tour</small></div><button class="btn btn-sm btn-secondary" data-a="replayIntro">Replay</button></div>
          <div class="list-row">${UI.appIcon('lock', 'green')}<div class="grow"><b>Privacy Policy</b><small class="muted block">How your data is protected</small></div><button class="btn btn-sm btn-secondary" data-a="privacy">Read</button></div>
        </div>
        <div class="segmented full sm">
          ${[['auto', 'Auto'], ['light', 'Daylight'], ['dark', 'Midnight']].map(([k, l]) => `<button type="button" data-a="appear" data-v="${k}" class="${app === k ? 'active' : ''}">${l}</button>`).join('')}
        </div>
      </div>
    </div>

    <details class="card fold-card">
      <summary class="row-between"><b>More Settings &amp; FISD Tools</b><span class="muted small">Grade · Theme · Data</span></summary>
      <div class="stack" style="margin-top:14px;gap:12px">
        ${level === 'high' ? `<div>
          <div class="row-between" style="margin-bottom:6px"><span style="font-weight:600;font-size:13px">Grade</span><small class="tiny muted">${s.profile.gradeOverride ? `${s.profile.gradeOverride}th` : `Auto (${GPA.detectGrade(s.profile, s.transcript, s.classes)}th)`}</small></div>
          <div class="segmented full sm" role="tablist" aria-label="High school grade level">
            ${[['auto', 'Auto'], ['9', '9th'], ['10', '10th'], ['11', '11th'], ['12', '12th']].map(([k, l]) => {
              const cur = s.profile.gradeOverride ? String(s.profile.gradeOverride) : 'auto';
              return `<button type="button" role="tab" aria-selected="${cur === k}" data-a="hsGrade" data-v="${k}" class="${cur === k ? 'active' : ''}">${l}</button>`;
            }).join('')}
          </div>
        </div>` : ''}

        <div>
          <div class="row-between" style="margin-bottom:6px"><span style="font-weight:600;font-size:13px">School Level</span><small class="tiny muted">${levelNames[level]}</small></div>
          <div class="segmented full sm" role="tablist" aria-label="School level">
            ${[['auto', 'Auto'], ['elementary', 'Elem'], ['middle', 'Middle'], ['high', 'High']].map(([k, l]) => `<button type="button" role="tab" aria-selected="${levelOverride === k}" data-a="schoolLvl" data-v="${k}" class="${levelOverride === k ? 'active' : ''}">${l}</button>`).join('')}
          </div>
        </div>

        <div>
          <div class="row-between" style="margin-bottom:6px"><label for="seasonSel" style="margin:0;font-weight:600;font-size:13px">Seasonal Accent</label><span class="tiny muted">${U.esc(activeSea.icon || activeSea.emoji || '✨')} ${U.esc(activeSea.shortName || activeSea.name || 'Classic')}</span></div>
          <select id="seasonSel" data-a="season" aria-label="Seasonal theme">
            <option value="auto" ${seasonOverride === 'auto' ? 'selected' : ''}>✨ Auto (${U.esc(autoSea.shortName || autoSea.name || 'Classic')})</option>
            ${seasons.map(th => `<option value="${U.esc(th.id)}" ${seasonOverride === th.id ? 'selected' : ''}>${U.esc(th.icon || th.emoji || '✨')} ${U.esc(th.name)}</option>`).join('')}
          </select>
        </div>

        ${(() => {
          const bParts = String(s.profile.birthday || '').match(/^(\d{2})-(\d{2})$/);
          const bM = bParts ? bParts[1] : '', bD = bParts ? bParts[2] : '';
          const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
          return `<div>
            <div class="row-between" style="margin-bottom:6px"><span style="font-weight:600;font-size:13px">Birthday Celebration</span><small class="tiny muted">${bM && bD ? `🎂 ${months[Number(bM) - 1]} ${Number(bD)}` : 'Optional · Auto confetti'}</small></div>
            <div class="grid2" style="gap:8px">
              <select id="bdayMonth" data-a="bday" aria-label="Birthday month">
                <option value="">Off / Month</option>
                ${months.map((mn, i) => { const v = U.pad(i + 1); return `<option value="${v}" ${bM === v ? 'selected' : ''}>${mn}</option>`; }).join('')}
              </select>
              <select id="bdayDay" data-a="bday" aria-label="Birthday day">
                <option value="">Day</option>
                ${Array.from({ length: 31 }, (_, i) => { const v = U.pad(i + 1); return `<option value="${v}" ${bD === v ? 'selected' : ''}>${i + 1}</option>`; }).join('')}
              </select>
            </div>
          </div>`;
        })()}

        <label class="row-between" style="padding:4px 0"><span style="font-size:13.5px;font-weight:600">In-App Alerts</span><span class="switch"><input type="checkbox" data-a="notifOn" ${s.settings.notifications ? 'checked' : ''}/><span></span></span></label>
        ${level === 'high' ? `<label>FISD School Email (Xello)<input type="email" data-a="pStr" data-k="schoolEmail" value="${U.esc(s.profile.schoolEmail || '')}" placeholder="name@k12.friscoisd.org"/></label>` : ''}

        <div class="btn-row wrap-row">
          <button class="btn btn-sm btn-secondary" data-a="reconnect">Update HAC Password</button>
          ${level === 'high' ? '<button class="btn btn-sm btn-secondary" data-a="xelloGuide">Xello Guide</button>' : ''}
          <button class="btn btn-sm btn-secondary" data-a="faq">FISD FAQ</button>
          <button class="btn btn-sm btn-secondary" data-a="privacy">Privacy Policy</button>
          <button class="btn btn-sm btn-secondary" data-a="terms">Copyright &amp; Terms</button>
          <button class="btn btn-sm btn-secondary" data-a="export">Export</button>
          <label class="btn btn-sm btn-secondary">Import<input type="file" accept=".json" data-a="import" class="sr-only"/></label>
          <button class="btn btn-sm btn-danger" data-a="delCloud">Delete Cloud Data</button>
        </div>

        <div class="link-pills">${FISD.LINKS.slice(0, 6).map(l => `<a class="btn btn-sm btn-secondary" href="${U.esc(U.safeHref(l.url))}" target="_blank" rel="noopener">${U.esc(l.name)} ${Ico.ext()}</a>`).join('')}</div>
        <p class="tiny muted" style="margin-top:8px">© 2026 Tejas · <b>DeetWiz™</b> · All Rights Reserved. Unauthorized copying, cloning, or redistribution is prohibited.</p>
      </div>
    </details>`;
  },

  canvasModal() {
    const m = UI.modal(`<h2>Connect Frisco ISD Canvas</h2>
      <p class="muted small">DeetWiz tries your HAC password on <b>fisd.instructure.com</b> automatically first. When Frisco ISD’s Portal SSO requires browser sign-in, connect once in 2 quick steps:</p>
      <div class="install-steps" style="margin:12px 0">
        <div class="install-step">
          <div class="step-meta"><span class="step-num">1</span><div class="grow"><b>Open Canvas Settings &amp; Tap “+ New Access Token”</b><small class="muted block">Under Approved Integrations on fisd.instructure.com</small></div></div>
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
          <form id="cvf" novalidate style="margin-top:4px"><input name="tok" placeholder="Paste Canvas access token…" required style="margin-bottom:8px"/><button class="btn btn-primary btn-block">Connect Canvas</button><p class="tiny danger" id="cvm"></p></form>
        </div>
      </div>`, { wide: true });
    m.querySelector('#cvf').onsubmit = async e => {
      e.preventDefault();
      const form = e.target;
      const btn = form.querySelector('button');
      const tokIn = form.querySelector('[name=tok]');
      const msg = m.querySelector('#cvm');
      const rawTok = String(new FormData(form).get('tok') || '').trim();
      if (!rawTok || rawTok.length < 8 || /^https?:\/\//i.test(rawTok)) {
        msg.textContent = /^https?:\/\//i.test(rawTok)
          ? 'Paste your Canvas access token, not the website URL.'
          : 'Paste a valid Canvas access token from fisd.instructure.com.';
        SFX.bad();
        window.FX?.shake?.(tokIn || form);
        tokIn?.focus?.();
        return;
      }
      msg.textContent = '';
      UI.btnMorph?.(btn, 'loading', 'Connecting…');
      try {
        const r = await App.api('/api/canvas/connect', { token: Store.s.auth.token, canvasToken: rawTok });
        UI.btnMorph?.(btn, 'done', 'Connected');
        Store.s.canvas = r.canvas; Store.saveNow(); SFX.ring(); moreCelebrate(null, true);
        setTimeout(() => { UI.close(); UI.toast('Canvas connected.', 'success'); App.sync({ quiet: true }); App.refresh(); }, 320);
      } catch (err) {
        msg.textContent = err.message || 'Invalid Canvas token.';
        SFX.bad();
        UI.btnMorph?.(btn, 'idle', 'Connect Canvas');
        window.FX?.shake?.(tokIn || form);
      }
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
        syncCloud: async t => {
          SFX.tap();
          UI.btnMorph?.(t, 'loading', 'Syncing…');
          try {
            const res = await Store.syncCloudNow();
            if (res.ok) {
              UI.btnMorph?.(t, 'done', 'Synced');
              SFX.good();
              App.applyTheme();
              UI.toast(res.changed ? 'Synced latest updates from your other devices!' : 'Cloud account is up to date across all devices.', 'success', 3000);
              setTimeout(() => App.refresh(), 420);
            } else if (Store.s.auth?.cloudNeedsRelogin) {
              UI.btnMorph?.(t, 'idle');
              App.reloginModal('Sign in once to resume cloud sync across devices.');
            } else {
              UI.btnMorph?.(t, 'idle');
              window.FX?.shake?.(t);
              UI.toast('Could not reach Cloud Sync right now.', 'error');
            }
          } catch {
            UI.btnMorph?.(t, 'idle');
            window.FX?.shake?.(t);
            UI.toast('Could not reach Cloud Sync right now.', 'error');
          }
        },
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
        replayIntro: () => { SFX.tap(); App.replayIntro(); },
        faq: () => this.faqModal(),
        privacy: () => App.privacyModal(),
        terms: () => App.termsModal?.(),
        signout: () => App.signOut(),
        delCloud: () => App.deleteCloudAccount(),
        appear: t => { s.profile.appearance = t.dataset.v; SFX.tap(); Store.saveNow(); App.applyTheme(); App.refresh(); },
        schoolLvl: t => {
          const v = t.dataset.v || 'auto';
          s.settings ||= {};
          s.settings.schoolLevelOverride = v;
          if (s.student) s.student.schoolLevel = moreSchoolLevel(s);
          SFX.good();
          Store.saveNow();
          App.updateChrome?.();
          App.refresh();
          const label = v === 'auto' ? `Auto (${moreSchoolLevel(s)})` : v === 'elementary' ? 'Elementary (K–5)' : v === 'middle' ? 'Middle School (6–8)' : 'High School (9–12)';
          UI.toast(`Switched view to ${label}.`, 'success', 2600);
        },
        hsGrade: t => {
          const v = t.dataset.v || 'auto';
          const endYear = Number(U.schoolYear().split('-')[1]);
          if (v === 'auto') {
            s.profile.gradeOverride = null;
            const inferred = GPA.inferGradeFromSchedule(s.classes, s.transcript);
            const hacG = Number(String(s.profile.hacGrade ?? '').match(/\d+/)?.[0]);
            const restored = (inferred >= 9 && inferred <= 12) ? inferred : (hacG >= 9 && hacG <= 12 ? hacG : null);
            if (restored != null) { s.profile.grade = restored; s.profile.gradYear = endYear + (12 - restored); }
          } else {
            const g = Number(v);
            s.profile.gradeOverride = g;
            s.profile.grade = g;
            s.profile.gradYear = endYear + (12 - g);
          }
          if (s.student) s.student.grade = s.profile.grade;
          if (Views.gpa) { Views.gpa.rankCache = {}; Views.gpa.selectedPtId = null; }
          SFX.good();
          Store.saveNow();
          App.refresh();
          UI.toast(`Grade set to ${v === 'auto' ? `Auto (${U.esc(s.profile.grade || 9)}th)` : `${U.esc(v)}th Grade`}.`, 'success', 2400);
        },
        export: () => {
          const url = URL.createObjectURL(new Blob([Store.exportJSON()], { type: 'application/json' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = `deetwiz-account-${U.dateKey()}.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
      },
      change: {
        season: t => {
          const v = t.value || 'auto';
          s.settings ||= {};
          s.settings.seasonOverride = v;
          SFX.tap();
          Store.saveNow();
          if (window.Theme?.applySeason) window.Theme.applySeason(v);
          else App.applyTheme();
          try { window.FX?.pop?.(t); } catch { }
          const sea = moreActiveSeason(v);
          UI.toast(`Theme set to ${U.esc(sea.icon || sea.emoji || '✨')} ${U.esc(sea.name || 'Classic DeetWiz')}.`, 'success', 2600);
          App.refresh();
        },
        bday: t => {
          const mSel = root.querySelector('#bdayMonth');
          const dSel = root.querySelector('#bdayDay');
          const mVal = mSel?.value || '';
          const dVal = dSel?.value || '';
          if ((t === mSel && !mVal) || (t === dSel && !dVal)) {
            if (t === mSel && !mVal && dSel) dSel.value = '';
            const hadBday = !!s.profile.birthday;
            s.profile.birthday = '';
            SFX.tap();
            Store.saveNow();
            window.Theme?.applySeason?.(s.settings?.seasonOverride || 'auto');
            if (hadBday) UI.toast('Birthday celebration turned off.', 'info', 2200);
            App.refresh();
            return;
          }
          if (mVal && dVal) {
            s.profile.birthday = `${mVal}-${dVal}`;
            SFX.good();
            Store.saveNow();
            window.Theme?.applySeason?.(s.settings?.seasonOverride || 'auto');
            UI.toast('Birthday celebration saved!', 'success', 2400);
            App.refresh();
          }
        },
        p: t => { s.profile[t.dataset.k] = Number(t.value); Store.saveNow(); App.refresh(); },
        pStr: t => { s.profile[t.dataset.k] = t.value.trim(); Store.saveNow(); },
        notifOn: t => { s.settings.notifications = t.checked; Store.saveNow(); SFX.tap(); },
        sound: t => { s.settings.sound = t.checked; Store.saveNow(); if (t.checked) SFX.tap(); },
        import: t => { const f = t.files[0]; if (!f) return; f.text().then(txt => { try { Store.importJSON(txt); App.applyTheme(); App.refresh(); UI.toast('Backup restored.', 'success'); } catch { UI.toast('Invalid backup file.', 'error'); } }); },
      },
    });
  },
};
