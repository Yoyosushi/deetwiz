/* =========================================================================
   DeetWiz v6 — 15-Second Apple-Crafted Welcome Intro
   Plays once for new users / new devices (and replayable in Account).
   Highlights the 6 core features with calm Apple-style female voiceover.
   ========================================================================= */
window.Intro = (() => {
  const SEEN_KEY = 'deetwiz-intro-seen';
  const SCENES = [
    {
      dur: 2150,
      eyebrow: 'For Frisco ISD',
      title: 'Meet DeetWiz.',
      sub: 'Everything for school, designed simply.',
      voice: 'Meet Deet Wiz. Built for Frisco I S D.',
      visual: () => `<div class="in-logo-stage"><div class="in-glow"></div><img src="logo.jpg" alt="DeetWiz" class="in-logo" /></div>`,
    },
    {
      dur: 2150,
      eyebrow: '1 · Home',
      title: 'Your day, at a glance.',
      sub: 'Activity rings, upcoming Canvas work, and smart alerts.',
      voice: 'Your entire school day, at a glance.',
      visual: () => `<div class="in-card in-rings">${UI.activityRings(82, 92, 68, 126)}</div>`,
    },
    {
      dur: 2150,
      eyebrow: '2 · Grades',
      title: 'Live HAC grades.',
      sub: 'Color-matched bars, grade bubbles, and instant What-If scores.',
      voice: 'Live grades from HAC, with instant What If scores.',
      visual: () => `<div class="in-card in-grades">
        <div class="in-g-row"><span>AP Chemistry</span><span class="g-bubble g-a">96.4</span></div><div class="in-bar"><i style="width:96%;background:var(--green)"></i></div>
        <div class="in-g-row" style="margin-top:10px"><span>Algebra II Adv</span><span class="g-bubble g-b">88.2</span></div><div class="in-bar"><i style="width:88%;background:var(--blue)"></i></div>
      </div>`,
    },
    {
      dur: 2150,
      eyebrow: '3 · GPA',
      title: 'Real FISD GPA.',
      sub: 'Weighted 6.0 scale, semester math, and all 26 credits tracked.',
      voice: 'Your real Frisco weighted G P A, calculated automatically.',
      visual: () => `<div class="in-card in-gpa"><span class="m-label">FISD Weighted GPA</span><b class="in-big">5.240</b><span class="tag tag-good">Honor Graduate Track</span></div>`,
    },
    {
      dur: 2150,
      eyebrow: '4 · Smart Study',
      title: 'Study smarter.',
      sub: 'Turn any YouTube video, PDF, or photo into flashcards and quizzes.',
      voice: 'Drop any video or file to build smart flashcards.',
      visual: () => `<div class="in-card in-study"><div class="in-flip"><div class="in-flip-inner"><div class="in-face f1">Cellular Respiration</div><div class="in-face f2">Converts glucose into ATP energy</div></div></div></div>`,
    },
    {
      dur: 2100,
      eyebrow: '5 · Calendar',
      title: 'Never miss a beat.',
      sub: 'Canvas deadlines, absences counted, and one-tap absence reporting.',
      voice: 'Calendar, Canvas due dates, and absence alerts in one view.',
      visual: () => `<div class="in-card in-cal"><div class="in-cal-head"><b>Calendar</b><span class="tag tag-blue">Synced</span></div><div class="in-cal-row"><i style="background:var(--blue)"></i><span>Lab Report · Tomorrow</span></div><div class="in-cal-row"><i style="background:var(--red)"></i><span>Report Absence · 1 tap</span></div></div>`,
    },
    {
      dur: 2150,
      eyebrow: '6 · Service',
      title: 'Ready for Xello.',
      sub: 'Track all 100 graduation cord hours with one-tap Portal logging.',
      voice: 'And service hours ready for Xello. Welcome to Deet Wiz.',
      visual: () => `<div class="in-card in-svc">${UI.ring(74, 112, 9, 'var(--green)', '<b>74h</b><small>of 100</small>')}</div>`,
    },
  ];

  function pickVoice() {
    if (typeof speechSynthesis === 'undefined') return null;
    const vs = speechSynthesis.getVoices() || [];
    if (!vs.length) return null;
    const prefs = [
      /samantha.*enhanced|samantha.*premium/i,
      /ava.*premium|ava.*enhanced|zoe.*premium|zoe.*enhanced/i,
      /\bsamantha\b/i,
      /\bava\b|\bzoe\b|\bnicky\b|\bsiri\b/i,
      /microsoft aria|microsoft jenny|microsoft ava/i,
      /google us english/i,
      /\bkaren\b|\btessa\b|\bmoira\b|\bvictoria\b|\ballison\b|\bserena\b/i,
      /female|woman/i,
    ];
    const en = vs.filter(v => /^en/i.test(v.lang));
    const pool = en.length ? en : vs;
    for (const re of prefs) {
      const hit = pool.find(v => re.test(v.name));
      if (hit) return hit;
    }
    return pool.find(v => /en-US/i.test(v.lang)) || pool[0] || null;
  }

  function chime(freq = 523.25) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const a = new AC(), t = a.currentTime;
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.025, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.38);
      setTimeout(() => a.close().catch(() => {}), 500);
    } catch { }
  }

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
          <button type="button" class="intro-pill" id="inSound">Sound On</button>
          <button type="button" class="intro-pill" id="inSkip">Skip</button>
        </div>
        <div class="intro-stage" id="inStage"></div>
        <div class="intro-foot">
          <button type="button" class="btn btn-primary btn-lg" id="inDone" hidden>Get Started</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => { wrap.classList.add('show'); wrap.querySelector('#inSkip')?.focus(); });

    let idx = 0, timer = null, closed = false, muted = false, voice = pickVoice();
    if (typeof speechSynthesis !== 'undefined') {
      speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };
    }

    const speak = text => {
      if (muted || typeof speechSynthesis === 'undefined') return;
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        if (!voice) voice = pickVoice();
        if (voice) u.voice = voice;
        u.lang = 'en-US'; u.rate = 0.99; u.pitch = 1.04; u.volume = 0.95;
        speechSynthesis.speak(u);
      } catch { }
    };

    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); finish(); } };
    addEventListener('keydown', onKey);

    const finish = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      removeEventListener('keydown', onKey);
      try { speechSynthesis?.cancel(); } catch { }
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

    const freqs = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5];
    const showScene = i => {
      if (closed) return;
      idx = i;
      const sc = SCENES[i];
      const stage = wrap.querySelector('#inStage');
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
      if (!muted) { chime(freqs[i] || 523.25); speak(sc.voice); }
      const doneBtn = wrap.querySelector('#inDone');
      if (i === SCENES.length - 1) doneBtn.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (i + 1 < SCENES.length) showScene(i + 1);
        else finish();
      }, sc.dur);
    };

    const soundBtn = wrap.querySelector('#inSound');
    soundBtn.onclick = e => {
      e.stopPropagation();
      muted = !muted;
      soundBtn.textContent = muted ? 'Muted' : 'Sound On';
      if (muted) { try { speechSynthesis?.cancel(); } catch { } }
      else speak(SCENES[idx].voice);
    };
    wrap.querySelector('#inSkip').onclick = e => { e.stopPropagation(); finish(); };
    wrap.querySelector('#inDone').onclick = e => { e.stopPropagation(); finish(); };
    // Tapping the stage unlocks iOS audio if needed and gently advances on tap
    wrap.querySelector('#inStage').onclick = () => {
      if (!muted && typeof speechSynthesis !== 'undefined' && !speechSynthesis.speaking) speak(SCENES[idx].voice);
    };

    showScene(0);
  }

  return { shouldPlay, markSeen, play };
})();
