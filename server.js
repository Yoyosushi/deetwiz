/* =========================================================================
   DeetWiz Server v3
   - Serves the Apple-styled DeetWiz web app
   - DeetWiz Cloud Accounts (encrypted AES-256-GCM per student ID in data/)
     created automatically from Frisco ISD HAC sign-in so all student data
     syncs seamlessly across phone, tablet, and computer.
   - Deep Frisco ISD HAC Sync: Registration, Schedule, Assignments (all
     quarters Q1–Q4), Report Cards, Transcript, Test Scores (STAAR EOC /
     SAT / PSAT / ACT / AP), Attendance, and IPRs.
   - Frisco ISD Canvas Sync: automatically connects using the student's
     same FISD credentials (with optional Canvas token fallback if ClassLink
     SSO enforces interactive MFA) to pull Canvas courses, upcoming planner
     items, to-dos, announcements, and missing work.
   - AI Study Pack Generator (YouTube / PDF / Office / Images / Audio / Notes)
   Zero npm dependencies. Node 18+.
   ========================================================================= */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA_DIR = path.join(process.env.DATA_DIR || path.join(__dirname, 'data'), 'accounts');
const HAC = (process.env.HAC_BASE || 'https://hac.friscoisd.org').replace(/\/$/, '');
const CANVAS = (process.env.CANVAS_BASE || 'https://friscoisd.instructure.com').replace(/\/$/, '');
const GEMINI_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const AI_MOCK = process.env.AI_MOCK === '1';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml' };

