/* =========================================================================
   DeetWiz v12.1 — Ramp-Up Study Engine (True Background % Progress Bar ·
   Thea-Style 3-Stage Progressive Easy → Medium → Hard Mastery Ladder ·
   Conditional XSS-Safe Visual Diagrams · Playful K–12 Big-Number Stats)
   & Unified Apple Calendar (Month-Clamped Selection · Absence Reporting)
   ========================================================================= */
window.Views = window.Views || {};

const packById = id => Store.s.packs.find(p => p.id === id);
const folderById = id => Store.s.folders.find(f => f.id === id);
const packsIn = fid => Store.s.packs.filter(p => p.folderId === fid).sort((a, b) => (b.created || 0) - (a.created || 0));
function packsForScope(scope) {
  if (scope === 'all') return Store.s.packs || [];
  if (String(scope).startsWith('f:')) return packsIn(scope.slice(2));
  const p = packById(scope);
  return p ? [p] : [];
}
function cardsFor(scope) {
  const tag = p => (p.cards || []).map(c => Object.defineProperty(c, '_pack', { value: p.id, enumerable: false, configurable: true }));
  if (scope === 'all') return Store.s.packs.flatMap(tag);
  if (String(scope).startsWith('f:')) return packsIn(scope.slice(2)).flatMap(tag);
  const p = packById(scope);
  return p ? tag(p) : [];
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

/* ---------- Progressive Difficulty Tiers (Easy → Medium → Hard) ---------- */
const TIER_ORDER = ['easy', 'medium', 'hard'];
const TIER_META = {
  easy: { id: 'easy', level: 1, name: 'Warm-Up', label: 'Easy', short: 'Easy', cls: 'tier-easy', xp: 10, desc: 'Build quick wins & core definitions' },
  medium: { id: 'medium', level: 2, name: 'Level Up', label: 'Medium', short: 'Med', cls: 'tier-med', xp: 15, desc: 'Apply ideas & beat tricky distractors' },
  hard: { id: 'hard', level: 3, name: 'Boss Mastery', label: 'Hard', short: 'Hard', cls: 'tier-hard', xp: 25, desc: 'Exam-level reasoning & active recall' },
};
function normalizeTier(t) {
  if (t == null) return null;
  const s = String(t).trim().toLowerCase();
  if (s === 'easy' || s === '1' || s === 'foundations' || s === 'warmup' || s === 'warm-up') return 'easy';
  if (s === 'medium' || s === 'med' || s === '2' || s === 'application' || s === 'levelup') return 'medium';
  if (s === 'hard' || s === '3' || s === 'boss' || s === 'mastery' || s === 'challenge') return 'hard';
  return null;
}
function assignThirdTier(idx, total) {
  if (total <= 2) return 'easy';
  const cut1 = Math.ceil(total / 3);
  const cut2 = Math.ceil((total * 2) / 3);
  return idx < cut1 ? 'easy' : idx < cut2 ? 'medium' : 'hard';
}
function resolveItemTier(item, idx, total) {
  return normalizeTier(item?.tier) || assignThirdTier(idx, total);
}
function tierBadge(tier, compact = false) {
  const m = TIER_META[normalizeTier(tier) || 'easy'];
  return `<span class="tag ${m.cls}">${compact ? m.short : m.label}</span>`;
}
function tierCounts(items) {
  const counts = { all: items.length, easy: 0, medium: 0, hard: 0 };
  items.forEach((it, idx) => {
    const t = resolveItemTier(it, idx, items.length);
    counts[t]++;
  });
  return counts;
}
function getStudyStats() {
  const s = Store.s || {};
  const g = s.game || {};
  const ss = s.studyStats || {};
  const xp = Math.max(Number(ss.xp) || 0, Number(g.xp) || 0);
  const level = Math.max(1, Number(ss.level) || (Math.floor(xp / 150) + 1));
  const streak = Math.max(Number(ss.streak) || 0, Number(g.streak) || 0);
  const cardsToday = Math.max(Number(ss.cardsToday) || 0, Number(s.ring?.cardsToday) || 0);
  const xpInto = xp % 150;
  const xpPct = Math.round((xpInto / 150) * 100);
  return { xp, level, streak, cardsToday, xpInto, xpNext: 150 - xpInto, xpPct };
}
function awardStudyXP(amount, popEl = null) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (!n) return 0;
  if (typeof Game?.addXP === 'function') Game.addXP(n);
  else if (Store.s?.game) Store.s.game.xp = (Store.s.game.xp || 0) + n;
  if (Store.s) {
    const curXp = Math.max(Number(Store.s.game?.xp) || 0, Number(Store.s.studyStats?.xp) || 0);
    Store.s.studyStats = {
      ...(Store.s.studyStats || {}),
      xp: curXp,
      level: Math.floor(curXp / 150) + 1,
      cardsToday: Math.max(Number(Store.s.studyStats?.cardsToday) || 0, Number(Store.s.ring?.cardsToday) || 0),
      streak: Math.max(Number(Store.s.studyStats?.streak) || 0, Number(Store.s.game?.streak) || 0),
    };
  }
  if (popEl) window.FX?.pop?.(popEl);
  return n;
}
function getSchoolLevel() {
  const s = Store.s || {};
  const grade = s.student?.grade ?? s.profile?.grade;
  const campus = s.student?.campus ?? s.profile?.schoolName;
  const ov = s.settings?.schoolLevelOverride || 'auto';
  return window.FISD_DATA?.getSchoolLevel?.(grade, campus, ov)
    || window.FISD?.getSchoolLevel?.(grade, campus, ov)
    || 'high';
}

