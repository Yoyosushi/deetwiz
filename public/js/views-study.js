/* =========================================================================
   DeetWiz v7 — Thea-Style Study (Estimated Generation Time · Visual Concept
   Diagram · Why Right & Why Each Wrong Choice Is Wrong From Your Source)
   & Unified Apple Calendar (Month-Clamped Selection · Disconnected Canvas
   State · Absence Counter + In-App FISD Report Sheet)
   ========================================================================= */
window.Views = window.Views || {};

const packById = id => Store.s.packs.find(p => p.id === id);
const folderById = id => Store.s.folders.find(f => f.id === id);
const packsIn = fid => Store.s.packs.filter(p => p.folderId === fid).sort((a, b) => (b.created || 0) - (a.created || 0));
function cardsFor(scope) {
  const tag = p => p.cards.map(c => Object.defineProperty(c, '_pack', { value: p.id, enumerable: false, configurable: true }));
  if (scope === 'all') return Store.s.packs.flatMap(tag);
  if (String(scope).startsWith('f:')) return packsIn(scope.slice(2)).flatMap(tag);
  const p = packById(scope); return p ? tag(p) : [];
}
const scopeName = scope => scope === 'all' ? 'Study' : String(scope).startsWith('f:') ? (folderById(scope.slice(2))?.name || 'Subject') : (packById(scope)?.title || 'Pack');
const scopeBack = scope => scope === 'all' ? '#/study' : String(scope).startsWith('f:') ? `#/study/folder/${scope.slice(2)}` : `#/study/pack/${scope}`;
const fmt = t => U.esc(t).replace(/\n/g, '<br>');

function parseLines(text) {
  const out = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    let parts = line.split('\t'); if (parts.length < 2) parts = line.split(/\s+[-–—]\s+|\s*:\s+|\s*=\s+/);
    if (parts.length >= 2 && parts[0].trim() && parts.slice(1).join(' - ').trim()) out.push({ id: U.uid(), front: parts[0].trim(), back: parts.slice(1).join(' - ').trim() });
  }
  return out;
}

