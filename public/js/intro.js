/* =========================================================================
   DeetWiz v8 — Silent 15-Second Liquid Glass Welcome Intro
   Zero audio. Plays once on a new device (and replayable in Account).
   Highlights the 6 core features with calm Apple-grade motion.
   ========================================================================= */
window.Intro = (() => {
  const SEEN_KEY = 'deetwiz-intro-seen';
  const SCENES = [
    {
      dur: 2150,
      eyebrow: 'For Frisco ISD',
      title: 'Meet DeetWiz.',
      sub: 'Your school day, all in one calm place.',
      visual: () => `<div class="in-logo-stage"><div class="in-glow"></div><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>`,
    },
    {
      dur: 2150,
      eyebrow: '1 · Home',
      title: 'Your day, at a glance.',
      sub: 'Rings, classes, upcoming Canvas work, and absence reminders.',
      visual: () => `<div class="in-card in-rings">${UI.activityRings(82, 92, 68, 126)}</div>`,
    },
    {
      dur: 2150,
      eyebrow: '2 · Grades',
      title: 'Live HAC grades.',
      sub: 'Color-matched progress, instant deltas, and real What-If math.',
      visual: () => `<div class="in-card in-grades">
        <div class="in-g-row"><span>AP Chemistry</span><span class="g-bubble g-a">96.4</span></div><div class="in-bar"><i style="width:96%;background:var(--green)"></i></div>
        <div class="in-g-row" style="margin-top:10px"><span>Algebra II Adv</span><span class="g-bubble g-b">88.2</span></div><div class="in-bar"><i style="width:88%;background:var(--blue)"></i></div>
      </div>`,
    },
    {
      dur: 2150,
      eyebrow: '3 · GPA',
      title: 'Real FISD GPA.',
      sub: 'Exact 6.0 tiers, live What-If GPA, and all 26 credits mapped.',
      visual: () => `<div class="in-card in-gpa"><span class="m-label">FISD Weighted GPA</span><b class="in-big">5.240</b><span class="tag tag-good">Honor Graduate Track</span></div>`,
    },
    {
      dur: 2150,
      eyebrow: '4 · Smart Study',
      title: 'Understand every answer.',
      sub: 'Drop a video, file, or notes for concept maps, cards, and breakdowns.',
      visual: () => `<div class="in-card in-study"><div class="in-flip"><div class="in-flip-inner"><div class="in-face f1">Cellular Respiration</div><div class="in-face f2">Converts glucose into ATP energy</div></div></div></div>`,
    },
    {
      dur: 2100,
      eyebrow: '5 · Calendar',
      title: 'Never miss a beat.',
      sub: 'Due dates, holidays, and one-tap Frisco ISD absence notes.',
      visual: () => `<div class="in-card in-cal"><div class="in-cal-head"><b>Calendar</b><span class="tag tag-blue">Synced</span></div><div class="in-cal-row"><i style="background:var(--blue)"></i><span>Lab Report · Tomorrow</span></div><div class="in-cal-row"><i style="background:var(--red)"></i><span>Report Absence · 1 tap</span></div></div>`,
    },
    {
      dur: 2150,
      eyebrow: '6 · Service',
      title: 'Ready for Xello.',
      sub: 'Track your 100 graduation cord hours with quick Portal handoff.',
      visual: () => `<div class="in-card in-svc">${UI.ring(74, 112, 9, 'var(--green)', '<b>74h</b><small>of 100</small>')}</div>`,
    },
  ];

  function shouldPlay() {
    try { return localStorage.getItem(SEEN_KEY) !== '1'; } catch { return false; }
  }
  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { }
  }

  function play({ onDone } = {}) {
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
        <div class="intro-bars">${SCENES.map((_, i) => `<div class="intro-bar"><i data-b="${i}"></i></div>`).join('')}</div>
        <div class="intro-top">
          <span class="intro-step-lbl muted tiny" id="inStep">1 / ${SCENES.length}</span>
          <button type="button" class="intro-pill" id="inSkip">Skip</button>
        </div>
        <div class="intro-stage" id="inStage" title="Tap for next"></div>
        <div class="intro-foot">
          <button type="button" class="btn btn-primary btn-lg" id="inDone" hidden>Get Started</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => { wrap.classList.add('show'); wrap.querySelector('#inSkip')?.focus(); });

    let idx = 0, timer = null, closed = false;

    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); advance(); }
    };
    addEventListener('keydown', onKey);

    const finish = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      removeEventListener('keydown', onKey);
      markSeen();
      bgEls.forEach(el => el.removeAttribute('inert'));
      wrap.classList.remove('show');
      setTimeout(() => {
        wrap.remove();
        document.body.classList.remove('modal-open');
        if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) prevFocus.focus();
        onDone?.();
      }, 280);
    };

    const advance = () => {
      if (idx + 1 < SCENES.length) showScene(idx + 1);
      else finish();
    };

    const showScene = i => {
      if (closed) return;
      idx = i;
      const sc = SCENES[i];
      const stage = wrap.querySelector('#inStage');
      const stepEl = wrap.querySelector('#inStep');
      if (stepEl) stepEl.textContent = `${i + 1} / ${SCENES.length}`;
      stage.innerHTML = `<div class="intro-scene">
        <div class="intro-vis">${sc.visual()}</div>
        <p class="eyebrow intro-eyebrow">${sc.eyebrow}</p>
        <h1 class="intro-title">${sc.title}</h1>
        <p class="intro-sub">${sc.sub}</p>
      </div>`;
      wrap.querySelectorAll('.intro-bar i').forEach((bar, j) => {
        bar.style.transition = 'none';
        bar.style.width = j < i ? '100%' : '0%';
        if (j === i) {
          void bar.offsetWidth;
          bar.style.transition = `width ${sc.dur}ms linear`;
          bar.style.width = '100%';
        }
      });
      const doneBtn = wrap.querySelector('#inDone');
      if (i === SCENES.length - 1) doneBtn.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(advance, sc.dur);
    };

    wrap.querySelector('#inSkip').onclick = e => { e.stopPropagation(); finish(); };
    wrap.querySelector('#inDone').onclick = e => { e.stopPropagation(); finish(); };
    wrap.querySelector('#inStage').onclick = () => advance();

    showScene(0);
  }

  return { shouldPlay, markSeen, play };
})();