/* ---------- Conditional Visual Diagram Renderer (100% XSS-Safe, Data-Driven) ---------- */
const VIS_PALETTE = ['var(--accent)', 'var(--green)', 'var(--cyan)', 'var(--orange)', 'var(--purple)', 'var(--red)'];
function svgTrunc(str, max) {
  const s = String(str || '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
function wrapSvgLines(text, maxChars = 15, maxLines = 2) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = w.length > maxChars ? svgTrunc(w, maxChars) : w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  const used = lines.join(' ').length;
  const full = words.join(' ');
  if (full.length > used + 1 && lines.length) {
    lines[lines.length - 1] = svgTrunc(lines[lines.length - 1], Math.max(4, maxChars - 1)) + (lines[lines.length - 1].endsWith('…') ? '' : '…');
  }
  return lines.slice(0, maxLines);
}

function renderVisual(v) {
  if (!v || typeof v !== 'object') return '';
  const type = String(v.type || '').trim().toLowerCase();
  const title = String(v.title || '').trim();
  const head = (badge, fallbackTitle) => `<div class="sv-head" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px">
    <b style="font-size:13.5px;line-height:1.3;color:var(--text)">${U.esc(title || fallbackTitle)}</b>
    <span class="tag" style="font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;flex-shrink:0">${badge}</span>
  </div>`;

  if (type === 'flowchart') {
    const steps = (Array.isArray(v.steps) ? v.steps : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 6);
    if (steps.length < 2) return '';
    return `<div class="study-visual sv-flow" role="figure" aria-label="${U.esc(title || 'Process flowchart')}">
      ${head('Flowchart', 'Step-by-Step Flow')}
      <div class="sv-flow-track" data-steps="${steps.length}">
        ${steps.map((step, i) => {
          const col = VIS_PALETTE[i % VIS_PALETTE.length];
          return `<div class="sv-node" style="display:flex;align-items:flex-start;gap:7px;border-top:2.5px solid ${col}">
            <span style="width:20px;height:20px;border-radius:50%;background:var(--surface-2);border:1.5px solid ${col};color:var(--text);font-size:11px;font-weight:700;display:grid;place-items:center;flex-shrink:0;margin-top:1px">${i + 1}</span>
            <span style="font-size:12px;line-height:1.35;color:var(--text);min-width:0;overflow-wrap:break-word">${U.esc(step)}</span>
          </div>${i < steps.length - 1 ? `<span class="sv-arrow" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h9M9.5 4.5 13 8l-3.5 3.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` : ''}`;
        }).join('')}
      </div>
    </div>`;
  }

  if (type === 'cycle') {
    const steps = (Array.isArray(v.steps) ? v.steps : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 6);
    if (steps.length < 3) return '';
    const W = 390, H = 256, cx = 195, cy = 128, ringR = 56, nodeR = 88;
    const n = steps.length;
    const angles = steps.map((_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / n);
    const arcs = angles.map((a1, i) => {
      const delta = (2 * Math.PI) / n;
      const start = a1 + delta * 0.24;
      const end = a1 + delta * 0.76;
      const x1 = cx + ringR * Math.cos(start), y1 = cy + ringR * Math.sin(start);
      const x2 = cx + ringR * Math.cos(end), y2 = cy + ringR * Math.sin(end);
      // Arrowhead tangent at end
      const tx = -Math.sin(end), ty = Math.cos(end);
      const nx = Math.cos(end), ny = Math.sin(end);
      const ax1 = x2 - tx * 6 + nx * 3.8, ay1 = y2 - ty * 6 + ny * 3.8;
      const ax2 = x2 - tx * 6 - nx * 3.8, ay2 = y2 - ty * 6 - ny * 3.8;
      const col = VIS_PALETTE[i % VIS_PALETTE.length];
      return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${ringR} ${ringR} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${col}" stroke-width="2.2" stroke-opacity="0.78" stroke-linecap="round"/>
        <polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${ax1.toFixed(1)},${ay1.toFixed(1)} ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="${col}"/>`;
    }).join('');

    const nodes = steps.map((step, i) => {
      const a = angles[i];
      const rx = nodeR + (Math.abs(Math.cos(a)) > 0.5 ? 36 : 0);
      const ry = nodeR - 4;
      const boxW = 132, boxH = 44;
      const x = Math.max(boxW / 2 + 2, Math.min(W - boxW / 2 - 2, cx + rx * Math.cos(a)));
      const y = Math.max(boxH / 2 + 2, Math.min(H - boxH / 2 - 2, cy + ry * Math.sin(a)));
      const col = VIS_PALETTE[i % VIS_PALETTE.length];
      const lines = wrapSvgLines(step, 14, 2);
      const textSvg = lines.length === 1
        ? `<text x="${(x + 9).toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="12.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(lines[0])}</text>`
        : `<text x="${(x + 9).toFixed(1)}" y="${(y - 3).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(lines[0])}</text>
           <text x="${(x + 9).toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="middle" fill="var(--muted)" font-size="12" font-weight="500" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(lines[1])}</text>`;
      return `<g>
        <rect x="${(x - boxW / 2).toFixed(1)}" y="${(y - boxH / 2).toFixed(1)}" width="${boxW}" height="${boxH}" rx="11" fill="var(--surface)" stroke="${col}" stroke-opacity="0.6" stroke-width="1.35"/>
        <circle cx="${(x - boxW / 2 + 14).toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="var(--surface-2)" stroke="${col}" stroke-width="1.6"/>
        <text x="${(x - boxW / 2 + 14).toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${i + 1}</text>
        ${textSvg}
      </g>`;
    }).join('');

    return `<div class="study-visual sv-cycle" style="display:flex;flex-direction:column;gap:8px" role="figure" aria-label="${U.esc(title || 'Cycle diagram')}">
      ${head('Cycle', 'Cycle Diagram')}
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:440px;height:auto;display:block;margin:0 auto">
        <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="var(--sep)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="var(--muted)" font-size="12.5" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(svgTrunc(title || 'CYCLE', 13))}</text>
        ${arcs}
        ${nodes}
      </svg>
    </div>`;
  }

  if (type === 'timeline') {
    const items = (Array.isArray(v.items) ? v.items : [])
      .filter(it => it && (it.label || it.sub))
      .map(it => ({ label: String(it.label || '').trim(), sub: String(it.sub || '').trim() }))
      .slice(0, 6);
    if (items.length < 2) return '';
    return `<div class="study-visual sv-timeline" style="display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-left:1px solid var(--glass-border)" role="figure" aria-label="${U.esc(title || 'Timeline')}">
      ${head('Timeline', 'Key Milestones')}
      <div class="sv-tl-list" style="display:flex;flex-direction:column;gap:0;position:relative;padding-left:18px">
        <span aria-hidden="true" style="position:absolute;left:6px;top:8px;bottom:8px;width:2px;background:var(--sep-strong);border-radius:2px"></span>
        ${items.map((it, i) => {
          const col = VIS_PALETTE[i % VIS_PALETTE.length];
          return `<div class="sv-tl-row" style="position:relative;padding:6px 0 8px 8px">
            <span aria-hidden="true" style="position:absolute;left:-16px;top:11px;width:10px;height:10px;border-radius:50%;background:${col};box-shadow:0 0 0 3px var(--surface-2)"></span>
            <div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px">
              ${it.label ? `<b style="font-size:12.5px;color:${col}">${U.esc(it.label)}</b>` : ''}
              ${it.sub ? `<span style="font-size:13px;color:var(--text);line-height:1.38">${U.esc(it.sub)}</span>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  if (type === 'comparison') {
    const leftPts = (Array.isArray(v.left?.points) ? v.left.points : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 5);
    const rightPts = (Array.isArray(v.right?.points) ? v.right.points : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 5);
    const leftTitle = String(v.left?.title || '').trim();
    const rightTitle = String(v.right?.title || '').trim();
    if ((!leftTitle && !leftPts.length) || (!rightTitle && !rightPts.length)) return '';
    return `<div class="study-visual sv-compare" style="display:flex;flex-direction:column;gap:10px" role="figure" aria-label="${U.esc(title || 'Comparison')}">
      ${head('Compare', 'Side-by-Side Comparison')}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px">
        <div style="padding:11px 13px;border-radius:12px;background:var(--surface-2);border:1px solid var(--sep-strong);border-top:3px solid var(--accent)">
          <b style="display:block;font-size:13px;margin-bottom:6px;color:var(--accent)">${U.esc(leftTitle || 'Option A')}</b>
          <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:4px;font-size:12.5px;line-height:1.38;color:var(--text)">${leftPts.map(pt => `<li>${U.esc(pt)}</li>`).join('')}</ul>
        </div>
        <div style="padding:11px 13px;border-radius:12px;background:var(--surface-2);border:1px solid var(--sep-strong);border-top:3px solid var(--green)">
          <b style="display:block;font-size:13px;margin-bottom:6px;color:var(--green-text)">${U.esc(rightTitle || 'Option B')}</b>
          <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:4px;font-size:12.5px;line-height:1.38;color:var(--text)">${rightPts.map(pt => `<li>${U.esc(pt)}</li>`).join('')}</ul>
        </div>
      </div>
    </div>`;
  }

  if (type === 'formula') {
    const expr = String(v.formula || '').trim();
    if (!expr) return '';
    const parts = (Array.isArray(v.parts) ? v.parts : [])
      .filter(p => p && (p.sym || p.meaning))
      .map(p => ({ sym: String(p.sym || '').trim(), meaning: String(p.meaning || '').trim() }))
      .slice(0, 8);
    return `<div class="study-visual sv-formula" role="figure" aria-label="${U.esc(title || 'Formula')}">
      ${head('Formula', 'Key Equation')}
      <div style="padding:13px 16px;border-radius:13px;background:var(--surface);border:1.5px solid var(--accent-soft);text-align:center;font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace;font-size:18px;font-weight:700;letter-spacing:-0.01em;color:var(--text);overflow-x:auto">${U.esc(expr)}</div>
      ${parts.length ? `<div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:10px">${parts.map((p, i) => {
        const col = VIS_PALETTE[i % VIS_PALETTE.length];
        return `<span style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:var(--surface);border:1px solid var(--sep-strong);font-size:12px">
          <b style="color:${col};font-family:ui-monospace,'SF Mono',Menlo,Consolas,monospace">${U.esc(p.sym)}</b>
          <span style="color:var(--text-2)">${U.esc(p.meaning)}</span>
        </span>`;
      }).join('')}</div>` : ''}
    </div>`;
  }

  if (type === 'graph') {
    const rawPts = Array.isArray(v.points) ? v.points : [];
    const pts = rawPts
      .map(pt => ({ x: Number(pt?.x), y: Number(pt?.y), label: pt?.label != null ? String(pt.label).trim() : '' }))
      .filter(pt => Number.isFinite(pt.x) && Number.isFinite(pt.y))
      .slice(0, 20);
    if (pts.length < 2) return '';

    const W = 380, H = 228, padL = 48, padR = 20, padT = 24, padB = 42;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    let minX = Math.min(...pts.map(p => p.x)), maxX = Math.max(...pts.map(p => p.x));
    let minY = Math.min(...pts.map(p => p.y)), maxY = Math.max(...pts.map(p => p.y));
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }
    const spanX = maxX - minX, spanY = maxY - minY;
    minX -= spanX * 0.08; maxX += spanX * 0.08;
    minY -= spanY * 0.12; maxY += spanY * 0.14;

    const sx = x => padL + ((x - minX) / (maxX - minX)) * plotW;
    const sy = y => padT + plotH - ((y - minY) / (maxY - minY)) * plotH;
    const fmtTick = n => {
      const a = Math.abs(n);
      if (a >= 1000) return `${(n / 1000).toFixed(1)}k`;
      if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n));
      return n.toFixed(1);
    };

    const gridLines = [];
    for (let i = 0; i <= 4; i++) {
      const gx = padL + (plotW * i) / 4;
      const gy = padT + (plotH * i) / 4;
      const vx = minX + ((maxX - minX) * i) / 4;
      const vy = maxY - ((maxY - minY) * i) / 4;
      gridLines.push(`<line x1="${gx.toFixed(1)}" y1="${padT}" x2="${gx.toFixed(1)}" y2="${padT + plotH}" stroke="var(--sep)" stroke-width="1"/>`);
      gridLines.push(`<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${padL + plotW}" y2="${gy.toFixed(1)}" stroke="var(--sep)" stroke-width="1"/>`);
      gridLines.push(`<text x="${gx.toFixed(1)}" y="${(padT + plotH + 16).toFixed(1)}" text-anchor="middle" fill="var(--muted)" font-size="12" font-weight="500" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(fmtTick(vx))}</text>`);
      gridLines.push(`<text x="${(padL - 8).toFixed(1)}" y="${(gy + 4).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-size="12" font-weight="500" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(fmtTick(vy))}</text>`);
    }

    const zeroAxes = [];
    if (minX <= 0 && maxX >= 0) {
      const zx = sx(0);
      zeroAxes.push(`<line x1="${zx.toFixed(1)}" y1="${padT}" x2="${zx.toFixed(1)}" y2="${padT + plotH}" stroke="var(--sep-strong)" stroke-width="1.5"/>`);
    }
    if (minY <= 0 && maxY >= 0) {
      const zy = sy(0);
      zeroAxes.push(`<line x1="${padL}" y1="${zy.toFixed(1)}" x2="${padL + plotW}" y2="${zy.toFixed(1)}" stroke="var(--sep-strong)" stroke-width="1.5"/>`);
    }

    const coords = pts.map(p => ({ ...p, px: sx(p.x), py: sy(p.y) }));
    const polyPts = coords.map(c => `${c.px.toFixed(1)},${c.py.toFixed(1)}`).join(' ');
    const areaPts = `${coords[0].px.toFixed(1)},${(padT + plotH).toFixed(1)} ${polyPts} ${coords[coords.length - 1].px.toFixed(1)},${(padT + plotH).toFixed(1)}`;
    const xLabel = String(v.xLabel || 'x').trim();
    const yLabel = String(v.yLabel || 'y').trim();

    const dots = coords.map(c => {
      const lbl = c.label || (coords.length <= 6 ? `(${fmtTick(c.x)}, ${fmtTick(c.y)})` : '');
      const above = c.py > padT + 22;
      const anchor = c.px > padL + plotW - 56 ? 'end' : c.px < padL + 56 ? 'start' : 'middle';
      const ly = above ? c.py - 11 : c.py + 18;
      return `<g>
        <circle cx="${c.px.toFixed(1)}" cy="${c.py.toFixed(1)}" r="6.5" fill="var(--accent)" fill-opacity="0.18"/>
        <circle cx="${c.px.toFixed(1)}" cy="${c.py.toFixed(1)}" r="3.8" fill="var(--accent)" stroke="var(--surface)" stroke-width="1.5"/>
        ${lbl ? `<text x="${c.px.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" fill="var(--text)" font-size="12" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(svgTrunc(lbl, 15))}</text>` : ''}
      </g>`;
    }).join('');

    return `<div class="study-visual sv-graph" style="padding:14px 16px;background:var(--surface);border:1px solid var(--glass-border)" role="figure" aria-label="${U.esc(title || 'Coordinate graph')}">
      ${head('Graph', 'Coordinate Plot')}
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:440px;height:auto;display:block;margin:0 auto">
        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" rx="6" fill="var(--surface)" fill-opacity="0.55" stroke="var(--sep-strong)" stroke-width="1"/>
        ${gridLines.join('')}
        ${zeroAxes.join('')}
        <polygon points="${areaPts}" fill="var(--accent)" fill-opacity="0.10"/>
        <polyline points="${polyPts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${dots}
        <text x="${(padL + plotW / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--muted)" font-size="12.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(svgTrunc(xLabel, 26))}</text>
        <text x="14" y="${(padT + plotH / 2).toFixed(1)}" text-anchor="middle" fill="var(--muted)" font-size="12.5" font-weight="600" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif" transform="rotate(-90 14 ${(padT + plotH / 2).toFixed(1)})">${U.esc(svgTrunc(yLabel, 20))}</text>
      </svg>
    </div>`;
  }

  return '';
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
function renderConceptDiagram(p) {
  const cm = buildConceptMap(p);
  if (!cm) return '';
  const branches = cm.branches.slice(0, 6);
  const cols = VIS_PALETTE;
  const left = branches.filter((_, i) => i % 2 === 0);
  const right = branches.filter((_, i) => i % 2 === 1);
  const rows = Math.max(left.length, right.length, 1);
  const W = 500, H = Math.max(216, rows * 84 + 28), cy = H / 2, cx = 250;
  const isNarrow = typeof window !== 'undefined' && typeof window.innerWidth === 'number' && window.innerWidth > 0 && window.innerWidth < 520;

  const drawSide = (items, isRight) => items.map((b, idx) => {
    const step = H / (items.length + 1);
    const y = Math.round(step * (idx + 1));
    const xBox = isRight ? 330 : 4;
    const xEdge = isRight ? 330 : 170;
    const xMid = isRight ? 320 : 180;
    const cEdge = isRight ? cx + 60 : cx - 60;
    const col = cols[(idx * 2 + (isRight ? 1 : 0)) % cols.length];
    return `
      <path d="M ${cEdge} ${cy} C ${xMid} ${cy}, ${xMid} ${y}, ${xEdge} ${y}" fill="none" stroke="${col}" stroke-width="2" stroke-opacity="0.65"/>
      <circle cx="${xEdge}" cy="${y}" r="3.5" fill="${col}"/>
      <rect x="${xBox}" y="${y - 29}" width="166" height="58" rx="12" fill="var(--surface)" stroke="var(--sep-strong)" stroke-width="1"/>
      <rect x="${xBox}" y="${y - 29}" width="4.5" height="58" rx="2" fill="${col}"/>
      <text x="${xBox + 12}" y="${y - 6}" fill="var(--text)" font-size="13.5" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(svgTrunc(b.label, 18))}</text>
      <text x="${xBox + 12}" y="${y + 14}" fill="var(--muted)" font-size="12.5" font-weight="500" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(svgTrunc(b.detail, 20))}</text>`;
  }).join('');

  const mobHtml = `<div class="concept-tree-mob" ${isNarrow ? '' : 'hidden'}>
    <div class="concept-tree-hub">${U.esc(cm.center)}<small style="display:block;font-size:12px;font-weight:500;opacity:0.86;margin-top:2px">${branches.length} Core Concepts</small></div>
    <div class="concept-tree-branches">
      ${branches.map((b, idx) => {
        const col = cols[idx % cols.length];
        return `<div class="concept-tree-node" style="border-left:3px solid ${col}">
          <b>${U.esc(b.label)}</b>
          ${b.detail ? `<small>${U.esc(b.detail)}</small>` : ''}
        </div>`;
      }).join('')}
    </div>
  </div>`;

  return `<div class="card concept-map-card sv-map">
    <div class="card-head"><h3>Visual Concept Map</h3><span class="tag tag-blue">From Your Source</span></div>
    <div class="concept-svg-wrap" ${isNarrow ? 'hidden' : ''}>
      <svg viewBox="0 0 ${W} ${H}" class="concept-svg" style="min-width:0;width:100%" role="img" aria-label="Visual concept diagram for ${U.esc(cm.center)}">
        ${drawSide(left, false)}
        ${drawSide(right, true)}
        <rect x="${cx - 60}" y="${cy - 31}" width="120" height="62" rx="16" fill="var(--accent)" />
        <text x="${cx}" y="${cy - 5}" text-anchor="middle" fill="var(--on-accent,#fff)" font-size="13.5" font-weight="700" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${U.esc(svgTrunc(cm.center, 14))}</text>
        <text x="${cx}" y="${cy + 15}" text-anchor="middle" fill="var(--on-accent,#fff)" fill-opacity="0.86" font-size="12.5" font-weight="500" font-family="Inter,-apple-system,BlinkMacSystemFont,sans-serif">${branches.length} Concepts</text>
      </svg>
    </div>
    ${mobHtml}
  </div>`;
}

/* ---------- Thea-Style Answer Breakdown (Why Right + Conditional Visual + Why Others Wrong) ---------- */
function readWhyRight(q) { return String(q?.whyRight || q?.explain || '').trim(); }
function readWhyWrong(q) {
  if (Array.isArray(q?.whyWrong) && q.whyWrong.some(x => String(x || '').trim())) return q.whyWrong;
  if (Array.isArray(q?.wrongReasons)) return q.wrongReasons;
  return [];
}
function readSourceQuote(q) { return String(q?.sourceRef || q?.sourceQuote || '').trim(); }

function renderAnswerBreakdown(q, pickedIdx) {
  const letters = 'ABCDE';
  const choices = Array.isArray(q.choices) ? q.choices : [];
  const ansIdx = Math.max(0, Math.min(choices.length - 1, Number(q.answer) || 0));
  const correctTxt = choices[ansIdx] || '';
  const wrongIdxs = choices.map((_, idx) => idx).filter(idx => idx !== ansIdx);
  if (pickedIdx != null && pickedIdx !== ansIdx && wrongIdxs.includes(pickedIdx)) {
    wrongIdxs.sort((a, b) => (a === pickedIdx ? -1 : b === pickedIdx ? 1 : a - b));
  }
  const wrongArr = readWhyWrong(q);
  const reasonFor = idx => {
    const custom = wrongArr[idx];
    if (custom && String(custom).trim()) return String(custom).trim();
    return 'Does not match what your source states for this question.';
  };
  const explainTxt = readWhyRight(q);
  const quoteTxt = readSourceQuote(q);
  const visualHtml = q.visual ? renderVisual(q.visual) : '';

  return `<div class="answer-breakdown">
    <div class="ab-right">
      <div class="ab-head"><span class="tag tag-good">✓ Why ${letters[ansIdx]} is right</span></div>
      <p class="ab-main"><b>${fmt(correctTxt)}</b>${explainTxt ? ` — ${fmt(explainTxt)}` : ''}</p>
      ${quoteTxt ? `<blockquote class="ab-quote">From your source: “${U.esc(quoteTxt)}”</blockquote>` : ''}
    </div>
    ${visualHtml}
    ${wrongIdxs.length ? `<div class="ab-wrong">
      <div class="ab-head"><span class="tag tag-bad">✕ Why the other choices are wrong</span></div>
      <ul class="ab-list">${wrongIdxs.map(idx => `<li class="${idx === pickedIdx ? 'picked' : ''}">
        <span class="ab-opt"><b>${letters[idx]}.</b> ${fmt(choices[idx])}${idx === pickedIdx ? ' <span class="tag tag-bad">Your pick</span>' : ''}</span>
        <small class="muted block">${fmt(reasonFor(idx))}</small>
      </li>`).join('')}</ul>
    </div>` : ''}
  </div>`;
}

/* ---------- Automatic Subject & Folder Detection (Zero Manual Picker Needed) ---------- */
const SUBJECT_FALLBACK_META = {
  science: { name: 'Science', color: '#14D65C' }, math: { name: 'Math', color: '#0066FF' },
  english: { name: 'English', color: '#FFB800' }, social: { name: 'Social Studies', color: '#FF3B30' },
  lote: { name: 'World Language', color: '#00A3FF' }, tech: { name: 'Tech & Engineering', color: '#00C4B4' },
  finearts: { name: 'Fine Arts', color: '#FF2D55' }, other: { name: 'Other', color: '#4B6698' },
};
const SUBJECT_PATTERNS = [
  ['science', /\b(sciences?|bio|biology|ap\s*bio|chem|chemistry|ap\s*chem|physics|anatomy|physiology|astronomy|enviro|environmental|ecology|forensics?|genetics?|cells?|cellular|mitosis|meiosis|photosynthesis|respiration|ribosomes?|mitochondria|enzymes?|dna|rna|evolution|atoms?|atomic|molecules?|molecular|periodic\s+table|stoichiometry|covalent|ionic|thermodynamics|acids?|molar|moles?|kinematics|newton|velocity|acceleration|momentum|electromagnetism|optics|tectonics?|lithosphere|homeostasis|organelles?)\b/gi],
  ['math', /\b(math|mathematics|algebra|pre-?algebra|calc|calculus|ab\s*calc|bc\s*calc|pre-?calc|precalculus|geom|geometry|trig|trigonometry|statistics|ap\s*stats?|probability|derivatives?|integrals?|limits?|polynomials?|quadratics?|parabolas?|logarithms?|exponents?|hypotenuse|pythagorean|sine|cosine|tangent|equations?|inequalities|matrices|vectors?|linear\s+functions?|slopes?)\b/gi],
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
    Array.isArray(p.cards) ? p.cards.slice(0, 12).map(c => `${c.front || ''} ${c.back || ''}`).join(' ') : '',
  ].filter(Boolean).join(' ');

  if (hasExplicitSubj) {
    const exactF = folders.find(f => f.key !== 'other' && (String(f.name || '').toLowerCase() === rawSubjLow || String(f.key || '').toLowerCase() === rawSubjLow));
    if (exactF) return exactF;
    const exactMeta = Object.entries(metaMap).find(([k, m]) => k !== 'other' && (k === rawSubjLow || m.name.toLowerCase() === rawSubjLow));
    if (exactMeta) return getOrMakeFolder(exactMeta[0]);
  }
  const normHeader = U.normalize(headerText);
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

/* ---------- Normalize Pack Cards & Questions (Preserves tier, visual, hint, whyRight/whyWrong) ---------- */
function sanitizeSavedCards(rawCards, packId) {
  const list = Array.isArray(rawCards) ? rawCards.filter(c => c && (c.front || c.back)) : [];
  return list.map((c, idx) => ({
    id: c.id || `${packId}_c${idx}`,
    front: String(c.front || '').trim(),
    back: String(c.back || '').trim(),
    tier: resolveItemTier(c, idx, list.length),
    hint: c.hint ? String(c.hint).trim() : '',
    visual: c.visual && typeof c.visual === 'object' ? c.visual : null,
    ...(c.srs ? { srs: c.srs } : {}),
  }));
}
function sanitizeSavedQuestions(rawQs) {
  const list = Array.isArray(rawQs) ? rawQs.filter(q => q && q.q && Array.isArray(q.choices) && q.choices.length >= 2) : [];
  return list.map((q, idx) => {
    const choices = q.choices.map(String);
    const answer = Math.max(0, Math.min(choices.length - 1, Number(q.answer) || 0));
    const whyRight = String(q.whyRight || q.explain || '').trim();
    const whyWrong = Array.isArray(q.whyWrong) && q.whyWrong.length
      ? choices.map((_, i) => i === answer ? '' : String(q.whyWrong[i] || ''))
      : (Array.isArray(q.wrongReasons) ? choices.map((_, i) => i === answer ? '' : String(q.wrongReasons[i] || '')) : choices.map(() => ''));
    const sourceRef = String(q.sourceRef || q.sourceQuote || '').trim();
    return {
      q: String(q.q).trim(),
      choices,
      answer,
      tier: resolveItemTier(q, idx, list.length),
      hint: q.hint ? String(q.hint).trim() : '',
      explain: whyRight,
      whyRight,
      wrongReasons: whyWrong,
      whyWrong,
      sourceQuote: sourceRef,
      sourceRef,
      visual: q.visual && typeof q.visual === 'object' ? q.visual : null,
    };
  });
}

/* ---------- Persistent Background Study Pack Job Manager (Live % + BgStudy Sync) ---------- */
window.StudyJobs = (() => {
  const KEY = 'deetwiz-study-jobs-v1';
  let active = null, pollT = null, uiT = null, readyBanner = null, bgBound = false;
  const absorbedIds = new Set();

  const acctId = () => Store.s?.auth?.accountId || '';
  const hasBg = () => !!(window.BgStudy && typeof window.BgStudy.start === 'function');

  function loadStored() {
    const fromStore = Store.s?.activeStudyJob;
    if (fromStore && fromStore.jobId && fromStore.status === 'running' && Date.now() - (fromStore.startedAt || 0) < 35 * 60000) {
      return { ...fromStore };
    }
    try {
      const map = JSON.parse(localStorage.getItem(KEY) || '{}');
      const j = map[acctId()];
      if (j && j.jobId && Date.now() - (j.startedAt || 0) < 35 * 60000) return j;
    } catch { }
    return null;
  }
  function saveStored(job) {
    if (Store.s) {
      Store.s.activeStudyJob = job ? {
        jobId: job.jobId,
        packId: job.packId,
        status: job.status || 'running',
        progress: clampPct(job.progress),
        stage: job.stage || 'Building your Study Pack…',
        etaSec: job.etaSec ?? null,
        title: job.title || job.label || 'Study Pack',
        label: job.label || job.title || 'Study Pack',
        startedAt: job.startedAt || Date.now(),
        updatedAt: Date.now(),
        folderId: job.folderId || '',
        folderName: job.folderName || '',
        sourceMeta: job.sourceMeta || null,
        sourceSample: job.sourceSample || '',
        error: job.error || null,
      } : null;
      Store.save?.();
    }
    try {
      const id = acctId(); if (!id) return;
      const map = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (job) map[id] = job; else delete map[id];
      localStorage.setItem(KEY, JSON.stringify(map));
    } catch { }
  }
  function clampPct(p) {
    const n = Number(p);
    if (!Number.isFinite(n)) return 8;
    return Math.max(0, Math.min(100, Math.round(n)));
  }
  function liveProgress(job) {
    if (!job) return 0;
    if (job.status === 'done') return 100;
    const sec = Math.max(0, (Date.now() - (job.startedAt || Date.now())) / 1000);
    const total = Math.max(6, Number(job.etaTotal) || 26);
    const srvPct = Number.isFinite(Number(job.progress)) ? Number(job.progress) : 0;
    // Honest asymptotic curve calibrated to real total duration — never races to 92% early and freezes!
    const honestCurve = Math.min(93, Math.round(10 + 83 * (1 - Math.exp(-sec / (total * 0.58)))));
    const prev = Number(job._displayPct || 0);
    const next = srvPct >= 94 ? Math.min(99, srvPct) : Math.min(95, Math.max(prev, srvPct, Math.min(srvPct + 8, honestCurve)));
    job._displayPct = next;
    return next;
  }
  function liveEtaText(job, pct) {
    const sec = Math.max(0, Math.floor((Date.now() - (job?.startedAt || Date.now())) / 1000));
    const total = Number(job?.etaTotal) || 0;
    if (pct >= 94) return 'Almost ready…';
    if (total > 0 && sec < total) {
      const rem = Math.max(2, Math.round(total - sec));
      return `~${rem}s left`;
    }
    if (Number.isFinite(Number(job?.etaSec)) && Number(job.etaSec) > 1) {
      const sinceUpdate = Math.max(0, Math.floor((Date.now() - (job.updatedAt || job.startedAt || Date.now())) / 1000));
      const rem = Math.round(Number(job.etaSec) - sinceUpdate);
      if (rem >= 2) return `~${rem}s left`;
    }
    return sec >= 8 ? 'Finishing touches…' : (job?.est || '~20–35s');
  }
  function currentJob() {
    const bgJob = window.BgStudy?.getJob?.();
    if (bgJob && bgJob.status === 'running') {
      active = { ...(active || {}), ...bgJob, _displayPct: Math.max(active?._displayPct || 0, Number(bgJob.progress) || 0) };
      return active;
    }
    if (active && active.status !== 'done' && active.status !== 'error' && active.status !== 'cancelled') return active;
    const stJob = Store.s?.activeStudyJob;
    if (stJob && stJob.jobId && stJob.status === 'running') {
      active = { ...(active || {}), ...stJob };
      return active;
    }
    return null;
  }

  function stopTimers() { clearTimeout(pollT); clearInterval(uiT); pollT = null; uiT = null; }
  function resetMakeBtn(btn) {
    if (!btn) return;
    if (typeof UI?.btnMorph === 'function') UI.btnMorph(btn, 'idle');
    else btn.disabled = false;
  }

  function renderPill() {
    // Let app.js own #bgJobPill when present to avoid double floating pills!
    if (window.App && typeof App.syncBgJobPill === 'function') {
      document.getElementById('studyJobPill')?.remove();
      App.syncBgJobPill();
      return;
    }
    let host = document.getElementById('studyJobPill');
    const onStudy = location.hash.startsWith('#/study');
    const job = currentJob();
    const showWorking = !!job && !onStudy;
    const showReady = !job && !!readyBanner && !onStudy;
    if (!showWorking && !showReady) { if (host) host.remove(); return; }
    if (!host) {
      host = document.createElement('div');
      host.id = 'studyJobPill';
      host.className = 'study-pill bg-job-pill';
      document.body.appendChild(host);
    }
    if (showWorking) {
      const pct = liveProgress(job);
      host.innerHTML = `<span class="sp-spin" aria-hidden="true"></span><div class="grow"><b class="block ellipsis">${U.esc(job.stage || 'Building Study Pack…')} · ${pct}%</b><div class="gen-bar" style="height:4px;margin-top:4px"><div class="gen-bar-fill" style="width:${pct}%"></div></div></div><a class="btn btn-sm btn-secondary" href="#/study">View</a>`;
    } else if (showReady) {
      host.innerHTML = `<span class="sp-done" aria-hidden="true">✓</span><div class="grow"><b class="block ellipsis">${U.esc(readyBanner.title)}</b><small class="muted block">Study pack ready!</small></div><a class="btn btn-sm btn-primary" href="#/study/pack/${readyBanner.packId}" id="spOpen">Open</a><button type="button" class="icon-btn sm" id="spClose" aria-label="Dismiss">✕</button>`;
      host.querySelector('#spOpen')?.addEventListener('click', () => { readyBanner = null; renderPill(); });
      host.querySelector('#spClose')?.addEventListener('click', () => { readyBanner = null; renderPill(); });
    }
  }

  function renderCreatorStatus() {
    const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
    if (!status) return;
    const job = currentJob();
    if (!job) {
      resetMakeBtn(btn);
      // If a pack just finished while away and user returned to #/study, surface a crisp Ready banner!
      const lastDone = readyBanner || window.BgStudy?.getLastCompleted?.();
      if (lastDone && lastDone.packId && packById(lastDone.packId) && !status.querySelector('.gen-ready-card')) {
        const pk = packById(lastDone.packId);
        status.innerHTML = `<div class="gen-card gen-ready-card" style="padding:14px 16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--green)">
          <div class="row-between" style="gap:12px">
            <div class="grow" style="min-width:0"><span class="tag tag-good">✓ Pack Ready</span><b class="block ellipsis" style="margin-top:4px;font-size:15px">${U.esc(pk.title)}</b><small class="muted">${pk.cards.length} progressive cards · ${pk.questions?.length || 0} questions</small></div>
            <div class="btn-row"><a class="btn btn-primary btn-sm" href="#/study/pack/${pk.id}" id="openReadyPack">Study Now</a><button type="button" class="icon-btn sm" id="dismissReadyPack" aria-label="Dismiss">✕</button></div>
          </div>
        </div>`;
        status.querySelector('#openReadyPack')?.addEventListener('click', () => { readyBanner = null; window.BgStudy?.clearLastCompleted?.(); });
        status.querySelector('#dismissReadyPack')?.addEventListener('click', () => { readyBanner = null; window.BgStudy?.clearLastCompleted?.(); status.innerHTML = ''; });
      }
      return;
    }
    if (btn) btn.disabled = true;
    const pct = liveProgress(job);
    const sec = Math.max(0, Math.floor((Date.now() - (job.startedAt || Date.now())) / 1000));
    const etaTxt = liveEtaText(job, pct);
    const stageTxt = job.stage || (pct < 30 ? 'Reading your source' : pct < 55 ? 'Analyzing key concepts' : pct < 80 ? 'Forging Easy → Hard cards' : 'Crafting quiz & visuals');
    const metaTxt = `${etaTxt} · ${sec}s elapsed`;
    const stepIdx = pct < 26 ? 0 : pct < 52 ? 1 : pct < 78 ? 2 : 3;
    const steps = ['Read source', 'Key concepts', 'Flashcards', 'Quiz & save'];

    // Update live magical spell loader in-place so smooth animations never reset!
    const existing = status.querySelector('.gen-card[data-gen-live="1"]');
    if (existing) {
      const pctEl = existing.querySelector('#genPct');
      const stgEl = existing.querySelector('#genStage');
      const metaEl = existing.querySelector('#genMeta');
      const barEl = existing.querySelector('#genBarFill');
      const barWrap = existing.querySelector('.gen-bar');
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (stgEl) stgEl.textContent = stageTxt;
      if (metaEl) metaEl.textContent = metaTxt;
      if (barEl) barEl.style.width = `${pct}%`;
      if (barWrap) barWrap.setAttribute('aria-valuenow', String(pct));
      existing.querySelectorAll('.wiz-step').forEach((el, i) => {
        el.classList.toggle('done', i < stepIdx);
        el.classList.toggle('active', i === stepIdx);
      });
      return;
    }

    status.innerHTML = `<div class="gen-card wiz-loader hero-flare" data-gen-live="1">
      <div class="row-between" style="align-items:center;gap:12px">
        <div class="row gap grow" style="min-width:0;align-items:center">
          <div class="wiz-orb" aria-hidden="true">${Ico.wand()}<i>✦</i><i>✧</i></div>
          <div class="grow" style="min-width:0">
            <b id="genStage" style="font-size:15px;line-height:1.25;display:block">${U.esc(stageTxt)}</b>
            <small id="genMeta" class="muted block ellipsis" style="margin-top:2px">${U.esc(metaTxt)}</small>
          </div>
        </div>
        <span class="gen-pct" id="genPct">${pct}%</span>
      </div>
      <div class="gen-bar" role="progressbar" aria-label="Study pack generation progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
        <div class="gen-bar-fill" id="genBarFill" style="width:${pct}%"></div>
      </div>
      <div class="wiz-steps">${steps.map((lbl, i) => `<span class="wiz-step ${i < stepIdx ? 'done' : i === stepIdx ? 'active' : ''}"><i></i>${lbl}</span>`).join('')}</div>
      <div class="row-between" style="gap:10px;flex-wrap:wrap">
        <span class="gen-bg-badge">${Ico.wizard ? Ico.wizard() : Ico.lock()} <span>Safe to leave — saves straight to your cloud deck</span></span>
        <button type="button" class="btn btn-sm btn-secondary" id="cancelGen">Cancel</button>
      </div>
    </div>`;
    status.querySelector('#cancelGen')?.addEventListener('click', () => cancel());
  }

  function absorbCompletedPack(pack, jobInfo = {}) {
    if (!pack) return null;
    const s = Store.s;
    const packId = jobInfo.packId || pack.id || U.uid();
    const alreadyHandled = absorbedIds.has(packId);
    absorbedIds.add(packId);

    let existing = s.packs.find(p => p.id === packId);
    let folder = jobInfo.folderId ? folderById(jobInfo.folderId) : null;
    if (!folder) folder = autoMatchFolder(pack, [jobInfo.label, jobInfo.sourceMeta?.label, jobInfo.sourceSample].filter(Boolean).join(' '));
    const cards = sanitizeSavedCards(pack.cards, packId);
    const questions = sanitizeSavedQuestions(pack.questions);

    if (!existing) {
      existing = {
        id: packId,
        folderId: folder.id,
        title: pack.title || 'Study Pack',
        summary: pack.summary || '',
        keyPoints: Array.isArray(pack.keyPoints) ? pack.keyPoints : [],
        conceptMap: pack.conceptMap || null,
        source: jobInfo.sourceMeta || { type: 'text', label: jobInfo.label || 'Notes' },
        created: Date.now(),
        updatedAt: Date.now(),
        cards,
        questions,
      };
      s.packs.push(existing);
      s.game.stats.packs++;
    } else {
      // Ensure upgraded v12.1 tier/visual fields & auto-matched folder are preserved even if BgStudy or cloud pull created it first
      if (!jobInfo.folderId && folder && existing.folderId !== folder.id) existing.folderId = folder.id;
      if (cards.length) existing.cards = existing.cards?.length ? existing.cards.map((ec, i) => ({ ...(cards[i] || {}), ...ec, tier: ec.tier || cards[i]?.tier || resolveItemTier(ec, i, existing.cards.length), visual: ec.visual ?? cards[i]?.visual ?? null })) : cards;
      if (questions.length && (!existing.questions?.length || !existing.questions[0].tier)) existing.questions = questions;
      existing.updatedAt = Date.now();
    }

    if (!alreadyHandled) {
      Game.markActive();
      awardStudyXP(20);
      SFX.ring();
      window.FX?.confetti?.({ count: 52, spread: 68 });
      window.LiquidGlass?.sparkle?.();
      Store.saveNow();
      Notif.push({
        key: `pack-ready:${existing.id}`,
        kind: 'study',
        title: `Study Pack Ready · ${existing.title}`,
        body: `${existing.cards.length} Easy → Hard cards saved in ${folder.name}. Tap to study!`,
        route: `#/study/pack/${existing.id}`,
        os: true,
      });
    }

    const onStudy = location.hash.startsWith('#/study');
    if (onStudy) {
      if (!alreadyHandled) UI.toast(`Saved “${U.esc(existing.title)}” in ${U.esc(folder.name)} (+20 XP)!`, 'success', 3800);
      readyBanner = null;
      window.BgStudy?.clearLastCompleted?.();
      if (location.hash !== `#/study/pack/${existing.id}`) location.hash = `#/study/pack/${existing.id}`;
    } else {
      readyBanner = { packId: existing.id, title: existing.title };
      if (!alreadyHandled) UI.toast(`Study pack “${U.esc(existing.title)}” is ready!`, 'success', 4200);
      renderPill();
    }
    return existing;
  }

  function handleStatusPayload(d, cur) {
    if (!d || typeof d !== 'object') return 'retry';
    if (d.status === 'running' || d.status === 'queued') {
      active.status = 'running';
      active.stage = d.stage || active.stage;
      if (Number.isFinite(Number(d.progress))) active.progress = Math.max(Number(active.progress || 0), Number(d.progress));
      if (Number.isFinite(Number(d.etaSec))) active.etaSec = Number(d.etaSec);
      if (d.title) active.title = d.title;
      active.updatedAt = Date.now();
      saveStored(active);
      renderCreatorStatus();
      renderPill();
      return 'running';
    }
    if (d.status === 'done' && d.pack) {
      const fin = { ...cur, ...d, packId: d.packId || cur.packId };
      active = null; saveStored(null); stopTimers(); renderCreatorStatus(); renderPill();
      absorbCompletedPack(d.pack, fin);
      return 'done';
    }
    if (d.status === 'error' || d.status === 'cancelled') {
      const errMsg = d.error || 'Generation cancelled.';
      const wasErr = d.status === 'error';
      active = null; saveStored(null); stopTimers(); renderPill();
      const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
      resetMakeBtn(btn);
      if (status) status.innerHTML = wasErr ? `<div class="err-box">${U.esc(errMsg)}</div>` : '<div class="making"><span class="muted small">Generation cancelled.</span></div>';
      if (wasErr) UI.toast(U.esc(errMsg), 'error', 4200);
      return d.status;
    }
    return 'retry';
  }

  function studyAuthHeaders(json = false) {
    const h = json ? { 'Content-Type': 'application/json' } : {};
    const tok = Store.s?.auth?.token;
    if (tok) h.Authorization = `Bearer ${tok}`;
    return h;
  }

  async function fetchJobStatus(jobId) {
    // Primary: GET /api/study/job/status?id=... (v12.1 contract), with seamless POST fallback
    try {
      const r = await fetch(`/api/study/job/status?id=${encodeURIComponent(jobId)}`, { method: 'GET', cache: 'no-store', headers: studyAuthHeaders(false) });
      if (r.status !== 405) return r;
    } catch { }
    return fetch('/api/study/job/status', {
      method: 'POST',
      headers: studyAuthHeaders(true),
      body: JSON.stringify({ jobId }),
    });
  }

  async function pollOnce() {
    if (hasBg()) {
      await window.BgStudy.pollOnce?.();
      return;
    }
    if (!active) return stopTimers();
    const cur = active;
    try {
      const r = await fetchJobStatus(cur.jobId);
      if (!active || active.jobId !== cur.jobId) return;
      if (r.status === 401 || r.status === 403) {
        active = null; saveStored(null); stopTimers(); renderPill(); renderCreatorStatus();
        resetMakeBtn(document.getElementById('makePack'));
        UI.toast('Session expired. Please sign in again.', 'error', 4200);
        return;
      }
      if (r.status === 404) {
        active = null; saveStored(null); stopTimers(); renderPill(); renderCreatorStatus();
        const pulled = await Store.pullCloud?.();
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
          App.refresh?.();
        }
        return;
      }
      const d = await r.json().catch(() => ({}));
      const outcome = handleStatusPayload(d, cur);
      if (outcome === 'running') pollT = setTimeout(pollOnce, document.visibilityState === 'visible' ? 950 : 3200);
      else if (outcome === 'retry') pollT = setTimeout(pollOnce, 1600);
    } catch {
      if (active) pollT = setTimeout(pollOnce, 2000);
    }
  }

  function startUiTicker() {
    clearInterval(uiT);
    renderCreatorStatus();
    renderPill();
    uiT = setInterval(() => {
      if (currentJob()) { renderCreatorStatus(); renderPill(); }
      else { clearInterval(uiT); uiT = null; }
    }, 1000);
  }

  function startTicking() {
    stopTimers();
    startUiTicker();
    if (!hasBg()) pollOnce();
  }

  function bindBgStudyBridge() {
    if (bgBound || typeof window === 'undefined') return;
    bgBound = true;
    const onBgEvent = detail => {
      if (!detail) return;
      const { job, event, pack, packId } = detail;
      if (event === 'done' || job?.status === 'done') {
        const pid = packId || pack?.id || job?.packId || active?.packId;
        active = null;
        stopTimers();
        let saved = pid ? packById(pid) : null;
        if (!saved && (pack || job?.pack)) {
          saved = absorbCompletedPack(pack || job.pack, { ...(job || {}), packId: pid });
        } else if (saved) {
          // Ensure progressive tiers & hints are cleanly populated on BgStudy-absorbed pack (no duplicate confetti/XP!)
          if (Array.isArray(saved.cards)) {
            saved.cards.forEach((c, idx) => { if (!normalizeTier(c.tier)) c.tier = resolveItemTier(c, idx, saved.cards.length); });
          }
          if (Array.isArray(saved.questions)) {
            saved.questions.forEach((q, idx) => { if (!normalizeTier(q.tier)) q.tier = resolveItemTier(q, idx, saved.questions.length); });
          }
          const folder = folderById(saved.folderId);
          if (location.hash.startsWith('#/study')) {
            readyBanner = null;
            window.BgStudy?.clearLastCompleted?.();
            UI.toast(`Saved “${U.esc(saved.title)}”${folder ? ` in ${U.esc(folder.name)}` : ''}!`, 'success', 3800);
            if (location.hash !== `#/study/pack/${saved.id}`) location.hash = `#/study/pack/${saved.id}`;
          } else {
            readyBanner = { packId: saved.id, title: saved.title };
            UI.toast(`Study pack “${U.esc(saved.title)}” is ready!`, 'success', 4200);
          }
        }
        renderCreatorStatus();
        renderPill();
      } else if (event === 'error' || event === 'cancelled' || job?.status === 'error' || job?.status === 'cancelled') {
        const wasErr = event === 'error' || job?.status === 'error';
        const errMsg = detail.error || job?.error || 'Generation cancelled.';
        active = null;
        stopTimers();
        renderPill();
        const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
        resetMakeBtn(btn);
        if (status) status.innerHTML = wasErr ? `<div class="err-box">${U.esc(errMsg)}</div>` : '<div class="making"><span class="muted small">Generation cancelled. Ready to try again!</span></div>';
      } else if (job && job.status === 'running') {
        active = { ...(active || {}), ...job, _displayPct: Math.max(active?._displayPct || 0, Number(job.progress) || 0) };
        if (!uiT) startUiTicker();
        else { renderCreatorStatus(); renderPill(); }
      }
    };
    if (window.BgStudy?.onUpdate) window.BgStudy.onUpdate(onBgEvent);
    else window.addEventListener?.('deetwiz:study-job', e => onBgEvent(e.detail));
  }

  async function start(body, meta) {
    bindBgStudyBridge();
    readyBanner = null;
    window.BgStudy?.clearLastCompleted?.();
    if (hasBg()) {
      const started = await window.BgStudy.start(body, meta);
      active = {
        ...started,
        jobId: started.jobId || started.id,
        packId: started.packId,
        folderId: meta.folderId || '',
        folderName: meta.folderName || '',
        sourceMeta: meta.sourceMeta,
        sourceSample: String(meta.sourceSample || '').slice(0, 600),
        label: meta.label || started.title || 'Study Pack',
        est: meta.est || '~5–12s',
        status: 'running',
        progress: Number.isFinite(Number(started.progress)) ? Number(started.progress) : 5,
        stage: started.stage || 'Reading your source…',
        etaSec: started.etaSec ?? null,
        startedAt: started.startedAt || Date.now(),
        updatedAt: Date.now(),
      };
      startUiTicker();
      return active;
    }
    const payload = { ...body, token: Store.s?.auth?.token || null, folderId: meta.folderId || '', folderName: meta.folderName || '', sourceMeta: meta.sourceMeta, label: meta.label };
    const ctrl = new AbortController();
    let timedOut = false;
    const to = setTimeout(() => { timedOut = true; ctrl.abort(); }, 35000);
    let r;
    try {
      r = await fetch('/api/study/jobs', { method: 'POST', headers: studyAuthHeaders(true), body: JSON.stringify(payload), signal: ctrl.signal });
    } catch (err) {
      if (timedOut) throw new Error('Request timed out — the server took too long. Please try again.');
      if (err?.name === 'AbortError') throw err;
      throw new Error('Unable to connect to DeetWiz. Check your connection.');
    } finally { clearTimeout(to); }
    const res = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(res.error || `Error ${r.status}`), { relogin: res.relogin, status: r.status });
    active = {
      jobId: res.jobId || res.id,
      packId: res.packId,
      folderId: meta.folderId || '',
      folderName: meta.folderName || '',
      sourceMeta: meta.sourceMeta,
      sourceSample: String(meta.sourceSample || '').slice(0, 600),
      label: meta.label || res.title || 'Study Pack',
      title: res.title || meta.label || 'Study Pack',
      est: meta.est || '~5–12s',
      status: 'running',
      progress: Number.isFinite(Number(res.progress)) ? Number(res.progress) : 5,
      stage: res.stage || 'Reading your source…',
      etaSec: res.etaSec ?? null,
      startedAt: res.startedAt || Date.now(),
      updatedAt: Date.now(),
    };
    saveStored(active);
    startTicking();
    return active;
  }

  async function cancel() {
    const job = currentJob();
    if (!job) return;
    const jid = job.jobId;
    active = null;
    stopTimers();
    if (hasBg()) {
      await window.BgStudy.cancel?.().catch(() => {});
    } else {
      saveStored(null);
      fetch('/api/study/job/cancel', { method: 'POST', headers: studyAuthHeaders(true), body: JSON.stringify({ jobId: jid }) }).catch(() => {});
    }
    renderPill();
    const status = document.getElementById('makeStatus'), btn = document.getElementById('makePack');
    resetMakeBtn(btn);
    if (status) status.innerHTML = '<div class="making"><span class="muted small">Generation cancelled. Ready to try again!</span></div>';
  }

  function resume() {
    bindBgStudyBridge();
    if (hasBg()) {
      window.BgStudy.resume?.();
      const j = window.BgStudy.getJob?.();
      if (j && j.status === 'running') { active = { ...(active || {}), ...j }; startUiTicker(); }
      else {
        const done = window.BgStudy.getLastCompleted?.();
        if (done?.pack) absorbCompletedPack(done.pack, done);
        renderCreatorStatus();
        renderPill();
      }
      return;
    }
    if (!active) active = loadStored();
    if (active) startTicking();
    else renderPill();
  }

  function syncView() {
    bindBgStudyBridge();
    if (currentJob() && !uiT) startUiTicker();
    else { renderCreatorStatus(); renderPill(); }
  }
  function isRunning() { return !!(window.BgStudy?.isRunning?.() || currentJob()); }
  return { start, cancel, resume, syncView, isRunning, autoMatchFolder, absorbCompletedPack };
})();