/* ---------- Thea-Style Visual Concept Diagram (Crisp Apple SVG) ---------- */
function buildConceptMap(p) {
  if (p.conceptMap?.branches?.length >= 2) return p.conceptMap;
  const src = (p.cards || []).slice(0, 6);
  if (src.length < 2) return null;
  return {
    center: p.title || 'Core Topic',
    branches: src.map(c => ({ label: String(c.front || '').slice(0, 28), detail: String(c.back || '').slice(0, 64) })),
  };
}
function svgTrunc(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
function renderConceptDiagram(p) {
  const cm = buildConceptMap(p);
  if (!cm) return '';
  const branches = cm.branches.slice(0, 6);
  const cols = ['#fa243c', '#30d158', '#ff9f0a', '#bf5af2', '#ff375f', '#8e8e93'];
  const left = branches.filter((_, i) => i % 2 === 0);
  const right = branches.filter((_, i) => i % 2 === 1);
  const rows = Math.max(left.length, right.length, 1);
  const H = Math.max(204, rows * 78 + 32), cy = H / 2, cx = 320;

  const drawSide = (items, isRight) => items.map((b, idx) => {
    const step = H / (items.length + 1);
    const y = Math.round(step * (idx + 1));
    const xBox = isRight ? 436 : 14;
    const xEdge = isRight ? 436 : 204;
    const xMid = isRight ? 392 : 248;
    const cEdge = isRight ? cx + 68 : cx - 68;
    const col = cols[(idx * 2 + (isRight ? 1 : 0)) % cols.length];
    return `
      <path d="M ${cEdge} ${cy} C ${xMid} ${cy}, ${xMid} ${y}, ${xEdge} ${y}" fill="none" stroke="${col}" stroke-width="2" stroke-opacity="0.55"/>
      <circle cx="${xEdge}" cy="${y}" r="3.5" fill="${col}"/>
      <rect x="${xBox}" y="${y - 26}" width="190" height="52" rx="12" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
      <rect x="${xBox}" y="${y - 26}" width="4.5" height="52" rx="2" fill="${col}"/>
      <text x="${xBox + 13}" y="${y - 6}" fill="var(--text)" font-size="11.5" font-weight="700" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">${U.esc(svgTrunc(b.label, 24))}</text>
      <text x="${xBox + 13}" y="${y + 12}" fill="var(--muted)" font-size="10" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">${U.esc(svgTrunc(b.detail, 28))}</text>`;
  }).join('');

  return `<div class="card concept-map-card">
    <div class="card-head"><h3>Visual Concept Map</h3><span class="tag tag-blue">From Your Source</span></div>
    <div class="concept-svg-wrap">
      <svg viewBox="0 0 640 ${H}" class="concept-svg" role="img" aria-label="Visual concept diagram for ${U.esc(cm.center)}">
        ${drawSide(left, false)}
        ${drawSide(right, true)}
        <rect x="${cx - 72}" y="${cy - 30}" width="144" height="60" rx="16" fill="var(--accent)" />
        <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--on-accent)" font-size="12.5" font-weight="700" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">${U.esc(svgTrunc(cm.center, 18))}</text>
        <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="var(--on-accent)" fill-opacity="0.78" font-size="10" font-weight="500" font-family="-apple-system,BlinkMacSystemFont,Inter,sans-serif">${branches.length} Core Concepts</text>
      </svg>
    </div>
  </div>`;
}

/* ---------- Thea-Style Answer Breakdown (Why Right + Why Every Other Choice Is Wrong) ---------- */
function renderAnswerBreakdown(q, pickedIdx) {
  const letters = 'ABCDE';
  const correctTxt = q.choices[q.answer] || '';
  const wrongIdxs = q.choices.map((_, idx) => idx).filter(idx => idx !== q.answer);
  // Put the user's incorrect choice first so they immediately see why their pick wasn't right
  if (pickedIdx != null && pickedIdx !== q.answer && wrongIdxs.includes(pickedIdx)) {
    wrongIdxs.sort((a, b) => (a === pickedIdx ? -1 : b === pickedIdx ? 1 : a - b));
  }
  const reasonFor = idx => {
    const custom = Array.isArray(q.wrongReasons) ? q.wrongReasons[idx] : '';
    if (custom && String(custom).trim()) return String(custom).trim();
    return 'Does not match what your source states for this question.';
  };

  return `<div class="answer-breakdown">
    <div class="ab-right">
      <div class="ab-head"><span class="tag tag-good">✓ Why ${letters[q.answer]} is right</span></div>
      <p class="ab-main"><b>${fmt(correctTxt)}</b>${q.explain ? ` — ${fmt(q.explain)}` : ''}</p>
      ${q.sourceQuote ? `<blockquote class="ab-quote">From your source: “${U.esc(q.sourceQuote)}”</blockquote>` : ''}
    </div>
    <div class="ab-wrong">
      <div class="ab-head"><span class="tag tag-bad">✕ Why the other choices are wrong</span></div>
      <ul class="ab-list">${wrongIdxs.map(idx => `<li class="${idx === pickedIdx ? 'picked' : ''}">
        <span class="ab-opt"><b>${letters[idx]}.</b> ${fmt(q.choices[idx])}${idx === pickedIdx ? ' <span class="tag tag-bad">Your pick</span>' : ''}</span>
        <small class="muted block">${fmt(reasonFor(idx))}</small>
      </li>`).join('')}</ul>
    </div>
  </div>`;
}

/* ---------- Automatic Subject & Folder Detection (Zero Manual Picker Needed) ---------- */
const SUBJECT_FALLBACK_META = {
  science: { name: 'Science', color: '#30d158' }, math: { name: 'Math', color: '#f5f5f7' },
  english: { name: 'English', color: '#ff9f0a' }, social: { name: 'Social Studies', color: '#fa243c' },
  lote: { name: 'World Language', color: '#bf5af2' }, tech: { name: 'Tech & Engineering', color: '#a1a1aa' },
  finearts: { name: 'Fine Arts', color: '#ff375f' }, other: { name: 'Other', color: '#8e8e93' },
};
const SUBJECT_PATTERNS = [
  ['science', /\b(sciences?|bio|biology|ap\s*bio|chem|chemistry|ap\s*chem|physics|anatomy|physiology|astronomy|enviro|environmental|ecology|forensics?|genetics?|cells?|cellular|mitosis|meiosis|photosynthesis|respiration|ribosomes?|mitochondria|enzymes?|dna|rna|evolution|atoms?|atomic|molecules?|molecular|periodic\s+table|stoichiometry|covalent|ionic|thermodynamics|acids?|molar|moles?|kinematics|newton|velocity|acceleration|momentum|electromagnetism|optics|tectonics?|lithosphere|homeostasis|organelles?)\b/gi],
  ['math', /\b(math|mathematics|algebra|pre-?algebra|calc|calculus|ab\s*calc|bc\s*calc|pre-?calc|precalculus|geom|geometry|trig|trigonometry|statistics|ap\s*stats?|probability|derivatives?|integrals?|limits?|polynomials?|quadratics?|parabolas?|logarithms?|exponents?|hypotenuse|pythagorean|sine|cosine|tangent|equations?|inequalities|matrices|vectors?|Linear\s+functions?|slopes?)\b/gi],
  ['english', /\b(english|ela|elai|lit|literature|essays?|rhetoric|rhetorical|grammar|poetry|poems?|shakespeare|shakespearean|novels?|prose|metaphors?|similes?|alliteration|ethos|pathos|logos|thesis|mla|citations?|synthesis|argumentative|narrative|diction|syntax|figurative|personification|irony|satire|sonnets?|american\s+lit|british\s+lit)\b/gi],
  ['social', /\b(social\s+studies|history|apush|whap|ap\s*world|world\s+history|us\s+history|european\s+history|gov|government|civics|econ|economics|macroeconomics?|microeconomics?|human\s+geo|human\s+geography|geography|aphug|constitution|amendments?|congress|supreme\s+court|federalism|treaty|treaties|revolutions?|empires?|dynast(?:y|ies)|world\s+war|cold\s+war|industrialization|imperialism|nationalism|renaissance|reformation|colonization|suffrage|gdp|inflation|fiscal|monetary|psychology|sociology)\b/gi],
  ['lote', /\b(lote|world\s+languages?|foreign\s+languages?|spanish|espa[nñ]ol|french|fran[cç]ais|mandarin|chinese|latin|german|japanese|korean|arabic|asl|sign\s+language|conjugations?|preterite|imperfect|subjunctive|vocabulario|gram[aá]tica)\b/gi],
  ['tech', /\b(tech|technology|tech\s*&\s*engineering|cs|comp\s*sci|computer\s+science|ap\s*csa|ap\s*csp|coding|programming|software|java|python|javascript|typescript|c\+\+|html|css|sql|algorithms?|data\s+structures?|recursion|arrays?|booleans?|binary|cybersecurity|networking|databases?|robotics|pltw|engineering|ied|edd|cad|isometric|aerospace|digital\s+electronics)\b/gi],
  ['finearts', /\b(fine\s*arts?|finearts|studio\s+art|art\s+history|drawing|painting|ceramics|sculpture|photography|band|orchestra|symphony|percussion|woodwind|brass|choir|choral|vocal|sight\s+reading|music\s+theory|clef|tempo|chords?|theater|theatre|drama|acting|stagecraft|choreography|3d\s+modeling|animation)\b/gi],
];

function autoMatchFolder(pack = {}, sourceTextOrLabel = '') {
  const p = typeof pack === 'string' ? { subject: pack, title: pack } : (pack || {});
  const srcExtra = typeof sourceTextOrLabel === 'object' && sourceTextOrLabel !== null
    ? [sourceTextOrLabel.label, sourceTextOrLabel.hint, sourceTextOrLabel.text].filter(Boolean).join(' ')
    : String(sourceTextOrLabel || '');
  const s = Store.s || { folders: [], classes: [] };
  const folders = s.folders || [];
  const classes = (s.classes || []).filter(c => c && !c.isWaiver);
  const metaMap = (window.App && App.SUBJECT_META) || SUBJECT_FALLBACK_META;
  const toFolderKey = subj => (window.App && App.folderKey) ? App.folderKey(subj) : (metaMap[subj] ? subj : 'other');
  const getOrMakeFolder = key => {
    const k = metaMap[key] ? key : 'other';
    if (window.App && App.ensureFolder) return App.ensureFolder(k);
    let f = folders.find(x => x.key === k) || folders.find(x => String(x.name || '').toLowerCase() === metaMap[k].name.toLowerCase());
    if (!f) { const m = metaMap[k]; f = { id: U.uid(), key: k, name: m.name, color: m.color }; folders.push(f); }
    return f;
  };

  const rawSubj = String(p.subject || '').trim();
  const rawSubjLow = rawSubj.toLowerCase();
  const hasExplicitSubj = rawSubj && rawSubjLow !== 'other';
  const titleAndLabel = [p.title, srcExtra].filter(Boolean).join(' ');
  const headerText = [hasExplicitSubj ? rawSubj : '', titleAndLabel].filter(Boolean).join(' ');
  const bodyText = [
    p.summary || '',
    Array.isArray(p.keyPoints) ? p.keyPoints.slice(0, 8).join(' ') : '',
    Array.isArray(p.cards) ? p.cards.slice(0, 10).map(c => `${c.front || ''} ${c.back || ''}`).join(' ') : '',
  ].filter(Boolean).join(' ');

  // (a) Exact or fuzzy match against existing subject/custom folders & standard SUBJECT_META names
  if (hasExplicitSubj) {
    const exactF = folders.find(f => f.key !== 'other' && (String(f.name || '').toLowerCase() === rawSubjLow || String(f.key || '').toLowerCase() === rawSubjLow));
    if (exactF) return exactF;
    const exactMeta = Object.entries(metaMap).find(([k, m]) => k !== 'other' && (k === rawSubjLow || m.name.toLowerCase() === rawSubjLow));
    if (exactMeta) return getOrMakeFolder(exactMeta[0]);
  }
  const normHeader = U.normalize(headerText);
  // Check custom folders first (e.g., "AP Biology", "Debate", "Band") across subject, title, and label
  for (const f of folders) {
    if (!f?.name || f.key === 'other' || metaMap[f.key]) continue;
    const nf = U.normalize(f.name);
    if (!nf) continue;
    if ((hasExplicitSubj && U.similarity(f.name, rawSubj) >= 0.74) || (nf.length >= 3 && ` ${normHeader} `.includes(` ${nf} `))) return f;
  }
  if (hasExplicitSubj) {
    let bestF = null, bestSim = 0;
    for (const f of folders) {
      if (!f?.name || f.key === 'other') continue;
      const sim = U.similarity(f.name, rawSubj);
      if (sim >= 0.74 && sim > bestSim) { bestSim = sim; bestF = f; }
    }
    if (bestF) return bestF;
  }

  // (b) Match against the student's synced Store.s.classes titles & codes -> App.folderKey(cls.subject)
  let matchedClassKey = '';
  let bestClsScore = 0;
  for (const cls of classes) {
    const fKey = toFolderKey(cls.subject || (window.FISD?.guessCourse ? FISD.guessCourse(cls.name, cls.code)?.subject : ''));
    if (fKey === 'other') continue;
    const cleanName = U.cleanClassName(cls.name || '');
    const normCls = U.normalize(cleanName);
    const coreCls = normCls.replace(/\b(ap|adv|advanced|pre|honors|dc|dual|credit|ib|gt|sem|semester|yr|i|ii|iii|iv|1|2|3|4)\b/g, ' ').replace(/\s+/g, ' ').trim();
    const code = String(cls.code || '').trim().toLowerCase();
    let sc = 0;
    if (code && code.length >= 4 && headerText.toLowerCase().includes(code)) sc = 10;
    else if (hasExplicitSubj && normCls && (normCls === U.normalize(rawSubj) || U.similarity(cleanName, rawSubj) >= 0.72)) sc = 9;
    else if (normCls.length >= 4 && ` ${normHeader} `.includes(` ${normCls} `)) sc = 8;
    else if (coreCls.length >= 4 && ` ${normHeader} `.includes(` ${coreCls} `)) sc = 7;
    if (sc > bestClsScore) { bestClsScore = sc; matchedClassKey = fKey; }
  }
  if (matchedClassKey) return getOrMakeFolder(matchedClassKey);

  // (c) Subject keyword pattern scoring across subject, title/label, summary, keyPoints & cards
  const scores = {};
  const addHits = (txt, weight) => {
    if (!txt) return;
    for (const [key, rx] of SUBJECT_PATTERNS) {
      rx.lastIndex = 0;
      const matches = txt.match(rx);
      if (matches?.length) scores[key] = (scores[key] || 0) + matches.length * weight;
    }
  };
  if (hasExplicitSubj) addHits(rawSubj, 6);
  addHits(titleAndLabel, 3);
  addHits(bodyText, 1);

  // Slight tie-breaker bonus if the student is actively enrolled in a class of that subject
  const enrolledKeys = new Set(classes.map(c => toFolderKey(c.subject)).filter(k => k !== 'other'));
  let bestKey = '', bestScore = 0;
  for (const [key] of SUBJECT_PATTERNS) {
    const raw = scores[key] || 0;
    if (!raw) continue;
    const total = raw + (enrolledKeys.has(key) ? 0.5 : 0);
    if (total > bestScore) { bestScore = total; bestKey = key; }
  }
  if (bestKey) return getOrMakeFolder(bestKey);

  return getOrMakeFolder('other');
}

/* ---------- Persistent Background Study Pack Job Manager (Survives Tab Switch & App Close!) ---------- */
window.StudyJobs = (() => {
  const KEY = 'deetwiz-study-jobs-v1';
  let active = null, pollT = null, uiT = null, readyBanner = null;

  const acctId = () => Store.s?.auth?.accountId || '';
  function loadStored() {
    try {
      const map = JSON.parse(localStorage.getItem(KEY) || '{}');
      const j = map[acctId()];
      if (j && j.jobId && Date.now() - (j.startedAt || 0) < 35 * 60000) return j;
    } catch { }
    return null;
  }
  function saveStored(job) {
    try {
      const id = acctId(); if (!id) return;
      const map = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (job) map[id] = job; else delete map[id];
      localStorage.setItem(KEY, JSON.stringify(map));
    } catch { }
  }
  function stopTimers() { clearTimeout(pollT); clearInterval(uiT); pollT = null; uiT = null; }
  function renderPill() {
    let host = document.getElementById('studyJobPill');
    const onStudy = location.hash.startsWith('#/study');
    const showWorking = active && !onStudy;
    const showReady = !active && readyBanner && !onStudy;
    if (!showWorking && !showReady) { if (host) host.remove(); return; }
    if (!host) {
      host = document.createElement('div');
      host.id = 'studyJobPill';
      host.className = 'study-pill';
      document.body.appendChild(host);
    }
    if (showWorking) {
      const sec = Math.max(0, Math.floor((Date.now() - active.startedAt) / 1000));
      host.innerHTML = `<span class="sp-spin" aria-hidden="true"></span><div class="grow"><b class="block ellipsis">${U.esc(active.stage || 'Building Study Pack…')}</b><small class="muted block">${U.esc(active.label)} · ${sec}s</small></div><a class="btn btn-sm btn-secondary" href="#/study">View</a>`;
    } else if (showReady) {
      host.innerHTML = `<span class="sp-done" aria-hidden="true">✓</span><div class="grow"><b class="block ellipsis">${U.esc(readyBanner.title)}</b><small class="muted block">Study pack ready</small></div><a class="btn btn-sm btn-primary" href="#/study/pack/${readyBanner.packId}" id="spOpen">Open</a><button type="button" class="icon-btn sm" id="spClose" aria-label="Dismiss">✕</button>`;
      host.querySelector('#spOpen')?.addEventListener('click', () => { readyBanner = null; renderPill(); });
      host.querySelector('#spClose')?.addEventListener('click', () => { readyBanner = null; renderPill(); });
    }
  }
  function renderCreatorStatus() {
    const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
    if (!status) return;
    if (!active) { if (btn) btn.disabled = false; return; }
    if (btn) btn.disabled = true;
    const sec = Math.max(0, Math.floor((Date.now() - active.startedAt) / 1000));
    const slow = sec >= 25;
    status.innerHTML = `<div class="making"><div class="grow"><div class="row-between"><b>${U.esc(slow ? 'Still working in background…' : (active.stage || 'Building study pack…'))}</b><small class="muted">${active.est || '~4–10s'} · ${sec}s</small></div>${UI.bar(Math.min(94, 18 + sec * 7), 'var(--blue)')}<small class="tiny muted block" style="margin-top:5px">Safe to switch tabs or leave the app — we’ll save it automatically.</small></div><button type="button" class="btn btn-sm btn-secondary" id="cancelGen">Cancel</button></div>`;
    status.querySelector('#cancelGen')?.addEventListener('click', () => cancel());
  }
  function absorbCompletedPack(pack, jobInfo) {
    const s = Store.s;
    const packId = jobInfo.packId || U.uid();
    let existing = s.packs.find(p => p.id === packId);
    let folder = jobInfo.folderId ? folderById(jobInfo.folderId) : null;
    if (!folder) folder = autoMatchFolder(pack, [jobInfo.label, jobInfo.sourceMeta?.label, jobInfo.sourceSample].filter(Boolean).join(' '));
    if (!existing) {
      existing = {
        id: packId, folderId: folder.id, title: pack.title || 'Study Pack',
        summary: pack.summary || '', keyPoints: pack.keyPoints || [],
        conceptMap: pack.conceptMap || null,
        source: jobInfo.sourceMeta || { type: 'text', label: jobInfo.label || 'Notes' },
        created: Date.now(), updatedAt: Date.now(),
        cards: (pack.cards || []).map((c, idx) => ({ id: `${packId}_c${idx}`, front: c.front, back: c.back })),
        questions: pack.questions || [],
      };
      s.packs.push(existing);
      s.game.stats.packs++;
    } else if (!jobInfo.folderId && folder && existing.folderId !== folder.id) {
      existing.folderId = folder.id;
      existing.updatedAt = Date.now();
    }
    Game.markActive(); SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow();
    Notif.push({
      key: `pack-ready:${existing.id}`,
      kind: 'study',
      title: `Study Pack Ready · ${existing.title}`,
      body: `${existing.cards.length} cards saved in ${folder.name}. Tap to study.`,
      route: `#/study/pack/${existing.id}`,
      os: true,
    });
    const onStudy = location.hash.startsWith('#/study');
    if (onStudy) {
      UI.toast(`Saved “${U.esc(existing.title)}” in ${U.esc(folder.name)}.`, 'success');
      location.hash = `#/study/pack/${existing.id}`;
    } else {
      readyBanner = { packId: existing.id, title: existing.title };
      UI.toast(`Study pack “${U.esc(existing.title)}” is ready!`, 'success', 4200);
      renderPill();
    }
  }
  async function pollOnce() {
    if (!active) return stopTimers();
    const cur = active;
    try {
      const r = await fetch('/api/study/job/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: cur.jobId }),
      });
      if (!active || active.jobId !== cur.jobId) return;
      if (r.status === 404) {
        // Server restarted or job expired; pull cloud in case the pack already saved!
        active = null; saveStored(null); stopTimers(); renderPill(); renderCreatorStatus();
        const pulled = await Store.pullCloud();
        if (pulled) {
          const found = Store.s.packs.find(p => p.id === cur.packId);
          if (found) {
            if (!cur.folderId) {
              const matched = autoMatchFolder(found, [cur.label, cur.sourceMeta?.label, cur.sourceSample].filter(Boolean).join(' '));
              if (matched && found.folderId !== matched.id) { found.folderId = matched.id; found.updatedAt = Date.now(); Store.saveNow(); }
            }
            readyBanner = { packId: found.id, title: found.title };
            UI.toast(`“${U.esc(found.title)}” finished in the background!`, 'success', 4200);
            renderPill();
          }
          App.refresh();
        }
        return;
      }
      const d = await r.json().catch(() => ({}));
      if (d.status === 'running') {
        active.stage = d.stage || active.stage;
        saveStored(active);
        renderCreatorStatus(); renderPill();
        pollT = setTimeout(pollOnce, document.visibilityState === 'visible' ? 1100 : 3500);
      } else if (d.status === 'done' && d.pack) {
        const fin = { ...active, packId: d.packId || active.packId };
        active = null; saveStored(null); stopTimers(); renderCreatorStatus(); renderPill();
        absorbCompletedPack(d.pack, fin);
      } else if (d.status === 'error' || d.status === 'cancelled') {
        const errMsg = d.error || 'Generation cancelled.';
        const wasErr = d.status === 'error';
        active = null; saveStored(null); stopTimers(); renderPill();
        const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
        if (btn) btn.disabled = false;
        if (status) status.innerHTML = wasErr ? `<div class="err-box">${U.esc(errMsg)}</div>` : '<div class="making"><span class="muted small">Generation cancelled.</span></div>';
        if (wasErr) UI.toast(U.esc(errMsg), 'error', 4200);
      } else {
        pollT = setTimeout(pollOnce, 1800);
      }
    } catch {
      if (active) pollT = setTimeout(pollOnce, 2200);
    }
  }
  function startTicking() {
    stopTimers();
    renderCreatorStatus(); renderPill();
    uiT = setInterval(() => { if (active) { renderCreatorStatus(); renderPill(); } else stopTimers(); }, 1000);
    pollOnce();
  }
  async function start(body, meta) {
    const res = await App.api('/api/study/jobs', { ...body, token: Store.s?.auth?.token || null, folderId: meta.folderId || '', folderName: meta.folderName || '', sourceMeta: meta.sourceMeta, label: meta.label });
    readyBanner = null;
    active = { jobId: res.jobId, packId: res.packId, folderId: meta.folderId || '', folderName: meta.folderName || '', sourceMeta: meta.sourceMeta, sourceSample: String(meta.sourceSample || '').slice(0, 600), label: meta.label || 'Study Pack', est: meta.est || '~4–10s', stage: res.stage || 'Reading your source…', startedAt: res.startedAt || Date.now() };
    saveStored(active);
    startTicking();
    return active;
  }
  async function cancel() {
    if (!active) return;
    const jid = active.jobId;
    active = null; saveStored(null); stopTimers(); renderPill();
    const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
    if (btn) btn.disabled = false;
    if (status) status.innerHTML = '<div class="making"><span class="muted small">Generation cancelled. Ready to try again.</span></div>';
    fetch('/api/study/job/cancel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobId: jid }) }).catch(() => {});
  }
  function resume() {
    if (!active) active = loadStored();
    if (active) startTicking();
    else renderPill();
  }
  function syncView() { renderCreatorStatus(); renderPill(); }
  function isRunning() { return !!active; }
  return { start, cancel, resume, syncView, isRunning, autoMatchFolder };
})();

/* ---------- Study Pack Creator (YouTube · File Drop · Notes + Background Generation) ---------- */
const Creator = {
  tab: 'youtube', file: null, folderCtx: '',
  estRange(tab = this.tab, file = this.file) {
    if (tab === 'youtube') return '~5–12 sec';
    if (tab === 'file') return file && file.size > 2 * 1024 * 1024 ? '~8–15 sec' : '~4–10 sec';
    return '~3–6 sec';
  },
  reset(folderId = '') {
    if (this.folderCtx !== (folderId || '')) { this.file = null; this.folderCtx = folderId || ''; }
  },
  html(folderId) {
    this.reset(folderId);
    const locked = folderId ? folderById(folderId) : null;
    return `<div class="card creator hero-living hero-flare" id="creator">
      <div class="card-head">
        <h3>Create Study Pack</h3>
        <span class="est-badge" id="estBadge">${this.estRange()}</span>
      </div>
      <div class="segmented full" role="tablist">
        <button role="tab" class="${this.tab === 'youtube' ? 'active' : ''}" data-tab="youtube">${Ico.video()} YouTube</button>
        <button role="tab" class="${this.tab === 'file' ? 'active' : ''}" data-tab="file">${Ico.file()} File Drop</button>
        <button role="tab" class="${this.tab === 'text' ? 'active' : ''}" data-tab="text">${Ico.note()} Notes</button>
      </div>
      <div class="src-body">
        <div data-pane="youtube" ${this.tab !== 'youtube' ? 'hidden' : ''}><input id="ytUrl" type="url" inputmode="url" placeholder="https://youtube.com/watch?v=…" aria-label="YouTube link" /></div>
        <div data-pane="file" ${this.tab !== 'file' ? 'hidden' : ''}>
          <label class="dropzone ${this.file ? 'has' : ''}" id="dropzone"><input type="file" id="fileIn" accept=".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,.heic,.mp3,.m4a,.wav" hidden/>
            ${Ico.file()}<b id="dzLabel">${this.file ? U.esc(this.file.name) : 'Drop a file or tap to browse'}</b><small class="muted">PDF, Word, PowerPoint, photos of notes, audio, or text (max 15 MB)</small></label>
        </div>
        <div data-pane="text" ${this.tab !== 'text' ? 'hidden' : ''}><textarea id="srcText" rows="5" placeholder="Paste lecture notes, study guides, or term – definition lines…" aria-label="Study notes"></textarea></div>
        ${locked
          ? `<div class="saving-row"><span class="saving-pill"><span class="dot" style="background:${locked.color || 'var(--blue)'}"></span>Saving into <b>${U.esc(locked.name)}</b></span><label class="grow" style="margin:0">Focus (optional)<input id="srcHint" placeholder="e.g. Chapter 4 or Unit 3 Test"/></label></div>`
          : `<label style="margin:0">Focus (optional)<input id="srcHint" placeholder="e.g. Chapter 4 or Unit 3 Test — subject auto-detected"/></label>`}
        <button class="btn btn-primary btn-block" id="makePack" data-folder="${locked ? locked.id : ''}">${Ico.spark()} Generate Study Pack · <span id="estBtn">${this.estRange()}</span></button>
        <div id="makeStatus"></div>
      </div></div>`;
  },
  bind(root) {
    const el = root.querySelector('#creator'); if (!el) return;
    const syncEst = () => {
      const r = this.estRange();
      const b = el.querySelector('#estBadge'), b2 = el.querySelector('#estBtn');
      if (b) b.textContent = `Est. ${r}`;
      if (b2) b2.textContent = r;
    };
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SFX.tap(); this.tab = b.dataset.tab; el.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x === b)); el.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== this.tab); syncEst(); window.LiquidGlass?.syncLenses(false); });
    const fileIn = el.querySelector('#fileIn'), dz = el.querySelector('#dropzone');
    const setFile = f => { if (!f) return; if (f.size > 15 * 1024 * 1024) { fileIn.value = ''; return UI.toast('File exceeds 15 MB.', 'error'); } this.file = f; el.querySelector('#dzLabel').textContent = f.name; dz.classList.add('has'); syncEst(); };
    fileIn.onchange = () => { setFile(fileIn.files[0]); fileIn.value = ''; };
    ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', e => setFile(e.dataTransfer.files[0]));
    root.ondragover = e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); root.classList.add('page-drop'); } };
    root.ondragleave = e => { if (e.target === root || !root.contains(e.relatedTarget)) root.classList.remove('page-drop'); };
    root.ondrop = e => { if (!e.dataTransfer?.files?.length) return; e.preventDefault(); root.classList.remove('page-drop'); el.querySelector('[data-tab="file"]').click(); setFile(e.dataTransfer.files[0]); };
    el.querySelector('#makePack').onclick = () => this.make(el);
    window.StudyJobs?.syncView();
  },
  async make(el) {
    if (window.StudyJobs?.isRunning()) return UI.toast('A study pack is already generating.', 'info');
    const s = Store.s, btn = el.querySelector('#makePack'), status = el.querySelector('#makeStatus');
    const lockedId = btn.dataset.folder || '';
    const hint = (el.querySelector('#srcHint')?.value || '').trim();
    let body;
    if (this.tab === 'youtube') { const url = el.querySelector('#ytUrl').value.trim(); if (!url) return UI.toast('Paste a YouTube link first.', 'error'); body = { kind: 'youtube', url }; }
    else if (this.tab === 'file') {
      if (!this.file) return UI.toast('Choose a file first.', 'error');
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(this.file); });
      body = { kind: 'file', name: this.file.name, mime: this.file.type, data };
    } else { const text = el.querySelector('#srcText').value.trim(); if (text.length < 20) return UI.toast('Paste a bit more text.', 'error'); body = { kind: 'text', text }; }

    const folder = lockedId ? folderById(lockedId) : null;
    const metaMap = (window.App && App.SUBJECT_META) || SUBJECT_FALLBACK_META;
    const toFolderKey = subj => (window.App && App.folderKey) ? App.folderKey(subj) : (metaMap[subj] ? subj : 'other');
    const activeClasses = (s.classes || []).filter(c => !c.isWaiver);
    const folderNames = (s.folders || []).filter(f => f.key !== 'other').map(f => f.name);
    const standardNames = Object.entries(metaMap).filter(([k]) => k !== 'other').map(([, m]) => m.name);
    body.subjects = [...new Set([...folderNames, ...standardNames, 'Other'])];
    body.folders = (s.folders || []).map(f => f.name);
    body.classes = activeClasses.map(c => {
      const fk = toFolderKey(c.subject);
      const sn = metaMap[fk]?.name || '';
      return sn && fk !== 'other' ? `${U.cleanClassName(c.name)} (${sn})` : U.cleanClassName(c.name);
    }).join(', ');
    body.classList = activeClasses.map(c => ({ name: U.cleanClassName(c.name), code: c.code || '', subject: toFolderKey(c.subject) }));
    if (folder) body.lockedSubject = folder.name;
    body.hint = [hint, folder ? `Subject: ${folder.name}.` : ''].filter(Boolean).join(' ');

    const src = body.kind === 'youtube' ? { type: 'youtube', label: 'YouTube', url: body.url } : body.kind === 'file' ? { type: 'file', label: body.name } : { type: 'text', label: 'Notes' };
    const sourceSample = [hint, body.name || '', (body.text || '').slice(0, 500)].filter(Boolean).join(' ');
    btn.disabled = true;
    try {
      await window.StudyJobs.start(body, { folderId: folder?.id || '', folderName: folder?.name || '', sourceMeta: src, sourceSample, label: hint || src.label, est: this.estRange() });
      this.file = null; const fi = el.querySelector('#fileIn'); if (fi) fi.value = '';
    } catch (e) {
      btn.disabled = false;
      const fallback = body.kind === 'text' && parseLines(body.text).length >= 3;
      status.innerHTML = `<div class="err-box">${U.esc(e.message)}${fallback ? '<br><button class="btn btn-sm btn-secondary" id="localMake" style="margin-top:8px">Build from “term – definition” lines instead</button>' : ''}</div>`;
      status.querySelector('#localMake')?.addEventListener('click', () => this.save({ title: hint || 'Notes Pack', summary: '', keyPoints: [], cards: parseLines(body.text), questions: [], subject: folder?.name || '' }, folder, src, sourceSample));
    }
  },
  save(pack, folder, source, sourceText = '') {
    const s = Store.s;
    if (!folder) folder = autoMatchFolder(pack, sourceText || source?.label || '');
    const p = {
      id: U.uid(), folderId: folder.id, title: pack.title || 'Study Pack',
      summary: pack.summary || '', keyPoints: pack.keyPoints || [],
      conceptMap: pack.conceptMap || null,
      source, created: Date.now(), updatedAt: Date.now(),
      cards: pack.cards.map(c => ({ id: U.uid(), front: c.front, back: c.back })),
      questions: pack.questions || [],
    };
    s.packs.push(p); s.game.stats.packs++; Game.markActive(); SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow();
    UI.toast(`Saved “${U.esc(p.title)}” in ${U.esc(folder.name)}.`, 'success');
    location.hash = `#/study/pack/${p.id}`;
  },
};