/* ---------------- Encryption & DeetWiz Cloud Accounts ---------------- */
function loadSecret() {
  if (process.env.TOKEN_SECRET) return crypto.createHash('sha256').update(process.env.TOKEN_SECRET).digest();
  const f = path.join(__dirname, '.deetwiz-secret');
  try { const k = Buffer.from(fs.readFileSync(f, 'utf8').trim(), 'hex'); if (k.length === 32) return k; } catch { }
  const k = crypto.randomBytes(32); try { fs.writeFileSync(f, k.toString('hex')); } catch { } return k;
}
const SECRET = loadSecret();
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', SECRET, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url');
}
function unseal(tok) {
  try {
    const b = Buffer.from(String(tok), 'base64url'), d = crypto.createDecipheriv('aes-256-gcm', SECRET, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
  } catch { return null; }
}
const acctId = username => crypto.createHmac('sha256', SECRET).update(String(username).trim().toLowerCase()).digest('hex').slice(0, 32);
function accountPath(id) { fs.mkdirSync(DATA_DIR, { recursive: true }); return path.join(DATA_DIR, `${id}.enc`); }
function loadAccount(id) {
  try { return unseal(fs.readFileSync(accountPath(id), 'utf8')); } catch { return null; }
}
function saveAccount(id, payload) {
  try {
    const p = accountPath(id), tmp = `${p}.tmp`;
    fs.writeFileSync(tmp, seal({ ...payload, updatedAt: Date.now() }), 'utf8');
    fs.renameSync(tmp, p);
    return true;
  } catch (e) { console.error('Account save failed:', e.message); return false; }
}

/* ---------------- HTML helpers ---------------- */
const decode = s => String(s).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const text = html => decode(String(html || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const num = s => { const m = String(s ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; };
const toISO = d => { const m = String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null; };
const attr = (tag, a) => { const m = tag.match(new RegExp(`\\b${a}\\s*=\\s*"([^"]*)"`, 'i')) || tag.match(new RegExp(`\\b${a}\\s*=\\s*'([^']*)'`, 'i')); return m ? decode(m[1]) : null; };
const byId = (html, idPart) => { const m = String(html).match(new RegExp(`<(span|div|td|label)\\b[^>]*id="[^"]*${idPart}[^"]*"[^>]*>([\\s\\S]*?)</\\1>`, 'i')); return m ? text(m[2]) : ''; };

function tables(html, idRe) {
  const out = []; const re = /<table\b[^>]*>/gi; let m;
  while ((m = re.exec(html))) {
    const id = attr(m[0], 'id') || '';
    const start = re.lastIndex; let depth = 1; const t = /<\/?table\b[^>]*>/gi; t.lastIndex = start; let e;
    while ((e = t.exec(html))) { depth += e[0][1] === '/' ? -1 : 1; if (!depth) break; }
    const end = e ? e.index : html.length;
    if (idRe && !idRe.test(id)) continue;
    const inner = html.slice(start, end).replace(/<table\b[\s\S]*?<\/table>/gi, '');
    let headers = null; const rows = [];
    for (const tr of inner.matchAll(/<tr\b([^>]*)>([\s\S]*?)<\/tr>/gi)) {
      const cls = attr(`<tr${tr[1]}>`, 'class') || '';
      const cells = [...tr[2].matchAll(/<t([dh])\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
      if (!cells.length) continue;
      if (!headers && (/header/i.test(cls) || cells.every(c => c[1].toLowerCase() === 'h'))) { headers = cells.map(c => text(c[2])); continue; }
      rows.push(cells.map(c => c[2]));
    }
    out.push({ id, headers: headers || [], rows });
  }
  return out;
}
const col = (headers, ...res) => headers.findIndex(h => res.some(r => r.test(h)));

function serializeForm(html) {
  const f = new URLSearchParams();
  for (const m of html.matchAll(/<input\b[^>]*>/gi)) {
    const type = (attr(m[0], 'type') || 'text').toLowerCase(), name = attr(m[0], 'name');
    if (!name || ['submit', 'button', 'image', 'reset', 'file'].includes(type)) continue;
    if ((type === 'checkbox' || type === 'radio') && !/\bchecked\b/i.test(m[0])) continue;
    f.set(name, attr(m[0], 'value') ?? '');
  }
  for (const m of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const name = attr(`<select${m[1]}>`, 'name'); if (!name) continue;
    const opts = [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)];
    const sel = opts.find(o => /\bselected\b/i.test(o[1])) || opts[0];
    if (sel) f.set(name, attr(`<option${sel[1]}>`, 'value') ?? text(sel[2]));
  }
  return f;
}
function selectOptions(html, nameRe) {
  for (const m of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const tag = `<select${m[1]}>`, name = attr(tag, 'name') || attr(tag, 'id') || '';
    if (!nameRe.test(name)) continue;
    return { name, options: [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map(o => ({ value: attr(`<option${o[1]}>`, 'value') ?? text(o[2]), text: text(o[2]), selected: /\bselected\b/i.test(o[1]) })) };
  }
  return null;
}

/* ---------------- Cookie-aware HTTP session ---------------- */
function session() {
  const jar = new Map();
  const store = res => { for (const c of res.headers.getSetCookie?.() || []) { const [kv] = c.split(';'); const i = kv.indexOf('='); if (i > 0) jar.set(kv.slice(0, i).trim(), kv.slice(i + 1)); } };
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  async function go(url, opts = {}, hops = 0) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 22000);
    try {
      const res = await fetch(url, { ...opts, signal: ctrl.signal, redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 DeetWiz/3.0', Accept: 'text/html,application/json,*/*', Cookie: cookie(), ...(opts.headers || {}) } });
      store(res);
      const loc = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && loc && hops < 8) return go(new URL(loc, url).href, { method: 'GET' }, hops + 1);
      return { status: res.status, html: await res.text(), url };
    } finally { clearTimeout(to); }
  }
  const post = (url, form, referer) => go(url, { method: 'POST', body: form.toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded', Referer: referer || url } });
  return { go, post, jar };
}
const httpErr = (status, message) => Object.assign(new Error(message), { status });

/* ---------------- Deep Frisco ISD HAC Scraper ---------------- */
async function hacLogin(username, password) {
  const s = session();
  const loginUrl = `${HAC}/HomeAccess/Account/LogOn?ReturnUrl=%2fHomeAccess%2f`;
  let page;
  try { page = await s.go(loginUrl); } catch { throw httpErr(502, 'Couldn’t reach Home Access Center. Please try again in a moment.'); }
  const form = serializeForm(page.html);
  form.set('VerificationOption', 'UsernamePassword');
  form.set('LogOnDetails.UserName', username);
  form.set('LogOnDetails.Password', password);
  if (!form.has('Database')) form.set('Database', '10');
  form.set('tempUN', ''); form.set('tempPW', '');
  const res = await s.post(loginUrl, form);
  if (/LogOnDetails\.Password/i.test(res.html)) throw httpErr(401, 'HAC didn’t recognize that username or password. Use your Frisco ISD HAC login.');
  return s;
}

function splitName(raw) { const m = String(raw).match(/^(\S+)\s*-\s*(\d+)\s+(.*)$/); return m ? { code: m[1], section: m[2], title: m[3].trim() } : { code: '', section: '', title: String(raw).trim() }; }

function parseAssignments(html) {
  const chunks = String(html).split(/<div[^>]*class="AssignmentClass"[^>]*>/i).slice(1);
  return chunks.map(ch => {
    const rawName = text(ch.match(/<a[^>]*class="sg-header-heading"[^>]*>([\s\S]*?)<\/a>/i)?.[1] || '');
    const average = num(text(ch.match(/<span[^>]*class="sg-header-heading sg-right"[^>]*>([\s\S]*?)<\/span>/i)?.[1] || ''));
    const ts = tables(ch);
    const at = ts.find(t => /CourseAssignments/i.test(t.id)) || ts.find(t => t.headers.some(h => /^assignment/i.test(h)));
    const ct = ts.find(t => /CourseCategories/i.test(t.id)) || ts.find(t => t.headers.some(h => /category weight/i.test(h)));
    let assignments = [], categories = [];
    if (at) {
      const H = at.headers;
      const iDue = col(H, /date due/i), iName = col(H, /^assignment/i), iCat = col(H, /category/i), iScore = col(H, /^score/i), iTot = col(H, /total points/i), iW = col(H, /^weight$/i);
      assignments = at.rows.filter(r => r.length > 3).map(r => {
        const raw = text(r[iScore]);
        return { date: toISO(text(r[iDue])), name: text(r[iName]).replace(/^\*\s*/, ''), category: text(r[iCat]), score: /^-?\d/.test(raw) ? num(raw) : null, status: /^-?\d/.test(raw) ? '' : raw.toUpperCase(), total: num(text(r[iTot])) ?? 100, weight: iW >= 0 ? (num(text(r[iW])) || 1) : 1 };
      }).filter(a => a.name);
    }
    if (ct) {
      const H = ct.headers; const iC = Math.max(0, col(H, /category/i)), iW = col(H, /weight/i), iP = col(H, /percent/i);
      categories = ct.rows.filter(r => r.length > 2 && !/^total/i.test(text(r[iC]))).map(r => ({ name: text(r[iC]), weight: num(text(r[iW])) ?? 0, percent: iP >= 0 ? num(text(r[iP])) : null }));
    }
    return { ...splitName(rawName), rawName, average, assignments, categories };
  }).filter(c => c.rawName);
}

function parseReportCard(html) {
  const all = tables(html);
  const t = all.find(x => /ReportCard/i.test(x.id) && x.headers.length) || all.find(x => x.headers.some(h => /^course$/i.test(h)) && x.headers.some(h => /sem|1st|^1$/i.test(h)));
  if (!t) return [];
  const H = t.headers.map(h => h.toLowerCase().replace(/[\s.]/g, ''));
  const map = {};
  H.forEach((h, i) => {
    const k = /^(1|1st|q1|mp1|nw1)$/.test(h) ? 'q1' : /^(2|2nd|q2|mp2|nw2)$/.test(h) ? 'q2' : /^(3|3rd|q3|mp3|nw3)$/.test(h) ? 'q3' : /^(4|4th|q4|mp4|nw4)$/.test(h) ? 'q4'
      : /^(sem1|s1|semester1)$/.test(h) ? 's1' : /^(sem2|s2|semester2)$/.test(h) ? 's2' : /^(exam1|ex1|e1)$/.test(h) ? 'ex1' : /^(exam2|ex2|e2)$/.test(h) ? 'ex2' : null;
    if (k && map[k] == null) map[k] = i;
  });
  const iC = col(t.headers, /^course$/i), iD = col(t.headers, /description/i), iT = col(t.headers, /teacher/i), iP = col(t.headers, /period/i), iCr = col(t.headers, /att\.? ?credit/i);
  return t.rows.map(r => { const o = { code: text(r[iC]), title: text(r[iD]), teacher: iT >= 0 ? text(r[iT]) : '', period: iP >= 0 ? num(text(r[iP])) : null, credit: iCr >= 0 ? num(text(r[iCr])) : null }; for (const k in map) o[k] = num(text(r[map[k]])); return o; }).filter(r => r.code || r.title);
}

function parseSchedule(html) {
  const t = tables(html, /Schedule/i).find(x => x.headers.length); if (!t) return [];
  const H = t.headers; const iC = col(H, /^course$/i), iD = col(H, /description/i), iP = col(H, /period/i), iT = col(H, /teacher/i), iR = col(H, /room/i), iS = col(H, /status/i);
  return t.rows.map(r => ({ code: text(r[iC]), title: text(r[iD]), period: num(text(r[iP])), teacher: iT >= 0 ? text(r[iT]) : '', room: iR >= 0 ? text(r[iR]) : '', status: iS >= 0 ? text(r[iS]) : '' })).filter(r => r.code && !/dropped|withdrawn/i.test(r.status));
}

function parseTranscript(html) {
  const years = [];
  const groups = String(html).split(/<td[^>]*class="sg-transcript-group"[^>]*>/i).slice(1);
  for (const g of groups) {
    const year = byId(g, 'lblYearValue'), grade = num(byId(g, 'lblGradeValue')), building = byId(g, 'lblBuildingValue');
    const t = tables(g, /Courses/i).find(x => x.headers.length) || tables(g).find(x => x.headers.some(h => /description/i.test(h)));
    if (!t) continue;
    const H = t.headers; const iC = col(H, /^course$/i), iD = col(H, /description/i), i1 = col(H, /sem ?1|^s1$/i), i2 = col(H, /sem ?2|^s2$/i), iCr = col(H, /credit/i);
    const courses = t.rows.map(r => ({ code: text(r[iC]), title: text(r[iD]), s1: i1 >= 0 ? text(r[i1]) : '', s2: i2 >= 0 ? text(r[i2]) : '', credit: iCr >= 0 ? num(text(r[iCr])) : null })).filter(c => c.title && !/total/i.test(c.code + c.title.slice(0, 6)));
    years.push({ year, grade, building, courses });
  }
  const gpa = {};
  const gt = tables(html, /GPA/i).find(x => x.rows.length);
  if (gt) for (const r of gt.rows) { const label = text(r[0]).toLowerCase(), val = text(r[1] || ''); if (!val) continue; if (/unweighted/.test(label)) gpa.unweighted = num(val); else if (/weighted/.test(label)) gpa.weighted = num(val); else if (/rank/.test(label)) gpa.rank = val; }
  return { years, gpa };
}

/** Parse HAC TestScores.aspx → STAAR EOCs, SAT, PSAT, ACT, AP scores */
function parseTestScores(html) {
  const out = { eocs: {}, scores: [], raw: [] };
  for (const t of tables(html)) {
    if (!t.rows.length) continue;
    const H = t.headers.map(h => h.toLowerCase());
    const iTest = col(t.headers, /test|exam|assessment|subtest/i);
    const iDate = col(t.headers, /date/i);
    const iScore = col(t.headers, /score|result|scale|value/i);
    const iLevel = col(t.headers, /level|perf|status|pass|met|master/i);
    for (const r of t.rows) {
      const cells = r.map(text);
      const line = cells.join(' ');
      if (!line || line.length < 3) continue;
      const name = iTest >= 0 ? cells[iTest] : cells[0];
      const date = iDate >= 0 ? (toISO(cells[iDate]) || cells[iDate]) : '';
      const score = iScore >= 0 ? num(cells[iScore]) : num(cells[cells.length - 1]);
      const level = iLevel >= 0 ? cells[iLevel] : cells.find(c => /master|meet|approach|did not|pass/i.test(c)) || '';
      out.raw.push({ name, date, score, level });
      // Auto-detect STAAR EOCs
      if (/staar|eoc/i.test(line)) {
        const key = /english\s*(i|1)\b(?!\s*(i|2))/i.test(line) ? 'eng1' : /english\s*(ii|2)\b/i.test(line) ? 'eng2'
          : /algebra\s*(i|1)\b/i.test(line) ? 'alg1' : /bio/i.test(line) ? 'bio' : /u\.?s\.?\s*hist/i.test(line) ? 'ush' : null;
        if (key) {
          const st = /master/i.test(level + line) ? 'masters' : /meet/i.test(level + line) ? 'meets' : /approach|pass/i.test(level + line) ? 'approaches' : /did not|fail/i.test(level + line) ? 'dnm' : 'approaches';
          out.eocs[key] = { status: st, score, date };
        }
      }
      // Auto-detect SAT / PSAT / ACT / AP
      const mStd = name.match(/\b(PSAT|SAT|ACT|AP)\b/i);
      if (mStd && score != null) out.scores.push({ test: mStd[1].toUpperCase(), name, date, score, level });
    }
  }
  return out;
}

/** Parse HAC MonthlyView.aspx attendance summary (absences & tardies) */
function parseAttendance(html) {
  let absences = 0, tardies = 0;
  for (const m of String(html).matchAll(/title="([^"]+)"/gi)) {
    const t = m[1];
    if (/absent|unexcused|excused/i.test(t) && !/present/i.test(t)) absences++;
    if (/tardy/i.test(t)) tardies++;
  }
  return { absences, tardies };
}

async function hacSync(username, password) {
  const s = await hacLogin(username, password);
  const base = `${HAC}/HomeAccess/Content/Student`;
  const get = async p => { try { const r = await s.go(`${base}/${p}`); return r.status < 400 ? r.html : ''; } catch { return ''; } };
  const [reg, sched, report, transcript, asg, tests, att] = await Promise.all([
    get('Registration.aspx'), get('Classes.aspx'), get('ReportCards.aspx'), get('Transcript.aspx'),
    get('Assignments.aspx'), get('TestScores.aspx'), get('MonthlyView.aspx'),
  ]);
  if (!asg || /LogOnDetails/i.test(asg)) throw httpErr(401, 'HAC signed you out — please sign in again.');

  const student = {
    name: byId(reg, 'lblRegStudentName') || byId(reg, 'StudentName') || text(asg.match(/class="sg-banner-chooser"[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/i)?.[1] || ''),
    grade: num(byId(reg, 'lblGrade')), building: byId(reg, 'lblBuildingName') || byId(reg, 'Building'), counselor: byId(reg, 'lblCounselor'),
  };

  const runs = selectOptions(asg, /ReportCardRuns/i);
  const quarters = {};
  const qKey = o => { const n = num(o.text) ?? num(o.value); return n >= 1 && n <= 6 ? `q${n}` : null; };
  const current = runs?.options.find(o => o.selected) || null;
  const curKey = (current && qKey(current)) || 'q1';
  quarters[curKey] = parseAssignments(asg);
  if (runs && current) {
    const btn = asg.match(/<input\b[^>]*btnRefreshView[^>]*>/i)?.[0];
    for (const o of runs.options) {
      const k = qKey(o); if (!k || k === curKey || num(k.slice(1)) > num(curKey.slice(1))) continue;
      const f = serializeForm(asg); f.set(runs.name, o.value); f.set('__EVENTTARGET', ''); f.set('__EVENTARGUMENT', '');
      if (btn && attr(btn, 'name')) f.set(attr(btn, 'name'), attr(btn, 'value') || 'Refresh View');
      try { const r = await s.post(`${base}/Assignments.aspx`, f); const parsed = parseAssignments(r.html); if (parsed.length) quarters[k] = parsed; } catch { }
    }
  }
  return {
    student, currentQuarter: curKey, quarters,
    schedule: parseSchedule(sched), reportCard: parseReportCard(report), transcript: parseTranscript(transcript),
    testScores: parseTestScores(tests), attendance: parseAttendance(att),
    fetchedAt: new Date().toISOString(),
  };
}

/* ---------------- Frisco ISD Canvas LMS Connector ---------------- */
async function canvasFetchWithSession(getJson) {
  const start = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const end = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const coursesRaw = await getJson('/api/v1/courses?enrollment_state=active&per_page=50&include[]=term&include[]=total_scores');
  if (!Array.isArray(coursesRaw)) return null;
  const courses = coursesRaw.filter(c => c && c.name && !c.access_restricted_by_date).map(c => ({
    id: c.id, name: c.name, code: c.course_code || '', url: `${CANVAS}/courses/${c.id}`,
  }));
  const ctxQuery = courses.slice(0, 15).map(c => `context_codes[]=course_${c.id}`).join('&');
  const [plannerRaw, todoRaw, annRaw, missRaw] = await Promise.all([
    getJson(`/api/v1/planner/items?start_date=${start}&end_date=${end}&per_page=80`).catch(() => []),
    getJson('/api/v1/users/self/todo?per_page=40').catch(() => []),
    ctxQuery ? getJson(`/api/v1/announcements?${ctxQuery}&per_page=15`).catch(() => []) : Promise.resolve([]),
    getJson('/api/v1/users/self/missing_submissions?per_page=30&include[]=course').catch(() => []),
  ]);
  const courseById = new Map(courses.map(c => [c.id, c]));
  const items = [];
  for (const it of Array.isArray(plannerRaw) ? plannerRaw : []) {
    const p = it.plannable || {}; const dt = it.plannable_date || p.due_at || p.todo_date;
    if (!p.title || !dt) continue;
    items.push({
      id: `cv-${it.plannable_type || 'item'}-${it.plannable_id || p.id}`,
      title: p.title, due: String(dt).slice(0, 10), dueAt: dt,
      type: it.plannable_type === 'quiz' ? 'quiz' : it.plannable_type === 'calendar_event' ? 'event' : 'assignment',
      courseId: it.course_id, courseName: it.context_name || courseById.get(it.course_id)?.name || '',
      points: p.points_possible ?? null, submitted: !!it.submissions?.submitted, missing: !!it.submissions?.missing,
      url: it.html_url ? new URL(it.html_url, CANVAS).href : '',
    });
  }
  for (const td of Array.isArray(todoRaw) ? todoRaw : []) {
    const a = td.assignment || {}; if (!a.name) continue;
    const id = `cv-assignment-${a.id}`;
    if (!items.some(x => x.id === id)) items.push({
      id, title: a.name, due: a.due_at ? String(a.due_at).slice(0, 10) : null, dueAt: a.due_at,
      type: 'assignment', courseId: td.course_id, courseName: td.context_name || courseById.get(td.course_id)?.name || '',
      points: a.points_possible ?? null, submitted: false, missing: false, url: td.html_url || a.html_url || '',
    });
  }
  const announcements = (Array.isArray(annRaw) ? annRaw : []).slice(0, 10).map(a => ({
    id: String(a.id), title: a.title || 'Announcement', message: text(a.message || '').slice(0, 220),
    date: a.posted_at ? String(a.posted_at).slice(0, 10) : '', course: courseById.get(Number(String(a.context_code || '').replace('course_', '')))?.name || '',
    url: a.html_url || '',
  }));
  const missing = (Array.isArray(missRaw) ? missRaw : []).map(m => ({
    id: String(m.id), title: m.name, due: m.due_at ? String(m.due_at).slice(0, 10) : '',
    points: m.points_possible ?? null, course: m.course?.name || courseById.get(m.course_id)?.name || '', url: m.html_url || '',
  }));
  return { connected: true, courses, items, announcements, missing, fetchedAt: new Date().toISOString() };
}

/** Attempt Canvas sync using either a saved Canvas API token OR the student's FISD username & password */
async function canvasSync(username, password, canvasToken) {
  if (canvasToken) {
    try {
      const getJson = async ep => {
        const r = await fetch(`${CANVAS}${ep}`, { headers: { Authorization: `Bearer ${canvasToken}`, Accept: 'application/json' } });
        if (!r.ok) return null; return r.json();
      };
      const out = await canvasFetchWithSession(getJson);
      if (out) return { ...out, method: 'token' };
    } catch { }
  }
  // Try direct Canvas credential sign-in (LDAP / Canvas login with the exact same FISD credentials)
  for (const pathTry of ['/login/ldap', '/login/canvas']) {
    try {
      const s = session();
      const loginUrl = `${CANVAS}${pathTry}`;
      const page = await s.go(loginUrl);
      if (page.status >= 400 || !/pseudonym_session/i.test(page.html)) continue;
      const form = serializeForm(page.html);
      form.set('pseudonym_session[unique_id]', username);
      form.set('pseudonym_session[password]', password);
      const res = await s.post(loginUrl, form);
      if (/pseudonym_session\[password\]/i.test(res.html) && /invalid|incorrect/i.test(res.html)) continue;
      const getJson = async ep => {
        const r = await s.go(`${CANVAS}${ep}`, { headers: { Accept: 'application/json' } });
        if (r.status !== 200) return null;
        try { return JSON.parse(r.html.replace(/^while\(1\);/, '')); } catch { return null; }
      };
      const out = await canvasFetchWithSession(getJson);
      if (out) return { ...out, method: 'credentials' };
    } catch { }
  }
  return { connected: false, reason: 'sso', message: 'Frisco ISD Canvas uses ClassLink SSO — add a Canvas access token in Account to sync Canvas automatically.' };
}

/* ---------------- Documents → text (docx / pptx) ---------------- */
function unzip(buf) {
  const files = {}; let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) return files;
  let p = buf.readUInt32LE(eocd + 16); const n = buf.readUInt16LE(eocd + 10);
  for (let i = 0; i < n && p + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    try {
      const lnlen = buf.readUInt16LE(off + 26), lelen = buf.readUInt16LE(off + 28), data = buf.subarray(off + 30 + lnlen + lelen, off + 30 + lnlen + lelen + csize);
      files[name] = method === 8 ? zlib.inflateRawSync(data) : data;
    } catch { }
    p += 46 + nlen + elen + clen;
  }
  return files;
}
function officeText(buf, ext) {
  const z = unzip(buf), xml2txt = x => decode(x.toString('utf8').replace(/<\/(w:p|a:p)>/g, '\n').replace(/<[^>]+>/g, '')).replace(/\n{3,}/g, '\n\n').trim();
  if (ext === 'docx') return z['word/document.xml'] ? xml2txt(z['word/document.xml']) : '';
  const slides = Object.keys(z).filter(k => /^ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a, b) => num(a) - num(b));
  return slides.map((k, i) => `Slide ${i + 1}:\n${xml2txt(z[k])}`).join('\n\n');
}

/* ---------------- AI study packs (Gemini) ---------------- */
const PACK_PROMPT = subjects => `You are an expert high-school study coach for Frisco ISD (Texas). Build a study pack from the provided material.
Return ONLY JSON with this exact shape:
{"title": "short topic name, 2-6 words (e.g. 'Cellular Respiration')",
 "subject": "exactly one of: ${subjects.join(', ')}",
 "summary": "4-6 sentence plain-English summary a high schooler understands immediately",
 "keyPoints": ["8-12 concise must-know points"],
 "cards": [{"front": "term or question", "back": "concise definition/answer (max ~25 words)"}],
 "questions": [{"q": "exam-style multiple choice question", "choices": ["A","B","C","D"], "answer": 0, "explain": "1-2 sentence explanation"}]}
Rules: 15-30 cards covering every important idea; 10-15 questions mixing recall and application (STAAR/AP style when relevant); 4 plausible choices each; "answer" is the 0-based index; vary the correct index.`;

async function gemini(parts) {
  const call = async model => {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } }),
    });
    return { res, data: await res.json().catch(() => ({})) };
  };
  let { res, data } = await call(GEMINI_MODEL);
  if (res.status === 404 && GEMINI_MODEL !== 'gemini-2.5-flash') ({ res, data } = await call('gemini-2.5-flash'));
  if (!res.ok) throw httpErr(502, data?.error?.message ? `AI error: ${data.error.message}` : `AI error (HTTP ${res.status})`);
  const txt = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  try { return JSON.parse(txt.replace(/^\s*```(json)?/, '').replace(/```\s*$/, '').trim()); } catch { throw httpErr(502, 'The AI returned something unexpected. Please try again.'); }
}
function mockPack(label) {
  const cards = [['Mitochondria', 'Organelle where cellular respiration makes ATP'], ['Glycolysis', 'First step; splits glucose in the cytoplasm'], ['Krebs cycle', 'Second step; happens in the mitochondrial matrix'], ['Electron transport chain', 'Final step; makes most ATP using oxygen'], ['ATP', 'Energy currency of the cell'], ['Aerobic', 'Requires oxygen'], ['Anaerobic', 'Does not require oxygen'], ['Fermentation', 'Anaerobic pathway regenerating NAD+']];
  return { title: 'Cellular Respiration', subject: 'Science', summary: `Study pack generated from “${String(label).slice(0, 60)}”. Cellular respiration converts glucose and oxygen into ATP, carbon dioxide, and water across three stages.`, keyPoints: ['Glycolysis occurs in the cytoplasm', 'Krebs cycle occurs in the matrix', 'ETC generates the most ATP', 'Oxygen is the final electron acceptor'], cards: cards.map(([front, back]) => ({ front, back })), questions: [{ q: 'Where does glycolysis occur?', choices: ['Cytoplasm', 'Nucleus', 'Mitochondrial matrix', 'Ribosome'], answer: 0, explain: 'Glycolysis occurs in the cytoplasm.' }, { q: 'Which stage produces the most ATP?', choices: ['Glycolysis', 'Krebs cycle', 'Electron transport chain', 'Fermentation'], answer: 2, explain: 'The ETC produces ~34 ATP.' }] };
}
async function generatePack(body) {
  const subjects = Array.isArray(body.subjects) && body.subjects.length ? body.subjects.slice(0, 20).map(String) : ['Science', 'Math', 'English', 'Social Studies', 'World Language', 'Other'];
  const parts = [{ text: PACK_PROMPT(subjects) + (body.hint ? `\nNote: ${String(body.hint).slice(0, 300)}` : '') + (body.classes ? `\nStudent's classes: ${String(body.classes).slice(0, 600)}` : '') }];
  let label = '';
  if (body.kind === 'youtube') {
    const url = String(body.url || '').trim();
    if (!/^https?:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|live\/)|youtu\.be\/)[\w-]{6,}/i.test(url)) throw httpErr(400, 'Please enter a valid YouTube link.');
    parts.push({ fileData: { fileUri: url.replace('m.youtube.com', 'www.youtube.com') } }); label = url;
  } else if (body.kind === 'file') {
    const name = String(body.name || 'file'), ext = name.split('.').pop().toLowerCase(), mime = String(body.mime || '');
    const buf = Buffer.from(String(body.data || ''), 'base64'); label = name;
    if (!buf.length) throw httpErr(400, 'That file is empty.');
    if (ext === 'docx' || ext === 'pptx') { const t = officeText(buf, ext); if (!t) throw httpErr(400, 'No readable text found in that file.'); parts.push({ text: `MATERIAL (${name}):\n${t.slice(0, 120000)}` }); }
    else if (/^(txt|md|csv)$/.test(ext) || mime.startsWith('text/')) parts.push({ text: `MATERIAL (${name}):\n${buf.toString('utf8').slice(0, 120000)}` });
    else if (/pdf|image\/|audio\/|video\//.test(mime) || /^(pdf|png|jpe?g|webp|heic|heif|mp3|wav|m4a|aac|ogg|mp4|mov|webm)$/.test(ext)) {
      const m = (mime && mime !== 'application/octet-stream') ? mime : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' })[ext];
      parts.push({ inlineData: { mimeType: m, data: buf.toString('base64') } });
    } else throw httpErr(400, `Unsupported file type (.${ext}). Try PDF, Word, PowerPoint, photo, audio, or text.`);
  } else if (body.kind === 'text') {
    const t = String(body.text || '').trim(); if (t.length < 20) throw httpErr(400, 'Paste at least a few sentences.');
    parts.push({ text: `MATERIAL:\n${t.slice(0, 120000)}` }); label = t.slice(0, 40);
  } else throw httpErr(400, 'Unknown source type.');

  if (!GEMINI_KEY) { if (AI_MOCK) return { ...mockPack(label), mock: true }; throw httpErr(503, 'AI study packs need a GEMINI_API_KEY set on the server.'); }
  const out = await gemini(parts);
  const cards = (out.cards || []).filter(c => c && c.front && c.back).slice(0, 60).map(c => ({ front: String(c.front).slice(0, 400), back: String(c.back).slice(0, 600) }));
  const questions = (out.questions || []).filter(q => q && q.q && Array.isArray(q.choices) && q.choices.length >= 2).slice(0, 30).map(q => ({ q: String(q.q), choices: q.choices.slice(0, 5).map(String), answer: Math.max(0, Math.min(q.choices.length - 1, Number(q.answer) || 0)), explain: String(q.explain || '') }));
  if (cards.length < 3) throw httpErr(502, 'Couldn’t extract enough concepts from that source.');
  return { title: String(out.title || 'Study Pack').slice(0, 80), subject: subjects.includes(out.subject) ? out.subject : subjects[subjects.length - 1], summary: String(out.summary || ''), keyPoints: (out.keyPoints || []).map(String).slice(0, 15), cards, questions };
}