/* ---------- Study Pack Creator (1-Tap Launch -> YouTube · File Drop · Notes + Background Generation) ---------- */
const CAM_SVG = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
const Creator = {
  open: false, mode: null, tab: 'youtube', file: null, folderCtx: '', _pasteHandler: null,
  unbindPaste() {
    if (this._pasteHandler && typeof document !== 'undefined') {
      document.removeEventListener('paste', this._pasteHandler);
      this._pasteHandler = null;
    }
  },
  estRange(tab = this.tab, file = this.file) {
    const cfg = window.App?.studyEtaConfig?.();
    if (tab === 'youtube') {
      const [lo, hi] = cfg?.youtube || [22, 42];
      return `~${lo}–${hi} sec`;
    }
    if (tab === 'file') {
      const [lo, hi] = cfg?.file || [25, 48];
      if (file && file.size > 2 * 1024 * 1024) return `~${lo + 10}–${hi + 15} sec`;
      return `~${lo}–${hi} sec`;
    }
    const [lo, hi] = cfg?.text || [16, 32];
    return `~${lo}–${hi} sec`;
  },
  reset(folderId = '') {
    if (this.folderCtx !== (folderId || '')) { this.file = null; this.folderCtx = folderId || ''; }
  },
  html(folderId) {
    this.reset(folderId);
    const locked = folderId ? folderById(folderId) : null;
    const running = !!window.StudyJobs?.isRunning?.();
    const isOpen = this.open || running;
    const activeMode = this.mode;
    const lvl = getSchoolLevel();
    const subPrompt = lvl === 'elementary'
      ? 'Pick YouTube, a file, or notes to make flashcards.'
      : 'Pick a source below — subject auto-detected.';
    return `<div class="creator-wrap" id="creator">
      <button type="button" class="card creator-launch hero-living hero-flare" id="openCreator" ${isOpen ? 'hidden' : ''} aria-expanded="${isOpen}">
        ${UI.heroStars()}
        <span class="creator-launch-ico" aria-hidden="true">${Ico.wand()}</span>
        <b class="creator-launch-title">Create Study Pack</b>
        <small class="creator-launch-sub muted">Turn videos, files, or notes into flashcards &amp; quizzes</small>
        <span class="btn btn-primary creator-launch-btn" aria-hidden="true">${Ico.plus()} Create Pack</span>
      </button>

      <div class="card creator hero-living hero-flare" id="creatorPanel" ${isOpen ? '' : 'hidden'}>
        <div class="card-head">
          <div>
            <h3>${Ico.wand()} Create Study Pack</h3>
            <small class="muted block" style="margin-top:2px">${subPrompt}</small>
          </div>
          <div class="row" style="gap:8px;align-items:center">
            ${activeMode ? `<span class="est-badge" id="estBadge">${this.estRange(activeMode)}</span>` : '<span class="est-badge" id="estBadge" hidden></span>'}
            <button type="button" class="icon-btn sm" id="closeCreator" aria-label="Close study pack creator">✕</button>
          </div>
        </div>

        <div class="creator-pick-grid" role="tablist" aria-label="Choose study source">
          <button type="button" role="tab" aria-selected="${activeMode === 'youtube'}" class="creator-pick-btn ${activeMode === 'youtube' ? 'active' : ''}" data-tab="youtube">
            <span class="creator-pick-ico">${Ico.video()}</span>
            <b>YouTube</b>
            <small class="muted">Video link</small>
          </button>
          <button type="button" role="tab" aria-selected="${activeMode === 'file'}" class="creator-pick-btn ${activeMode === 'file' ? 'active' : ''}" data-tab="file">
            <span class="creator-pick-ico">${Ico.file()}</span>
            <b>File Drop</b>
            <small class="muted">PDF, slides, photo</small>
          </button>
          <button type="button" role="tab" aria-selected="${activeMode === 'text'}" class="creator-pick-btn ${activeMode === 'text' ? 'active' : ''}" data-tab="text">
            <span class="creator-pick-ico">${Ico.note()}</span>
            <b>Notes</b>
            <small class="muted">Paste text</small>
          </button>
        </div>

        <div class="src-body" id="creatorBody" ${activeMode ? '' : 'hidden'}>
          <div data-pane="youtube" ${activeMode !== 'youtube' ? 'hidden' : ''}><input id="ytUrl" type="url" inputmode="url" placeholder="https://youtube.com/watch?v=…" aria-label="YouTube link" /></div>
          <div data-pane="file" ${activeMode !== 'file' ? 'hidden' : ''}>
            <label class="dropzone ${this.file ? 'has' : ''}" id="dropzone"><input type="file" id="fileIn" accept=".pdf,.docx,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,.heic,.mp3,.m4a,.wav" hidden/>
              ${Ico.file()}<b id="dzLabel">${this.file ? U.esc(this.file.name) : 'Drop a file, paste image, or tap to browse'}</b><small class="muted">PDF, Word, PowerPoint, photos of notes, audio, or text (max 15 MB)</small></label>
            <div class="row-between" style="margin-top:8px;gap:8px;flex-wrap:wrap">
              <small class="tiny muted">Tip: Paste a screenshot with Ctrl+V or ⌘V</small>
              <label class="btn btn-sm btn-secondary" id="takePhotoBtn" style="cursor:pointer">${CAM_SVG} Take Photo<input type="file" id="camIn" accept="image/*" capture="environment" hidden/></label>
            </div>
          </div>
          <div data-pane="text" ${activeMode !== 'text' ? 'hidden' : ''}><textarea id="srcText" rows="5" placeholder="Paste lecture notes, study guides, or term – definition lines…" aria-label="Study notes"></textarea></div>
          ${locked
            ? `<div class="saving-row"><span class="saving-pill"><span class="dot" style="background:${locked.color || 'var(--accent)'}"></span>Saving into <b>${U.esc(locked.name)}</b></span><label class="grow" style="margin:0">Focus (optional)<input id="srcHint" placeholder="e.g. Chapter 4 or Unit 3 Test"/></label></div>`
            : `<label style="margin:0">Focus (optional)<input id="srcHint" placeholder="e.g. Chapter 4 or Unit 3 Test — subject auto-detected"/></label>`}
          <button class="btn btn-primary btn-block" id="makePack" data-folder="${locked ? locked.id : ''}">${Ico.wand()} Generate Pack · <span id="estBtn">${this.estRange(activeMode || this.tab)}</span></button>
        </div>
        <div id="makeStatus"></div>
      </div>
    </div>`;
  },
  bind(root) {
    const el = root.querySelector('#creator'); if (!el) return;
    const launchBtn = el.querySelector('#openCreator');
    const panel = el.querySelector('#creatorPanel');
    const closeBtn = el.querySelector('#closeCreator');
    const bodyEl = el.querySelector('#creatorBody');
    const badge = el.querySelector('#estBadge');
    const syncEst = () => {
      const r = this.estRange(this.mode || this.tab);
      const b2 = el.querySelector('#estBtn');
      if (badge) { badge.textContent = r; badge.hidden = !this.mode; }
      if (b2) b2.textContent = r;
    };
    const showPanel = (openState) => {
      this.open = openState;
      if (!openState) this.mode = null;
      if (launchBtn) { launchBtn.hidden = openState; launchBtn.setAttribute('aria-expanded', String(openState)); }
      if (panel) panel.hidden = !openState;
      if (bodyEl) bodyEl.hidden = !this.mode;
      el.querySelectorAll('[data-tab]').forEach(x => {
        const on = x.dataset.tab === this.mode;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', String(on));
      });
      syncEst();
    };
    const pickMode = (m) => {
      this.open = true;
      this.mode = m;
      this.tab = m;
      if (launchBtn) { launchBtn.hidden = true; launchBtn.setAttribute('aria-expanded', 'true'); }
      if (panel) panel.hidden = false;
      if (bodyEl) bodyEl.hidden = false;
      el.querySelectorAll('[data-tab]').forEach(x => {
        const on = x.dataset.tab === m;
        x.classList.toggle('active', on);
        x.setAttribute('aria-selected', String(on));
      });
      el.querySelectorAll('[data-pane]').forEach(p => p.hidden = p.dataset.pane !== m);
      syncEst();
      if (m === 'youtube') el.querySelector('#ytUrl')?.focus?.();
      else if (m === 'text') el.querySelector('#srcText')?.focus?.();
    };

    if (launchBtn) launchBtn.onclick = () => { SFX.tap(); showPanel(true); };
    if (closeBtn) closeBtn.onclick = () => { SFX.tap(); showPanel(false); };
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SFX.tap(); pickMode(b.dataset.tab); });

    const fileIn = el.querySelector('#fileIn'), camIn = el.querySelector('#camIn'), dz = el.querySelector('#dropzone');
    const setFile = f => { if (!f) return; if (f.size > 15 * 1024 * 1024) { fileIn.value = ''; return UI.toast('File exceeds 15 MB.', 'error'); } this.file = f; el.querySelector('#dzLabel').textContent = f.name; dz.classList.add('has'); syncEst(); };
    fileIn.onchange = () => { setFile(fileIn.files[0]); fileIn.value = ''; };
    if (camIn) camIn.onchange = () => { setFile(camIn.files[0]); camIn.value = ''; };
    ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', e => setFile(e.dataTransfer.files[0]));
    root.ondragover = e => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); root.classList.add('page-drop'); } };
    root.ondragleave = e => { if (e.target === root || !root.contains(e.relatedTarget)) root.classList.remove('page-drop'); };
    root.ondrop = e => { if (!e.dataTransfer?.files?.length) return; e.preventDefault(); root.classList.remove('page-drop'); pickMode('file'); setFile(e.dataTransfer.files[0]); };

    // Clipboard image/screenshot paste support while Creator is open (Desktop Ctrl+V / ⌘V & Mobile paste)
    this.unbindPaste();
    this._pasteHandler = e => {
      if (!this.open || !el.isConnected) return;
      const cd = e.clipboardData;
      if (!cd) return;
      let imgFile = null;
      if (cd.items) {
        for (const it of cd.items) {
          if (it.kind === 'file' && /^image\//i.test(it.type)) {
            imgFile = it.getAsFile();
            break;
          }
        }
      }
      if (!imgFile && cd.files?.length) {
        for (const f of cd.files) {
          if (/^image\//i.test(f.type)) { imgFile = f; break; }
        }
      }
      if (!imgFile) return;
      e.preventDefault();
      let namedFile = imgFile;
      if (!imgFile.name || /^image\.(png|jpe?g|webp)$/i.test(imgFile.name)) {
        const ext = (imgFile.type.split('/')[1] || 'png').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'png';
        try { namedFile = new File([imgFile], `pasted-notes.${ext}`, { type: imgFile.type || 'image/png' }); } catch { }
      }
      pickMode('file');
      setFile(namedFile);
      SFX.good();
      UI.toast('Image attached to File Drop.', 'success', 2400);
    };
    if (typeof document !== 'undefined') document.addEventListener('paste', this._pasteHandler);

    el.querySelector('#makePack').onclick = () => this.make(el);
    window.StudyJobs?.syncView();
  },
  async make(el) {
    if (window.StudyJobs?.isRunning()) return UI.toast('A study pack is already generating in the background!', 'info');
    const s = Store.s, btn = el.querySelector('#makePack'), status = el.querySelector('#makeStatus');
    const lockedId = btn.dataset.folder || '';
    const hint = (el.querySelector('#srcHint')?.value || '').trim();
    let body;
    if (this.tab === 'youtube') {
      const ytIn = el.querySelector('#ytUrl');
      const url = ytIn.value.trim();
      if (!url) { window.FX?.shake?.(ytIn); return UI.toast('Paste a YouTube link first.', 'error'); }
      body = { kind: 'youtube', url };
    } else if (this.tab === 'file') {
      if (!this.file) { window.FX?.shake?.(el.querySelector('#dropzone')); return UI.toast('Choose a file first.', 'error'); }
      body = { kind: 'file', name: this.file.name, mime: this.file.type, data: null };
    } else {
      const txtIn = el.querySelector('#srcText');
      const text = txtIn.value.trim();
      if (text.length < 20) { window.FX?.shake?.(txtIn); return UI.toast('Paste a bit more text.', 'error'); }
      body = { kind: 'text', text };
    }

    // Instant <50ms feedback via button morph + shimmer skeleton before FileReader / network
    UI.btnMorph?.(btn, 'loading', 'Starting…');
    if (status && typeof UI?.skeleton === 'function') {
      status.innerHTML = `<div class="gen-card" style="padding:14px 16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--sep)">${UI.skeleton('rows', 2)}</div>`;
    }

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
    try {
      if (body.kind === 'file') {
        body.data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(new Error('Could not read file.')); r.readAsDataURL(this.file); });
      }
      await window.StudyJobs.start(body, { folderId: folder?.id || '', folderName: folder?.name || '', sourceMeta: src, sourceSample, label: hint || src.label, est: this.estRange() });
      this.file = null; const fi = el.querySelector('#fileIn'); if (fi) fi.value = '';
    } catch (e) {
      UI.btnMorph?.(btn, 'idle');
      window.FX?.shake?.(btn);
      const fallback = body.kind === 'text' && parseLines(body.text).length >= 3;
      status.innerHTML = `<div class="err-box">${U.esc(e.message)}${fallback ? '<br><button class="btn btn-sm btn-secondary" id="localMake" style="margin-top:8px">Build from “term – definition” lines instead</button>' : ''}</div>`;
      status.querySelector('#localMake')?.addEventListener('click', () => this.save({ title: hint || 'Notes Pack', summary: '', keyPoints: [], cards: parseLines(body.text), questions: [], subject: folder?.name || '' }, folder, src, sourceSample));
    }
  },
  save(pack, folder, source, sourceText = '') {
    const s = Store.s;
    if (!folder) folder = autoMatchFolder(pack, sourceText || source?.label || '');
    const id = U.uid();
    const p = {
      id, folderId: folder.id, title: pack.title || 'Study Pack',
      summary: pack.summary || '', keyPoints: pack.keyPoints || [],
      conceptMap: pack.conceptMap || null,
      source, created: Date.now(), updatedAt: Date.now(),
      cards: sanitizeSavedCards(pack.cards || [], id),
      questions: sanitizeSavedQuestions(pack.questions || []),
    };
    s.packs.push(p); s.game.stats.packs++; Game.markActive(); awardStudyXP(20); SFX.ring(); window.FX?.confetti?.({ count: 44 }); window.LiquidGlass?.sparkle?.(); Store.saveNow();
    UI.toast(`Saved “${U.esc(p.title)}” in ${U.esc(folder.name)} (+20 XP)!`, 'success');
    if (window.App?.navigate) App.navigate(`#/study/pack/${p.id}`); else location.hash = `#/study/pack/${p.id}`;
  },
};