/* ================================ STUDY ================================ */
let _matchTimer = null;
Views.study = {
  Creator,
  autoMatchFolder,
  cleanup() {
    keys(null);
    if (_matchTimer) { clearInterval(_matchTimer); _matchTimer = null; }
  },
  render(p) {
    const [mode, id] = p;
    if (mode === 'folder') return this.folderView(id);
    if (mode === 'pack') return this.packView(id);
    if (['smart', 'cards', 'quiz', 'match'].includes(mode)) return `<a class="back-link" href="${scopeBack(id)}">${Ico.back()} ${U.esc(scopeName(id))}</a><div id="session" class="session"></div>`;
    return this.hub();
  },
  bind(root, p) {
    const [mode, id] = p, sess = root.querySelector('#session');
    if (mode === 'smart') return Smart.start(sess, id);
    if (mode === 'cards') return Flash.start(sess, id);
    if (mode === 'quiz') return Quiz.start(sess, id);
    if (mode === 'match') return Match.start(sess, id);
    if (mode === 'pack') return this.bindPack(root, id);
    Creator.bind(root);
    UI.delegate(root, { click: {
      newFolder: async () => {
        const name = await UI.prompt({ title: 'New Subject Folder', placeholder: 'e.g. AP Biology, Band, Debate', confirmText: 'Create Folder' });
        if (!name) return;
        Store.s.folders.push({ id: U.uid(), key: 'custom-' + U.uid(), name, color: App.COLORS[Store.s.folders.length % App.COLORS.length], updatedAt: Date.now() });
        SFX.good(); Store.saveNow(); App.refresh();
      },
      renameFolder: async t => {
        const f = folderById(t.dataset.id); if (!f) return;
        const name = await UI.prompt({ title: 'Rename Folder', value: f.name, confirmText: 'Save Name' });
        if (name) { f.name = name; f.updatedAt = Date.now(); SFX.tap(); Store.saveNow(); App.refresh(); }
      },
      delFolder: async t => {
        const f = folderById(t.dataset.id); if (!f) return;
        const n = packsIn(f.id).length;
        const ok = await UI.confirm({ title: `Delete “${f.name}”?`, message: n ? `This also removes its ${n} study pack${n === 1 ? '' : 's'}.` : 'This empty folder will be removed.', confirmText: 'Delete Folder', danger: true });
        if (ok) {
          for (const pk of packsIn(f.id)) Store.markDeleted('packs', pk.id);
          Store.markDeleted('folders', f.id);
          Store.s.packs = Store.s.packs.filter(x => x.folderId !== f.id); Store.s.folders = Store.s.folders.filter(x => x.id !== f.id);
          SFX.tap(); Store.saveNow(); location.hash = '#/study';
        }
      },
    } });
  },
  hub() {
    const s = Store.s, due = SRS.dueCount(), fresh = SRS.newCount();
    const recent = [...s.packs].sort((a, b) => (b.lastStudied || b.created) - (a.lastStudied || a.created)).slice(0, 4);
    return `
    ${due || fresh ? `<a class="card review-bar hero-living" href="#/study/smart/all">${UI.appIcon('study', 'blue')}<div class="grow"><b class="block">${due ? `${due} card${due > 1 ? 's' : ''} ready` : `${fresh} new card${fresh > 1 ? 's' : ''}`}</b><small class="muted block">Smart Study</small></div><span class="btn btn-primary btn-sm">Start</span></a>` : ''}
    ${Creator.html()}
    <div class="section-hdr"><h3>Subjects</h3><button class="text-link" data-a="newFolder">New Folder</button></div>
    <div class="folder-grid">${s.folders.map(f => { const ps = packsIn(f.id), st = SRS.stats(ps.flatMap(x => x.cards)), cls = App.folderClasses(f).map(U.cleanClassName); return `
      <a class="folder-card card" href="#/study/folder/${f.id}">
        <div class="row-between"><span class="folder-badge" style="color:${f.color}">${Ico.folder()}</span>${st.due ? `<span class="tag tag-warn">${st.due} due</span>` : st.new ? `<span class="tag tag-blue">${st.new} new</span>` : ps.length ? '<span class="tag tag-good">Done</span>' : ''}</div>
        <h3 class="ellipsis">${U.esc(f.name)}</h3>
        <small class="muted ellipsis block">${cls.length ? U.esc(cls.join(', ')) : 'Custom folder'}</small>
        <small class="muted">${ps.length} pack${ps.length === 1 ? '' : 's'}${st.total ? ` · ${st.pct}% mastered` : ''}</small>
        ${st.total ? UI.bar(st.pct, f.color) : ''}
      </a>`; }).join('')}</div>
    ${recent.length ? `<div class="card"><div class="card-head"><h3>Recent Packs</h3></div><div class="inset-list">${recent.map(packRow).join('')}</div></div>` : ''}`;
  },
  folderView(id) {
    const f = folderById(id); if (!f) return UI.empty('', 'Folder not found', '', '<a class="btn btn-primary" href="#/study">Back</a>');
    const ps = packsIn(f.id), st = SRS.stats(ps.flatMap(x => x.cards)), cls = App.folderClasses(f).map(U.cleanClassName);
    return `<a class="back-link" href="#/study">${Ico.back()} Study</a>
    <div class="card folder-banner hero-living">
      <div class="grow"><h2>${U.esc(f.name)}</h2><p class="muted small">${cls.length ? U.esc(cls.join(' · ')) : 'Custom folder'} · ${ps.length} pack${ps.length === 1 ? '' : 's'} · ${st.total} cards</p></div>
      <div class="btn-row">${st.due || st.new ? `<a class="btn btn-primary btn-sm" href="#/study/smart/f:${f.id}">Smart Study</a>` : ''}<button class="btn btn-secondary btn-sm" data-a="renameFolder" data-id="${f.id}">Rename</button><button class="btn btn-danger btn-sm" data-a="delFolder" data-id="${f.id}">Delete</button></div>
    </div>
    ${ps.length ? `<div class="card"><div class="inset-list">${ps.map(packRow).join('')}</div></div>` : `<div class="card">${UI.empty('', `No ${U.esc(f.name)} packs yet`, 'Create your first study pack below — it saves directly into this folder.')}</div>`}
    ${Creator.html(f.id)}`;
  },
  packView(id) {
    const p = packById(id); if (!p) return UI.empty('', 'Pack not found', '', '<a class="btn btn-primary" href="#/study">Back</a>');
    const f = folderById(p.folderId), st = SRS.stats(p.cards);
    return `<a class="back-link" href="#/study/folder/${p.folderId}">${Ico.back()} ${f ? U.esc(f.name) : 'Study'}</a>
    <div class="card pack-banner hero-living">
      ${UI.ring(st.pct, 96, 8, 'var(--blue)', `<b>${st.pct}%</b><small>Mastery</small>`)}
      <div class="grow">
        <input class="title-in" value="${U.esc(p.title)}" data-a="rename" aria-label="Pack name"/>
        <p class="muted small">${p.source?.url ? `<a class="text-link" href="${U.esc(p.source.url)}" target="_blank" rel="noopener">${U.esc(p.source.label)} ${Ico.ext()}</a>` : U.esc(p.source?.label || '')} · ${st.total} cards · ${p.questions?.length || 0} quiz questions</p>
        <div class="mode-row">
          <a class="btn btn-primary" href="#/study/smart/${p.id}">Smart Study</a>
          <a class="btn btn-secondary" href="#/study/cards/${p.id}">Flashcards</a>
          <a class="btn btn-secondary" href="#/study/quiz/${p.id}">Quiz</a>
          <a class="btn btn-secondary" href="#/study/match/${p.id}">Match</a>
        </div>
      </div>
    </div>
    ${renderConceptDiagram(p)}
    ${p.summary || p.keyPoints?.length ? `<div class="card"><h3>Summary</h3>${p.summary ? `<p>${fmt(p.summary)}</p>` : ''}${p.keyPoints?.length ? `<h4>Key Points</h4><ul class="bullet-list">${p.keyPoints.map(k => `<li>${fmt(k)}</li>`).join('')}</ul>` : ''}</div>` : ''}
    <details class="card"><summary class="row-between"><b>Cards (${p.cards.length})</b><span class="muted small">Edit or add</span></summary>
      <form class="add-card" data-a="addCard"><textarea name="front" placeholder="Term or question" rows="2" required></textarea><textarea name="back" placeholder="Answer or definition" rows="2" required></textarea><button class="btn btn-primary">Add</button></form>
      <div class="card-list">${p.cards.map(c => `<div class="card-ed"><textarea data-a="edit" data-k="front" data-id="${c.id}" rows="1">${U.esc(c.front)}</textarea><textarea data-a="edit" data-k="back" data-id="${c.id}" rows="1">${U.esc(c.back)}</textarea><button class="icon-btn sm" data-a="delCard" data-id="${c.id}" aria-label="Delete card">${Ico.trash()}</button></div>`).join('')}</div>
    </details>
    <div class="card row gap wrap-row">
      <label class="inline-lbl">Folder<select data-a="move">${Store.s.folders.map(x => `<option value="${x.id}" ${x.id === p.folderId ? 'selected' : ''}>${U.esc(x.name)}</option>`).join('')}</select></label>
      <label class="switch"><input type="checkbox" data-a="reverse" ${p.reverse ? 'checked' : ''}/><span></span> Answer with term</label>
      <span class="grow"></span><button class="btn btn-sm btn-secondary" data-a="resetP">Reset Progress</button><button class="btn btn-sm btn-danger" data-a="delPack">Delete</button>
    </div>`;
  },
  bindPack(root, id) {
    const p = packById(id); if (!p) return;
    const save = () => { p.updatedAt = Date.now(); Store.saveNow(); App.refresh(); };
    UI.delegate(root, {
      click: {
        delCard: t => { p.cards = p.cards.filter(c => c.id !== t.dataset.id); save(); },
        delPack: async () => {
          const ok = await UI.confirm({ title: `Delete “${p.title}”?`, message: 'This study pack and its flashcards will be removed.', confirmText: 'Delete Pack', danger: true });
          if (ok) { Store.markDeleted('packs', p.id); Store.s.packs = Store.s.packs.filter(x => x.id !== p.id); SFX.tap(); Store.saveNow(); location.hash = `#/study/folder/${p.folderId}`; }
        },
        resetP: async () => {
          const ok = await UI.confirm({ title: 'Reset Study Progress?', message: 'All card intervals in this pack will restart from scratch.', confirmText: 'Reset Progress', danger: true });
          if (ok) { p.cards.forEach(c => delete c.srs); SFX.tap(); save(); }
        },
      },
      change: {
        rename: t => { p.title = t.value.trim() || p.title; p.updatedAt = Date.now(); Store.saveNow(); },
        move: t => { p.folderId = t.value; UI.toast('Moved.', 'success'); save(); },
        reverse: t => { p.reverse = t.checked; p.updatedAt = Date.now(); Store.saveNow(); },
        edit: t => { const c = p.cards.find(x => x.id === t.dataset.id); c[t.dataset.k] = t.value; p.updatedAt = Date.now(); Store.save(); },
      },
      submit: { addCard: f => { const v = Object.fromEntries(new FormData(f)); p.cards.push({ id: U.uid(), front: v.front.trim(), back: v.back.trim() }); save(); } },
    });
  },
};
function packRow(p) {
  const st = SRS.stats(p.cards), f = folderById(p.folderId);
  return `<a class="list-row" href="#/study/pack/${p.id}"><span class="dot" style="background:${f?.color || 'var(--blue)'}"></span><div class="grow"><b class="ellipsis block">${U.esc(p.title)}</b><small class="muted">${f ? `${U.esc(f.name)} · ` : ''}${st.total} cards · ${st.pct}% mastered</small></div>${st.due ? `<span class="tag tag-warn">${st.due} due</span>` : st.new ? `<span class="tag tag-blue">${st.new} new</span>` : '<span class="tag tag-good">Done</span>'}${Ico.chev()}</a>`;
}

