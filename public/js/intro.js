/* =========================================================================
   DeetWiz v15.6 — Apple-Motion Reel Intro (5s Full + 1.35s Cut Launch Boot)
   Zero audio. Inspired by kinetic concentric-ring motion design:
   - Full 5s post-sign-in intro (once for new users; replayable in Account):
     3 neon orbs -> frosted squircle lockup -> 3D phone summary -> concentric
     vortex tunnel + live rolling counters -> orbiting study cards -> ring
     matrix + radial spike burst -> seamless zoom into the live app!
   - Cut 1.35s launch boot intro (`playBoot`):
     Plays once per fresh PWA launch while Render warms up in the background,
     animating seamlessly into the already-rendered cached Today screen.
   ========================================================================= */
window.Intro = (() => {
  const SEEN_PREFIX = 'deetwiz-intro-v14:';
  const BOOT_KEY = 'deetwiz-boot-played';
  const BOOT_MS = 1350;

  function makeSpikes(count = 18) {
    const cols = ['#007AFF', '#14D65C', '#FFE11A', '#00D4FF'];
    let out = '';
    for (let i = 0; i < count; i++) {
      const ang = (i * 360) / count;
      const col = cols[i % cols.length];
      const len = i % 3 === 0 ? 44 : i % 2 === 0 ? 32 : 24;
      const del = ((i % 6) * 26);
      out += `<span class="in-spike" style="--a:${ang}deg;--c:${col};--l:${len}px;--dl:${del}ms"></span>`;
    }
    return out;
  }

  function makeDialTicks(count = 36) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const ang = (i * 360) / count;
      const col = i % 3 === 0 ? '#00D4FF' : i % 3 === 1 ? '#14D65C' : '#FFE11A';
      const major = i % 6 === 0;
      out += `<line x1="110" y1="${major ? 10 : 14}" x2="110" y2="${major ? 24 : 21}" stroke="${col}" stroke-width="${major ? 3.2 : 2}" stroke-linecap="round" opacity="${major ? 0.95 : 0.62}" transform="rotate(${ang} 110 110)"/>`;
    }
    return out;
  }

  function makeMiniMatrix(count = 24) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const dl = (i * 22) % 340;
      out += `<svg class="in-mx-ring" style="--dl:${dl}ms" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(0,122,255,0.24)" stroke-width="3.2"/>
        <circle cx="18" cy="18" r="14" fill="none" stroke="#007AFF" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="88" stroke-dashoffset="10" transform="rotate(-90 18 18)"/>
        <circle cx="18" cy="18" r="9.6" fill="none" stroke="#14D65C" stroke-width="3" stroke-linecap="round" stroke-dasharray="60" stroke-dashoffset="8" transform="rotate(-90 18 18)"/>
        <circle cx="18" cy="18" r="5.4" fill="none" stroke="#FFE11A" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="34" stroke-dashoffset="4" transform="rotate(-90 18 18)"/>
      </svg>`;
    }
    return out;
  }

  const SCENES = [
    {
      id: 'welcome',
      dur: 1000,
      tone: 'blue',
      eyebrow: 'For Frisco ISD',
      title: 'Meet DeetWiz.',
      sub: 'Three rings. Live grades, 6.0 GPA, rank & smart study.',
      visual: () => `<div class="in-hero-burst">
        <div class="in-orb-swarm" aria-hidden="true">
          <span class="in-orb o1"></span>
          <span class="in-orb o2"></span>
          <span class="in-orb o3"></span>
        </div>
        <div class="in-spikes" aria-hidden="true">${makeSpikes(18)}</div>
        <svg class="in-concentric" viewBox="0 0 240 240" aria-hidden="true">
          <circle class="in-ring r1" cx="120" cy="120" r="102" fill="none" stroke="#007AFF" stroke-width="11" stroke-linecap="round"/>
          <circle class="in-ring r2" cx="120" cy="120" r="82" fill="none" stroke="#14D65C" stroke-width="11" stroke-linecap="round"/>
          <circle class="in-ring r3" cx="120" cy="120" r="62" fill="none" stroke="#FFE11A" stroke-width="11" stroke-linecap="round"/>
        </svg>
        <div class="in-lockup">
          <div class="in-squircle"><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>
          <span class="in-wordmark">DeetWiz</span>
        </div>
      </div>`,
    },
    {
      id: 'grades',
      dur: 1000,
      tone: 'green',
      eyebrow: '1 · Grades',
      title: 'Three rings.',
      sub: 'Instant HAC grades, deltas, teacher email & real What-If math.',
      count: { sel: '.in-roll-num', from: 82.4, to: 96.4, dec: 1, suffix: ' AVG' },
      visual: () => `<div class="in-phone-stage">
        <svg class="in-giant-arcs" viewBox="0 0 280 220" aria-hidden="true">
          <circle cx="140" cy="110" r="96" fill="none" stroke="#007AFF" stroke-width="14" opacity="0.45"/>
          <circle cx="140" cy="110" r="76" fill="none" stroke="#14D65C" stroke-width="14" opacity="0.62"/>
          <circle cx="140" cy="110" r="56" fill="none" stroke="#FFE11A" stroke-width="14" opacity="0.54"/>
        </svg>
        <div class="in-phone-3d">
          <div class="in-phone-notch"></div>
          <div class="in-phone-head"><span>Summary</span><span class="in-live-dot">9:41</span></div>
          <div class="in-phone-metric"><b class="in-roll-num">96.4 AVG</b><span class="in-delta-up">+1.4</span></div>
          <div class="in-g-row"><span>AP Chemistry</span><span class="g-bubble g-a">96.4</span></div>
          <div class="in-bar"><i style="width:96%;background:#14D65C"></i></div>
          <div class="in-g-row" style="margin-top:6px"><span>Algebra II Adv</span><span class="g-bubble g-a">94.0</span></div>
          <div class="in-bar"><i style="width:94%;background:#007AFF"></i></div>
        </div>
      </div>`,
    },
    {
      id: 'rank',
      dur: 1000,
      tone: 'cyan',
      eyebrow: '2 · GPA & Rank',
      title: 'Hypothetical Rank.',
      sub: 'Exact 6.0 FISD tiers, trajectory curve & campus standing.',
      count: { sel: '.in-big-roll', from: 4.72, to: 5.24, dec: 3, suffix: '' },
      visual: () => `<div class="in-vortex-stage">
        <svg class="in-dial-svg" viewBox="0 0 220 220" aria-hidden="true">
          ${makeDialTicks(36)}
        </svg>
        <div class="in-card in-rank">
          <div class="in-rank-top">
            <div><span class="m-label">Weighted GPA</span><b class="in-big in-big-roll">${window.U?.fmtDec ? U.fmtDec(5.24, 3) : '5.240'}</b></div>
            <span class="in-rank-pill">Top 6%</span>
          </div>
          <svg class="in-rank-spark" viewBox="0 0 220 52" fill="none" aria-hidden="true">
            <path d="M8 42 C54 38, 86 28, 128 22 C164 17, 190 12, 212 9 L212 50 L8 50 Z" fill="var(--accent)" fill-opacity="0.14"/>
            <path class="in-spark-line" d="M8 42 C54 38, 86 28, 128 22" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round"/>
            <path class="in-spark-proj" d="M128 22 C164 17, 190 12, 212 9" stroke="var(--accent-2)" stroke-width="2.6" stroke-dasharray="5 5" stroke-linecap="round"/>
            <circle cx="128" cy="22" r="4.5" fill="var(--accent)" stroke="#061539" stroke-width="1.8"/>
            <circle cx="212" cy="9" r="4.4" fill="var(--accent-2)" stroke="#061539" stroke-width="1.5"/>
          </svg>
        </div>
      </div>`,
    },
    {
      id: 'study',
      dur: 1000,
      tone: 'yellow',
      eyebrow: '3 · Smart Study',
      title: 'Smart Study.',
      sub: 'Drop YouTube, files, or notes for instant flashcards & quizzes.',
      count: { sel: '.in-study-roll', from: 3, to: 15, dec: 0, suffix: '/15 CARDS' },
      visual: () => `<div class="in-orbit-stage">
        <div class="in-orbit-cards" aria-hidden="true">
          <span class="in-orb-chip oc1">Notes</span>
          <span class="in-orb-chip oc2">YouTube</span>
          <span class="in-orb-chip oc3">Files</span>
          <span class="in-orb-chip oc4">Quiz</span>
        </div>
        <div class="in-card in-study">
          <div class="in-flip">
            <div class="in-flip-inner">
              <div class="in-face f1">Cellular Respiration</div>
              <div class="in-face f2">Converts glucose into ATP energy</div>
            </div>
          </div>
          <span class="in-counter-pill in-study-roll">15/15 CARDS</span>
        </div>
      </div>`,
    },
    {
      id: 'campus',
      dur: 1000,
      tone: 'finale',
      eyebrow: '4 · Every Day',
      title: 'Close them every day.',
      sub: '1-tap Frisco ISD absences, 100h Xello service & daily rings.',
      visual: () => `<div class="in-finale-stage">
        <div class="in-matrix" aria-hidden="true">${makeMiniMatrix(18)}</div>
        <div class="in-finale-core">
          <div class="in-spikes fast" aria-hidden="true">${makeSpikes(18)}</div>
          <div class="in-squircle sm"><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>
          <span class="in-finale-badge">Ready for Today</span>
        </div>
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

  function triggerAppMorphIn(reduced) {
    if (reduced || typeof document === 'undefined') return;
    const appEl = document.querySelector('.app');
    if (!appEl) return;
    appEl.classList.remove('intro-landing');
    void appEl.offsetWidth;
    appEl.classList.add('intro-landing');
    setTimeout(() => { if (appEl.isConnected) appEl.classList.remove('intro-landing'); }, 440);
  }

  function animateCounter(el, cfg, durMs, isCanceled) {
    if (!el || !cfg || typeof requestAnimationFrame !== 'function') return;
    const t0 = performance.now();
    const runDur = Math.min(durMs * 0.72, 680);
    const step = now => {
      if (isCanceled() || !el.isConnected) return;
      const p = Math.min(1, (now - t0) / runDur);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = cfg.from + (cfg.to - cfg.from) * eased;
      el.textContent = `${cfg.dec ? v.toFixed(cfg.dec) : Math.round(v)}${cfg.suffix || ''}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Seamless Cut Launch Intro (~1.35s) — plays once per fresh app boot while Render wakes in background,
  // then zooms smoothly straight into the already-mounted live Today view!
  function playBoot({ force = false, onDone } = {}) {
    if (typeof document === 'undefined' || !document.body) { onDone?.(); return false; }
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced && !force) { onDone?.(); return false; }
    if (!force) {
      try {
        if (sessionStorage.getItem(BOOT_KEY) === '1') { onDone?.(); return false; }
        sessionStorage.setItem(BOOT_KEY, '1');
      } catch { }
    }
    if (document.getElementById('deetwiz-intro') || document.getElementById('iab-gate')) { onDone?.(); return false; }

    activeCancel?.();
    const wrap = document.createElement('div');
    wrap.id = 'deetwiz-intro';
    wrap.className = 'intro-overlay intro-boot';
    wrap.setAttribute('aria-label', 'Launching DeetWiz');
    wrap.innerHTML = `<div class="intro-vortex-bg" aria-hidden="true">
      <span class="in-bg-ring br1"></span>
      <span class="in-bg-ring br2"></span>
      <span class="in-bg-ring br3"></span>
    </div>
    <div class="intro-boot-center">
      <div class="in-orb-swarm" aria-hidden="true">
        <span class="in-orb o1"></span>
        <span class="in-orb o2"></span>
        <span class="in-orb o3"></span>
      </div>
      <div class="in-spikes" aria-hidden="true">${makeSpikes(20)}</div>
      <svg class="in-concentric boot" viewBox="0 0 240 240" aria-hidden="true">
        <circle class="in-ring r1" cx="120" cy="120" r="102" fill="none" stroke="#007AFF" stroke-width="11" stroke-linecap="round"/>
        <circle class="in-ring r2" cx="120" cy="120" r="82" fill="none" stroke="#14D65C" stroke-width="11" stroke-linecap="round"/>
        <circle class="in-ring r3" cx="120" cy="120" r="62" fill="none" stroke="#FFE11A" stroke-width="11" stroke-linecap="round"/>
      </svg>
      <div class="in-lockup boot">
        <div class="in-squircle"><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>
        <span class="in-wordmark">DeetWiz</span>
      </div>
    </div>`;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('show'));

    let closed = false;
    let tMain = null, tExit = null;
    const cancel = () => {
      if (closed) return;
      closed = true;
      clearTimeout(tMain);
      clearTimeout(tExit);
      if (activeCancel === cancel) activeCancel = null;
      wrap.remove();
    };
    activeCancel = cancel;

    const finish = () => {
      if (closed) return;
      closed = true;
      clearTimeout(tMain);
      clearTimeout(tExit);
      if (activeCancel === cancel) activeCancel = null;
      wrap.classList.add('zoom-out');
      triggerAppMorphIn(reduced);
      tExit = setTimeout(() => {
        wrap.remove();
        onDone?.();
      }, reduced ? 0 : 340);
    };

    wrap.onclick = () => finish();
    tMain = setTimeout(finish, BOOT_MS - 340);
    return true;
  }

  function play({ force = false, onDone } = {}) {
    if (!force && !shouldPlay()) { onDone?.(); return false; }
    if (typeof document === 'undefined' || !document.body) { onDone?.(); return false; }

    activeCancel?.();
    try { sessionStorage.setItem(BOOT_KEY, '1'); } catch { }
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('deetwiz-intro')?.remove();
    const prevFocus = document.activeElement;
    const bgEls = [document.querySelector('.app'), document.querySelector('.tabbar')].filter(Boolean);
    bgEls.forEach(el => el.setAttribute('inert', ''));

    const wrap = document.createElement('div');
    wrap.id = 'deetwiz-intro';
    wrap.className = 'intro-overlay intro-cinema';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Welcome to DeetWiz');
    wrap.innerHTML = `
      <div class="intro-vortex-bg" aria-hidden="true">
        <span class="in-bg-ring br1"></span>
        <span class="in-bg-ring br2"></span>
        <span class="in-bg-ring br3"></span>
      </div>
      <div class="intro-shell">
        <div class="intro-bars" style="grid-template-columns:repeat(${SCENES.length},1fr)">${SCENES.map((_, i) => `<div class="intro-bar"><i data-b="${i}"></i></div>`).join('')}</div>
        <div class="intro-top">
          <span class="intro-step-lbl tiny" id="inStep">1 / ${SCENES.length}</span>
          <button type="button" class="intro-pill" id="inSkip">Skip</button>
        </div>
        <div class="intro-stage" id="inStage" title="Tap for next"></div>
        <div class="intro-foot">
          <button type="button" class="btn btn-primary btn-lg" id="inDone" hidden>Enter DeetWiz</button>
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
      wrap.classList.add('zoom-out');
      triggerAppMorphIn(reduced);
      setTimeout(() => {
        wrap.remove();
        if (!document.getElementById('modal') && !document.getElementById('iab-gate')) document.body.classList.remove('modal-open');
        if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
          try { prevFocus.focus({ preventScroll: true }); } catch { }
        }
        onDone?.();
      }, reduced ? 0 : 340);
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
      wrap.dataset.tone = sc.tone || 'blue';
      const stage = wrap.querySelector('#inStage');
      const stepEl = wrap.querySelector('#inStep');
      if (stepEl) stepEl.textContent = `${i + 1} / ${SCENES.length}`;
      stage.innerHTML = `<div class="intro-scene" data-scene="${sc.id}">
        <div class="intro-vis">${sc.visual()}</div>
        <p class="eyebrow intro-eyebrow">${sc.eyebrow}</p>
        <h1 class="intro-title">${sc.title}</h1>
        <p class="intro-sub">${sc.sub}</p>
      </div>`;
      if (!reduced && sc.count) {
        animateCounter(stage.querySelector(sc.count.sel), sc.count, sc.dur, () => closed || idx !== i);
      }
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
        doneBtn.textContent = isLast ? 'Enter DeetWiz' : 'Next';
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

  return { SCENES, TOTAL_MS, BOOT_MS, shouldPlay, markSeen, play, playBoot };
})();