/* ---------------- Server routing ---------------- */
const hits = new Map();
function limited(ip, key, max, windowMs) {
  const k = `${ip}:${key}`, now = Date.now(), arr = (hits.get(k) || []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(k, arr); return arr.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 3600000)) hits.delete(k); }, 600000).unref();
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(httpErr(413, 'File too large (max 15 MB).')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(httpErr(400, 'Bad request')); } });
    req.on('error', reject);
  });
}
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const SEC_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const origin = `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`;
  for (const [k, v] of Object.entries(SEC_HEADERS)) res.setHeader(k, v);
  try {
    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/health') return json(res, 200, { ok: true });
      if (url.pathname === '/api/config') return json(res, 200, { ai: !!GEMINI_KEY || AI_MOCK, canvasUrl: CANVAS });
      if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });

      // Sign in with HAC -> auto-create/load DeetWiz Cloud Account + sync HAC & Canvas
      if (url.pathname === '/api/hac/login' || url.pathname === '/api/auth/login') {
        if (limited(ip, 'login', 10, 600000)) return json(res, 429, { error: 'Too many sign-in attempts. Wait a few minutes.' });
        const { username, password } = await readBody(req, 4000);
        if (!username || !password) return json(res, 400, { error: 'Enter your FISD student ID and password.' });
        const u = String(username).trim(), p = String(password);
        const id = acctId(u);
        const existing = loadAccount(id);
        const [hac, canvas] = await Promise.all([hacSync(u, p), canvasSync(u, p, existing?.canvasToken)]);
        const isNew = !existing;
        if (isNew) saveAccount(id, { createdAt: Date.now(), state: null });
        const token = seal({ id, u, p, t: Date.now() });
        return json(res, 200, { token, accountId: id, isNew, account: existing?.state || null, data: hac, canvas });
      }

      // Sync HAC + Canvas using saved token
      if (url.pathname === '/api/hac/sync' || url.pathname === '/api/sync') {
        if (limited(ip, 'sync', 35, 600000)) return json(res, 429, { error: 'Syncing too frequently — wait a moment.' });
        const { token } = await readBody(req, 4000); const c = unseal(token);
        if (!c) return json(res, 401, { error: 'Session expired. Please sign in again.', relogin: true });
        try {
          const existing = loadAccount(c.id || acctId(c.u));
          const [hac, canvas] = await Promise.all([hacSync(c.u, c.p), canvasSync(c.u, c.p, existing?.canvasToken)]);
          return json(res, 200, { data: hac, canvas, account: existing?.state || null });
        } catch (e) { if (e.status === 401) return json(res, 401, { error: e.message, relogin: true }); throw e; }
      }

      // Save DeetWiz account data to server cloud storage (synced across devices!)
      if (url.pathname === '/api/account/save') {
        const { token, state, canvasToken } = await readBody(req, 5 * 1024 * 1024);
        const c = unseal(token); if (!c) return json(res, 401, { error: 'Unauthorized', relogin: true });
        const id = c.id || acctId(c.u);
        const cur = loadAccount(id) || { createdAt: Date.now() };
        if (state) cur.state = state;
        if (canvasToken !== undefined) cur.canvasToken = canvasToken ? String(canvasToken).trim() : null;
        saveAccount(id, cur);
        return json(res, 200, { ok: true, savedAt: Date.now() });
      }

      // Connect Canvas with an optional access token (fallback if FISD ClassLink SSO blocks server password login)
      if (url.pathname === '/api/canvas/connect') {
        const { token, canvasToken } = await readBody(req, 8000);
        const c = unseal(token); if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const cv = await canvasSync(c.u, c.p, String(canvasToken || '').trim());
        if (!cv.connected) return json(res, 401, { error: 'Canvas didn’t accept that token. Generate one in Canvas → Account → Settings → New Access Token.' });
        const id = c.id || acctId(c.u), cur = loadAccount(id) || { createdAt: Date.now() };
        cur.canvasToken = String(canvasToken).trim(); saveAccount(id, cur);
        return json(res, 200, { canvas: cv });
      }

      if (url.pathname === '/api/study/generate') {
        if (limited(ip, 'ai', 25, 3600000)) return json(res, 429, { error: 'Hourly study pack limit reached — try again soon.' });
        return json(res, 200, { pack: await generatePack(await readBody(req, 21 * 1024 * 1024)) });
      }
      return json(res, 404, { error: 'Not found' });
    }
    if (url.pathname === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`); }
    if (url.pathname === '/sitemap.xml') { res.writeHead(200, { 'Content-Type': 'application/xml' }); return res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc><changefreq>weekly</changefreq></url></urlset>`); }

    let file = path.normalize(path.join(PUBLIC, decodeURIComponent(url.pathname)));
    if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) file = path.join(PUBLIC, 'index.html');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': /\.(js|css|html)$/.test(file) ? 'no-cache' : 'public, max-age=86400' });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    if (!e.status) console.error('Server error:', e.message);
    if (!res.headersSent) json(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' });
  }
});

if (require.main === module) server.listen(PORT, () => console.log(`\n  DeetWiz running → http://localhost:${PORT}\n  HAC: ${HAC}   Canvas: ${CANVAS}   AI: ${GEMINI_KEY ? GEMINI_MODEL : AI_MOCK ? 'mock' : 'off'}\n`));
module.exports = { server, parseAssignments, parseReportCard, parseSchedule, parseTranscript, parseTestScores, parseAttendance, tables, serializeForm, officeText, seal, unseal, loadAccount, saveAccount, acctId };
