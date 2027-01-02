/* =========================================================================
   DeetWiz v15.7 — Pure Blue & White Kinetic Motion Intro
   (5s Full Post-Sign-In Intro + 1.45s Cut Launch Boot Intro)
   Zero audio. Zero yellow or green — strictly Electric Blue & Pure White.
   Choreographed spatial motion (elements move from place to place + fly-through
   camera transitions inspired by Apple motion design):
   - Corner-to-center blue & white light ribbons -> concentric snap + burst
   - Frosted DeetWiz squircle lands center, glides left as DeetWiz reveals right
   - 3D iPhone swings in from off-screen right while "Live grades." glides left
   - 3D Z-space cards fly past camera edges in a spinning blue/white Rank vortex
   - Study cards erupt outward from center into an orbital halo
   - Ring matrix implodes into center burst -> zooms seamlessly into live Today!
   ========================================================================= */
window.Intro = (() => {
  const SEEN_PREFIX = 'deetwiz-intro-v14:';
  const BOOT_KEY = 'deetwiz-boot-played';
  const BOOT_MS = 1450;

  function makeSpikes(count = 20) {
    const cols = ['#FFFFFF', '#5CB3FF', '#0066FF', '#CFE7FF'];
    let out = '';
    for (let i = 0; i < count; i++) {
      const ang = (i * 360) / count;
      const col = cols[i % cols.length];
      const len = i % 3 === 0 ? 46 : i % 2 === 0 ? 34 : 24;
      const del = (i % 5) * 22;
      out += `<span class="in-spike" style="--a:${ang}deg;--c:${col};--l:${len}px;--dl:${del}ms"></span>`;
    }
    return out;
  }

  function makeDialTicks(count = 36) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const ang = (i * 360) / count;
      const major = i % 6 === 0;
      const col = major ? '#FFFFFF' : (i % 2 === 0 ? '#5CB3FF' : '#1A84FF');
      out += `<line x1="110" y1="${major ? 8 : 14}" x2="110" y2="${major ? 24 : 21}" stroke="${col}" stroke-width="${major ? 3.2 : 2}" stroke-linecap="round" opacity="${major ? 0.96 : 0.62}" transform="rotate(${ang} 110 110)"/>`;
    }
    return out;
  }

  function makeMiniMatrix(count = 18) {
    let out = '';
    for (let i = 0; i < count; i++) {
      const colIdx = i % 6, rowIdx = Math.floor(i / 6);
      const dx = (2.5 - colIdx) * 32;
      const dy = (1 - rowIdx) * 32;
      const dl = (i * 18) % 240;
      out += `<svg class="in-mx-ring" style="--dl:${dl}ms;--dx:${dx}px;--dy:${dy}px" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(92,179,255,0.22)" stroke-width="3.2"/>
        <circle cx="18" cy="18" r="14" fill="none" stroke="#0066FF" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="88" stroke-dashoffset="10" transform="rotate(-90 18 18)"/>
        <circle cx="18" cy="18" r="9.6" fill="none" stroke="#66B8FF" stroke-width="3" stroke-linecap="round" stroke-dasharray="60" stroke-dashoffset="8" transform="rotate(-90 18 18)"/>
        <circle cx="18" cy="18" r="5.4" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="34" stroke-dashoffset="4" transform="rotate(-90 18 18)"/>
      </svg>`;
    }
    return out;
  }

  const SCENES = [
    {
      id: 'welcome',
      dur: 1000,
      eyebrow: 'For Frisco ISD',
      title: 'Meet DeetWiz.',
      sub: 'Live grades, 6.0 GPA, rank & smart study — unified in blue.',
      visual: () => `<div class="in-hero-burst">
        <div class="in-ribbons" aria-hidden="true">
          <span class="in-ribbon rb1"></span>
          <span class="in-ribbon rb2"></span>
          <span class="in-ribbon rb3"></span>
        </div>
        <div class="in-spikes" aria-hidden="true">${makeSpikes(20)}</div>
        <svg class="in-concentric" viewBox="0 0 240 240" aria-hidden="true">
          <circle class="in-ring r1" cx="120" cy="120" r="102" fill="none" stroke="#0066FF" stroke-width="11" stroke-linecap="round"/>
          <circle class="in-ring r2" cx="120" cy="120" r="82" fill="none" stroke="#5CB3FF" stroke-width="11" stroke-linecap="round"/>
          <circle class="in-ring r3" cx="120" cy="120" r="62" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
        </svg>
        <div class="in-lockup-glide">
          <div class="in-squircle glide"><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>
          <span class="in-wordmark glide">DeetWiz</span>
        </div>
      </div>`,
    },
    {
      id: 'grades',
      dur: 1000,
      eyebrow: '1 · Live Grades',
      title: 'Live grades.',
      sub: 'Instant HAC averages, deltas, teacher email & real What-If math.',
      count: { sel: '.in-roll-num', from: 82.4, to: 96.4, dec: 1, suffix: ' AVG' },
      visual: () => `<div class="in-split-stage">
        <svg class="in-sweep-arcs" viewBox="0 0 300 220" aria-hidden="true">
          <circle cx="52" cy="110" r="104" fill="none" stroke="#0066FF" stroke-width="14" opacity="0.58"/>
          <circle cx="52" cy="110" r="82" fill="none" stroke="#5CB3FF" stroke-width="13" opacity="0.68"/>
          <circle cx="52" cy="110" r="60" fill="none" stroke="#FFFFFF" stroke-width="11" opacity="0.55"/>
        </svg>
        <div class="in-split-left">
          <span class="in-mini-kicker">THREE RINGS</span>
          <b class="in-roll-num">96.4 AVG</b>
          <span class="in-delta-white">+1.4 Q2</span>
        </div>
        <div class="in-phone-fly">
          <div class="in-phone-notch"></div>
          <div class="in-phone-head"><span>Grades</span><span>9:41</span></div>
          <div class="in-g-row"><span>AP Chem</span><span class="in-score-chip">96.4</span></div>
          <div class="in-bar"><i style="width:96%"></i></div>
          <div class="in-g-row" style="margin-top:7px"><span>Alg II Adv</span><span class="in-score-chip dim">94.0</span></div>
          <div class="in-bar"><i style="width:94%;background:#66B8FF"></i></div>
          <div class="in-g-row" style="margin-top:7px"><span>APWH</span><span class="in-score-chip">97.2</span></div>
          <div class="in-bar"><i style="width:97%"></i></div>
        </div>
      </div>`,
    },
    {
      id: 'rank',
      dur: 1000,
      eyebrow: '2 · GPA & Standing',
      title: 'Hypothetical Rank.',
      sub: 'Exact 6.0 Frisco ISD tiers, trajectory curve & campus standing.',
      count: { sel: '.in-big-roll', from: 4.72, to: 5.24, dec: 3, suffix: '' },
      visual: () => `<div class="in-vortex-stage">
        <svg class="in-dial-svg" viewBox="0 0 220 220" aria-hidden="true">
          ${makeDialTicks(36)}
        </svg>
        <div class="in-z-cards" aria-hidden="true">
          <span class="in-z-card zc1">Tier III · 6.0</span>
          <span class="in-z-card zc2">AP / DC</span>
          <span class="in-z-card zc3">1st Quartile</span>
          <span class="in-z-card zc4">FISD Scale</span>
        </div>
        <div class="in-card in-rank">
          <div class="in-rank-top">
            <div><span class="m-label">Weighted GPA</span><b class="in-big in-big-roll">${window.U?.fmtDec ? U.fmtDec(5.24, 3) : '5.240'}</b></div>
            <span class="in-rank-pill">Top 6%</span>
          </div>
          <svg class="in-rank-spark" viewBox="0 0 220 52" fill="none" aria-hidden="true">
            <path d="M8 42 C54 38, 86 28, 128 22 C164 17, 190 12, 212 9 L212 50 L8 50 Z" fill="var(--accent)" fill-opacity="0.16"/>
            <path class="in-spark-line" d="M8 42 C54 38, 86 28, 128 22" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round"/>
            <path class="in-spark-proj" d="M128 22 C164 17, 190 12, 212 9" stroke="var(--accent-2)" stroke-width="2.6" stroke-dasharray="5 5" stroke-linecap="round"/>
            <circle cx="128" cy="22" r="4.5" fill="var(--accent)" stroke="#FFFFFF" stroke-width="1.8"/>
            <circle cx="212" cy="9" r="4.4" fill="var(--accent-2)" stroke="#0066FF" stroke-width="1.6"/>
          </svg>
        </div>
      </div>`,
    },
    {
      id: 'study',
      dur: 1000,
      eyebrow: '3 · Smart Study',
      title: 'Smart Study.',
      sub: 'Drop YouTube, files, or notes for instant flashcards & quizzes.',
      count: { sel: '.in-study-roll', from: 3, to: 15, dec: 0, suffix: '/15 CARDS' },
      visual: () => `<div class="in-orbit-stage">
        <div class="in-halo-cards" aria-hidden="true">
          <span class="in-halo-tile ht1">Notes</span>
          <span class="in-halo-tile ht2">YouTube</span>
          <span class="in-halo-tile ht3">Files</span>
          <span class="in-halo-tile ht4">Quiz</span>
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
      eyebrow: '4 · Every Day',
      title: 'Close them every day.',
      sub: '1-tap Frisco ISD absences, 100h Xello service & daily rings.',
      visual: () => `<div class="in-finale-stage">
        <div class="in-matrix" aria-hidden="true">${makeMiniMatrix(18)}</div>
        <div class="in-finale-core">
          <div class="in-spikes fast" aria-hidden="true">${makeSpikes(20)}</div>
          <div class="in-lockup-glide finale">
            <div class="in-squircle sm glide"><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>
            <span class="in-wordmark sm glide">DeetWiz</span>
          </div>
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
    setTimeout(() => { if (appEl.isConnected) appEl.classList.remove('intro-landing'); }, 460);
  }

  function animateCounter(el, cfg, durMs, isCanceled) {
    if (!el || !cfg || typeof requestAnimationFrame !== 'function') return;
    const t0 = performance.now();
    const runDur = Math.min(durMs * 0.68, 640);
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

  // Pure Blue & White Cut Launch Intro (~1.45s) — plays once per fresh PWA boot while Render warms up:
  // Corner light ribbons converge -> concentric blue/white rings & spike burst -> squircle glides left
  // as "DeetWiz" slides out right -> flies straight through into the live Today view!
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
    wrap.dataset.scene = 'boot';
    wrap.setAttribute('aria-label', 'Launching DeetWiz');
    wrap.innerHTML = `<div class="intro-vortex-bg" aria-hidden="true">
      <span class="in-bg-ring br1"></span>
      <span class="in-bg-ring br2"></span>
      <span class="in-bg-ring br3"></span>
    </div>
    <div class="intro-boot-center">
      <div class="in-ribbons" aria-hidden="true">
        <span class="in-ribbon rb1"></span>
        <span class="in-ribbon rb2"></span>
        <span class="in-ribbon rb3"></span>
      </div>
      <div class="in-spikes" aria-hidden="true">${makeSpikes(20)}</div>
      <svg class="in-concentric boot" viewBox="0 0 240 240" aria-hidden="true">
        <circle class="in-ring r1" cx="120" cy="120" r="102" fill="none" stroke="#0066FF" stroke-width="11" stroke-linecap="round"/>
        <circle class="in-ring r2" cx="120" cy="120" r="82" fill="none" stroke="#5CB3FF" stroke-width="11" stroke-linecap="round"/>
        <circle class="in-ring r3" cx="120" cy="120" r="62" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
      </svg>
      <div class="in-lockup-glide boot">
        <div class="in-squircle glide"><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>
        <span class="in-wordmark glide">DeetWiz</span>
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
      }, reduced ? 0 : 360);
    };

    wrap.onclick = () => finish();
    tMain = setTimeout(finish, BOOT_MS - 360);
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
          <button type="button" class="btn btn-primary btn-lg in-enter-btn" id="inDone" hidden>Enter DeetWiz</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      wrap.classList.add('show');
      wrap.querySelector('#inSkip')?.focus({ preventScroll: true });
    });

    let idx = 0, timer = null, exitTimer = null, closed = false;

    const cancel = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      clearTimeout(exitTimer);
      timer = null; exitTimer = null;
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
      clearTimeout(exitTimer);
      timer = null; exitTimer = null;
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
      }, reduced ? 0 : 360);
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
      clearTimeout(timer);
      clearTimeout(exitTimer);
      const sc = SCENES[i];
      wrap.dataset.scene = sc.id;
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
      if (!reduced) {
        // Trigger Reel-style fly-through typography camera punch in final 170ms before cutting seamlessly to next beat!
        if (i + 1 < SCENES.length) {
          exitTimer = setTimeout(() => {
            if (!closed && idx === i) stage.querySelector('.intro-scene')?.classList.add('is-fly-out');
          }, Math.max(120, sc.dur - 170));
        }
        timer = setTimeout(advance, sc.dur);
      }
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