/* ---------- Smart Study · Flashcards · Thea-Style Quiz · Match ---------- */
let _keyHandler = null;
function keys(fn) {
  if (_keyHandler) removeEventListener('keydown', _keyHandler);
  _keyHandler = fn ? e => { if (!document.getElementById('session')) return keys(null); if (e.target.tagName === 'INPUT' && e.key !== 'Enter') return; if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return; if (document.getElementById('modal')) return; fn(e); } : null;
  if (_keyHandler) addEventListener('keydown', _keyHandler);
}
const Smart = {
  start(el, scope) {
    const all = cardsFor(scope), now = Date.now(), rev = c => packById(c._pack)?.reverse, ask = c => rev(c) ? c.back : c.front, ans = c => rev(c) ? c.front : c.back;
    const pool = [...U.shuffle(all.filter(c => SRS.isDue(c, now))).slice(0, 60), ...all.filter(SRS.isLearning), ...all.filter(SRS.isNew).slice(0, Store.s.settings.newPerDay)];
    if (!pool.length) {
      el.innerHTML = `<div class="card center session-card">${UI.empty('', 'All caught up', all.length ? 'Your review queue is clear. Return tomorrow to keep your streak.' : 'Create a study pack first.', all.length ? '<button class="btn btn-primary" id="ahead">Study Ahead</button>' : '<a class="btn btn-primary" href="#/study">New Study Pack</a>')}</div>`;
      el.querySelector('#ahead')?.addEventListener('click', () => { all.forEach(c => { if (SRS.ensure(c).stage >= 2) c.srs.due = 0; }); this.start(el, scope); });
      return;
    }
    const st = { queue: pool.map(c => ({ c })), total: pool.length, done: 0, answers: 0, correct: 0, streak: 0, best: 0 }, touched = new Set();
    const next = () => {
      keys(null); if (!st.queue.length) return finish();
      const item = st.queue[0], stage = SRS.ensure(item.c).stage;
      const head = `<div class="session-top"><div class="grow">${UI.bar(st.done / st.total * 100, 'var(--blue)')}</div><small class="muted">${st.done}/${st.total}</small>${st.streak >= 3 ? `<span class="tag tag-warn">${st.streak} in a row</span>` : ''}</div>`;
      const label = stage === 0 ? '<span class="tag">Recognize</span>' : stage === 1 ? '<span class="tag tag-warn">Recall</span>' : '<span class="tag tag-good">Spaced Review</span>';
      const sibs = all.filter(x => x._pack === item.c._pack);
      if (stage === 0 && (sibs.length >= 4 || all.length >= 4)) return mc(head, label, item, sibs.length >= 4 ? sibs : all);
      if (stage === 1) return typed(head, label, item);
      return flip(head, label, item);
    };
    const result = (item, ok, grade) => {
      st.answers++; Store.s.game.stats.cards++; Game.logCard(1); touched.add(item.c._pack);
      if (ok) { st.correct++; st.streak++; st.best = Math.max(st.best, st.streak); Store.s.game.stats.correct++; SFX.good(); } else { st.streak = 0; SFX.bad(); }
      st.queue.shift();
      if (grade != null) { SRS.rate(item.c, grade); if (grade === 1) st.queue.splice(Math.min(3, st.queue.length), 0, item); else st.done++; }
      else { SRS.step(item.c, ok); if (SRS.ensure(item.c).stage >= 2) st.done++; else st.queue.splice(Math.min(ok ? 4 : 2, st.queue.length), 0, item); }
      Store.save();
    };
    const mc = (head, label, item, src) => {
      const c = item.c;
      const distractors = U.shuffle(src.filter(x => ans(x) !== ans(c))).filter((x, idx, arr) => arr.findIndex(y => ans(y) === ans(x)) === idx).slice(0, 3);
      const optCards = U.shuffle([c, ...distractors]);
      const opts = optCards.map(ans);
      const correctIdx = optCards.indexOf(c);
      el.innerHTML = `${head}<div class="card session-card"><div class="row gap">${label}<small class="muted">Select the match</small></div><div class="prompt">${fmt(ask(c))}</div>
        <div class="mc-grid">${opts.map((o, i) => `<button class="mc-opt" data-i="${i}"><span class="mc-k">${i + 1}</span><span>${fmt(o)}</span></button>`).join('')}</div><button class="btn btn-text dunno">Skip</button></div>`;
      const pick = i => {
        const ok = i != null && i === correctIdx;
        el.querySelectorAll('.mc-opt').forEach((b, j) => { b.disabled = true; if (j === correctIdx) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
        el.querySelector('.dunno')?.remove();
        const qObj = {
          choices: opts,
          answer: correctIdx,
          explain: `Directly defines “${ask(c)}” from your study source.`,
          wrongReasons: optCards.map((oc, j) => j === correctIdx ? '' : `Actually describes “${ask(oc)}”, not “${ask(c)}”.`),
        };
        el.querySelector('.session-card').insertAdjacentHTML('beforeend', renderAnswerBreakdown(qObj, i));
        result(item, ok); feedback(ok);
      };
      el.querySelectorAll('.mc-opt').forEach(b => b.onclick = () => pick(Number(b.dataset.i))); el.querySelector('.dunno').onclick = () => pick(null);
      keys(e => { const n = Number(e.key); if (n >= 1 && n <= opts.length && !el.querySelector('.mc-opt:disabled')) pick(n - 1); });
    };
    const typed = (head, label, item) => {
      const c = item.c;
      el.innerHTML = `${head}<div class="card session-card"><div class="row gap">${label}<small class="muted">Type from memory</small></div><div class="prompt">${fmt(ask(c))}</div>
        <form class="typed"><input id="ty" autocomplete="off" autocapitalize="off" placeholder="Type your answer"/><button class="btn btn-primary">Check</button></form><button class="btn btn-text dunno">Show Answer</button></div>`;
      const inp = el.querySelector('#ty'); inp.focus();
      const check = given => {
        const sim = given == null ? 0 : U.similarity(given, ans(c)), ok = sim >= 0.85 || (U.normalize(ans(c)).length > 20 && sim >= 0.7);
        el.querySelector('.typed').innerHTML = `<div class="typed-res ${ok ? 'right' : 'wrong'}">${given ? `<div class="muted small">You typed: ${U.esc(given)}</div>` : ''}<div><b>${fmt(ans(c))}</b></div></div>`;
        el.querySelector('.dunno')?.remove();
        if (!ok && given) { const o = document.createElement('button'); o.className = 'btn btn-text'; o.textContent = 'Override — I was correct'; el.querySelector('.session-card').appendChild(o); o.onclick = () => { st.queue = st.queue.filter(x => x !== item); st.answers--; Store.s.game.stats.cards--; c.srs.stage = 1; st.queue.unshift(item); result(item, true); next(); }; }
        result(item, ok); feedback(ok);
      };
      el.querySelector('.typed').onsubmit = e => { e.preventDefault(); if (inp.value.trim()) check(inp.value.trim()); }; el.querySelector('.dunno').onclick = () => check(null);
    };
    const flip = (head, label, item) => {
      const c = item.c;
      el.innerHTML = `${head}<div class="card session-card"><div class="row gap">${label}</div>
        <div class="flipper" tabindex="0" role="button"><div class="flip-inner"><div class="face front">${fmt(ask(c))}</div><div class="face back">${fmt(ans(c))}</div></div></div>
        <div class="rate-row" hidden>${[[1, 'Again', 'danger'], [2, 'Hard', 'warn'], [3, 'Good', 'good'], [4, 'Easy', 'blue']].map(([q, l, k]) => `<button class="rate rate-${k}" data-q="${q}"><b>${l}</b><small>${SRS.preview(c, q)}</small></button>`).join('')}</div>
        <button class="btn btn-primary btn-block show">Reveal Answer</button></div>`;
      const show = () => { el.querySelector('.flipper').classList.add('flipped'); el.querySelector('.rate-row').hidden = false; el.querySelector('.show')?.remove(); };
      el.querySelector('.flipper').onclick = show; el.querySelector('.show').onclick = show;
      const rate = q => { result(item, q >= 2, q); next(); };
      el.querySelectorAll('.rate').forEach(b => b.onclick = () => rate(Number(b.dataset.q)));
      keys(e => { if (e.key === ' ') { e.preventDefault(); if (el.querySelector('.show')) show(); } const n = Number(e.key); if (n >= 1 && n <= 4 && el.querySelector('.rate-row:not([hidden])')) rate(n); });
    };
    const feedback = ok => {
      const card = el.querySelector('.session-card');
      const b = document.createElement('button'); b.className = 'btn btn-primary btn-block'; b.textContent = ok ? 'Continue' : 'Got It — Continue'; b.onclick = next;
      card.append(b); b.focus({ preventScroll: true }); keys(e => { if (e.key === 'Enter') { e.preventDefault(); next(); } });
    };
    const finish = () => {
      keys(null); const acc = st.answers ? Math.round(st.correct / st.answers * 100) : 0;
      Store.s.game.stats.sessions++; touched.forEach(id => { const p = packById(id); if (p) { p.lastStudied = Date.now(); p.updatedAt = Date.now(); } });
      SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow();
      el.innerHTML = `<div class="card center session-card"><h2>Session Complete</h2>
        <div class="metrics-3"><div><b>${st.total}</b><small>Cards</small></div><div><b>${acc}%</b><small>Accuracy</small></div><div><b>${st.best}</b><small>Best Run</small></div></div>
        <p class="muted small">Intervals updated for optimal recall.</p>
        <div class="btn-row center"><a class="btn btn-primary" href="${scopeBack(scope)}">Done</a><button class="btn btn-secondary" id="again">Continue Studying</button></div></div>`;
      el.querySelector('#again').onclick = () => this.start(el, scope);
    };
    next();
  },
};
const Flash = {
  start(el, scope, subset) {
    const base = subset || cardsFor(scope); let cards = [...base], i = 0; const know = new Set(), learn = new Set();
    const rev = c => packById(c._pack)?.reverse, ask = c => rev(c) ? c.back : c.front, ans = c => rev(c) ? c.front : c.back;
    if (!cards.length) { el.innerHTML = `<div class="card">${UI.empty('', 'No cards', '')}</div>`; return; }
    let sx = null;
    const draw = () => {
      if (i >= cards.length) return end();
      const c = cards[i];
      el.innerHTML = `<div class="session-top"><div class="grow">${UI.bar(i / cards.length * 100, 'var(--blue)')}</div><small class="muted">${i + 1} of ${cards.length}</small><button class="btn btn-sm btn-secondary" id="shuf">Shuffle</button></div>
      <div class="card session-card"><div class="flipper big" tabindex="0"><div class="flip-inner"><div class="face front">${fmt(ask(c))}</div><div class="face back">${fmt(ans(c))}</div></div></div>
      <p class="tiny muted center">Tap to flip · swipe left to review again, right if known</p>
      <div class="flash-btns"><button class="btn btn-secondary sl">Still Learning</button><button class="btn btn-primary kn">Know It</button></div></div>`;
      const fl = el.querySelector('.flipper'); fl.onclick = () => { SFX.tap(); fl.classList.toggle('flipped'); };
      fl.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
      fl.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60) mark(dx > 0); });
      const mark = k => { (k ? know : learn).add(c.id); (k ? learn : know).delete(c.id); Game.logCard(1); k ? SFX.good() : SFX.tap(); i++; draw(); };
      el.querySelector('.kn').onclick = () => mark(true); el.querySelector('.sl').onclick = () => mark(false);
      el.querySelector('#shuf').onclick = () => { cards = U.shuffle(cards); i = 0; draw(); };
      keys(e => { if (e.key === ' ') { e.preventDefault(); fl.classList.toggle('flipped'); } if (e.key === 'ArrowRight') mark(true); if (e.key === 'ArrowLeft') mark(false); });
    };
    const end = () => {
      keys(null); const rest = base.filter(c => learn.has(c.id)); SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow();
      el.innerHTML = `<div class="card center session-card"><h2>Round Complete</h2><div class="metrics-3"><div><b class="good">${know.size}</b><small>Known</small></div><div><b class="warn">${learn.size}</b><small>Review Again</small></div></div>
      <div class="btn-row center">${rest.length ? `<button class="btn btn-primary" id="redo">Review ${rest.length} Remaining</button>` : ''}<a class="btn btn-secondary" href="${scopeBack(scope)}">Done</a></div></div>`;
      el.querySelector('#redo')?.addEventListener('click', () => this.start(el, scope, rest));
    };
    draw();
  },
};
const Quiz = {
  start(el, scope) {
    const p = packById(scope), cards = cardsFor(scope);
    let qs = (p?.questions || []).map(q => ({ ...q }));
    if (qs.length < 4 && cards.length >= 4) qs = qs.concat(U.shuffle(cards).slice(0, 10).map(c => {
      const distractors = U.shuffle(cards.filter(x => x !== c)).slice(0, 3);
      const optCards = U.shuffle([c, ...distractors]);
      const answer = optCards.indexOf(c);
      return {
        q: c.front,
        choices: optCards.map(x => x.back),
        answer,
        explain: `Your source directly defines “${c.front}” this way.`,
        sourceQuote: c.back,
        wrongReasons: optCards.map((oc, idx) => idx === answer ? '' : `This describes “${oc.front}”, not “${c.front}”.`),
      };
    }));
    if (!qs.length) { el.innerHTML = `<div class="card">${UI.empty('', 'Need at least 4 cards', '')}</div>`; return; }
    qs = U.shuffle(qs).slice(0, 15); let i = 0, score = 0; const wrong = [];
    const draw = () => {
      if (i >= qs.length) return end();
      const q = qs[i];
      el.innerHTML = `<div class="session-top"><div class="grow">${UI.bar(i / qs.length * 100, 'var(--blue)')}</div><small class="muted">${i + 1} / ${qs.length}</small></div>
        <div class="card session-card"><div class="prompt sm">${fmt(q.q)}</div><div class="mc-grid one">${q.choices.map((o, j) => `<button class="mc-opt" data-j="${j}"><span class="mc-k">${'ABCDE'[j]}</span><span>${fmt(o)}</span></button>`).join('')}</div></div>`;
      el.querySelectorAll('.mc-opt').forEach(b => b.onclick = () => {
        const j = Number(b.dataset.j), ok = j === q.answer;
        if (ok) { score++; SFX.good(); window.LiquidGlass?.sparkle(b); } else { wrong.push({ q, picked: j }); SFX.bad(); }
        el.querySelectorAll('.mc-opt').forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); });
        const card = el.querySelector('.session-card');
        card.insertAdjacentHTML('beforeend', `${renderAnswerBreakdown(q, j)}<button class="btn btn-primary btn-block" id="nx">${i + 1 < qs.length ? 'Next Question' : 'Finish Quiz'}</button>`);
        card.querySelector('#nx').onclick = () => { i++; draw(); }; Game.logCard(1);
      });
    };
    const end = () => {
      const pct = Math.round(score / qs.length * 100); SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow();
      el.innerHTML = `<div class="card center session-card"><h2>${pct}%</h2><p class="muted">${score} of ${qs.length} correct</p>
        <div class="btn-row center"><button class="btn btn-primary" id="retake">Retake</button><a class="btn btn-secondary" href="${scopeBack(scope)}">Done</a></div></div>
        ${wrong.map(({ q, picked }) => `<div class="card"><b>${fmt(q.q)}</b>${renderAnswerBreakdown(q, picked)}</div>`).join('')}`;
      el.querySelector('#retake').onclick = () => this.start(el, scope);
    };
    draw();
  },
};
const Match = {
  start(el, scope) {
    if (_matchTimer) { clearInterval(_matchTimer); _matchTimer = null; }
    const p = packById(scope), all = cardsFor(scope);
    if (all.length < 3) { el.innerHTML = `<div class="card">${UI.empty('', 'Need at least 3 cards', '')}</div>`; return; }
    const pick = U.shuffle(all).slice(0, innerWidth < 600 ? 4 : 6);
    const tiles = U.shuffle(pick.flatMap(c => [{ id: c.id, txt: c.front }, { id: c.id, txt: c.back }]));
    let sel = null, left = pick.length, t0 = performance.now(), pen = 0;
    el.innerHTML = `<div class="session-top"><b id="mt" class="timer-sm">0.0s</b><small class="muted">Match each pair · wrong match adds 1s</small></div><div class="match-grid">${tiles.map((t, i) => `<button class="tile" data-i="${i}">${fmt(t.txt)}</button>`).join('')}</div>`;
    const timer = setInterval(() => { const e = el.querySelector('#mt'); if (!e) { clearInterval(timer); _matchTimer = null; return; } e.textContent = ((performance.now() - t0) / 1000 + pen).toFixed(1) + 's'; }, 100);
    _matchTimer = timer;
    el.querySelectorAll('.tile').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.i); if (b.classList.contains('gone')) return;
      if (sel == null) { sel = i; b.classList.add('sel'); SFX.tap(); return; }
      if (sel === i) { b.classList.remove('sel'); sel = null; return; }
      const a = el.querySelector(`.tile[data-i="${sel}"]`);
      if (tiles[sel].id === tiles[i].id) { a.classList.add('gone'); b.classList.add('gone'); left--; SFX.good(); }
      else { pen += 1; SFX.bad(); a.classList.add('bad'); b.classList.add('bad'); setTimeout(() => { a.classList.remove('bad'); b.classList.remove('bad'); }, 350); }
      a.classList.remove('sel'); sel = null;
      if (!left) {
        clearInterval(timer); _matchTimer = null; const time = (performance.now() - t0) / 1000 + pen, best = p?.matchBest, isBest = !best || time < best;
        if (p && isBest) { p.matchBest = time; p.updatedAt = Date.now(); } Game.markActive(); SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow();
        el.innerHTML = `<div class="card center session-card"><h2>${time.toFixed(1)}s</h2><p class="muted">${isBest ? 'New personal best.' : `Best ${best.toFixed(1)}s`}</p><div class="btn-row center"><button class="btn btn-primary" id="again">Play Again</button><a class="btn btn-secondary" href="${scopeBack(scope)}">Done</a></div></div>`;
        el.querySelector('#again').onclick = () => this.start(el, scope);
      }
    });
  },
};