/* ================================ STUDY VIEWS ================================ */
let _matchTimer = null;
Views.study = {
  Creator,
  autoMatchFolder,
  renderVisual,
  normalizeTier,
  folderFilter: 'all',
  cleanup() {
    keys(null);
    Creator.unbindPaste();
    if (this._conceptCleanup) { try { this._conceptCleanup(); } catch { } this._conceptCleanup = null; }
    if (_matchTimer) { clearInterval(_matchTimer); _matchTimer = null; }
    Creator.open = false;
    Creator.mode = null;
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
    const searchIn = root.querySelector('#folderPackSearch');
    if (searchIn) {
      let fDeb = null;
      searchIn.oninput = () => {
        clearTimeout(fDeb);
        fDeb = setTimeout(() => {
          const q = searchIn.value.trim().toLowerCase();
          let shown = 0;
          root.querySelectorAll('.pack-row-wrap').forEach(row => {
            const hit = !q || (row.dataset.title || '').includes(q);
            row.hidden = !hit;
            if (hit) shown++;
          });
          const empty = root.querySelector('#folderSearchEmpty');
          if (empty) empty.hidden = shown > 0;
        }, 160);
      };
    }
    UI.delegate(root, { click: {
      studyFilter: t => { SFX.tap(); this.folderFilter = t.dataset.f || 'all'; App.refresh(); },
      newFolder: async () => {
        const name = await UI.prompt({ title: 'New Subject Folder', placeholder: 'e.g. AP Biology, Band, Debate', confirmText: 'Create Folder' });
        if (!name) return;
        Store.s.folders.push({ id: U.uid(), key: 'custom-' + U.uid(), name, color: App.COLORS[Store.s.folders.length % App.COLORS.length], updatedAt: Date.now() });
        SFX.good(); Store.saveNow(); App.refresh();
      },
      renameFolder: async t => {
        const id = t.dataset.id;
        const f = folderById(id); if (!f) return;
        const name = await UI.prompt({ title: 'Rename Folder', value: f.name, confirmText: 'Save Name' });
        const cur = folderById(id);
        if (name && cur) { cur.name = name; cur.updatedAt = Date.now(); SFX.tap(); Store.saveNow(); App.refresh(); }
      },
      delFolder: async t => {
        const f = folderById(t.dataset.id); if (!f) return;
        const n = packsIn(f.id).length;
        const ok = await UI.confirm({ title: `Delete “${f.name}”?`, message: n ? `This also removes its ${n} study pack${n === 1 ? '' : 's'}.` : 'This empty folder will be removed.', confirmText: 'Delete Folder', danger: true, holdConfirm: n > 0 });
        if (ok) {
          for (const pk of packsIn(f.id)) Store.markDeleted('packs', pk.id);
          Store.markDeleted('folders', f.id);
          Store.s.packs = Store.s.packs.filter(x => x.folderId !== f.id); Store.s.folders = Store.s.folders.filter(x => x.id !== f.id);
          SFX.tap(); Store.saveNow(); if (window.App?.navigate) App.navigate('#/study'); else location.hash = '#/study';
        }
      },
      renamePack: async t => {
        const id = t.dataset.id;
        const pk = packById(id); if (!pk) return;
        const name = await UI.prompt({ title: 'Rename Study Pack', value: pk.title, confirmText: 'Save Name' });
        const cur = packById(id);
        if (name && cur) {
          cur.title = name;
          cur.updatedAt = Date.now();
          SFX.good();
          Store.saveNow();
          UI.toast(`Renamed to “${U.esc(name)}”.`, 'success', 2200);
          App.refresh();
        }
      },
      movePack: t => {
        const pk = packById(t.dataset.id); if (!pk) return;
        const folders = Store.s.folders || [];
        const m = UI.modal(`<h2>Move Study Pack</h2>
          <p class="muted small">Choose a folder for <b>${U.esc(pk.title)}</b></p>
          <div class="inset-list" style="margin:12px 0">
            ${folders.map(fl => `<button type="button" class="list-row" data-mv-folder="${fl.id}" style="width:100%;text-align:left;cursor:pointer">
              <span class="folder-badge" style="color:${fl.color}">${Ico.folder()}</span>
              <div class="grow"><b class="block ellipsis">${U.esc(fl.name)}</b><small class="muted">${packsIn(fl.id).length} pack${packsIn(fl.id).length === 1 ? '' : 's'}</small></div>
              ${fl.id === pk.folderId ? '<span class="tag tag-blue">Current</span>' : Ico.chev()}
            </button>`).join('')}
          </div>
          <button type="button" class="btn btn-secondary btn-block" data-close>Cancel</button>`);
        m.querySelectorAll('[data-mv-folder]').forEach(btn => {
          btn.onclick = () => {
            const curPk = packById(t.dataset.id); if (!curPk) { UI.close(); return; }
            const destId = btn.dataset.mvFolder;
            if (destId === curPk.folderId) { UI.close(); return; }
            const dest = folderById(destId);
            curPk.folderId = destId;
            curPk.updatedAt = Date.now();
            SFX.good();
            Store.saveNow();
            UI.close();
            UI.toast(`Moved to ${U.esc(dest?.name || 'folder')}.`, 'success', 2400);
            App.refresh();
          };
        });
      },
      delPackRow: async t => {
        const pk = packById(t.dataset.id); if (!pk) return;
        const ok = await UI.confirm({
          title: `Delete “${pk.title}”?`,
          message: `This removes the study pack and all ${(pk.cards || []).length} flashcards from your account.`,
          confirmText: 'Delete Pack',
          danger: true,
        });
        if (ok) {
          Store.markDeleted('packs', pk.id);
          Store.s.packs = Store.s.packs.filter(x => x.id !== pk.id);
          SFX.tap();
          Store.saveNow();
          UI.toast(`Deleted “${U.esc(pk.title)}”.`, 'success', 2400);
          App.refresh();
        }
      },
    } });
  },
  hub() {
    const s = Store.s;
    const recent = [...s.packs].sort((a, b) => (b.lastStudied || b.created) - (a.lastStudied || a.created)).slice(0, 5);
    const nonEmptyCount = s.folders.filter(f => packsIn(f.id).length > 0).length;
    const showFilter = nonEmptyCount >= 2 && nonEmptyCount < s.folders.length;
    const shownFolders = (showFilter && this.folderFilter === 'active')
      ? s.folders.filter(f => packsIn(f.id).length > 0)
      : s.folders;

    return `
    ${Creator.html()}

    <div class="section-hdr study-subj-hdr ${showFilter ? 'has-filter' : ''}">
      <h3>Subjects</h3>
      ${showFilter ? `<div class="segmented sm study-subj-seg" role="tablist" aria-label="Filter subject folders">
        <button type="button" role="tab" aria-selected="${this.folderFilter === 'all'}" data-a="studyFilter" data-f="all" class="${this.folderFilter === 'all' ? 'active' : ''}">All</button>
        <button type="button" role="tab" aria-selected="${this.folderFilter === 'active'}" data-a="studyFilter" data-f="active" class="${this.folderFilter === 'active' ? 'active' : ''}">With Packs</button>
      </div>` : ''}
      <button class="text-link study-add-folder" data-a="newFolder">+ Folder</button>
    </div>
    <div class="folder-grid">${shownFolders.map(f => {
      const ps = packsIn(f.id), packCount = ps.length;
      return `<a class="folder-card card" href="#/study/folder/${f.id}">
        <div class="folder-card-top">
          <span class="folder-badge" style="color:${f.color}">${Ico.folder()}</span>
          <h3 class="grow">${U.esc(f.name)}</h3>
          <span class="folder-pack-count ${packCount > 0 ? 'has-packs' : ''}" aria-label="${packCount} study pack${packCount === 1 ? '' : 's'}">${packCount}</span>
        </div>
      </a>`;
    }).join('')}</div>
    ${recent.length ? `<div class="card"><div class="card-head"><h3>Recent Packs</h3><span class="muted small">${s.packs.length} total</span></div><div class="inset-list">${recent.map(p => packRow(p)).join('')}</div></div>` : ''}`;
  },
  folderView(id) {
    const f = folderById(id); if (!f) return UI.empty('', 'Folder not found', '', '<a class="btn btn-primary" href="#/study">Back</a>');
    const ps = packsIn(f.id), st = SRS.stats(ps.flatMap(x => x.cards || [])), cls = App.folderClasses(f).map(U.cleanClassName);
    const metaLine = `${cls.length ? U.esc(cls.join(' · ')) : 'Custom folder'} · ${ps.length} pack${ps.length === 1 ? '' : 's'} · ${st.total} cards${st.total ? ` · ${st.pct}% mastered` : ''}`;
    return `<a class="back-link" href="#/study">${Ico.back()} Study</a>
    <div class="card folder-banner hero-living hero-flare">
      <div class="folder-hero-top">
        <div class="folder-hero-title">
          <span class="folder-badge" style="color:${f.color}">${Ico.folder()}</span>
          <h2>${U.esc(f.name)}</h2>
        </div>
        <p class="folder-hero-meta muted small">${metaLine}</p>
        ${st.total ? `<div class="folder-hero-bar">${UI.bar(st.pct, f.color)}</div>` : ''}
      </div>
      <div class="folder-hero-actions btn-row">
        ${st.total ? `<a class="btn btn-primary btn-sm" href="#/study/smart/f:${f.id}">${Ico.wand()} Smart Study</a>` : ''}
        <button type="button" class="btn btn-secondary btn-sm" data-a="renameFolder" data-id="${f.id}">Rename</button>
        <button type="button" class="btn btn-danger btn-sm" data-a="delFolder" data-id="${f.id}">Delete</button>
      </div>
    </div>
    ${ps.length ? `<div class="card">
      <div class="card-head folder-packs-head">
        <h3>Study Packs <span class="muted small" style="font-weight:500">(${ps.length})</span></h3>
        ${ps.length >= 2 ? `<input id="folderPackSearch" class="folder-pack-search" type="search" placeholder="Filter packs…" aria-label="Filter packs in ${U.esc(f.name)}"/>` : ''}
      </div>
      <div class="inset-list">${ps.map(p => packRow(p, { manage: true, hideFolderName: true })).join('')}</div>
      <p id="folderSearchEmpty" class="muted small center" style="padding:14px 0 4px" hidden>No packs match that filter.</p>
    </div>` : `<div class="card">${UI.empty('', `No ${U.esc(f.name)} packs yet`, 'Create a study pack from the Study tab and DeetWiz will sort it right here automatically.', `<a class="btn btn-primary" href="#/study">${Ico.wand()} Create Study Pack</a>`)}</div>`}`;
  },
  packView(id) {
    const p = packById(id); if (!p) return UI.empty('', 'Pack not found', '', '<a class="btn btn-primary" href="#/study">Back</a>');
    const f = folderById(p.folderId), st = SRS.stats(p.cards || []);
    const cCounts = tierCounts(p.cards || []);
    const qCounts = tierCounts(p.questions || []);
    const visCount = (p.cards || []).filter(c => c.visual).length + (p.questions || []).filter(q => q.visual).length;
    const safeSrcUrl = p.source?.url ? U.safeHref(p.source.url) : '';
    return `<a class="back-link" href="#/study/folder/${p.folderId}">${Ico.back()} ${f ? U.esc(f.name) : 'Study'}</a>
    <div class="card pack-banner hero-living hero-flare">
      ${UI.ring(st.pct, 92, 8, 'var(--accent-2)', `<b>${st.pct}%</b><small>Mastery</small>`)}
      <div class="grow" style="min-width:0">
        <input class="title-in" value="${U.esc(p.title)}" data-a="rename" aria-label="Pack name"/>
        <p class="muted small">${st.total} cards · ${qCounts.all} quiz${safeSrcUrl ? ` · <a class="text-link" href="${U.esc(safeSrcUrl)}" target="_blank" rel="noopener">Source ${Ico.ext()}</a>` : ''}</p>
        <div class="mode-row">
          <a class="btn btn-primary" href="#/study/smart/${p.id}">${Ico.wand()} Smart Study</a>
          <a class="btn btn-secondary" href="#/study/cards/${p.id}">Cards</a>
          <a class="btn btn-secondary" href="#/study/quiz/${p.id}">Quiz</a>
          <a class="btn btn-secondary" href="#/study/match/${p.id}">Match</a>
        </div>
      </div>
    </div>
    ${renderConceptDiagram(p)}
    ${p.summary || p.keyPoints?.length ? `<div class="card"><h3>Summary</h3>${p.summary ? `<p>${fmt(p.summary)}</p>` : ''}${p.keyPoints?.length ? `<h4>Key Points</h4><ul class="bullet-list">${p.keyPoints.map(k => `<li>${fmt(k)}</li>`).join('')}</ul>` : ''}</div>` : ''}
    <details class="card" id="cardsDetails"><summary class="row-between"><b>Cards (${p.cards.length})</b><span class="muted small">Edit or add</span></summary>
      <div class="row-between" style="gap:10px;flex-wrap:wrap;margin:12px 0 10px">
        <div class="row" style="gap:6px;flex-wrap:wrap" id="packTierFilters">
          <button type="button" class="btn btn-sm btn-primary" data-ptier="all">All (${cCounts.all})</button>
          <button type="button" class="btn btn-sm btn-secondary" data-ptier="easy">Easy (${cCounts.easy})</button>
          <button type="button" class="btn btn-sm btn-secondary" data-ptier="medium">Med (${cCounts.medium})</button>
          <button type="button" class="btn btn-sm btn-secondary" data-ptier="hard">Hard (${cCounts.hard})</button>
        </div>
        <input id="packCardSearch" placeholder="Search cards…" style="max-width:210px;padding:6px 10px" aria-label="Search cards"/>
      </div>
      <form class="add-card" data-a="addCard"><textarea name="front" placeholder="Term or question" aria-label="Term or question" rows="2" required></textarea><textarea name="back" placeholder="Answer or definition" aria-label="Answer or definition" rows="2" required></textarea><button class="btn btn-primary">Add</button></form>
      <div class="card-list" id="packCardList"></div>
      <div id="packCardMore" class="center" style="margin-top:10px"></div>
    </details>
    <details class="card fold-card"><summary class="row-between"><b>Pack Options</b><span class="muted small">Folder · Reset · Delete</span></summary>
      <div class="row gap wrap-row" style="margin-top:12px">
        <label class="inline-lbl">Folder<select data-a="move">${Store.s.folders.map(x => `<option value="${x.id}" ${x.id === p.folderId ? 'selected' : ''}>${U.esc(x.name)}</option>`).join('')}</select></label>
        <label class="switch"><input type="checkbox" data-a="reverse" ${p.reverse ? 'checked' : ''}/><span></span> Answer with term</label>
        <span class="grow"></span><button class="btn btn-sm btn-secondary" data-a="resetP">Reset</button><button class="btn btn-sm btn-danger" data-a="delPack">Delete</button>
      </div>
    </details>`;
  },
  bindPack(root, id) {
    const getP = () => packById(id);
    if (!getP()) return;
    const save = () => { const p = getP(); if (!p) return; p.updatedAt = Date.now(); Store.saveNow(); App.refresh(); };
    let tierFilter = 'all', searchQ = '', limit = 12;
    const listHost = root.querySelector('#packCardList');
    const moreHost = root.querySelector('#packCardMore');

    const renderCardsList = () => {
      const p = getP();
      if (!listHost || !p) return;
      const total = p.cards.length;
      const annotated = p.cards.map((c, idx) => ({ c, tier: resolveItemTier(c, idx, total) }));
      const q = searchQ.trim().toLowerCase();
      const filtered = annotated.filter(({ c, tier }) => {
        if (tierFilter !== 'all' && tier !== tierFilter) return false;
        if (q && !`${c.front} ${c.back}`.toLowerCase().includes(q)) return false;
        return true;
      });
      const shown = filtered.slice(0, limit);
      listHost.innerHTML = shown.length ? shown.map(({ c, tier }) => `<div class="card-ed" style="align-items:start">
        <div style="display:flex;flex-direction:column;gap:4px">
          <div class="row" style="gap:6px">${tierBadge(tier, true)}${c.visual ? '<span class="tag tag-blue">◇ Visual</span>' : ''}</div>
          <textarea data-a="edit" data-k="front" data-id="${c.id}" aria-label="Card front" rows="1">${U.esc(c.front)}</textarea>
        </div>
        <textarea data-a="edit" data-k="back" data-id="${c.id}" aria-label="Card back" rows="2">${U.esc(c.back)}</textarea>
        <button class="icon-btn sm" data-a="delCard" data-id="${c.id}" aria-label="Delete card">${Ico.trash()}</button>
      </div>`).join('') : '<p class="muted small center" style="padding:14px">No cards match that filter.</p>';
      if (moreHost) {
        const rem = filtered.length - shown.length;
        moreHost.innerHTML = rem > 0 ? `<button type="button" class="btn btn-sm btn-secondary" id="showMoreCards">Show ${Math.min(18, rem)} more (${rem} remaining)</button>` : '';
        moreHost.querySelector('#showMoreCards')?.addEventListener('click', () => { limit += 18; renderCardsList(); });
      }
    };
    renderCardsList();

    const svgWrap = root.querySelector('.concept-svg-wrap');
    const mobTree = root.querySelector('.concept-tree-mob');
    if (svgWrap && mobTree && typeof matchMedia === 'function') {
      const mql = matchMedia('(max-width: 519px)');
      const syncConcept = () => {
        svgWrap.hidden = mql.matches;
        mobTree.hidden = !mql.matches;
      };
      syncConcept();
      if (mql.addEventListener) mql.addEventListener('change', syncConcept);
      else if (mql.addListener) mql.addListener(syncConcept);
      this._conceptCleanup = () => {
        if (mql.removeEventListener) mql.removeEventListener('change', syncConcept);
        else if (mql.removeListener) mql.removeListener(syncConcept);
      };
    }

    const syncPackCardCounts = () => {
      const p = getP(); if (!p) return;
      const sumB = root.querySelector('#cardsDetails > summary b');
      if (sumB) sumB.textContent = `Cards (${p.cards.length})`;
      const cc = tierCounts(p.cards || []);
      const labels = { all: `All (${cc.all})`, easy: `Easy (${cc.easy})`, medium: `Med (${cc.medium})`, hard: `Hard (${cc.hard})` };
      root.querySelectorAll('[data-ptier]').forEach(b => {
        if (labels[b.dataset.ptier]) b.textContent = labels[b.dataset.ptier];
      });
    };

    root.querySelectorAll('[data-ptier]').forEach(b => b.onclick = () => {
      SFX.tap();
      tierFilter = b.dataset.ptier;
      limit = 12;
      root.querySelectorAll('[data-ptier]').forEach(x => {
        x.classList.toggle('btn-primary', x === b);
        x.classList.toggle('btn-secondary', x !== b);
      });
      renderCardsList();
    });
    const cardSearchIn = root.querySelector('#packCardSearch');
    if (cardSearchIn) {
      let cDeb = null;
      cardSearchIn.addEventListener('input', e => {
        clearTimeout(cDeb);
        const val = e.target.value;
        cDeb = setTimeout(() => { searchQ = val; limit = 12; renderCardsList(); }, 160);
      });
    }

    UI.delegate(root, {
      click: {
        delCard: t => {
          const p = getP(); if (!p) return;
          const cardId = t.dataset.id;
          const idx = p.cards.findIndex(c => c.id === cardId);
          if (idx < 0) return;
          const removed = p.cards[idx];
          const prevDeletedAt = p.deletedCardIds?.[cardId];
          const delTs = Date.now();
          p.cards.splice(idx, 1);
          if (cardId) {
            p.deletedCardIds = p.deletedCardIds && typeof p.deletedCardIds === 'object' ? p.deletedCardIds : {};
            p.deletedCardIds[cardId] = delTs;
          }
          p.updatedAt = delTs;
          SFX.tap();
          Store.saveNow();
          syncPackCardCounts();
          renderCardsList();
          UI.toast('Card removed', 'ok', {
            undo: () => {
              const cur = getP(); if (!cur) return;
              const undoTs = Math.max(Date.now(), delTs + 1);
              removed.updatedAt = undoTs;
              if (!cur.cards.some(c => c.id === removed.id)) {
                cur.cards.splice(Math.min(idx, cur.cards.length), 0, removed);
              }
              if (cardId && cur.deletedCardIds) {
                if (prevDeletedAt != null && Number(prevDeletedAt) < undoTs) cur.deletedCardIds[cardId] = prevDeletedAt;
                else delete cur.deletedCardIds[cardId];
              }
              cur.updatedAt = undoTs;
              SFX.good();
              Store.saveNow();
              syncPackCardCounts();
              renderCardsList();
            },
          });
        },
        delPack: async () => {
          const p = getP(); if (!p) return;
          const ok = await UI.confirm({ title: `Delete “${p.title}”?`, message: 'This study pack and its flashcards will be removed.', confirmText: 'Delete Pack', danger: true });
          if (ok) { Store.markDeleted('packs', p.id); Store.s.packs = Store.s.packs.filter(x => x.id !== p.id); SFX.tap(); Store.saveNow(); if (window.App?.navigate) App.navigate(`#/study/folder/${p.folderId}`); else location.hash = `#/study/folder/${p.folderId}`; }
        },
        resetP: async () => {
          const p = getP(); if (!p) return;
          const ok = await UI.confirm({ title: 'Reset Study Progress?', message: 'All card intervals in this pack will restart from scratch.', confirmText: 'Reset Progress', danger: true, holdConfirm: true });
          if (ok) {
            const cur = getP(); if (!cur) return;
            const now = Date.now();
            cur.cards.forEach(c => { delete c.srs; c.updatedAt = now; });
            cur.srsResetAt = now;
            cur.updatedAt = now;
            SFX.tap();
            Store.saveNow();
            App.refresh();
          }
        },
      },
      change: {
        rename: t => { const p = getP(); if (!p) return; p.title = t.value.trim() || p.title; p.updatedAt = Date.now(); Store.saveNow(); },
        move: t => { const p = getP(); if (!p) return; p.folderId = t.value; UI.toast('Moved.', 'success'); save(); },
        reverse: t => { const p = getP(); if (!p) return; p.reverse = t.checked; p.updatedAt = Date.now(); Store.saveNow(); },
        edit: t => { const p = getP(); if (!p) return; const c = p.cards.find(x => x.id === t.dataset.id); if (c) { const now = Date.now(); c[t.dataset.k] = t.value; c.updatedAt = now; p.updatedAt = now; Store.save(); } },
      },
      submit: { addCard: f => { const p = getP(); if (!p) return; const v = Object.fromEntries(new FormData(f)); const now = Date.now(); p.cards.push({ id: U.uid(), front: v.front.trim(), back: v.back.trim(), tier: tierFilter !== 'all' ? tierFilter : 'medium', visual: null, updatedAt: now }); p.updatedAt = now; Store.saveNow(); App.refresh(); } },
    });
  },
};
function packRow(p, opts = {}) {
  const st = SRS.stats(p.cards || []), f = folderById(p.folderId);
  const qLen = (p.questions || []).length;
  const statusTag = st.due ? `<span class="tag tag-warn">${st.due} due</span>` : st.new ? `<span class="tag tag-blue">${st.new} new</span>` : '<span class="tag tag-good">Mastered</span>';
  const sub = !opts.manage
    ? `${!opts.hideFolderName && f ? `${U.esc(f.name)} · ` : ''}${st.total} cards${st.pct ? ` · ${st.pct}%` : ''}`
    : `${!opts.hideFolderName && f ? `${U.esc(f.name)} · ` : ''}${st.total} cards${qLen ? ` · ${qLen} Qs` : ''} · ${st.pct}% mastered`;
  if (!opts.manage) {
    return `<a class="list-row" href="#/study/pack/${p.id}"><span class="dot" style="background:${f?.color || 'var(--accent)'}"></span><div class="grow"><b class="ellipsis block">${U.esc(p.title)}</b><small class="muted ellipsis block">${sub}</small></div>${statusTag}${Ico.chev()}</a>`;
  }
  const canMove = (Store.s.folders || []).length > 1;
  return `<div class="list-row pack-row-wrap" data-title="${U.esc(String(p.title || '').toLowerCase())}">
    <a class="pack-row-head" href="#/study/pack/${p.id}">
      <span class="dot" style="background:${f?.color || 'var(--accent)'}"></span>
      <b class="pack-row-title grow">${U.esc(p.title)}</b>
      ${statusTag}
    </a>
    <div class="pack-row-foot">
      <a class="pack-row-sub muted small grow ellipsis" href="#/study/pack/${p.id}">${sub}</a>
      <div class="pack-row-actions">
        <button type="button" class="icon-btn sm" data-a="renamePack" data-id="${p.id}" title="Rename pack" aria-label="Rename ${U.esc(p.title)}">${Ico.pen ? Ico.pen() : Ico.note()}</button>
        ${canMove ? `<button type="button" class="icon-btn sm" data-a="movePack" data-id="${p.id}" title="Move to another folder" aria-label="Move ${U.esc(p.title)} to another folder">${Ico.folder()}</button>` : ''}
        <button type="button" class="icon-btn sm pack-del-btn" data-a="delPackRow" data-id="${p.id}" title="Delete pack" aria-label="Delete ${U.esc(p.title)}">${Ico.trash()}</button>
      </div>
    </div>
  </div>`;
}

