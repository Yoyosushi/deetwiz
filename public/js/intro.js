/* =========================================================================
   DeetWiz v14.6 — Silent 5-Second Post-Sign-In Welcome Intro
   Zero audio. Smoothly introduces DeetWiz right after a new user signs in
   (Grades, 6.0 GPA & Hypothetical Rank, Smart Study, Absences & Service).
   Plays automatically once for new users; replayable anytime in Account.
   ========================================================================= */
window.Intro = (() => {
  const SEEN_PREFIX = 'deetwiz-intro-v14:';
  const SCENES = [
    {
      id: 'welcome',
      dur: 1000,
      eyebrow: 'For Frisco ISD',
      title: 'Meet DeetWiz.',
      sub: 'Grades, 6.0 GPA, rank, and study — all in one fast app.',
      visual: () => `<div class="in-logo-stage">
        <div class="in-glow"></div>
        <img src="logo.jpg" alt="DeetWiz" class="in-logo" />
      </div>`,
    },
    {
      id: 'grades',
      dur: 1000,
      eyebrow: '1 · Grades',
      title: 'Live HAC grades.',
      sub: 'Instant deltas, teacher email, and real What-If math.',
      visual: () => `<div class="in-card in-grades">
        <div class="in-g-row"><span>AP Chemistry</span><span class="row" style="gap:6px"><span class="delta-pill up">+1.4</span><span class="g-bubble g-a">96.4</span></span></div>
        <div class="in-bar"><i style="width:96%;background:var(--green)"></i></div>
        <div class="in-g-row" style="margin-top:10px"><span>Algebra II Adv</span><span class="g-bubble g-b">88.2</span></div>
        <div class="in-bar"><i style="width:88%;background:var(--blue)"></i></div>
      </div>`,
    },
    {
      id: 'rank',
      dur: 1000,
      eyebrow: '2 · GPA & Rank',
      title: 'Hypothetical Rank.',
      sub: 'Exact 6.0 FISD tiers, trajectory curve, and campus standing.',
      visual: () => `<div class="in-card in-rank">
        <div class="in-rank-top">
          <div><span class="m-label">Weighted GPA</span><b class="in-big">5.240</b></div>
          <span class="in-rank-pill">Top 8%</span>
        </div>
        <svg class="in-rank-spark" viewBox="0 0 220 52" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="inRankFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0A84FF" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#0A84FF" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path d="M8 42 C54 38, 86 28, 128 22 C164 17, 190 12, 212 9 L212 50 L8 50 Z" fill="url(#inRankFill)"/>
          <path class="in-spark-line" d="M8 42 C54 38, 86 28, 128 22" stroke="#0A84FF" stroke-width="2.6" stroke-linecap="round"/>
          <path class="in-spark-proj" d="M128 22 C164 17, 190 12, 212 9" stroke="#7C6CF0" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>
          <circle cx="128" cy="22" r="4.5" fill="#0A84FF" stroke="#fff" stroke-width="1.8"/>
          <circle cx="212" cy="9" r="4" fill="#7C6CF0"/>
        </svg>
      </div>`,
    },
    {
      id: 'study',
      dur: 1000,
      eyebrow: '3 · Smart Study',
      title: 'Smart Study.',
      sub: 'Drop notes, files, or YouTube for instant cards and quizzes.',
      visual: () => `<div class="in-card in-study">
        <div class="in-flip">
          <div class="in-flip-inner">
            <div class="in-face f1">Cellular Respiration</div>
            <div class="in-face f2">Converts glucose into ATP energy</div>
          </div>
        </div>
      </div>`,
    },
    {
      id: 'campus',
      dur: 1000,
      eyebrow: '4 · Absences & Service',
      title: 'Absences & Xello.',
      sub: '1-tap Frisco ISD absence notes and 100-hour service log.',
      visual: () => `<div class="in-card in-cal">
        <div class="in-cal-head"><b>Calendar &amp; Service</b><span class="tag tag-good">Synced</span></div>
        <div class="in-cal-row"><i style="background:var(--red)"></i><span>Report Absence · 1 tap</span></div>
        <div class="in-cal-row"><i style="background:var(--green)"></i><span>Service Cord · 74 / 100 hrs</span></div>
        <div class="in-bar" style="margin-top:4px"><i style="width:74%;background:var(--green)"></i></div>
      </div>`,
    },
  ];

  const TOTAL_MS = SCENES.reduce((a, s) => a + s.dur, 0);
  let activeCancel = null;

  function seenKey(accountId) {
    const id = accountId || window.Store?.s?.auth?.accountId || 'default';
    return `${SEEN_PREFIX}${id}`;
  }

  function shouldPlay(accountId) {
    if (window.Store?.s?.settings?.introSeen) return false;
    try {
      return localStorage.getItem(seenKey(accountId)) !== '1';
    } catch {
      return false;
    }
  }

  function markSeen(accountId) {
    try { localStorage.setItem(seenKey(accountId), '1'); } catch { }
    if (window.Store?.s) {
      window.Store.s.settings ||= {};
      if (!window.Store.s.settings.introSeen) {
        window.Store.s.settings.introSeen = true;
        window.Store.save?.();
      }
    }
  }

  function play({ force = false, onDone } = {}) {
    if (!force && !shouldPlay()) { onDone?.(); return false; }
    if (typeof document === 'undefined' || !document.body) { onDone?.(); return false; }

    activeCancel?.();
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('deetwiz-intro')?.remove();
    const prevFocus = document.activeElement;
    const bgEls = [document.querySelector('.app'), document.querySelector('.tabbar')].filter(Boolean);
    bgEls.forEach(el => el.setAttribute('inert', ''));

    const wrap = document.createElement('div');
    wrap.id = 'deetwiz-intro';
    wrap.className = 'intro-overlay';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Welcome to DeetWiz');
    wrap.innerHTML = `
      <div class="intro-shell">
        <div class="intro-bars" style="grid-template-columns:repeat(${SCENES.length},1fr)">${SCENES.map((_, i) => `<div class="intro-bar"><i data-b="${i}"></i></div>`).join('')}</div>
        <div class="intro-top">
          <span class="intro-step-lbl muted tiny" id="inStep">1 / ${SCENES.length}</span>
          <button type="button" class="intro-pill" id="inSkip">Skip</button>
        </div>
        <div class="intro-stage" id="inStage" title="Tap for next"></div>
        <div class="intro-foot">
          <button type="button" class="btn btn-primary btn-lg" id="inDone" hidden>Let’s Go</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      wrap.classList.add('show');
      wrap.querySelector('#inSkip')?.focus({ preventScroll: true });
    });

    let idx = 0, timer = null, closed = false;

    const cancel = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      timer = null;
      removeEventListener('keydown', onKey);
      if (activeCancel === cancel) activeCancel = null;
      if (!document.getElementById('modal') && !document.getElementById('iab-gate')) {
        bgEls.forEach(el => el.removeAttribute('inert'));
      }
      wrap.remove();
      if (!document.getElementById('modal') && !document.getElementById('iab-gate')) document.body.classList.remove('modal-open');
    };
    activeCancel = cancel;

    const finish = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      timer = null;
      removeEventListener('keydown', onKey);
      if (activeCancel === cancel) activeCancel = null;
      markSeen();
      if (!document.getElementById('modal') && !document.getElementById('iab-gate')) {
        bgEls.forEach(el => el.removeAttribute('inert'));
      }
      wrap.classList.remove('show');
      setTimeout(() => {
        wrap.remove();
        if (!document.getElementById('modal') && !document.getElementById('iab-gate')) document.body.classList.remove('modal-open');
        if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
          try { prevFocus.focus({ preventScroll: true }); } catch { }
        }
        onDone?.();
      }, reduced ? 0 : 280);
    };

    const advance = () => {
      if (idx + 1 < SCENES.length) showScene(idx + 1);
      else finish();
    };

    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); advance(); }
      else if (e.key === ' ' && !e.target?.closest?.('button, a')) { e.preventDefault(); advance(); }
      else if (e.key === 'ArrowLeft' && idx > 0) { e.preventDefault(); showScene(idx - 1); }
    };
    addEventListener('keydown', onKey);

    const showScene = i => {
      if (closed) return;
      idx = i;
      const sc = SCENES[i];
      const stage = wrap.querySelector('#inStage');
      const stepEl = wrap.querySelector('#inStep');
      if (stepEl) stepEl.textContent = `${i + 1} / ${SCENES.length}`;
      stage.innerHTML = `<div class="intro-scene" data-scene="${sc.id}">
        <div class="intro-vis">${sc.visual()}</div>
        <p class="eyebrow intro-eyebrow">${sc.eyebrow}</p>
        <h1 class="intro-title">${sc.title}</h1>
        <p class="intro-sub">${sc.sub}</p>
      </div>`;
      wrap.querySelectorAll('.intro-bar i').forEach((bar, j) => {
        bar.style.transition = 'none';
        bar.style.width = '100%';
        bar.style.transformOrigin = 'left center';
        if (reduced) {
          bar.style.transform = j <= i ? 'scaleX(1)' : 'scaleX(0)';
        } else {
          bar.style.transform = j < i ? 'scaleX(1)' : 'scaleX(0)';
          if (j === i) {
            void bar.offsetWidth;
            bar.style.transition = `transform ${sc.dur}ms linear`;
            bar.style.transform = 'scaleX(1)';
          }
        }
      });
      const doneBtn = wrap.querySelector('#inDone');
      if (doneBtn) {
        const isLast = i === SCENES.length - 1;
        doneBtn.hidden = !reduced && !isLast;
        doneBtn.textContent = isLast ? 'Let’s Go' : 'Next';
      }
      clearTimeout(timer);
      timer = reduced ? null : setTimeout(advance, sc.dur);
    };

    wrap.querySelector('#inSkip').onclick = e => { e.stopPropagation(); window.SFX?.tap?.(); finish(); };
    wrap.querySelector('#inDone').onclick = e => {
      e.stopPropagation();
      if (idx + 1 < SCENES.length) { window.SFX?.tap?.(); advance(); }
      else { window.SFX?.good?.(); finish(); }
    };
    wrap.querySelector('#inStage').onclick = () => { window.SFX?.tap?.(); advance(); };

    showScene(0);
    return true;
  }

  return { SCENES, TOTAL_MS, shouldPlay, markSeen, play };
})();