/* ================================ UNIFIED APPLE CALENDAR + ABSENCE REPORTING ================================ */
Views.calendar = {
  month: null, selected: null,
  shiftMonth(delta) {
    // DW-09: Always clamp selected day into the newly displayed month (handles Jan 31 -> Feb 28/29)
    let y = this.month.y, m = this.month.m + delta;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    this.month = { y, m };
    const oldDay = this.selected ? Number(this.selected.split('-')[2]) || 1 : 1;
    const maxDay = new Date(y, m + 1, 0).getDate();
    this.selected = `${y}-${U.pad(m + 1)}-${U.pad(Math.min(oldDay, maxDay))}`;
  },
  absenceOn(k) {
    return (Store.s.hac.attendance?.records || []).find(r => r.kind === 'absence' && r.date === k) || null;
  },
  isReported(rec) {
    if (!rec) return false;
    return rec.excused || !!Store.s.reportedAbsences?.[rec.date];
  },
  eventsFor(k) {
    const s = Store.s, myAP = s.classes.filter(c => /\bAP\b/.test(c.name)).map(c => U.normalize(c.name.replace(/\bAP\b/, '')));
    const attRecs = (s.hac.attendance?.records || []).filter(r => r.date === k);
    return [
      ...attRecs.map(r => {
        const rep = this.isReported(r);
        return {
          title: r.kind === 'absence' ? (rep ? `${r.label} (${r.excused ? 'Excused' : 'Reported'})` : 'Unreported Absence') : r.label,
          sub: r.kind === 'absence' ? (rep ? 'Attendance · Cleared' : 'Tap to report on your school’s website') : 'Attendance · HAC',
          kind: r.kind === 'absence' ? 'absence' : 'tardy',
          reported: rep,
          rec: r,
          dot: r.kind === 'absence' ? (rep ? 'var(--green)' : 'var(--red)') : 'var(--orange)',
        };
      }),
      ...FISD.CALENDAR.filter(e => k >= e.date && k <= (e.end || e.date)).map(e => ({ title: e.title, sub: 'Frisco ISD', kind: e.type, dot: e.type === 'holiday' ? 'var(--green)' : e.type === 'deadline' ? 'var(--orange)' : 'var(--muted)' })),
      ...FISD.AP_EXAMS.filter(e => e.date === k).map(e => ({ title: `AP ${e.name}`, sub: e.session === 'AM' ? '8:00 AM' : '12:00 PM', kind: 'exam', mine: myAP.some(n => U.normalize(e.name).includes(n) || n.includes(U.normalize(e.name))), dot: 'var(--purple)' })),
      ...(s.canvas.items || []).filter(i => i.due === k).map(i => ({ title: i.title, sub: `${i.courseName || 'Canvas'}${i.points ? ` · ${i.points} pts` : ''}`, kind: 'canvas', url: i.url, done: i.submitted, dot: 'var(--blue)' })),
      ...s.classes.flatMap(c => (c.upcoming || []).filter(u => !u.done && u.source !== 'canvas' && u.date === k).map(u => ({ title: u.name, sub: `${U.cleanClassName(c.name)} · HAC`, kind: 'hac', href: `#/grades/${c.id}`, dot: 'var(--blue)' }))),
      ...(s.events || []).filter(e => e.date === k).map(e => ({ id: e.id, title: e.title, sub: U.cleanClassName(s.classes.find(c => c.id === e.classId)?.name || '') || 'Personal', kind: 'personal', done: e.done, dot: 'var(--blue)' })),
    ];
  },
  render(params) {
    const today = U.dateKey();
    if (params?.[0] === 'absence' && params?.[1] && /^\d{4}-\d{2}-\d{2}$/.test(params[1])) {
      if (this._lastAbsenceParam !== params[1]) {
        this.selected = params[1];
        const d = U.parseDate(params[1]); this.month = { y: d.getFullYear(), m: d.getMonth() };
      }
    } else {
      this._lastAbsenceParam = null;
    }
    const sel = this.selected || today; this.selected = sel;
    const m = this.month || (() => { const d = U.parseDate(sel); return { y: d.getFullYear(), m: d.getMonth() }; })(); this.month = m;
    const first = new Date(m.y, m.m, 1), startDow = first.getDay(), days = new Date(m.y, m.m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push('<div class="c-day empty"></div>');
    for (let d = 1; d <= days; d++) {
      const k = `${m.y}-${U.pad(m.m + 1)}-${U.pad(d)}`, ev = this.eventsFor(k);
      const abs = this.absenceOn(k), absCls = abs ? (this.isReported(abs) ? 'abs-exc' : 'abs-unrep') : '';
      cells.push(`<button type="button" class="c-day ${k === today ? 'today' : ''} ${k === sel ? 'sel' : ''} ${ev.some(e => e.kind === 'holiday') ? 'hol' : ''} ${absCls}" data-a="pick" data-k="${k}">
        <span class="c-num">${d}</span>
        <span class="c-dots">${ev.slice(0, 4).map(e => `<i style="background:${e.dot}"></i>`).join('')}</span>
      </button>`);
    }
    const dayItems = this.eventsFor(sel);
    const soon = [];
    for (let i = 0; i < 14; i++) {
      const k = U.dateKey(new Date(Date.now() + i * 864e5));
      for (const e of this.eventsFor(k)) if (['canvas', 'hac', 'personal', 'deadline'].includes(e.kind) || e.mine) soon.push({ ...e, date: k });
    }

    const s = Store.s;
    const att = s.hac.attendance || { absences: 0, tardies: 0, records: [] };
    const absRecs = (att.records || []).filter(r => r.kind === 'absence');
    const totalAbs = Math.max(att.absences || 0, absRecs.length);
    const unrep = Notif.unreportedAbsences();
    const cleared = Math.max(0, totalAbs - unrep.length);

    return `
    <div class="card att-strip hero-living">
      <div class="att-stat"><b>${totalAbs}</b><small>Absences</small></div>
      <div class="att-stat"><b class="${unrep.length ? 'danger' : 'good'}">${unrep.length}</b><small>Unreported</small></div>
      <div class="att-stat"><b class="good">${cleared}</b><small>Excused / Reported</small></div>
      <div class="att-stat"><b>${att.tardies || 0}</b><small>Tardies</small></div>
      ${unrep.length ? `<button class="btn btn-sm btn-danger att-cta" data-a="report" data-date="${U.esc(unrep[0].date || sel)}">Report Absence</button>` : ''}
    </div>

    <div class="cal-split">
      <div class="card">
        <div class="cal-top">
          <h3>${first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
          <div class="btn-row">
            <button class="btn btn-sm btn-secondary" data-a="today">Today</button>
            <button class="icon-btn sm" data-a="prev" aria-label="Previous month">${Ico.back()}</button>
            <button class="icon-btn sm" data-a="next" aria-label="Next month">${Ico.chev()}</button>
          </div>
        </div>
        <div class="c-grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<span class="c-dow">${x}</span>`).join('')}${cells.join('')}</div>
        <div class="cal-legend">
          <span><i style="background:var(--red)"></i>Unreported Absence</span>
          <span><i style="background:var(--blue)"></i>Canvas / Personal</span>
          <span><i style="background:var(--green)"></i>No School / Excused</span>
          <span><i style="background:var(--orange)"></i>Tardy / Deadline</span>
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h3>${U.fmtDate(sel, { weekday: 'long', month: 'short', day: 'numeric' })}</h3><button class="btn btn-sm btn-primary" data-a="add">${Ico.plus()} Add</button></div>
          <form class="inline-add" data-a="quick"><input name="title" placeholder="Add reminder for ${U.fmtDate(sel)}…" aria-label="Add reminder for ${U.fmtDate(sel)}" required/><button class="btn btn-sm btn-secondary">Add</button></form>
          ${dayItems.length ? `<div class="inset-list">${dayItems.map(e => {
            if (e.kind === 'absence') return `<div class="list-row abs-row" data-a="report" data-date="${U.esc(e.rec.date || sel)}" style="cursor:pointer">
              <span class="dot" style="background:${e.dot}"></span>
              <div class="grow"><b class="block">${U.esc(e.title)}</b><small class="${e.reported ? 'good' : 'danger'}">${U.esc(e.sub)}</small></div>
              <button type="button" class="btn btn-sm ${e.reported ? 'btn-secondary' : 'btn-danger'}" data-a="report" data-date="${U.esc(e.rec.date || sel)}">${e.reported ? 'Details' : 'Report'}</button>
            </div>`;
            return `<div class="list-row ${e.done ? 'is-done' : ''}">
              ${e.kind === 'personal' ? `<button class="check-circle ${e.done ? 'checked' : ''}" data-a="toggle" data-id="${e.id}" aria-label="Toggle ${U.esc(e.title)}">${e.done ? Ico.check() : ''}</button>` : `<span class="dot" style="background:${e.dot}"></span>`}
              <div class="grow"><b class="block">${U.esc(e.title)}</b><small class="muted">${U.esc(e.sub)}</small></div>
              ${e.url ? `<a class="icon-btn sm" href="${U.esc(e.url)}" target="_blank" rel="noopener" aria-label="Open">${Ico.ext()}</a>` : e.href ? `<a class="icon-btn sm" href="${e.href}" aria-label="View class">${Ico.chev()}</a>` : ''}
              ${e.kind === 'personal' ? `<button class="icon-btn sm" data-a="del" data-id="${e.id}" aria-label="Delete ${U.esc(e.title)}">${Ico.trash()}</button>` : ''}
            </div>`;
          }).join('')}</div>` : '<p class="muted small">Nothing scheduled for this day.</p>'}
        </div>

        <div class="card">
          <h3>Next 14 Days</h3>
          ${soon.length ? `<div class="inset-list">${soon.slice(0, 8).map(e => `<div class="list-row ${e.done ? 'is-done' : ''}" data-a="pick" data-k="${e.date}" style="cursor:pointer">
            <span class="dot" style="background:${e.dot}"></span><div class="grow"><b class="ellipsis block">${U.esc(e.title)}</b><small class="muted">${U.esc(e.sub)}</small></div><small class="muted nowrap">${U.relDay(e.date)}</small>
          </div>`).join('')}</div>
          ${!s.canvas.connected ? '<p class="tiny muted" style="margin-top:12px">Canvas disconnected — <a class="text-link tiny" href="#/account">connect Canvas</a> to include Canvas due dates.</p>' : ''}`
          : (!s.canvas.connected
            ? `<div class="inset-list"><a class="list-row" href="#/account">${UI.appIcon('calendar', 'orange', 'sm')}<div class="grow"><b class="block">No local reminders</b><small class="muted block">Connect Canvas to sync due dates</small></div>${Ico.chev()}</a></div>`
            : `<p class="muted small">Nothing due in the next two weeks.</p>`)}
        </div>
      </div>
    </div>`;
  },

  /** In-App FISD Absence Reporting Sheet (pre-filled with HAC data & official campus URL) */
  reportAbsenceModal(dateStr) {
    const s = Store.s, rec = this.absenceOn(dateStr) || { date: dateStr, label: 'Unexcused Absence', excused: false };
    const reported = Store.s.reportedAbsences?.[dateStr];
    const school = FISD.schoolByName(s.profile.schoolName);
    const schoolUrl = school?.url || 'https://www.friscoisd.org/schools';
    const schoolEmail = school?.email || '';
    const schoolName = school?.name || s.profile.schoolName || 'your Frisco ISD school';
    const daysAgo = U.schoolDaysSince(dateStr), daysLeft = Math.max(0, 3 - daysAgo);
    const fmtDay = U.fmtDate(dateStr, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    const m = UI.modal(`<h2>Report Absence</h2>
      <p class="muted small">${U.esc(fmtDay)} · ${U.esc(schoolName)}</p>
      <div class="abs-policy ${rec.excused || reported ? 'ok' : daysLeft > 0 ? 'warn' : 'bad'}">
        ${rec.excused ? '<b>Excused in HAC</b> — no further action needed.'
        : reported ? `<b>Marked as Reported</b> (${U.ago(reported.at)} · ${U.esc(reported.reason)}). HAC updates after campus attendance processes it.`
        : `<b>FISD 3-School-Day Rule:</b> Submit within ${daysLeft > 0 ? `${daysLeft} school day${daysLeft === 1 ? '' : 's'}` : '3 school days of returning'} so this absence doesn’t stay unexcused.`}
      </div>
      <form id="absF" style="margin-top:12px">
        <div class="grid2">
          <label>Student Name<input name="name" value="${U.esc(s.profile.name)}" required/></label>
          <label>Student ID<input name="sid" value="${U.esc(s.auth.user)}" required/></label>
        </div>
        <label>Reason for Absence
          <select name="reason">
            ${['Illness / Not Feeling Well', 'Medical or Dental Appointment (Doctor Note)', 'Family Emergency', 'College Visit (Jr/Sr)', 'Religious Holy Day', 'Other'].map(r => `<option ${reported?.reason === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
        </label>
        <label>Additional Details (optional)<textarea name="note" rows="3" placeholder="e.g. Missed periods 1–4 for dental appointment">${U.esc(reported?.note || '')}</textarea></label>
      </form>
      <div class="subcard" style="margin-top:8px">
        <h4 style="margin-bottom:6px">How Frisco ISD Accepts Absence Notes</h4>
        <ol class="bullet-list small muted" style="margin-top:4px">
          <li>Open <b>${U.esc(schoolName)}</b>’s website below and tap the <b>Report an Absence</b> tile on the homepage.</li>
          <li>Parent/guardian completes the form (or emails <b>${U.esc(schoolEmail || 'the campus attendance office')}</b> from the parent email on file).</li>
          <li>Attach any doctor’s note as <b>PDF, JPG, or PNG</b> (avoid HEIC). Up to 4 parent notes/semester without a doctor’s note.</li>
        </ol>
      </div>
      <div class="sheet-actions" style="margin-top:14px">
        <a class="btn btn-primary btn-lg btn-block" id="absPortal" href="${U.esc(schoolUrl)}" target="_blank" rel="noopener">Open ${U.esc(school?.code || 'School')} Website ${Ico.ext()}</a>
        <div class="sheet-actions-2">
          ${schoolEmail ? `<a class="btn btn-secondary btn-block" id="absMail" href="#">${Ico.mail()} Email Draft</a>` : ''}
          <button type="button" class="btn btn-secondary btn-block" id="absCopy">${Ico.copy()} Copy Note</button>
        </div>
        ${!rec.excused ? `<button type="button" class="btn ${reported ? 'btn-secondary' : 'btn-good'} btn-lg btn-block" id="absMark">${Ico.check()} ${reported ? 'Update Reported Status' : 'Mark as Reported'}</button>` : ''}
      </div>`, { wide: true });

    const buildNote = () => {
      const f = new FormData(m.querySelector('#absF'));
      return `Frisco ISD Absence Report — ${schoolName}\nStudent Name: ${f.get('name')}\nStudent ID: ${f.get('sid')}\nAbsence Date: ${fmtDay}\nReason: ${f.get('reason')}${f.get('note') ? `\nNotes: ${f.get('note')}` : ''}`;
    };
    const updateMail = () => {
      const ml = m.querySelector('#absMail'); if (!ml) return;
      const f = new FormData(m.querySelector('#absF'));
      const subj = `Absence Note: ${f.get('name')} (${dateStr})`;
      ml.href = `mailto:${encodeURIComponent(schoolEmail)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(buildNote())}`;
    };
    m.querySelector('#absF').addEventListener('input', updateMail); updateMail();
    m.querySelector('#absPortal').onclick = () => { navigator.clipboard?.writeText(buildNote()); UI.toast('Absence details copied — tap “Report an Absence” on your school’s site.', 'info', 4000); };
    m.querySelector('#absCopy').onclick = () => { navigator.clipboard?.writeText(buildNote()); SFX.tap(); UI.toast('Absence note copied.', 'success'); };
    m.querySelector('#absMark')?.addEventListener('click', () => {
      const f = new FormData(m.querySelector('#absF'));
      Store.s.reportedAbsences ||= {};
      Store.s.reportedAbsences[dateStr] = { at: Date.now(), reason: String(f.get('reason') || ''), note: String(f.get('note') || '') };
      (Store.s.notifications || []).filter(n => n.kind === 'absence' && n.date === dateStr).forEach(n => { n.read = true; Notif.dismiss(n.id); });
      SFX.ring(); window.LiquidGlass?.sparkle(); Store.saveNow(); UI.close();
      UI.toast('Absence marked as reported.', 'success');
      if (location.hash.includes('/absence/')) location.hash = '#/calendar'; else App.refresh();
    });
  },

  addModal(date) {
    const s = Store.s;
    const m = UI.modal(`<h2>New Calendar Item</h2><form id="ef">
      <label>Title<input name="title" placeholder="Lab report, quiz review…" required/></label>
      <div class="grid2"><label>Date<input type="date" name="date" value="${date}" required/></label>
      <label>Class (optional)<select name="classId"><option value="">None</option>${s.classes.filter(c => !c.isWaiver).map(c => `<option value="${c.id}">${U.esc(U.cleanClassName(c.name))}</option>`).join('')}</select></label></div>
      <button class="btn btn-primary btn-block">Add to Calendar</button></form>`);
    m.querySelector('#ef').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target);
      Store.s.events.push({ id: U.uid(), title: f.get('title').trim(), date: f.get('date'), classId: f.get('classId'), done: false, updatedAt: Date.now() });
      SFX.good(); Store.saveNow(); UI.close(); App.refresh();
    };
  },
  bind(root, params) {
    const s = Store.s;
    if (params?.[0] === 'absence' && params?.[1] && this._lastAbsenceParam !== params[1]) {
      this._lastAbsenceParam = params[1];
      setTimeout(() => this.reportAbsenceModal(params[1]), 50);
    }
    UI.delegate(root, {
      click: {
        pick: t => {
          SFX.tap();
          const k = t.dataset.k;
          this.selected = k;
          const d = U.parseDate(k); this.month = { y: d.getFullYear(), m: d.getMonth() };
          App.refresh();
          const abs = this.absenceOn(k);
          if (abs) setTimeout(() => this.reportAbsenceModal(k), 40);
        },
        report: t => { SFX.tap(); this.reportAbsenceModal(t.dataset.date || this.selected || U.dateKey()); },
        today: () => { SFX.tap(); this.selected = U.dateKey(); this.month = null; App.refresh(); },
        prev: () => { SFX.tap(); this.shiftMonth(-1); App.refresh(); },
        next: () => { SFX.tap(); this.shiftMonth(1); App.refresh(); },
        add: () => this.addModal(this.selected || U.dateKey()),
        toggle: t => { const e = s.events.find(x => x.id === t.dataset.id); if (e) { e.done = !e.done; e.updatedAt = Date.now(); if (e.done) { SFX.good(); Game.logCheck(); window.LiquidGlass?.sparkle(t); } else SFX.tap(); Store.saveNow(); App.refresh(); } },
        del: t => { Store.markDeleted('events', t.dataset.id); s.events = s.events.filter(x => x.id !== t.dataset.id); SFX.tap(); Store.saveNow(); App.refresh(); },
      },
      submit: {
        quick: f => { const title = new FormData(f).get('title').trim(); if (!title) return; s.events.push({ id: U.uid(), title, date: this.selected || U.dateKey(), done: false, updatedAt: Date.now() }); SFX.good(); Store.saveNow(); App.refresh(); },
      },
    });
  },
};