/* ---------- Keyboard Helper & Smart Hint Generator ---------- */
let _keyHandler = null;
function keys(fn) {
  if (_keyHandler) removeEventListener('keydown', _keyHandler);
  _keyHandler = fn ? e => {
    if (!document.getElementById('session')) return keys(null);
    if ((e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') && e.key !== 'Enter') return;
    if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
    if (document.getElementById('modal')) return;
    fn(e);
  } : null;
  if (_keyHandler) addEventListener('keydown', _keyHandler);
}
function smartHintFor(item) {
  if (item.hint && String(item.hint).trim()) return String(item.hint).trim();
  if (item.kind === 'question') {
    const q = item.q;
    const src = readSourceQuote(q);
    if (src) return `Think about this clue from your notes: “${svgTrunc(src, 110)}”`;
    const ans = String(q.choices?.[q.answer] || '').trim();
    const firstWord = ans.split(/\s+/)[0] || '';
    return firstWord.length >= 2 ? `Starts with “${firstWord}…” — check what your source says directly.` : 'Eliminate the choices that contradict your source notes.';
  }
  const ans = String(item.answerText || '').trim();
  const words = ans.split(/\s+/).filter(Boolean);
  if (words.length >= 3) return `Starts with “${words.slice(0, 2).join(' ')}…” (${words.length} words)`;
  if (ans.length >= 3) return `Starts with “${ans.slice(0, 2)}…” (${ans.length} letters)`;
  return 'Think back to the core term in your notes.';
}

/* ---------- Thea-Style 3-Stage Progressive Mastery Ladder (Smart Study) ---------- */
const Smart = {
  start(el, scope) {
    const packs = packsForScope(scope);
    const allCards = cardsFor(scope);
    const rev = c => packById(c._pack)?.reverse;
    const askCard = c => rev(c) ? c.back : c.front;
    const ansCard = c => rev(c) ? c.front : c.back;

    // Collect progressive questions across scope packs (auto-assigns Easy/Medium/Hard thirds for older packs!)
    const allQs = [];
    for (const pk of packs) {
      const pqs = pk.questions || [];
      pqs.forEach((q, idx) => {
        if (!q || !q.q || !Array.isArray(q.choices) || q.choices.length < 2) return;
        allQs.push({
          id: `${pk.id}_q${idx}`,
          kind: 'question',
          packId: pk.id,
          tier: resolveItemTier(q, idx, pqs.length),
          q,
          hint: q.hint || '',
          visual: q.visual || null,
          retry: false,
        });
      });
    }

    // Collect cards with progressive tiers (prefer due/learning/new first within each tier)
    const now = Date.now();
    const cardItems = [];
    for (const pk of packs) {
      const pcs = pk.cards || [];
      pcs.forEach((c, idx) => {
        Object.defineProperty(c, '_pack', { value: pk.id, enumerable: false, configurable: true });
        cardItems.push({
          id: c.id || `${pk.id}_c${idx}`,
          kind: 'card',
          packId: pk.id,
          tier: resolveItemTier(c, idx, pcs.length),
          card: c,
          promptText: askCard(c),
          answerText: ansCard(c),
          hint: c.hint || '',
          visual: c.visual || null,
          priority: SRS.isDue(c, now) ? 0 : SRS.isLearning(c) ? 1 : SRS.isNew(c) ? 2 : 3,
          retry: false,
        });
      });
    }

    if (!allQs.length && !cardItems.length) {
      el.innerHTML = `<div class="card center session-card">${UI.empty('', 'Nothing to study yet', 'Create your first study pack and we’ll build a 3-stage mastery ladder for you!', '<a class="btn btn-primary" href="#/study">Create Study Pack</a>')}</div>`;
      return;
    }

    // Populate the 3 progressive stages (Level 1 Warm-Up -> Level 2 Level Up -> Level 3 Boss Mastery)
    const stageQueues = { easy: [], medium: [], hard: [] };
    for (const tier of TIER_ORDER) {
      const qsForTier = U.shuffle(allQs.filter(x => x.tier === tier)).slice(0, 7);
      const csForTier = cardItems
        .filter(x => x.tier === tier)
        .sort((a, b) => a.priority - b.priority || Math.random() - 0.5);
      stageQueues[tier].push(...qsForTier);
      // Supplement with cards if a tier has fewer than 4 questions (or card-only packs!)
      const needCards = qsForTier.length === 0 ? Math.min(7, csForTier.length) : Math.max(0, 4 - qsForTier.length);
      if (needCards > 0) stageQueues[tier].push(...csForTier.slice(0, needCards));
    }

    const activeStages = TIER_ORDER.filter(t => stageQueues[t].length > 0).map(t => ({
      ...TIER_META[t],
      initialCount: stageQueues[t].length,
      queue: [...stageQueues[t]],
      mastered: 0,
      attempts: 0,
      firstTryRight: 0,
    }));

    const totalTarget = activeStages.reduce((a, s) => a + s.initialCount, 0);
    const st = {
      stages: activeStages,
      stageIdx: 0,
      unlockedIdx: 0,
      masteredTotal: 0,
      answers: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      xp: 0,
    };
    const touched = new Set();

    const renderHud = () => {
      const curStage = st.stages[st.stageIdx];
      const masteryPct = totalTarget ? Math.round((st.masteredTotal / totalTarget) * 100) : 0;
      return `<div class="card" style="padding:14px 16px;display:flex;flex-direction:column;gap:12px">
        <div class="row-between" style="gap:10px;flex-wrap:wrap">
          <div class="row" style="align-items:baseline;gap:10px">
            <b class="big-num-sm" style="line-height:1">${masteryPct}%</b>
            <small class="muted">Mastered (${st.masteredTotal}/${totalTarget})</small>
          </div>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            ${st.streak >= 2 ? `<span class="combo-pill" id="smartCombo">🔥 ${st.streak} in a row</span>` : ''}
            <span class="xp-pill" id="smartXp">+${st.xp} XP</span>
          </div>
        </div>
        ${UI.bar(masteryPct, 'var(--accent)')}
        <div class="ladder-steps" role="list" aria-label="Progressive Mastery Ladder">
          ${st.stages.map((sg, idx) => {
            const isDone = idx < st.stageIdx || sg.mastered >= sg.initialCount;
            const isActive = idx === st.stageIdx;
            const isLocked = idx > st.unlockedIdx;
            const stateCls = isDone ? 'done' : isActive ? 'active' : 'locked';
            return `<div class="ladder-step ${stateCls} ${sg.cls}" role="listitem">
              <span class="ls-badge" style="font-weight:700">${isDone ? '✓' : isLocked ? '🔒' : sg.level}</span>
              <div style="min-width:0"><b class="block ellipsis" style="font-size:12.5px">Lv ${sg.level} · ${sg.name}</b><small class="muted block" style="font-size:11px">${sg.label} · ${sg.mastered}/${sg.initialCount}</small></div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    };

    const recordAttempt = (stage, item, ok, popTarget = null) => {
      st.answers++;
      stage.attempts++;
      touched.add(item.packId);
      if (item.card) {
        Store.s.game.stats.cards++;
        Game.logCard(1);
        SRS.step(item.card, ok);
      } else {
        Game.logCard(1);
      }

      if (ok) {
        st.correct++;
        st.streak++;
        st.bestStreak = Math.max(st.bestStreak, st.streak);
        if (!item.retry) stage.firstTryRight++;
        Store.s.game.stats.correct++;
        stage.mastered++;
        st.masteredTotal++;
        const bonus = st.streak >= 5 ? 10 : st.streak >= 3 ? 5 : 0;
        const gained = awardStudyXP(stage.xp + bonus, popTarget);
        st.xp += gained;
        SFX.good();
        window.LiquidGlass?.sparkle?.(popTarget);
      } else {
        st.streak = 0;
        SFX.bad();
        // Adaptive repetition: re-queue missed item inside the CURRENT stage with a helpful hint!
        item.retry = true;
        const insertAt = Math.min(2, stage.queue.length);
        stage.queue.splice(insertAt, 0, item);
      }
      Store.save();
    };

    const showStageClear = clearedStage => {
      keys(null);
      const nextStage = st.stages[st.stageIdx];
      const stageAcc = clearedStage.attempts ? Math.round((clearedStage.initialCount / clearedStage.attempts) * 100) : 100;
      const bonus = awardStudyXP(25);
      st.xp += bonus;
      SFX.ring();
      window.FX?.confetti?.({ count: 52, spread: 70 });
      window.LiquidGlass?.sparkle?.();
      Store.save();

      el.innerHTML = `${renderHud()}
      <div class="card center session-card hero-flare">
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
          <span class="tag ${clearedStage.cls}">✓ Level ${clearedStage.level} Cleared!</span>
          <span class="xp-pill">+${bonus} XP Bonus</span>
        </div>
        <h2>${clearedStage.name} Complete!</h2>
        <p class="muted" style="max-width:420px;margin:0 auto">You mastered all ${clearedStage.initialCount} ${clearedStage.label.toLowerCase()} challenges (${stageAcc}% efficiency). Ready to unlock <b>Level ${nextStage.level} · ${nextStage.name}</b>?</p>
        <div class="metrics-3">
          <div><b class="good">${clearedStage.initialCount}/${clearedStage.initialCount}</b><small>Mastered</small></div>
          <div><b>${st.bestStreak}</b><small>Best Combo</small></div>
          <div><b class="blue">+${st.xp}</b><small>Session XP</small></div>
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="unlockNext">Unlock Level ${nextStage.level} · ${nextStage.name} (${nextStage.label}) →</button>
      </div>`;
      const goBtn = el.querySelector('#unlockNext');
      goBtn.onclick = () => { SFX.tap(); next(); };
      goBtn.focus({ preventScroll: true });
      keys(e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    };

    const finish = () => {
      keys(null);
      const bossBonus = awardStudyXP(50);
      st.xp += bossBonus;
      const acc = st.answers ? Math.round((st.correct / st.answers) * 100) : 100;
      Store.s.game.stats.sessions++;
      touched.forEach(pid => { const p = packById(pid); if (p) { p.lastStudied = Date.now(); p.updatedAt = Date.now(); } });
      SFX.ring();
      window.FX?.confetti?.({ count: 85, spread: 85 });
      window.LiquidGlass?.sparkle?.();
      Store.saveNow();
      const sStats = getStudyStats();

      el.innerHTML = `<div class="card center session-card hero-flare">
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
          <span class="tag tag-good">🏆 Mastery Ladder Complete</span>
          <span class="xp-pill">+${st.xp} XP Total</span>
          <span class="streak-pill">🔥 ${sStats.streak}d Streak</span>
        </div>
        <b class="big-num" style="margin:6px 0 0">100%</b>
        <h2 style="margin-top:2px">Boss Mastery Unlocked!</h2>
        <p class="muted small">You cleared every tier from Warm-Up to Boss Mastery. Level ${sStats.level} · ${sStats.xp} XP.</p>
        <div class="metrics-3">
          <div><b>${st.masteredTotal}</b><small>Mastered</small></div>
          <div><b class="${acc >= 80 ? 'good' : 'blue'}">${acc}%</b><small>Accuracy</small></div>
          <div><b>${st.bestStreak}</b><small>Best Combo</small></div>
        </div>
        <div class="btn-row center">
          <a class="btn btn-primary" href="${scopeBack(scope)}">Done</a>
          <button class="btn btn-secondary" id="again">Play Ladder Again</button>
          <a class="btn btn-secondary" href="#/study/match/${scope}">Timed Match</a>
        </div>
      </div>`;
      el.querySelector('#again').onclick = () => this.start(el, scope);
    };

    const appendContinue = (cardEl, ok, hintNote = '') => {
      if (hintNote) {
        cardEl.insertAdjacentHTML('beforeend', `<p class="tiny muted" style="margin:2px 0 0">${U.esc(hintNote)}</p>`);
      }
      const b = document.createElement('button');
      b.className = 'btn btn-primary btn-block';
      b.textContent = ok ? 'Next Challenge →' : 'Got It — Retry Soon';
      b.onclick = next;
      cardEl.append(b);
      b.focus({ preventScroll: true });
      keys(e => { if (e.key === 'Enter') { e.preventDefault(); next(); } });
    };

    const renderMcItem = (stage, item) => {
      let promptTxt, opts, correctIdx, qObj;
      if (item.kind === 'question') {
        const q = item.q;
        promptTxt = q.q;
        opts = q.choices;
        correctIdx = q.answer;
        qObj = q;
      } else {
        const c = item.card;
        const sibs = allCards.filter(x => x._pack === c._pack);
        const src = sibs.length >= 4 ? sibs : allCards;
        const distractors = U.shuffle(src.filter(x => ansCard(x) !== ansCard(c)))
          .filter((x, idx, arr) => arr.findIndex(y => ansCard(y) === ansCard(x)) === idx)
          .slice(0, 3);
        const optCards = U.shuffle([c, ...distractors]);
        promptTxt = item.promptText;
        opts = optCards.map(ansCard);
        correctIdx = optCards.indexOf(c);
        qObj = {
          choices: opts,
          answer: correctIdx,
          explain: `Directly defines “${item.promptText}” from your study source.`,
          wrongReasons: optCards.map((oc, j) => j === correctIdx ? '' : `Actually describes “${askCard(oc)}”, not “${item.promptText}”.`),
          visual: item.visual || null,
        };
      }

      const hintTxt = smartHintFor(item);
      const letters = 'ABCDE';
      el.innerHTML = `${renderHud()}
      <div class="card session-card">
        <div class="row-between" style="gap:8px;flex-wrap:wrap">
          <div class="row gap">${tierBadge(stage.id)}<span class="tag">Level ${stage.level} · ${stage.name}</span>${item.retry ? '<span class="tag tag-warn">↻ Retry</span>' : ''}</div>
          <button type="button" class="btn btn-sm btn-secondary" id="hintBtn">💡 Hint</button>
        </div>
        ${item.retry ? `<div class="explain" id="hintBox"><b>💡 Hint:</b> ${U.esc(hintTxt)}</div>` : `<div class="explain" id="hintBox" hidden><b>💡 Hint:</b> ${U.esc(hintTxt)}</div>`}
        <div class="prompt ${promptTxt.length > 90 ? 'sm' : ''}">${fmt(promptTxt)}</div>
        <div class="mc-grid ${opts.some(o => o.length > 48) ? 'one' : ''}">${opts.map((o, i) => `<button class="mc-opt" data-i="${i}"><span class="mc-k">${letters[i]}</span><span>${fmt(o)}</span></button>`).join('')}</div>
        <button class="btn btn-text dunno">Not sure — show answer</button>
      </div>`;

      const hintBtn = el.querySelector('#hintBtn'), hintBox = el.querySelector('#hintBox');
      if (hintBtn && hintBox) {
        hintBtn.onclick = () => { SFX.tap(); hintBox.hidden = !hintBox.hidden; };
      }

      const pick = (i, btnEl = null) => {
        const ok = i != null && i === correctIdx;
        el.querySelectorAll('.mc-opt').forEach((b, j) => {
          b.disabled = true;
          if (j === correctIdx) b.classList.add('right');
          else if (j === i) b.classList.add('wrong');
        });
        el.querySelector('.dunno')?.remove();
        el.querySelector('#hintBtn')?.remove();
        recordAttempt(stage, item, ok, btnEl);
        // Update top XP/combo live right away!
        const xpEl = el.querySelector('#smartXp');
        if (xpEl) { xpEl.textContent = `+${st.xp} XP`; if (ok) window.FX?.pop?.(xpEl); }
        const cardEl = el.querySelector('.session-card');
        cardEl.insertAdjacentHTML('beforeend', renderAnswerBreakdown(qObj, i));
        appendContinue(cardEl, ok, ok ? '' : 'Queued back into this level with a hint until you nail it!');
      };

      el.querySelectorAll('.mc-opt').forEach(b => b.onclick = () => pick(Number(b.dataset.i), b));
      el.querySelector('.dunno').onclick = () => pick(null);
      keys(e => {
        if (el.querySelector('.mc-opt:disabled')) return;
        const n = Number(e.key);
        const alpha = 'abcd'.indexOf(String(e.key || '').toLowerCase());
        const idx = (n >= 1 && n <= opts.length) ? n - 1 : (alpha >= 0 && alpha < opts.length ? alpha : -1);
        if (idx >= 0) pick(idx, el.querySelector(`.mc-opt[data-i="${idx}"]`));
      });
    };

    const renderRecallItem = (stage, item) => {
      const hintTxt = smartHintFor(item);
      const canSwitchMc = allCards.length >= 4;
      el.innerHTML = `${renderHud()}
      <div class="card session-card">
        <div class="row-between" style="gap:8px;flex-wrap:wrap">
          <div class="row gap">${tierBadge(stage.id)}<span class="tag">Boss Recall</span>${item.retry ? '<span class="tag tag-warn">↻ Retry</span>' : ''}</div>
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-secondary" id="hintBtn">💡 Hint</button>
            ${canSwitchMc ? '<button type="button" class="btn btn-sm btn-secondary" id="toMcBtn">Choices</button>' : ''}
          </div>
        </div>
        <div class="explain" id="hintBox" ${item.retry ? '' : 'hidden'}><b>💡 Hint:</b> ${U.esc(hintTxt)}</div>
        <div class="prompt ${item.promptText.length > 90 ? 'sm' : ''}">${fmt(item.promptText)}</div>
        <form class="typed"><input id="ty" autocomplete="off" autocapitalize="off" placeholder="Type your answer from memory…"/><button class="btn btn-primary">Check</button></form>
        <button class="btn btn-text dunno">Reveal Answer</button>
      </div>`;

      const inp = el.querySelector('#ty');
      inp.focus();
      el.querySelector('#hintBtn').onclick = () => { SFX.tap(); const hb = el.querySelector('#hintBox'); hb.hidden = !hb.hidden; };
      el.querySelector('#toMcBtn')?.addEventListener('click', () => { SFX.tap(); renderMcItem(stage, item); });

      const check = given => {
        const sim = given == null ? 0 : U.similarity(given, item.answerText);
        const ok = sim >= 0.82 || (U.normalize(item.answerText).length > 18 && sim >= 0.68);
        el.querySelector('.typed').innerHTML = `<div class="typed-res ${ok ? 'right' : 'wrong'}">${given ? `<div class="muted small">You typed: ${U.esc(given)}</div>` : ''}<div><b>${fmt(item.answerText)}</b></div></div>`;
        el.querySelector('.dunno')?.remove();
        el.querySelector('#hintBtn')?.remove();
        el.querySelector('#toMcBtn')?.remove();
        const cardEl = el.querySelector('.session-card');
        if (item.visual) cardEl.insertAdjacentHTML('beforeend', renderVisual(item.visual));

        recordAttempt(stage, item, ok, el.querySelector('.typed-res'));
        const xpEl = el.querySelector('#smartXp');
        if (xpEl) { xpEl.textContent = `+${st.xp} XP`; if (ok) window.FX?.pop?.(xpEl); }

        if (!ok && given) {
          const ov = document.createElement('button');
          ov.className = 'btn btn-text';
          ov.textContent = 'Override — I was close enough';
          ov.onclick = () => {
            // Undo retry re-insertion and mark mastered!
            stage.queue = stage.queue.filter(x => x !== item);
            stage.mastered++;
            st.masteredTotal++;
            st.correct++;
            st.streak++;
            st.bestStreak = Math.max(st.bestStreak, st.streak);
            st.xp += awardStudyXP(stage.xp);
            if (item.card) SRS.step(item.card, true);
            SFX.good(); Store.save(); next();
          };
          cardEl.appendChild(ov);
        }
        appendContinue(cardEl, ok, ok ? '' : 'Queued back into Boss Mastery with a hint so you crush it!');
      };

      el.querySelector('.typed').onsubmit = e => { e.preventDefault(); if (inp.value.trim()) check(inp.value.trim()); };
      el.querySelector('.dunno').onclick = () => check(null);
    };

    const renderFlipItem = (stage, item) => {
      const visHtml = item.visual ? renderVisual(item.visual) : '';
      el.innerHTML = `${renderHud()}
      <div class="card session-card">
        <div class="row gap">${tierBadge(stage.id)}<span class="tag">Level ${stage.level} · ${stage.name}</span>${item.retry ? '<span class="tag tag-warn">↻ Retry</span>' : ''}</div>
        <div class="flipper" tabindex="0" role="button" ${visHtml ? 'style="min-height:300px"' : ''}><div class="flip-inner">
          <div class="face front">${fmt(item.promptText)}</div>
          <div class="face back" ${visHtml ? 'style="flex-direction:column;justify-content:flex-start;overflow-y:auto;gap:12px"' : ''}><div>${fmt(item.answerText)}</div>${visHtml}</div>
        </div></div>
        <div class="flash-btns" id="flipRate" hidden>
          <button class="btn btn-secondary" id="fMiss">Needs Practice</button>
          <button class="btn btn-primary" id="fHit">Got It! (+${stage.xp} XP)</button>
        </div>
        <button class="btn btn-primary btn-block show">Reveal Answer</button>
      </div>`;
      const show = () => {
        el.querySelector('.flipper').classList.add('flipped');
        el.querySelector('#flipRate').hidden = false;
        el.querySelector('.show')?.remove();
      };
      el.querySelector('.flipper').onclick = show;
      el.querySelector('.show').onclick = show;
      el.querySelector('#fHit').onclick = () => { recordAttempt(stage, item, true); next(); };
      el.querySelector('#fMiss').onclick = () => { recordAttempt(stage, item, false); next(); };
      keys(e => {
        if (e.key === ' ') { e.preventDefault(); if (el.querySelector('.show')) show(); }
        if (!el.querySelector('#flipRate').hidden) {
          if (e.key === 'ArrowRight' || e.key === 'Enter') { recordAttempt(stage, item, true); next(); }
          if (e.key === 'ArrowLeft') { recordAttempt(stage, item, false); next(); }
        }
      });
    };

    const next = () => {
      keys(null);
      while (st.stageIdx < st.stages.length && st.stages[st.stageIdx].queue.length === 0) {
        const cleared = st.stages[st.stageIdx];
        st.stageIdx++;
        if (st.stageIdx < st.stages.length) {
          st.unlockedIdx = Math.max(st.unlockedIdx, st.stageIdx);
          return showStageClear(cleared);
        }
        return finish();
      }
      if (st.stageIdx >= st.stages.length) return finish();
      const stage = st.stages[st.stageIdx];
      const item = stage.queue.shift();

      if (item.kind === 'question') return renderMcItem(stage, item);
      // Cards: Level 1 & 2 use crisp MC (when >= 4 cards exist), Level 3 uses Boss Active Recall!
      if (stage.id === 'hard' && item.answerText.length <= 110) return renderRecallItem(stage, item);
      if (allCards.length >= 4) return renderMcItem(stage, item);
      return renderFlipItem(stage, item);
    };

    next();
  },
};

/* ---------- Flashcards (With Easy / Medium / Hard Filter + Conditional Back Visuals) ---------- */
const Flash = {
  start(el, scope, subset, activeTier = 'all') {
    const baseAll = subset || cardsFor(scope);
    if (!baseAll.length) { el.innerHTML = `<div class="card">${UI.empty('', 'No cards yet', 'Generate or add cards to start flipping!')}</div>`; return; }

    const tagged = baseAll.map((c, idx) => ({ c, tier: resolveItemTier(c, idx, baseAll.length) }));
    const counts = { all: tagged.length, easy: 0, medium: 0, hard: 0 };
    tagged.forEach(x => counts[x.tier]++);
    const filtered = activeTier === 'all' ? tagged : tagged.filter(x => x.tier === activeTier);

    let cards = [...filtered], i = 0, streak = 0, xp = 0;
    const know = new Set(), learn = new Set();
    const rev = c => packById(c._pack)?.reverse, ask = c => rev(c) ? c.back : c.front, ans = c => rev(c) ? c.front : c.back;

    const filterBar = () => `<div class="row" style="gap:6px;flex-wrap:wrap">
      ${[
        ['all', `All · ${counts.all}`],
        ['easy', `Easy · ${counts.easy}`],
        ['medium', `Medium · ${counts.medium}`],
        ['hard', `Hard · ${counts.hard}`],
      ].filter(([k]) => k === 'all' || counts[k] > 0).map(([k, lbl]) =>
        `<button type="button" class="btn btn-sm ${activeTier === k ? 'btn-primary' : 'btn-secondary'}" data-ftier="${k}">${lbl}</button>`
      ).join('')}
    </div>`;

    const bindFilters = () => {
      el.querySelectorAll('[data-ftier]').forEach(b => b.onclick = () => {
        SFX.tap();
        this.start(el, scope, subset, b.dataset.ftier);
      });
    };

    const draw = () => {
      if (!cards.length) {
        el.innerHTML = `${filterBar()}<div class="card center session-card">${UI.empty('', 'No cards in this tier', 'Pick another difficulty level above.')}</div>`;
        return bindFilters();
      }
      if (i >= cards.length) return end();
      const entry = cards[i], c = entry.c;
      const visHtml = c.visual ? renderVisual(c.visual) : '';
      const backStyle = visHtml ? 'style="flex-direction:column;justify-content:flex-start;align-items:stretch;overflow-y:auto;gap:14px;text-align:center"' : '';

      el.innerHTML = `${filterBar()}
      <div class="session-top">
        <div class="grow">${UI.bar((i / cards.length) * 100, 'var(--accent)')}</div>
        <small class="muted nowrap">${i + 1} of ${cards.length}</small>
        ${streak >= 2 ? `<span class="combo-pill">🔥 ${streak}</span>` : ''}
        ${xp ? `<span class="xp-pill">+${xp} XP</span>` : ''}
        <button class="btn btn-sm btn-secondary" id="shuf">Shuffle</button>
      </div>
      <div class="card session-card">
        <div class="row-between">
          ${tierBadge(entry.tier)}
          <small class="muted">${visHtml ? '◇ Includes visual diagram on back' : 'Tap card to flip'}</small>
        </div>
        <div class="fc-swipe-wrap">
          <div class="flipper big" tabindex="0" role="button" aria-pressed="false" aria-label="Flip flashcard. Press Enter or Space to flip" style="touch-action:pan-y;${visHtml ? 'min-height:330px' : ''}">
            <div class="flip-inner">
              <div class="face front">${fmt(ask(c))}</div>
              <div class="face back" ${backStyle}><div style="font-size:18px;font-weight:600;line-height:1.4">${fmt(ans(c))}</div>${visHtml}</div>
            </div>
          </div>
        </div>
        <p class="tiny muted center">Tap to flip · drag or swipe left for Still Learning, right for Know It</p>
        <div class="flash-btns"><button class="btn btn-secondary sl">Still Learning</button><button class="btn btn-primary kn">Know It (+5 XP)</button></div>
      </div>`;
      bindFilters();
      const fl = el.querySelector('.flipper');
      let suppressClickUntil = 0, swipedOut = false, drag = null, springT = null;
      const commitMark = k => {
        (k ? know : learn).add(c.id);
        (k ? learn : know).delete(c.id);
        Game.logCard(1);
        if (k) { streak++; xp += awardStudyXP(5); SFX.good(); } else { streak = 0; SFX.tap(); }
        i++;
        draw();
      };
      const mark = k => {
        if (swipedOut) return;
        swipedOut = true;
        commitMark(k);
      };
      const flipCard = () => {
        if (performance.now() < suppressClickUntil || swipedOut) return;
        SFX.tap();
        const on = fl.classList.toggle('flipped');
        fl.setAttribute('aria-pressed', String(on));
      };
      fl.onclick = e => {
        if (e.target.closest('button, a, input, textarea, select')) return;
        flipCard();
      };
      fl.addEventListener('pointerdown', e => {
        if (swipedOut) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest('button, a, input, textarea, select')) return;
        clearTimeout(springT);
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, lt: performance.now(), vx: 0, dx: 0, axis: null };
        if (e.pointerType === 'mouse') {
          try { fl.setPointerCapture?.(e.pointerId); } catch { }
        }
      });
      fl.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id || swipedOut) return;
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (!drag.axis) {
          if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
            drag.axis = 'x';
            fl.classList.add('is-swiping');
            fl.style.transition = 'none';
            try { if (!fl.hasPointerCapture?.(e.pointerId)) fl.setPointerCapture?.(e.pointerId); } catch { }
          } else if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
            drag.axis = 'y';
            return;
          } else return;
        }
        if (drag.axis !== 'x') return;
        const now = performance.now();
        const dt = Math.max(1, now - drag.lt);
        const instVx = (e.clientX - drag.lx) / dt;
        drag.vx = drag.vx * 0.35 + instVx * 0.65;
        drag.lx = e.clientX;
        drag.lt = now;
        drag.dx = dx;
        const tilt = Math.max(-9, Math.min(9, dx * 0.045));
        fl.style.transform = `translate3d(${dx.toFixed(1)}px, 0, 0) rotate(${tilt.toFixed(2)}deg)`;
        fl.classList.toggle('swipe-good', dx > 26);
        fl.classList.toggle('swipe-again', dx < -26);
      });
      const finishDrag = (e, allowCommit) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        try { if (fl.hasPointerCapture?.(e.pointerId)) fl.releasePointerCapture(e.pointerId); } catch { }
        if (d.axis !== 'x') return;
        suppressClickUntil = performance.now() + 260;
        const fastFling = Math.abs(d.vx) > 0.55 && Math.abs(d.dx) > 14;
        const farDrag = Math.abs(d.dx) > 72;
        if (allowCommit && (farDrag || fastFling)) {
          swipedOut = true;
          const dir = farDrag ? (d.dx > 0 ? 1 : -1) : (d.vx > 0 ? 1 : -1);
          fl.classList.remove('is-swiping');
          fl.classList.toggle('swipe-good', dir > 0);
          fl.classList.toggle('swipe-again', dir < 0);
          fl.style.transition = 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease';
          fl.style.transform = `translate3d(${dir * 260}px, 0, 0) rotate(${dir * 11}deg)`;
          fl.style.opacity = '0';
          setTimeout(() => commitMark(dir > 0), 165);
          return;
        }
        fl.classList.remove('is-swiping', 'swipe-good', 'swipe-again');
        fl.style.transition = 'transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1)';
        fl.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        springT = setTimeout(() => {
          if (fl.isConnected && !drag) {
            fl.style.transition = '';
            fl.style.transform = '';
          }
        }, 380);
      };
      fl.addEventListener('pointerup', e => finishDrag(e, true));
      fl.addEventListener('pointercancel', e => finishDrag(e, false));
      el.querySelector('.kn').onclick = () => mark(true);
      el.querySelector('.sl').onclick = () => mark(false);
      el.querySelector('#shuf').onclick = () => { cards = U.shuffle(cards); i = 0; draw(); };
      keys(e => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flipCard(); }
        if (e.key === 'ArrowRight') mark(true);
        if (e.key === 'ArrowLeft') mark(false);
      });
    };

    const end = () => {
      keys(null);
      const rest = cards.map(x => x.c).filter(c => learn.has(c.id));
      SFX.ring();
      if (!rest.length) window.FX?.confetti?.({ count: 60 });
      window.LiquidGlass?.sparkle?.();
      Store.saveNow();
      el.innerHTML = `${filterBar()}<div class="card center session-card hero-flare">
        <span class="xp-pill" style="align-self:center">+${xp} XP</span>
        <h2>${rest.length ? 'Round Complete!' : 'All Cards Crushed! 🎉'}</h2>
        <div class="metrics-3"><div><b class="good">${know.size}</b><small>Known</small></div><div><b class="warn">${learn.size}</b><small>Review Again</small></div></div>
        <div class="btn-row center">${rest.length ? `<button class="btn btn-primary" id="redo">Review ${rest.length} Remaining</button>` : ''}<button class="btn btn-secondary" id="restart">Flip Again</button><a class="btn btn-secondary" href="${scopeBack(scope)}">Done</a></div>
      </div>`;
      bindFilters();
      el.querySelector('#redo')?.addEventListener('click', () => this.start(el, scope, rest, 'all'));
      el.querySelector('#restart')?.addEventListener('click', () => this.start(el, scope, subset, activeTier));
    };
    draw();
  },
};

/* ---------- Practice Quiz (With Easy / Medium / Hard Filter + Conditional Visuals) ---------- */
const Quiz = {
  start(el, scope, activeTier = 'all') {
    const packs = packsForScope(scope), cards = cardsFor(scope);
    let baseQs = [];
    for (const pk of packs) {
      const pqs = pk.questions || [];
      pqs.forEach((q, idx) => {
        if (!q || !q.q || !Array.isArray(q.choices) || q.choices.length < 2) return;
        baseQs.push({ ...q, tier: resolveItemTier(q, idx, pqs.length) });
      });
    }
    if (baseQs.length < 4 && cards.length >= 4) {
      const extra = U.shuffle(cards).slice(0, Math.min(18, cards.length)).map((c, idx, arr) => {
        const distractors = U.shuffle(cards.filter(x => x !== c)).slice(0, 3);
        const optCards = U.shuffle([c, ...distractors]);
        const answer = optCards.indexOf(c);
        return {
          q: c.front,
          choices: optCards.map(x => x.back),
          answer,
          tier: resolveItemTier(c, idx, arr.length),
          explain: `Your source directly defines “${c.front}” this way.`,
          sourceQuote: c.back,
          wrongReasons: optCards.map((oc, j) => j === answer ? '' : `This describes “${oc.front}”, not “${c.front}”.`),
          visual: c.visual || null,
        };
      });
      baseQs = baseQs.concat(extra);
    }
    if (!baseQs.length) { el.innerHTML = `<div class="card">${UI.empty('', 'Need at least 4 cards', 'Add a few more cards or generate a full study pack first.')}</div>`; return; }

    const counts = { all: baseQs.length, easy: 0, medium: 0, hard: 0 };
    baseQs.forEach(q => counts[q.tier]++);

    // Keep progressive Easy -> Medium -> Hard order (shuffled within each tier!) and support full 12-21+ question packs
    const qs = activeTier === 'all'
      ? [...U.shuffle(baseQs.filter(q => q.tier === 'easy')), ...U.shuffle(baseQs.filter(q => q.tier === 'medium')), ...U.shuffle(baseQs.filter(q => q.tier === 'hard'))]
      : U.shuffle(baseQs.filter(q => q.tier === activeTier));

    let i = 0, score = 0, streak = 0, bestStreak = 0, xp = 0;
    const wrong = [];

    const filterBar = () => `<div class="row" style="gap:6px;flex-wrap:wrap">
      ${[
        ['all', `All · ${counts.all}`],
        ['easy', `Easy · ${counts.easy}`],
        ['medium', `Medium · ${counts.medium}`],
        ['hard', `Hard · ${counts.hard}`],
      ].filter(([k]) => k === 'all' || counts[k] > 0).map(([k, lbl]) =>
        `<button type="button" class="btn btn-sm ${activeTier === k ? 'btn-primary' : 'btn-secondary'}" data-qtier="${k}">${lbl}</button>`
      ).join('')}
    </div>`;

    const bindFilters = () => {
      el.querySelectorAll('[data-qtier]').forEach(b => b.onclick = () => {
        SFX.tap();
        this.start(el, scope, b.dataset.qtier);
      });
    };

    const draw = () => {
      keys(null);
      if (!qs.length) {
        el.innerHTML = `${filterBar()}<div class="card center session-card">${UI.empty('', 'No questions in this difficulty', 'Choose another difficulty filter above.')}</div>`;
        return bindFilters();
      }
      if (i >= qs.length) return end();
      const q = qs[i];
      const letters = 'ABCDE';
      el.innerHTML = `${filterBar()}
      <div class="session-top">
        <div class="grow">${UI.bar((i / qs.length) * 100, 'var(--accent)')}</div>
        <small class="muted nowrap">${i + 1} / ${qs.length}</small>
        ${streak >= 2 ? `<span class="combo-pill">🔥 ${streak}</span>` : ''}
        ${xp ? `<span class="xp-pill">+${xp} XP</span>` : ''}
      </div>
      <div class="card session-card">
        <div class="row-between">${tierBadge(q.tier)}<small class="muted">${TIER_META[q.tier]?.name || 'Practice'}</small></div>
        <div class="prompt sm">${fmt(q.q)}</div>
        <div class="mc-grid one">${q.choices.map((o, j) => `<button class="mc-opt" data-j="${j}"><span class="mc-k">${letters[j]}</span><span>${fmt(o)}</span></button>`).join('')}</div>
      </div>`;
      bindFilters();

      const pick = (j, btnEl = null) => {
        const ok = j === q.answer;
        if (ok) {
          score++; streak++; bestStreak = Math.max(bestStreak, streak);
          xp += awardStudyXP(TIER_META[q.tier]?.xp || 10, btnEl);
          SFX.good();
          window.LiquidGlass?.sparkle?.(btnEl);
        } else {
          streak = 0;
          wrong.push({ q, picked: j });
          SFX.bad();
        }
        el.querySelectorAll('.mc-opt').forEach((x, k) => {
          x.disabled = true;
          if (k === q.answer) x.classList.add('right');
          else if (k === j) x.classList.add('wrong');
        });
        const card = el.querySelector('.session-card');
        card.insertAdjacentHTML('beforeend', `${renderAnswerBreakdown(q, j)}<button class="btn btn-primary btn-block" id="nx">${i + 1 < qs.length ? 'Next Question →' : 'See Quiz Results'}</button>`);
        const nxBtn = card.querySelector('#nx');
        nxBtn.onclick = () => { i++; draw(); };
        nxBtn.focus({ preventScroll: true });
        Game.logCard(1);
        keys(e => { if (e.key === 'Enter') { e.preventDefault(); i++; draw(); } });
      };

      el.querySelectorAll('.mc-opt').forEach(b => b.onclick = () => pick(Number(b.dataset.j), b));
      keys(e => {
        if (el.querySelector('.mc-opt:disabled')) return;
        const n = Number(e.key);
        const alpha = 'abcde'.indexOf(String(e.key || '').toLowerCase());
        const idx = (n >= 1 && n <= q.choices.length) ? n - 1 : (alpha >= 0 && alpha < q.choices.length ? alpha : -1);
        if (idx >= 0) pick(idx, el.querySelector(`.mc-opt[data-j="${idx}"]`));
      });
    };

    const end = () => {
      keys(null);
      const pct = Math.round((score / qs.length) * 100);
      SFX.ring();
      if (pct >= 80) window.FX?.confetti?.({ count: 72 });
      window.LiquidGlass?.sparkle?.();
      Store.saveNow();
      el.innerHTML = `${filterBar()}<div class="card center session-card hero-flare">
        <span class="xp-pill" style="align-self:center">+${xp} XP</span>
        <b class="big-num ${pct >= 90 ? 'good' : pct >= 70 ? 'blue' : 'warn'}">${pct}%</b>
        <p class="muted">${score} of ${qs.length} correct · Best combo: ${bestStreak}</p>
        <div class="btn-row center"><button class="btn btn-primary" id="retake">Retake Quiz</button><a class="btn btn-secondary" href="${scopeBack(scope)}">Done</a></div>
      </div>
      ${wrong.map(({ q, picked }) => `<div class="card"><div class="row-between" style="margin-bottom:8px"><b>${fmt(q.q)}</b>${tierBadge(q.tier, true)}</div>${renderAnswerBreakdown(q, picked)}</div>`).join('')}`;
      bindFilters();
      el.querySelector('#retake').onclick = () => this.start(el, scope, activeTier);
    };
    draw();
  },
};

/* ---------- Timed Match Game ---------- */
const Match = {
  start(el, scope) {
    if (_matchTimer) { clearInterval(_matchTimer); _matchTimer = null; }
    const p = packById(scope), all = cardsFor(scope);
    if (all.length < 3) { el.innerHTML = `<div class="card">${UI.empty('', 'Need at least 3 cards', '')}</div>`; return; }
    const pick = U.shuffle(all).slice(0, 6);
    const tiles = U.shuffle(pick.flatMap(c => [{ id: c.id, txt: c.front }, { id: c.id, txt: c.back }]));
    let sel = null, left = pick.length, t0 = performance.now(), pen = 0;
    el.innerHTML = `<div class="session-top"><b id="mt" class="timer-sm">0.0s</b><small class="muted">Match every pair · wrong match adds 1s</small></div><div class="match-grid">${tiles.map((t, i) => `<button class="tile" data-i="${i}">${fmt(t.txt)}</button>`).join('')}</div>`;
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
        if (p && isBest) { p.matchBest = time; p.updatedAt = Date.now(); }
        const gained = awardStudyXP(isBest ? 25 : 15);
        Game.markActive(); SFX.ring(); window.FX?.confetti?.({ count: isBest ? 68 : 40 }); window.LiquidGlass?.sparkle?.(); Store.saveNow();
        el.innerHTML = `<div class="card center session-card hero-flare">
          <span class="xp-pill" style="align-self:center">+${gained} XP</span>
          <b class="big-num">${time.toFixed(1)}s</b>
          <p class="muted">${isBest ? '🏆 New personal best!' : `Best ${best.toFixed(1)}s`}</p>
          <div class="btn-row center"><button class="btn btn-primary" id="again">Play Again</button><a class="btn btn-secondary" href="${scopeBack(scope)}">Done</a></div>
        </div>`;
        el.querySelector('#again').onclick = () => this.start(el, scope);
      }
    });
  },
};

/* ================================ UNIFIED APPLE CALENDAR + ABSENCE REPORTING ================================ */
Views.calendar = {
  month: null, selected: null, _sculptRo: null, _pendingTimers: [], _pendingAbsenceParam: null,
  cleanup() {
    if (this._sculptRo) { try { this._sculptRo.disconnect(); } catch { } this._sculptRo = null; }
    if (Array.isArray(this._pendingTimers)) {
      this._pendingTimers.forEach(id => clearTimeout(id));
      this._pendingTimers = [];
    }
    if (this._pendingAbsenceParam) {
      if (this._lastAbsenceParam === this._pendingAbsenceParam) this._lastAbsenceParam = null;
      this._pendingAbsenceParam = null;
    }
    if (typeof location !== 'undefined' && !location.hash.startsWith('#/calendar/absence/')) {
      this._lastAbsenceParam = null;
    }
  },
  shiftMonth(delta) {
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
      ...(s.canvas.items || []).filter(i => i.due === k).map(i => ({ title: i.title, sub: i.courseName || 'Canvas', kind: 'canvas', url: i.url, done: i.submitted, dot: 'var(--blue)' })),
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
      const fullDate = new Date(m.y, m.m, d).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
      const labelParts = [fullDate];
      if (k === today) labelParts.push('Today');
      if (abs) labelParts.push(abs.excused ? 'Excused absence' : this.isReported(abs) ? 'Reported absence' : 'Unreported absence');
      if (ev.some(e => e.kind === 'holiday')) labelParts.push('Holiday');
      const otherEv = ev.filter(e => e.kind !== 'absence' && e.kind !== 'holiday');
      if (otherEv.length) labelParts.push(`${otherEv.length} event${otherEv.length === 1 ? '' : 's'}: ${otherEv.slice(0, 3).map(e => e.title).join(', ')}`);
      const dayLabel = labelParts.join(', ');
      cells.push(`<button type="button" class="c-day ${k === today ? 'today' : ''} ${k === sel ? 'sel' : ''} ${ev.some(e => e.kind === 'holiday') ? 'hol' : ''} ${absCls}" data-a="pick" data-k="${k}" aria-label="${U.esc(dayLabel)}" aria-pressed="${k === sel}">
        <span class="c-num">${d}</span>
        <span class="c-dots">${ev.slice(0, 4).map(e => `<i style="background:${e.dot}"></i>`).join('')}</span>
      </button>`);
    }
    const dayItemsAll = this.eventsFor(sel);
    const hasSchoolEv = dayItemsAll.some(e => e.kind !== 'personal');
    const hasPersonalEv = dayItemsAll.some(e => e.kind === 'personal');
    const showCalFilter = hasSchoolEv && hasPersonalEv;
    const calFilter = showCalFilter ? (this.dayFilter || 'all') : 'all';
    const dayItems = calFilter === 'school'
      ? dayItemsAll.filter(e => e.kind !== 'personal')
      : calFilter === 'personal'
        ? dayItemsAll.filter(e => e.kind === 'personal')
        : dayItemsAll;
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
    const nextBreak = (FISD.CALENDAR || []).find(e => e.type === 'holiday' && e.date > today);
    const daysToBreak = nextBreak ? U.daysBetween(new Date(), U.parseDate(nextBreak.date)) : null;

    return `
    <div class="att-sculpt" id="attSculpt">
      <svg class="att-sculpt-svg" aria-hidden="true" focusable="false">
        <path class="att-sculpt-shape" d=""/>
        <path class="att-sculpt-rim" d=""/>
        <line class="att-sculpt-flare" x1="16" y1="1.2" x2="300" y2="1.2" stroke="var(--accent-2)" stroke-opacity="0.88" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <div class="att-sculpt-top">
        <div class="att-stat"><b>${totalAbs}</b><small>Absences</small></div>
        <div class="att-stat"><b class="${unrep.length ? 'danger' : 'good'}">${unrep.length}</b><small>Unreported</small></div>
        <div class="att-stat"><b>${att.tardies || 0}</b><small>Tardies</small></div>
      </div>
      <div class="att-sculpt-tail-row">
        <button type="button" class="att-wiz-alcove" data-a="castCalSpell" aria-label="Tap the wizard wand for sparkles" title="Tap the wand!">
          <svg class="att-wiz-svg" viewBox="0 0 184 48" fill="none" focusable="false" aria-hidden="true">
            <g class="att-wiz-wand">
              <line x1="18" y1="39" x2="46" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity="0.88"/>
              <line x1="40" y1="20" x2="46" y2="15" stroke="var(--accent)" stroke-width="3.2" stroke-linecap="round"/>
              <path class="att-wiz-tip" d="M51 7 L52.7 11.3 L57 13 L52.7 14.7 L51 19 L49.3 14.7 L45 13 L49.3 11.3 Z" fill="var(--accent)"/>
            </g>
            <path class="att-wiz-arc" d="M58 14 C78 6, 98 30, 122 22 C136 17, 148 11, 162 17" stroke="var(--accent)" stroke-width="1.35" stroke-dasharray="3 4.5" stroke-linecap="round" opacity="0.58"/>
            <path class="att-wiz-star s1" d="M84 11 L85.3 14.2 L88.5 15.5 L85.3 16.8 L84 20 L82.7 16.8 L79.5 15.5 L82.7 14.2 Z" fill="var(--accent-2)"/>
            <path class="att-wiz-star s2" d="M119 25 L120.5 28.5 L124 30 L120.5 31.5 L119 35 L117.5 31.5 L114 30 L117.5 28.5 Z" fill="var(--accent)"/>
            <path class="att-wiz-star s3" d="M150 9 L151.1 11.7 L153.8 12.8 L151.1 13.9 L150 16.6 L148.9 13.9 L146.2 12.8 L148.9 11.7 Z" fill="var(--accent-2)"/>
            <path class="att-wiz-moon" d="M167 24 A7 7 0 1 0 175 33 A5.3 5.3 0 1 1 167 24 Z" fill="var(--accent)" opacity="0.88"/>
            <g class="att-wiz-sun" aria-hidden="true">
              <circle cx="171" cy="28" r="4.5" fill="var(--accent-2)" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="0.75"/>
              <path d="M171 20v2.2M171 33.8V36M163 28h2.2M176.8 28H179M165.4 22.4l1.5 1.5M175.1 32.1l1.5 1.5M176.6 22.4l-1.5 1.5M166.9 32.1l-1.5 1.5" stroke="var(--accent-2)" stroke-width="1.6" stroke-linecap="round"/>
            </g>
            <circle class="att-wiz-dot d1" cx="70" cy="23" r="1.7" fill="var(--accent)"/>
            <circle class="att-wiz-dot d2" cx="101" cy="18" r="1.5" fill="var(--accent-2)"/>
            <circle class="att-wiz-dot d3" cx="136" cy="24" r="1.6" fill="var(--accent)"/>
          </svg>
          <span class="att-wiz-spell" id="attWizSpell" aria-live="polite"></span>
        </button>
        <div class="att-sculpt-tail">
          ${unrep.length
            ? `<button class="btn btn-sm btn-danger att-cta" data-a="report" data-date="${U.esc(unrep[0].date || sel)}">Report Absence</button>`
            : `<div class="att-cta row" style="gap:8px;flex-wrap:wrap"><span class="tag tag-good">All Clear ✓</span>${daysToBreak != null && daysToBreak > 0 ? `<span class="tag tag-blue">${daysToBreak}d to ${U.esc(nextBreak.title.split('—')[0].trim())}</span>` : ''}</div>`}
        </div>
      </div>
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
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head"><h3>${U.fmtDate(sel, { weekday: 'long', month: 'short', day: 'numeric' })}</h3><button class="btn btn-sm btn-primary" data-a="add">${Ico.plus()} Add</button></div>
          <form class="inline-add" data-a="quick"><input name="title" placeholder="Add reminder for ${U.fmtDate(sel)}…" aria-label="Add reminder for ${U.fmtDate(sel)}" required/><button class="btn btn-sm btn-secondary">Add</button></form>
          ${showCalFilter ? `<div class="segmented sm full cal-filter-seg" role="tablist" aria-label="Filter day events">
            <button type="button" role="tab" aria-selected="${calFilter === 'all'}" data-a="calFilter" data-f="all" class="${calFilter === 'all' ? 'active' : ''}">All (${dayItemsAll.length})</button>
            <button type="button" role="tab" aria-selected="${calFilter === 'school'}" data-a="calFilter" data-f="school" class="${calFilter === 'school' ? 'active' : ''}">School</button>
            <button type="button" role="tab" aria-selected="${calFilter === 'personal'}" data-a="calFilter" data-f="personal" class="${calFilter === 'personal' ? 'active' : ''}">Personal</button>
          </div>` : ''}
          ${dayItems.length ? `<div class="inset-list">${dayItems.map(e => {
            if (e.kind === 'absence') return `<div class="list-row abs-row" data-a="report" data-date="${U.esc(e.rec.date || sel)}" style="cursor:pointer">
              <span class="dot" style="background:${e.dot}"></span>
              <div class="grow"><b class="block">${U.esc(e.title)}</b><small class="${e.reported ? 'good' : 'danger'}">${U.esc(e.sub)}</small></div>
              <button type="button" class="btn btn-sm ${e.reported ? 'btn-secondary' : 'btn-danger'}" data-a="report" data-date="${U.esc(e.rec.date || sel)}">${e.reported ? 'Details' : 'Report'}</button>
            </div>`;
            const safeEvUrl = e.url ? U.safeHref(e.url) : '';
            return `<div class="list-row ${e.done ? 'is-done' : ''}">
              ${e.kind === 'personal' ? `<button class="check-circle ${e.done ? 'checked' : ''}" data-a="toggle" data-id="${e.id}" aria-label="Toggle ${U.esc(e.title)}">${e.done ? Ico.check() : ''}</button>` : `<span class="dot" style="background:${e.dot}"></span>`}
              <div class="grow"><b class="block">${U.esc(e.title)}</b><small class="muted">${U.esc(e.sub)}</small></div>
              ${safeEvUrl ? `<a class="icon-btn sm" href="${U.esc(safeEvUrl)}" target="_blank" rel="noopener" aria-label="Open">${Ico.ext()}</a>` : e.href ? `<a class="icon-btn sm" href="${e.href}" aria-label="View class">${Ico.chev()}</a>` : ''}
              ${e.kind === 'personal' ? `<button class="icon-btn sm" data-a="del" data-id="${e.id}" aria-label="Delete ${U.esc(e.title)}">${Ico.trash()}</button>` : ''}
            </div>`;
          }).join('')}</div>` : '<p class="muted small">Nothing scheduled for this day.</p>'}
        </div>

        <div class="card">
          <h3>Next 14 Days</h3>
          ${soon.length ? `<div class="inset-list">${soon.slice(0, 8).map(e => `<div class="list-row ${e.done ? 'is-done' : ''}" data-a="pick" data-k="${e.date}"${e.id ? ` data-soon-ev="${U.esc(e.id)}"` : ''} style="cursor:pointer">
            <span class="dot" style="background:${e.dot}"></span><div class="grow"><b class="ellipsis block">${U.esc(e.title)}</b><small class="muted">${U.esc(e.sub)}</small></div><small class="muted nowrap">${U.relDay(e.date)}</small>
          </div>`).join('')}</div>
          ${!s.canvas.connected ? '<p class="tiny muted" style="margin-top:12px">Canvas disconnected — <a class="text-link tiny" href="#/account">connect Canvas</a> to include Canvas due dates.</p>' : ''}`
          : (!s.canvas.connected
            ? `<div class="inset-list"><a class="list-row" href="#/account">${UI.appIcon('calendar', 'orange', 'sm')}<div class="grow"><b class="block">No local reminders</b><small class="muted block">Connect Canvas to sync due dates</small></div>${Ico.chev()}</a></div>`
            : `<p class="muted small">Nothing due in the next two weeks — all clear! ✓</p>`)}
        </div>
      </div>
    </div>`;
  },

  /** In-App FISD Absence Reporting Sheet (pre-filled with HAC data & official campus URL) */
  reportAbsenceModal(dateStr) {
    const s = Store.s, rec = this.absenceOn(dateStr) || { date: dateStr, label: 'Unexcused Absence', excused: false };
    const reported = Store.s.reportedAbsences?.[dateStr];
    const campusInfo = window.FISD_DATA?.getCampusInfo?.(s.profile.schoolName) || FISD.schoolByName(s.profile.schoolName);
    const school = campusInfo || null;
    const schoolUrl = U.safeHref(school?.attendanceUrl || school?.url) || 'https://www.friscoisd.org';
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
          <li>Attach any doctor’s note as <b>PDF, JPG, or PNG</b> (avoid HEIC). Up to 4 parent notes/semester (8/year); &gt;3 consecutive illness days require a doctor's note.</li>
        </ol>
      </div>
      <div class="sheet-actions" style="margin-top:14px">
        <a class="btn btn-primary btn-lg btn-block" id="absPortal" href="${U.esc(schoolUrl)}" target="_blank" rel="noopener">Open ${U.esc(school?.code || 'School')} Absence Form ${Ico.ext()}</a>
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
      ml.href = `mailto:${encodeURIComponent(schoolEmail).replace(/%40/g, '@')}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(buildNote())}`;
    };
    m.querySelector('#absF').addEventListener('input', updateMail); updateMail();
    m.querySelector('#absPortal').onclick = () => { navigator.clipboard?.writeText(buildNote())?.catch(() => {}); UI.toast('Absence details copied — tap “Report an Absence” on your school’s site.', 'info', 4000); };
    m.querySelector('#absCopy').onclick = () => { navigator.clipboard?.writeText(buildNote())?.catch(() => {}); SFX.tap(); UI.toast('Absence note copied.', 'success'); };
    m.querySelector('#absMark')?.addEventListener('click', () => {
      const f = new FormData(m.querySelector('#absF'));
      Store.s.reportedAbsences ||= {};
      Store.s.reportedAbsences[dateStr] = { at: Date.now(), reason: String(f.get('reason') || ''), note: String(f.get('note') || '') };
      (Store.s.notifications || []).filter(n => n.kind === 'absence' && n.date === dateStr).forEach(n => { n.read = true; Notif.dismiss(n.id); });
      SFX.ring(); window.FX?.confetti?.({ count: 38 }); window.LiquidGlass?.sparkle?.(); Store.saveNow(); UI.close();
      UI.toast('Absence marked as reported.', 'success');
      if (location.hash.includes('/absence/')) { if (window.App?.navigate) App.navigate('#/calendar'); else location.hash = '#/calendar'; } else App.refresh();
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
  syncSculpt(root) {
    const wrap = root?.querySelector?.('#attSculpt');
    if (!wrap) return;
    const svg = wrap.querySelector('.att-sculpt-svg');
    const shape = wrap.querySelector('.att-sculpt-shape');
    const glow = wrap.querySelector('.att-sculpt-glow');
    const rim = wrap.querySelector('.att-sculpt-rim');
    const flare = wrap.querySelector('.att-sculpt-flare');
    const topEl = wrap.querySelector('.att-sculpt-top');
    const tailEl = wrap.querySelector('.att-sculpt-tail');
    if (!svg || !shape || !topEl || !tailEl) return;

    const draw = () => {
      if (!wrap.isConnected) return;
      const W = Math.round(wrap.clientWidth);
      const H = Math.round(wrap.clientHeight);
      if (W < 120 || H < 60) return;
      const topH = Math.round(topEl.offsetHeight);
      const tailW = Math.round(tailEl.offsetWidth);
      const p = 0.75;
      const x0 = p, y0 = p, x1 = W - p, y1 = H - p;
      const nx = Math.round(W - tailW);
      const ny = topH;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('width', String(W));
      svg.setAttribute('height', String(H));

      const r = Math.max(10, Math.min(20, (ny - y0) / 2 - 2, (y1 - ny) / 2 - 1, (x1 - nx) / 2 - 2));
      const canNotch = nx >= x0 + r + 24 && (y1 - ny) >= r + 14;
      let d;
      if (canNotch) {
        const f = Math.max(10, Math.min(20, (nx - x0 - r) - 2, (y1 - ny - r) - 1));
        d = [
          `M ${(x0 + r).toFixed(2)} ${y0.toFixed(2)}`,
          `L ${(x1 - r).toFixed(2)} ${y0.toFixed(2)}`,
          `Q ${x1.toFixed(2)} ${y0.toFixed(2)} ${x1.toFixed(2)} ${(y0 + r).toFixed(2)}`,
          `L ${x1.toFixed(2)} ${(y1 - r).toFixed(2)}`,
          `Q ${x1.toFixed(2)} ${y1.toFixed(2)} ${(x1 - r).toFixed(2)} ${y1.toFixed(2)}`,
          `L ${(nx + r).toFixed(2)} ${y1.toFixed(2)}`,
          `Q ${nx.toFixed(2)} ${y1.toFixed(2)} ${nx.toFixed(2)} ${(y1 - r).toFixed(2)}`,
          `L ${nx.toFixed(2)} ${(ny + f).toFixed(2)}`,
          `Q ${nx.toFixed(2)} ${ny.toFixed(2)} ${(nx - f).toFixed(2)} ${ny.toFixed(2)}`,
          `L ${(x0 + r).toFixed(2)} ${ny.toFixed(2)}`,
          `Q ${x0.toFixed(2)} ${ny.toFixed(2)} ${x0.toFixed(2)} ${(ny - r).toFixed(2)}`,
          `L ${x0.toFixed(2)} ${(y0 + r).toFixed(2)}`,
          `Q ${x0.toFixed(2)} ${y0.toFixed(2)} ${(x0 + r).toFixed(2)} ${y0.toFixed(2)}`,
          'Z',
        ].join(' ');
      } else {
        d = [
          `M ${(x0 + r).toFixed(2)} ${y0.toFixed(2)}`,
          `L ${(x1 - r).toFixed(2)} ${y0.toFixed(2)}`,
          `Q ${x1.toFixed(2)} ${y0.toFixed(2)} ${x1.toFixed(2)} ${(y0 + r).toFixed(2)}`,
          `L ${x1.toFixed(2)} ${(y1 - r).toFixed(2)}`,
          `Q ${x1.toFixed(2)} ${y1.toFixed(2)} ${(x1 - r).toFixed(2)} ${y1.toFixed(2)}`,
          `L ${(x0 + r).toFixed(2)} ${y1.toFixed(2)}`,
          `Q ${x0.toFixed(2)} ${y1.toFixed(2)} ${x0.toFixed(2)} ${(y1 - r).toFixed(2)}`,
          `L ${x0.toFixed(2)} ${(y0 + r).toFixed(2)}`,
          `Q ${x0.toFixed(2)} ${y0.toFixed(2)} ${(x0 + r).toFixed(2)} ${y0.toFixed(2)}`,
          'Z',
        ].join(' ');
      }
      shape.setAttribute('d', d);
      if (glow) glow.setAttribute('d', d);
      if (rim) rim.setAttribute('d', `M ${(x0 + r).toFixed(2)} ${(y0 + 1).toFixed(2)} L ${(x1 - r).toFixed(2)} ${(y0 + 1).toFixed(2)}`);
      if (flare) {
        flare.setAttribute('x1', r.toFixed(2));
        flare.setAttribute('x2', (W - r).toFixed(2));
      }
      wrap.classList.add('is-sculpted');
    };

    draw();
    requestAnimationFrame(draw);
    if (typeof ResizeObserver !== 'undefined') {
      if (this._sculptRo) { try { this._sculptRo.disconnect(); } catch { } }
      this._sculptRo = new ResizeObserver(draw);
      this._sculptRo.observe(wrap);
      this._sculptRo.observe(topEl);
      this._sculptRo.observe(tailEl);
    }
  },
  bind(root, params) {
    const s = Store.s;
    this.syncSculpt(root);
    if (params?.[0] === 'absence' && params?.[1] && this._lastAbsenceParam !== params[1]) {
      const targetDate = params[1];
      this._pendingAbsenceParam = targetDate;
      const tid = setTimeout(() => {
        this._pendingTimers = (this._pendingTimers || []).filter(x => x !== tid);
        this._pendingAbsenceParam = null;
        this._lastAbsenceParam = targetDate;
        this.reportAbsenceModal(targetDate);
      }, 50);
      (this._pendingTimers ||= []).push(tid);
    }

    // Horizontal pointer-swipe & trackpad-wheel month switching on .c-grid (Mobile + Desktop parity)
    const cGrid = root.querySelector('.c-grid');
    if (cGrid) {
      cGrid.style.touchAction = 'pan-y';
      let cSwipe = null;
      const endGridSwipe = (e, commit) => {
        if (!cSwipe || e.pointerId !== cSwipe.id) return;
        const d = cSwipe;
        cSwipe = null;
        try { if (cGrid.hasPointerCapture?.(e.pointerId)) cGrid.releasePointerCapture(e.pointerId); } catch { }
        cGrid.style.transition = 'transform 0.24s var(--ease, ease-out)';
        cGrid.style.transform = '';
        setTimeout(() => { if (cGrid.isConnected && !cSwipe) cGrid.style.transition = ''; }, 250);
        if (d.moved) this._suppressPickUntil = performance.now() + 260;
        const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
        if (commit && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          this._suppressPickUntil = performance.now() + 300;
          SFX.tap();
          this.shiftMonth(dx < 0 ? 1 : -1);
          App.refresh();
        }
      };
      cGrid.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        cSwipe = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
        cGrid.style.transition = 'none';
      });
      cGrid.addEventListener('pointermove', e => {
        if (!cSwipe || e.pointerId !== cSwipe.id) return;
        const dx = e.clientX - cSwipe.sx, dy = e.clientY - cSwipe.sy;
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (!cSwipe.moved) {
            cSwipe.moved = true;
            try { cGrid.setPointerCapture?.(e.pointerId); } catch { }
          }
          const peek = Math.max(-34, Math.min(34, dx * 0.24));
          cGrid.style.transform = `translate3d(${peek.toFixed(1)}px, 0, 0)`;
        }
      });
      cGrid.addEventListener('pointerup', e => endGridSwipe(e, true));
      cGrid.addEventListener('pointercancel', e => endGridSwipe(e, false));
      let wheelLockUntil = 0;
      cGrid.addEventListener('wheel', e => {
        const now = performance.now();
        if (now < wheelLockUntil) return;
        if (Math.abs(e.deltaX) > 48 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.8) {
          wheelLockUntil = now + 520;
          e.preventDefault();
          SFX.tap();
          this.shiftMonth(e.deltaX > 0 ? 1 : -1);
          App.refresh();
        }
      }, { passive: false });
    }

    UI.delegate(root, {
      click: {
        castCalSpell: t => {
          this._spellIdx = ((this._spellIdx || 0) + 1);
          const spells = ['✦ Lumos!', '✦ Accio Weekend!', '✦ +10 Quiz Luck!', '✦ Time Turner!', '✦ Wingardium GPA!', '✦ Pure Magic!'];
          const msg = `${spells[(this._spellIdx - 1) % spells.length]}${this._spellIdx > 1 ? ` ×${this._spellIdx}` : ''}`;
          if (this._spellIdx % 5 === 0) SFX.ring(); else SFX.good();
          t.classList.remove('is-casting');
          void t.offsetWidth;
          t.classList.add('is-casting');
          clearTimeout(this._spellT);
          const lbl = t.querySelector('#attWizSpell');
          if (lbl) {
            lbl.textContent = msg;
            lbl.classList.remove('show');
            void lbl.offsetWidth;
            lbl.classList.add('show');
          }
          const r = t.getBoundingClientRect ? t.getBoundingClientRect() : null;
          const ox = r && innerWidth ? (r.left + Math.min(r.width * 0.32, 54)) / innerWidth : 0.22;
          const oy = r && innerHeight ? (r.top + r.height * 0.34) / innerHeight : 0.24;
          window.FX?.confetti?.({
            count: this._spellIdx % 5 === 0 ? 48 : 26,
            originX: ox,
            originY: oy,
            spread: 68,
            duration: 1100,
            shape: 'star',
            colors: window.Theme?.palette?.().confetti || ['#0066FF', '#FFE11A', '#FFFFFF', '#14D65C', '#38C8FF'],
          });
          window.LiquidGlass?.sparkle?.(t);
          this._spellT = setTimeout(() => {
            if (t.isConnected) t.classList.remove('is-casting');
            if (lbl?.isConnected) lbl.classList.remove('show');
          }, 1450);
        },
        pick: t => {
          if (this._suppressPickUntil && performance.now() < this._suppressPickUntil) return;
          SFX.tap();
          const k = t.dataset.k;
          this.selected = k;
          const d = U.parseDate(k); this.month = { y: d.getFullYear(), m: d.getMonth() };
          App.refresh();
          const abs = this.absenceOn(k);
          if (abs && !this.isReported(abs)) {
            const tid = setTimeout(() => {
              this._pendingTimers = (this._pendingTimers || []).filter(x => x !== tid);
              this.reportAbsenceModal(k);
            }, 40);
            (this._pendingTimers ||= []).push(tid);
          }
        },
        calFilter: t => { SFX.tap(); this.dayFilter = t.dataset.f || 'all'; App.refresh(); },
        report: t => { SFX.tap(); this.reportAbsenceModal(t.dataset.date || this.selected || U.dateKey()); },
        today: () => { SFX.tap(); this.selected = U.dateKey(); this.month = null; App.refresh(); },
        prev: () => { SFX.tap(); this.shiftMonth(-1); App.refresh(); },
        next: () => { SFX.tap(); this.shiftMonth(1); App.refresh(); },
        add: () => this.addModal(this.selected || U.dateKey()),
        toggle: t => {
          const e = s.events.find(x => x.id === t.dataset.id);
          if (!e) return;
          e.done = !e.done;
          e.updatedAt = Date.now();
          t.classList.toggle('checked', e.done);
          t.innerHTML = e.done ? Ico.check() : '';
          t.closest('.list-row')?.classList.toggle('is-done', e.done);
          root.querySelector(`[data-soon-ev="${e.id}"]`)?.classList.toggle('is-done', e.done);
          if (e.done) { SFX.good(); Game.logCheck(); window.FX?.pop?.(t); window.LiquidGlass?.sparkle?.(t); }
          else SFX.tap();
          Store.saveNow();
        },
        del: t => {
          const evId = t.dataset.id;
          const idx = s.events.findIndex(x => x.id === evId);
          if (idx < 0) return;
          const removed = s.events[idx];
          const prevTomb = s.deletedIds?.events?.[evId];
          Store.markDeleted('events', evId);
          const delTs = Number(s.deletedIds?.events?.[evId] || Date.now());
          s.events.splice(idx, 1);
          SFX.tap();
          Store.saveNow();
          const row = t.closest('.list-row');
          const list = row?.parentElement;
          row?.remove();
          root.querySelector(`[data-soon-ev="${evId}"]`)?.remove();
          if (list && list.children.length === 0) {
            const p = document.createElement('p');
            p.className = 'muted small';
            p.textContent = 'Nothing scheduled for this day.';
            list.replaceWith(p);
          }
          const selKey = removed.date || this.selected;
          if (selKey) {
            const dayDots = root.querySelector(`.c-day[data-k="${selKey}"] .c-dots`);
            if (dayDots) {
              const remEv = this.eventsFor(selKey);
              dayDots.innerHTML = remEv.slice(0, 4).map(e => `<i style="background:${e.dot}"></i>`).join('');
            }
          }
          UI.toast('Reminder removed', 'ok', {
            undo: () => {
              const undoTs = Math.max(Date.now(), delTs + 1);
              removed.updatedAt = undoTs;
              if (!Store.s.events.some(x => x.id === removed.id)) {
                Store.s.events.splice(Math.min(idx, Store.s.events.length), 0, removed);
              }
              if (Store.s.deletedIds?.events) {
                if (prevTomb != null && Number(prevTomb) < undoTs) Store.s.deletedIds.events[evId] = prevTomb;
                else delete Store.s.deletedIds.events[evId];
              }
              SFX.good();
              Store.saveNow();
              App.refresh();
            },
          });
        },
      },
      submit: {
        quick: f => { const title = new FormData(f).get('title').trim(); if (!title) return; s.events.push({ id: U.uid(), title, date: this.selected || U.dateKey(), done: false, updatedAt: Date.now() }); SFX.good(); Store.saveNow(); App.refresh(); },
      },
    });
  },
};
