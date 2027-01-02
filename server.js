/* =========================================================================
   DeetWiz Server v12.1
   - Serves the Apple-styled DeetWiz web app (Elementary K-5, Middle 6-8, HS 9-12)
   - DeetWiz Cloud Accounts (encrypted AES-256-GCM per student ID in data/)
     created automatically from Frisco ISD HAC sign-in so all student data
     syncs seamlessly across phone, tablet, and computer.
   - Deep Frisco ISD HAC Sync: Registration, Schedule, Assignments (all
     quarters Q1–Q4 incl. elementary standards marks), Report Cards, Transcript,
     Texas Test Scores -> Texas Student Portal (multi-year STAAR & EOC),
     SAT / PSAT / ACT / AP, Attendance, and IPRs.
   - Frisco ISD Canvas Sync: automatically connects using the student's
     same FISD credentials (with optional Canvas Access Token or .ics
     Calendar Feed fallback if Portal SSO enforces interactive browser login)
     to pull Canvas courses, upcoming planner items, to-dos, announcements,
     and missing work.
   - Persistent Background AI Study Pack Generator (15–28 progressive cards,
     12–21 progressive Easy/Medium/Hard questions, conditional visual diagrams,
     monotonic % progress persisted in Upstash Redis / local fallback)
   Zero npm dependencies. Node 18+.
   ========================================================================= */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

/* DeetWiz™ — Copyright © 2026 Tejas. All Rights Reserved.
 * Proprietary software. Unauthorized copying, cloning, or redistribution is prohibited.
 * See LICENSE for full terms. */
const APP_VERSION = 'v15.2';
const cleanEnv = v => String(v || '').trim().replace(/^["']+|["']+$/g, '').trim();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA_DIR = path.join(cleanEnv(process.env.DATA_DIR) || path.join(__dirname, 'data'), 'accounts');
const HAC = (cleanEnv(process.env.HAC_BASE) || 'https://hac.friscoisd.org').replace(/\/$/, '');
const CANVAS = (cleanEnv(process.env.CANVAS_BASE) || 'https://fisd.instructure.com').replace(/\/$/, '');
const GEMINI_KEY = cleanEnv(process.env.GEMINI_API_KEY);
const GEMINI_MODEL = cleanEnv(process.env.GEMINI_MODEL) || 'gemini-3.5-flash-lite';
const AI_MOCK = cleanEnv(process.env.AI_MOCK) === '1';
const ADMIN_KEY = cleanEnv(process.env.ADMIN_KEY);
const CONTACT_EMAIL = cleanEnv(process.env.CONTACT_EMAIL);
const PUBLIC_ORIGIN = cleanEnv(process.env.PUBLIC_ORIGIN).replace(/\/$/, '');
const HAC_ORIGIN = (() => { try { return new URL(HAC).origin.toLowerCase(); } catch { return ''; } })();
const CANVAS_ORIGIN = (() => { try { return new URL(CANVAS).origin.toLowerCase(); } catch { return ''; } })();
const AUTH_HOST_ALLOWLIST = ['friscoisd.org', 'instructure.com', 'microsoftonline.com', 'classlink.com'];
const SESSION_MAX_AGE_MS = 365 * 864e5;
const xmlEsc = s => String(s ?? '').replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
function safeHref(raw, base = CANVAS) {
  if (!raw) return '';
  try {
    const u = new URL(String(raw), base);
    return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '';
  } catch { return ''; }
}
function isAllowedAuthUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  let u;
  try { u = new URL(rawUrl); } catch { return false; }
  const orig = u.origin.toLowerCase();
  if ((HAC_ORIGIN && orig === HAC_ORIGIN) || (CANVAS_ORIGIN && orig === CANVAS_ORIGIN)) return true;
  if (u.protocol !== 'https:') return false;
  const host = u.hostname.toLowerCase();
  return AUTH_HOST_ALLOWLIST.some(dom => host === dom || host.endsWith(`.${dom}`));
}
const UPSTASH_URL = cleanEnv(process.env.UPSTASH_REDIS_REST_URL).replace(/\/$/, '');
const UPSTASH_TOKEN = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN);
const SUPABASE_URL = cleanEnv(process.env.SUPABASE_URL).replace(/\/$/, '');
const SUPABASE_KEY = cleanEnv(process.env.SUPABASE_SERVICE_KEY);
const STORAGE_MODE = (UPSTASH_URL && UPSTASH_TOKEN) ? 'upstash' : (SUPABASE_URL && SUPABASE_KEY) ? 'supabase' : 'local';
const storageHealth = { verified: STORAGE_MODE === 'local', lastOkAt: null, lastError: null, unreadableAccounts: 0 };
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};

/* ---------------- Encryption & DeetWiz Cloud Accounts ---------------- */
function loadSecret() {
  const envSec = cleanEnv(process.env.TOKEN_SECRET);
  if (envSec) return crypto.createHash('sha256').update(envSec).digest();
  const f = path.join(__dirname, '.deetwiz-secret');
  try { const k = Buffer.from(fs.readFileSync(f, 'utf8').trim(), 'hex'); if (k.length === 32) return k; } catch { }
  const k = crypto.randomBytes(32); try { fs.writeFileSync(f, k.toString('hex')); } catch { } return k;
}
const SECRET = loadSecret();
const FALLBACK_SECRETS = cleanEnv(process.env.OLD_TOKEN_SECRETS)
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)
  .map(s => crypto.createHash('sha256').update(s).digest());
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', SECRET, iv);
  const enc = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString('base64url');
}
function unsealWithKey(tok, key) {
  try {
    const b = Buffer.from(String(tok), 'base64url'), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8'));
  } catch { return null; }
}
function unseal(tok) {
  const primary = unsealWithKey(tok, SECRET);
  if (primary) return primary;
  for (const fk of FALLBACK_SECRETS) {
    const recovered = unsealWithKey(tok, fk);
    if (recovered) return recovered;
  }
  return null;
}
function extractAuthToken(req, body) {
  if (body?.token) return String(body.token).trim();
  const auth = String(req?.headers?.authorization || '');
  const m = auth.match(/^Bearer\s+(.+)$/i);
  if (m) return m[1].trim();
  const hdr = req?.headers?.['x-deetwiz-token'];
  if (hdr) return String(hdr).trim();
  return '';
}
function unsealSession(tok) {
  if (!tok) return null;
  const c = unseal(tok);
  if (!c || typeof c !== 'object' || c.admin || !c.u) return null;
  const t = Number(c.t);
  if (!Number.isFinite(t) || t <= 0 || Date.now() - t > SESSION_MAX_AGE_MS) return null;
  return c;
}
const accountLocks = new Map();
async function withAccountLock(id, fn) {
  if (!id) return fn();
  const prev = accountLocks.get(id) || Promise.resolve();
  let release;
  const next = new Promise(r => { release = r; });
  const chained = prev.then(() => next, () => next);
  accountLocks.set(id, chained);
  await prev.catch(() => {});
  try {
    return await fn();
  } finally {
    release();
    if (accountLocks.get(id) === chained) accountLocks.delete(id);
  }
}
const acctId = username => crypto.createHmac('sha256', SECRET).update(String(username).trim().toLowerCase()).digest('hex').slice(0, 32);
function accountPath(id) { fs.mkdirSync(DATA_DIR, { recursive: true }); return path.join(DATA_DIR, `${id}.enc`); }

/* Optional Free Permanent Cloud Storage Backends (Upstash Redis REST / Supabase REST)
   Zero npm dependencies — falls back transparently to local encrypted files. */
const UPSTASH_HASH = 'deetwiz:accounts';
const UPSTASH_ARCHIVE_HASH = 'deetwiz:accounts:archive';
const UPSTASH_TEL_KEY = 'deetwiz:telemetry';
const UPSTASH_TEL_BACKUP = 'deetwiz:telemetry:backup';
const UPSTASH_SNAP_PREFIX = 'deetwiz:snapshot:';
let lastSnapshotDay = '';
const TELEMETRY_FILE = path.join(path.dirname(DATA_DIR), 'telemetry.enc');
const LIVE_TTL_MS = 90000;
const dayKeyCT = (ts = Date.now()) => {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts)); }
  catch { return new Date(ts).toISOString().slice(0, 10); }
};
const cleanId = (v, min = 4, max = 48) => {
  const s = String(v || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
  return s.length >= min ? s.slice(0, max) : '';
};
const liveSessions = new Map();
let telState = null;
let telLoaded = false;
let telLoadPromise = null;
let telCloudReadFailed = false;
const TEL_MIN_CLOUD_MS = 3 * 60 * 1000;
let telSaveTimer = null;
let telFlushing = false;
let telLastCloudFlushAt = 0;

function freshTelemetry() {
  return {
    version: 2,
    createdAt: Date.now(),
    firstVisitAt: null,
    updatedAt: Date.now(),
    peakConcurrentAllTime: 0,
    peakConcurrentAt: 0,
    totals: { visits: 0, uniqueVisitors: 0, installs: 0, signups: 0, syncs: 0, packs: 0 },
    devices: {},
    daily: {},
  };
}
function normalizeTelemetry(raw) {
  const base = freshTelemetry();
  if (!raw || typeof raw !== 'object') return base;
  const out = Object.assign(base, raw);
  out.totals = Object.assign({ visits: 0, uniqueVisitors: 0, installs: 0, signups: 0, syncs: 0, packs: 0 }, raw.totals || {});
  out.devices = (raw.devices && typeof raw.devices === 'object') ? { ...raw.devices } : {};
  out.daily = (raw.daily && typeof raw.daily === 'object') ? { ...raw.daily } : {};
  return out;
}
function compactOldDaily(st, today = dayKeyCT()) {
  const cutoff = dayKeyCT(Date.now() - 2 * 864e5);
  for (const [dk, b] of Object.entries(st.daily || {})) {
    if (!b || typeof b !== 'object') continue;
    if (Array.isArray(b.visitorIds)) {
      b.uniqueCount = Math.max(b.uniqueCount || 0, b.visitorIds.length);
      if (dk < cutoff && dk !== today) delete b.visitorIds;
    }
  }
}
function ensureDaily(st, day = dayKeyCT()) {
  if (!st.daily[day]) st.daily[day] = { visits: 0, uniqueCount: 0, signups: 0, installs: 0, syncs: 0, packs: 0, peakConcurrent: 0, visitorIds: [] };
  if (!Array.isArray(st.daily[day].visitorIds)) st.daily[day].visitorIds = [];
  compactOldDaily(st, day);
  return st.daily[day];
}
/** Monotonic Day-1 union merge so deploys, cold boots, or concurrent containers can NEVER wipe or shrink history */
function mergeTelemetry(remoteRaw, localRaw) {
  const r = normalizeTelemetry(remoteRaw), l = normalizeTelemetry(localRaw);
  const out = freshTelemetry();
  const minPos = (...vals) => {
    const valid = vals.filter(v => typeof v === 'number' && v > 0);
    return valid.length ? Math.min(...valid) : null;
  };
  out.createdAt = minPos(r.createdAt, l.createdAt) || Date.now();
  out.firstVisitAt = minPos(r.firstVisitAt, l.firstVisitAt);
  out.updatedAt = Math.max(r.updatedAt || 0, l.updatedAt || 0, Date.now());
  if ((r.peakConcurrentAllTime || 0) >= (l.peakConcurrentAllTime || 0)) {
    out.peakConcurrentAllTime = r.peakConcurrentAllTime || 0;
    out.peakConcurrentAt = r.peakConcurrentAt || l.peakConcurrentAt || 0;
  } else {
    out.peakConcurrentAllTime = l.peakConcurrentAllTime || 0;
    out.peakConcurrentAt = l.peakConcurrentAt || r.peakConcurrentAt || 0;
  }

  // Union all devices ever seen (keep earliest firstSeen, sticky installed/notif, max visits)
  out.devices = {};
  const devIds = new Set([...Object.keys(r.devices || {}), ...Object.keys(l.devices || {})]);
  for (const id of devIds) {
    const a = r.devices?.[id], b = l.devices?.[id];
    if (!a) { out.devices[id] = { ...b }; continue; }
    if (!b) { out.devices[id] = { ...a }; continue; }
    const newer = (b.lastSeen || 0) >= (a.lastSeen || 0) ? b : a;
    out.devices[id] = {
      ...newer,
      firstSeen: minPos(a.firstSeen, b.firstSeen) || newer.firstSeen || Date.now(),
      lastSeen: Math.max(a.lastSeen || 0, b.lastSeen || 0),
      visits: Math.max(a.visits || 0, b.visits || 0),
      source: (a.source && a.source !== 'direct') ? a.source : (b.source || 'direct'),
      installed: !!(a.installed || b.installed),
      installedAt: minPos(a.installedAt, b.installedAt),
      installPlatform: a.installPlatform || b.installPlatform || newer.platform,
      notif: !!(a.notif || b.notif),
      accountId: b.accountId || a.accountId || null,
    };
  }
  const allDevVals = Object.values(out.devices);
  const earliestDev = minPos(...allDevVals.map(d => d.firstSeen));
  out.firstVisitAt = minPos(out.firstVisitAt, earliestDev);

  // Union EVERY daily bucket from Day 1 forever (never drop old days!)
  out.daily = {};
  const days = new Set([...Object.keys(r.daily || {}), ...Object.keys(l.daily || {})]);
  for (const dk of days) {
    const a = r.daily?.[dk] || {}, b = l.daily?.[dk] || {};
    const ids = new Set([...(Array.isArray(a.visitorIds) ? a.visitorIds : []), ...(Array.isArray(b.visitorIds) ? b.visitorIds : [])]);
    const uniqueCount = Math.max(a.uniqueCount || 0, b.uniqueCount || 0, ids.size);
    const mergedDay = {
      visits: Math.max(a.visits || 0, b.visits || 0),
      uniqueCount,
      signups: Math.max(a.signups || 0, b.signups || 0),
      installs: Math.max(a.installs || 0, b.installs || 0),
      syncs: Math.max(a.syncs || 0, b.syncs || 0),
      packs: Math.max(a.packs || 0, b.packs || 0),
      peakConcurrent: Math.max(a.peakConcurrent || 0, b.peakConcurrent || 0),
    };
    if (ids.size) mergedDay.visitorIds = [...ids].slice(0, 10000);
    out.daily[dk] = mergedDay;
  }
  compactOldDaily(out);

  // Monotonic all-time totals (never go backward!)
  const devVisitsSum = allDevVals.reduce((acc, d) => acc + (d.visits || 0), 0);
  const devInstallsSum = allDevVals.filter(d => d.installed).length;
  out.totals = {
    visits: Math.max(r.totals?.visits || 0, l.totals?.visits || 0, devVisitsSum),
    uniqueVisitors: Math.max(r.totals?.uniqueVisitors || 0, l.totals?.uniqueVisitors || 0, allDevVals.length),
    installs: Math.max(r.totals?.installs || 0, l.totals?.installs || 0, devInstallsSum),
    signups: Math.max(r.totals?.signups || 0, l.totals?.signups || 0),
    syncs: Math.max(r.totals?.syncs || 0, l.totals?.syncs || 0),
    packs: Math.max(r.totals?.packs || 0, l.totals?.packs || 0),
  };
  return out;
}
function loadTelemetryLocal() {
  try { return unseal(fs.readFileSync(TELEMETRY_FILE, 'utf8')); } catch { return null; }
}
function saveTelemetryLocal(sealedStr) {
  try {
    fs.mkdirSync(path.dirname(TELEMETRY_FILE), { recursive: true });
    const tmp = `${TELEMETRY_FILE}.tmp`;
    fs.writeFileSync(tmp, sealedStr, 'utf8');
    fs.renameSync(tmp, TELEMETRY_FILE);
  } catch (e) { console.error('Local telemetry save failed:', e.message); }
}
async function readCloudTelemetry() {
  if (STORAGE_MODE === 'upstash') {
    const primary = await upstashCmd(['GET', UPSTASH_TEL_KEY]);
    let parsed = primary ? unseal(primary) : null;
    if (!parsed) {
      const backup = await upstashCmd(['GET', UPSTASH_TEL_BACKUP]).catch(() => null);
      if (backup) parsed = unseal(backup);
    }
    return { ok: true, data: parsed };
  }
  if (STORAGE_MODE === 'supabase') {
    const rows = await supaReq(`deetwiz_accounts?id=eq.__telemetry__&select=payload`);
    const parsed = (Array.isArray(rows) && rows[0]?.payload) ? unseal(rows[0].payload) : null;
    return { ok: true, data: parsed };
  }
  return { ok: true, data: null };
}
async function ensureTelemetryLoaded() {
  if (telLoaded && telState && !telCloudReadFailed) return telState;
  if (telLoadPromise) return telLoadPromise;
  telLoadPromise = (async () => {
    let remote = null;
    if (STORAGE_MODE !== 'local') {
      try {
        const res = await readCloudTelemetry();
        remote = res.data;
        telCloudReadFailed = false;
      } catch (e) {
        telCloudReadFailed = true;
        console.error(`${STORAGE_MODE} telemetry load failed (will retry before cloud write):`, e.message);
      }
    }
    const local = loadTelemetryLocal();
    const prev = telState;
    let merged = freshTelemetry();
    if (local) merged = mergeTelemetry(merged, local);
    if (remote) merged = mergeTelemetry(remote, merged);
    if (prev) merged = mergeTelemetry(merged, prev);
    telState = merged;
    telLoaded = true;
    return telState;
  })();
  try { return await telLoadPromise; }
  finally { telLoadPromise = null; }
}
async function flushTelemetry(urgent = false) {
  clearTimeout(telSaveTimer); telSaveTimer = null;
  if (!telState || telFlushing) return;
  telFlushing = true;
  try {
    compactOldDaily(telState);
    // Cap devices map to most recent 10000 while keeping totals.uniqueVisitors monotonic forever
    const devKeys = Object.keys(telState.devices);
    telState.totals.uniqueVisitors = Math.max(telState.totals.uniqueVisitors || 0, devKeys.length);
    if (devKeys.length > 10000) {
      devKeys.sort((a, b) => (telState.devices[a].lastSeen || 0) - (telState.devices[b].lastSeen || 0));
      for (const k of devKeys.slice(0, devKeys.length - 10000)) delete telState.devices[k];
    }

    // Throttle non-urgent cloud writes (minimum 3 min between flushes) to preserve Upstash free-tier quota
    const now = Date.now();
    const throttled = STORAGE_MODE !== 'local' && !urgent && telLastCloudFlushAt > 0 && (now - telLastCloudFlushAt < TEL_MIN_CLOUD_MS);
    if (throttled) {
      telState.updatedAt = now;
      saveTelemetryLocal(seal(telState));
      const waitMs = Math.max(4500, TEL_MIN_CLOUD_MS - (now - telLastCloudFlushAt));
      if (!telSaveTimer) telSaveTimer = setTimeout(() => { flushTelemetry(false).catch(() => {}); }, waitMs);
      return;
    }

    // Before writing to cloud, ALWAYS merge with latest remote snapshot so deploys/races can NEVER wipe history!
    if (STORAGE_MODE !== 'local') {
      try {
        const res = await readCloudTelemetry();
        telCloudReadFailed = false;
        if (res.data) telState = mergeTelemetry(res.data, telState);
      } catch (e) {
        // Cloud read failed — save locally ONLY, NEVER overwrite remote with potentially incomplete memory state!
        telCloudReadFailed = true;
        console.error(`${STORAGE_MODE} pre-write merge read failed (skipping overwrite to protect history):`, e.message);
        saveTelemetryLocal(seal(telState));
        return;
      }
    }

    telState.updatedAt = Date.now();
    const sealed = seal(telState);
    saveTelemetryLocal(sealed);
    if (STORAGE_MODE === 'upstash') {
      try {
        await upstashCmd(['SET', UPSTASH_TEL_KEY, sealed]);
        if (urgent) await upstashCmd(['SET', UPSTASH_TEL_BACKUP, sealed]).catch(() => {});
        const snapDay = dayKeyCT();
        if (lastSnapshotDay !== snapDay) {
          lastSnapshotDay = snapDay;
          // Save an immutable daily snapshot (30-day TTL) so point-in-time recovery always exists in Upstash!
          await upstashCmd(['SET', `${UPSTASH_SNAP_PREFIX}${snapDay}`, sealed, 'EX', String(30 * 86400)]).catch(() => {});
        }
        telLastCloudFlushAt = Date.now();
      } catch (e) { console.error('Upstash telemetry save failed:', e.message); }
    } else if (STORAGE_MODE === 'supabase') {
      try {
        await supaReq('deetwiz_accounts', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify({ id: '__telemetry__', payload: sealed, updated_at: new Date().toISOString() }),
        });
        telLastCloudFlushAt = Date.now();
      } catch (e) { console.error('Supabase telemetry save failed:', e.message); }
    }
  } finally {
    telFlushing = false;
  }
}
function scheduleTelemetrySave(immediate = false) {
  if (immediate) { flushTelemetry(true).catch(() => {}); return; }
  const delay = (STORAGE_MODE !== 'local' && telLastCloudFlushAt > 0)
    ? Math.max(4500, TEL_MIN_CLOUD_MS - (Date.now() - telLastCloudFlushAt))
    : 4500;
  if (!telSaveTimer) telSaveTimer = setTimeout(() => { flushTelemetry(false).catch(() => {}); }, delay);
}
function pruneLive(now = Date.now()) {
  for (const [sid, s] of liveSessions) if (now - s.lastSeen > LIVE_TTL_MS) liveSessions.delete(sid);
}
async function recordMetricEvent(kind) {
  const st = await ensureTelemetryLoaded();
  const d = ensureDaily(st);
  if (kind === 'signup') { st.totals.signups++; d.signups++; scheduleTelemetrySave(true); }
  else if (kind === 'sync') { st.totals.syncs++; d.syncs++; scheduleTelemetrySave(false); }
  else if (kind === 'pack') { st.totals.packs++; d.packs++; scheduleTelemetrySave(false); }
}
async function recordTelemetryPing(body = {}) {
  const st = await ensureTelemetryLoaded();
  const now = Date.now(), today = dayKeyCT(now);
  const event = ['open', 'heartbeat', 'route', 'install', 'leave'].includes(body.event) ? body.event : 'heartbeat';
  const deviceId = cleanId(body.deviceId, 6, 48);
  const sid = cleanId(body.sid, 6, 48) || deviceId;
  if (!sid) return { ok: false };

  if (event === 'leave') {
    liveSessions.delete(sid);
    return { ok: true };
  }

  const platform = ['ios', 'android', 'desktop'].includes(body.platform) ? body.platform : 'desktop';
  const browser = ['safari', 'chrome', 'edge', 'firefox', 'inapp', 'other'].includes(body.browser) ? body.browser : 'other';
  const source = ['snapchat', 'instagram', 'tiktok', 'facebook', 'x', 'discord', 'direct', 'other'].includes(body.source) ? body.source : 'direct';
  const standalone = !!body.standalone;
  const notif = !!body.notif;
  const route = String(body.route || 'home').replace(/[^a-z0-9/_-]/gi, '').slice(0, 32) || 'home';
  const tok = body.token ? unsealSession(body.token) : null;
  const accountId = tok ? (tok.id || acctId(tok.u)) : null;

  pruneLive(now);
  const prevLive = liveSessions.get(sid);
  liveSessions.set(sid, {
    sid, deviceId: deviceId || sid, accountId,
    platform, browser, source, standalone, notif, route,
    joinedAt: prevLive?.joinedAt || now,
    lastSeen: now,
  });

  // Track peak concurrent count (distinct devices online right now!)
  const onlineNow = new Set([...liveSessions.values()].map(x => x.deviceId)).size;
  const d = ensureDaily(st, today);
  let urgentSave = false;
  if (onlineNow > (d.peakConcurrent || 0)) d.peakConcurrent = onlineNow;
  if (onlineNow > (st.peakConcurrentAllTime || 0)) {
    st.peakConcurrentAllTime = onlineNow;
    st.peakConcurrentAt = now;
    urgentSave = true;
  }

  if (deviceId) {
    let dev = st.devices[deviceId];
    if (!dev) {
      dev = { firstSeen: now, lastSeen: now, visits: 0, platform, browser, source, installed: false, installedAt: null, notif, accountId };
      st.devices[deviceId] = dev;
      if (!st.firstVisitAt || now < st.firstVisitAt) st.firstVisitAt = now;
      st.totals.uniqueVisitors = Math.max(st.totals.uniqueVisitors || 0, Object.keys(st.devices).length);
      urgentSave = true;
    }
    dev.lastSeen = now;
    dev.platform = platform;
    dev.browser = browser;
    if (source !== 'direct' && (!dev.source || dev.source === 'direct')) dev.source = source;
    if (notif) dev.notif = true;
    if (accountId) dev.accountId = accountId;
    if (event === 'open') {
      dev.visits = (dev.visits || 0) + 1;
      st.totals.visits++;
      d.visits++;
    }
    if (d.visitorIds.length < 10000 && !d.visitorIds.includes(deviceId)) {
      d.visitorIds.push(deviceId);
      d.uniqueCount = Math.max(d.uniqueCount || 0, d.visitorIds.length);
    }
    if ((event === 'install' || standalone) && !dev.installed) {
      dev.installed = true;
      dev.installedAt = now;
      dev.installPlatform = platform;
      st.totals.installs++;
      d.installs++;
      urgentSave = true;
    }
  }
  scheduleTelemetrySave(urgentSave);
  return { ok: true, onlineNow };
}
function resetTelemetryForTests() {
  liveSessions.clear();
  telState = freshTelemetry();
  telLoaded = true;
  telLoadPromise = null;
  telCloudReadFailed = false;
  telFlushing = false;
  telLastCloudFlushAt = 0;
  clearTimeout(telSaveTimer); telSaveTimer = null;
}
async function upstashCmd(args, retries = 1) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 10000);
    try {
      const r = await fetch(UPSTASH_URL, {
        method: 'POST',
        signal: ctrl.signal,
        headers: { Authorization: `Bearer ${UPSTASH_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
      });
      if (!r.ok) {
        let detail = '';
        try { const errBody = await r.text(); const parsed = JSON.parse(errBody); detail = parsed?.error || errBody; } catch {}
        throw new Error(`Upstash HTTP ${r.status}${detail ? `: ${String(detail).slice(0, 180)}` : ''}`);
      }
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      storageHealth.verified = true;
      storageHealth.lastOkAt = Date.now();
      storageHealth.lastError = null;
      return d.result;
    } catch (e) {
      lastErr = e;
      if (attempt < retries) await new Promise(res => setTimeout(res, 250));
    } finally { clearTimeout(to); }
  }
  storageHealth.verified = false;
  storageHealth.lastError = lastErr?.message || 'Upstash request failed';
  throw lastErr;
}
async function supaReq(ep, opts = {}) {
  const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 10000);
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${ep}`, {
      ...opts,
      signal: ctrl.signal,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        ...(opts.headers || {}),
      },
    });
    if (!r.ok) throw new Error(`Supabase HTTP ${r.status}`);
    storageHealth.verified = true;
    storageHealth.lastOkAt = Date.now();
    storageHealth.lastError = null;
    if (r.status === 204) return null;
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  } catch (e) {
    storageHealth.verified = false;
    storageHealth.lastError = e.message;
    throw e;
  } finally { clearTimeout(to); }
}

function loadAccountLocal(id) {
  try { return unseal(fs.readFileSync(accountPath(id), 'utf8')); } catch { return null; }
}
function saveAccountLocal(id, sealedStr) {
  try {
    const p = accountPath(id), tmp = `${p}.tmp`;
    fs.writeFileSync(tmp, sealedStr, 'utf8');
    fs.renameSync(tmp, p);
    return true;
  } catch (e) { console.error('Local account save failed:', e.message); return false; }
}

async function loadAccount(id) {
  if (STORAGE_MODE === 'upstash') {
    try {
      const sealed = (await upstashCmd(['HGET', UPSTASH_HASH, id])) || (await upstashCmd(['HGET', UPSTASH_ARCHIVE_HASH, id]).catch(() => null));
      if (sealed) return unseal(sealed);
    } catch (e) { console.error('Upstash read fallback:', e.message); }
  } else if (STORAGE_MODE === 'supabase') {
    try {
      const rows = await supaReq(`deetwiz_accounts?id=eq.${encodeURIComponent(id)}&select=payload`);
      if (Array.isArray(rows) && rows[0]?.payload) return unseal(rows[0].payload);
    } catch (e) { console.error('Supabase read fallback:', e.message); }
  }
  return loadAccountLocal(id);
}
async function saveAccount(id, payload) {
  const obj = { ...payload, updatedAt: Date.now() };
  const sealed = seal(obj);
  saveAccountLocal(id, sealed);
  invalidateCohortCacheForAccount(id, obj);
  if (STORAGE_MODE === 'upstash') {
    try {
      await upstashCmd(['HSET', UPSTASH_HASH, id, sealed]);
      await upstashCmd(['HSET', UPSTASH_ARCHIVE_HASH, id, sealed]).catch(() => {});
      return true;
    } catch (e) { console.error('Upstash save failed:', e.message); }
  } else if (STORAGE_MODE === 'supabase') {
    try {
      await supaReq('deetwiz_accounts', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ id, payload: sealed, updated_at: new Date().toISOString() }),
      });
      return true;
    } catch (e) { console.error('Supabase save failed:', e.message); }
  }
  return true;
}
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a || '')).digest();
  const hb = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(ha, hb);
}
async function deleteAccount(id) {
  if (!/^[a-f0-9]{16,64}$/i.test(String(id || ''))) return false;
  let removed = false;
  if (STORAGE_MODE === 'upstash') {
    try {
      const n = await upstashCmd(['HDEL', UPSTASH_HASH, id]);
      await upstashCmd(['HDEL', UPSTASH_ARCHIVE_HASH, id]).catch(() => {});
      if (n > 0) removed = true;
    } catch (e) { console.error('Upstash delete failed:', e.message); }
  } else if (STORAGE_MODE === 'supabase') {
    try {
      await supaReq(`deetwiz_accounts?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      removed = true;
    } catch (e) { console.error('Supabase delete failed:', e.message); }
  }
  try {
    const p = accountPath(id);
    if (fs.existsSync(p)) { fs.unlinkSync(p); removed = true; }
  } catch { }
  if (removed) cohortGpaCache.clear();
  return removed;
}
/* ---------------- Privacy-Preserving Same-School, Same-Grade Hypothetical Rank ---------------- */
// 2026-28 UIL Realignment Frisco ISD High School campus profiles (enrollments / 4 for per-grade cohort size,
// plus campus-calibrated 12th-grade FISD 6.0 GPA median, upper/lower spread, and Top 10% dynamics).
const FISD_CAMPUS_PROFILES = {
  wakeland: { name: 'Wakeland High School', size: 561, med12: 4.55, sdUp: 0.62, sdLo: 0.78, tier: 'very-high' },
  reedy: { name: 'Reedy High School', size: 538, med12: 4.54, sdUp: 0.61, sdLo: 0.78, tier: 'very-high' },
  'lebanon trail': { name: 'Lebanon Trail High School', size: 524, med12: 4.56, sdUp: 0.62, sdLo: 0.77, tier: 'very-high' },
  independence: { name: 'Independence High School', size: 430, med12: 4.57, sdUp: 0.62, sdLo: 0.77, tier: 'very-high' },
  centennial: { name: 'Centennial High School', size: 484, med12: 4.55, sdUp: 0.62, sdLo: 0.78, tier: 'very-high' },
  liberty: { name: 'Liberty High School', size: 469, med12: 4.52, sdUp: 0.61, sdLo: 0.79, tier: 'high' },
  heritage: { name: 'Heritage High School', size: 503, med12: 4.47, sdUp: 0.61, sdLo: 0.80, tier: 'strong' },
  'lone star': { name: 'Lone Star High School', size: 482, med12: 4.41, sdUp: 0.61, sdLo: 0.82, tier: 'strong' },
  frisco: { name: 'Frisco High School', size: 446, med12: 4.43, sdUp: 0.61, sdLo: 0.81, tier: 'strong' },
  memorial: { name: 'Memorial High School', size: 380, med12: 4.44, sdUp: 0.61, sdLo: 0.81, tier: 'strong' },
  emerson: { name: 'Emerson High School', size: 463, med12: 4.48, sdUp: 0.61, sdLo: 0.80, tier: 'strong' },
  'panther creek': { name: 'Panther Creek High School', size: 338, med12: 4.39, sdUp: 0.60, sdLo: 0.82, tier: 'rising' },
};
// FISD 6.0 GPA grade-level offset (9th graders can typically take only 0-1 AP + Adv + required Tier I
// electives, whereas 11th-12th graders stack 3-6 AP/Dual Credit Tier III courses).
const FISD_GRADE_SHIFT = {
  9: { dMed: -0.24, sdScale: 0.90 },
  10: { dMed: -0.14, sdScale: 0.94 },
  11: { dMed: -0.05, sdScale: 0.98 },
  12: { dMed: 0.00, sdScale: 1.00 },
};

function normalizeCampusKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/\b(frisco\s*isd|fisd|high\s*school|middle\s*school|elementary\s*school|hs|ms|es|mavericks|raccoons|coyotes|knights|titans|redhawks|trail\s*blazers|rangers|lions|warriors|wolverines|panthers|hawks)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
function getCampusProfile(schoolName) {
  const raw = String(schoolName || '').trim();
  const key = normalizeCampusKey(raw);
  const isNonHs = /\b(?:middle|elementary|intermediate|flex|ctec|ms|es)\b/i.test(raw);
  if (!isNonHs && key) {
    if (FISD_CAMPUS_PROFILES[key]) return { key, ...FISD_CAMPUS_PROFILES[key] };
    if (key.length >= 4) {
      for (const [k, prof] of Object.entries(FISD_CAMPUS_PROFILES)) {
        const kRe = new RegExp(`(?:^|\\s)${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s|$)`);
        const keyRe = new RegExp(`(?:^|\\s)${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\s|$)`);
        if (kRe.test(key) || keyRe.test(k)) return { key: k, ...prof };
      }
    }
  }
  return { key: isNonHs ? `nonhs:${key || 'other'}` : (key || 'fisd'), name: raw || 'Frisco ISD High School', size: 485, med12: 4.48, sdUp: 0.61, sdLo: 0.80, tier: 'strong' };
}
function parseGradeValue(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  if (/^(pk|pre-?k)$/i.test(s)) return 'PK';
  if (/^(k|kg|kinder(?:garten)?)$/i.test(s)) return 'K';
  if (/^freshman$/i.test(s)) return 9;
  if (/^sophomore$/i.test(s)) return 10;
  if (/^junior$/i.test(s)) return 11;
  if (/^senior$/i.test(s)) return 12;
  const m = s.match(/\b(0?[1-9]|1[0-2])(?:st|nd|rd|th)?\b/i);
  if (m) {
    const n = Number(m[1]);
    if (n >= 1 && n <= 12) return n;
  }
  return null;
}
function inferGradeFromCourses(courses = [], transcript = []) {
  const scores = { 9: 0, 10: 0, 11: 0, 12: 0 };
  const add = (g, pts) => { if (scores[g] != null) scores[g] += pts; };
  const list = Array.isArray(courses) ? courses : [];
  for (const c of list) {
    if (!c || c.isWaiver) continue;
    const code = String(c.code || '').toUpperCase().trim();
    const title = String(c.name || c.title || '').trim();
    const hay = `${code} ${title}`;
    // 1. Authoritative Frisco ISD catalog code prefixes
    if (/^ELA11\d/i.test(code)) add(9, 7);
    else if (/^ELA12\d/i.test(code)) add(10, 7);
    else if (/^ELA13\d/i.test(code)) add(11, 7);
    else if (/^ELA14\d/i.test(code)) add(12, 7);
    if (/^SST11\d/i.test(code)) add(9, 4);
    else if (/^SST12\d/i.test(code)) add(10, 4);
    else if (/^SST13\d/i.test(code)) add(11, 5);
    else if (/^SST14\d/i.test(code)) add(12, 5);
    if (/^SCI11\d/i.test(code)) add(9, 3);
    else if (/^SCI12\d/i.test(code)) add(10, 3);
    else if (/^SCI13\d/i.test(code)) add(11, 2);
    // 2. Title-based matching (works even when codes are missing or abbreviated!)
    if (/\b(?:english|eng|ela)\s*(?:i|1)(?!\d|i|v)\b|\bgt\s*humanities\s*(?:i|1)(?!\d|i)\b|\bhumanities\s*(?:i|1)(?!\d|i)\b/i.test(title)) add(9, 6);
    if (/\b(?:english|eng|ela)\s*(?:ii|2)(?!\d|i)\b|\bgt\s*humanities\s*(?:ii|2)(?!\d|i)\b|\bhumanities\s*(?:ii|2)(?!\d|i)\b/i.test(title)) add(10, 6);
    if (/\b(?:english|eng|ela)\s*(?:iii|3)\b|\bap\s*eng(?:lish)?\s*lang|\bap\s*lang\b/i.test(title)) add(11, 6);
    if (/\b(?:english|eng|ela)\s*(?:iv|4)\b|\bap\s*eng(?:lish)?\s*lit|\bap\s*lit\b/i.test(title)) add(12, 6);
    if (/\bap\s*human\s*geo|\bhuman\s*geo|\bworld\s*geo/i.test(title)) add(9, 4);
    if (/\bap\s*world\s*hist|\bworld\s*hist/i.test(title)) add(10, 4);
    if (/\bu\.?\s*s\.?\s*hist|\bapush\b|\bap\s*u\.?\s*s\.?/i.test(title)) add(11, 5);
    if (/\bgovernment\b|\bap\s*gov|\bmacroecon|\bmicroecon|\beconomics\b/i.test(title)) add(12, 5);
    if (/\bbiology\b/i.test(title) && !/\bap\s*bio|\bib\s*bio/i.test(title)) add(9, 3);
    if (/\bchemistry\b/i.test(title) && !/\bap\s*chem|\bib\s*chem|\borganic/i.test(title)) add(10, 3);
    if (/\bphysics\b/i.test(title) && !/\bap\s*physics\s*c\b/i.test(title)) add(11, 2);
    if (/\bintro.*eng(?:ineering|r)|\bpltw\s*ied\b|\bCATE03742/i.test(hay)) add(9, 1.5);
  }
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (ranked[0][1] >= 3 && ranked[0][1] > ranked[1][1]) return Number(ranked[0][0]);

  // 3. Completed prior-year transcript inference (e.g. only 8th-grade HS credits done -> 9th!)
  const now = new Date();
  const curStartYr = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const txList = Array.isArray(transcript) ? transcript : (Array.isArray(transcript?.years) ? transcript.years : []);
  let maxPrior = 0, curYrGrade = 0;
  for (const t of txList) {
    if (!t || t.status === 'planned') continue;
    const g = Number(t.gradeLevel ?? t.grade);
    if (!Number.isFinite(g) || g < 6 || g > 12) continue;
    const ym = String(t.year || '').match(/20\d{2}/);
    const sy = ym ? Number(ym[0]) : 0;
    if (sy >= curStartYr) curYrGrade = Math.max(curYrGrade, g);
    else maxPrior = Math.max(maxPrior, g);
  }
  if (curYrGrade >= 9 && curYrGrade <= 12) return curYrGrade;
  if (maxPrior >= 8 && maxPrior <= 11) return maxPrior + 1;
  if (maxPrior === 12) return 12;
  if (ranked[0][1] > 0) return Number(ranked[0][0]);
  return null;
}
function extractHacGrade({ reg = '', sched = '', report = '', transcriptHtml = '', asg = '' } = {}) {
  // 1. Direct Registration.aspx IDs (varies slightly across eSchoolPlus/HAC builds)
  for (const id of ['lblGrade', 'lblRegGrade', 'lblGradeLevel', 'lblGradeValue', 'Grade']) {
    const val = parseGradeValue(byId(reg, id));
    if (val != null) return val;
  }
  // 2. Label/cell pairs & headers across Registration, ReportCards, Transcript, Classes, Assignments
  const pages = [reg, report, transcriptHtml, sched, asg];
  const patterns = [
    /id="[^"]*lbl[^"]*Grade[^"]*"[^>]*>([\s\S]{1,40}?)<\//i,
    /<(?:td|th|span|label|b|strong)\b[^>]*>\s*Grade(?:\s*Level)?\s*:?\s*<\/(?:td|th|span|label|b|strong)>\s*<(?:td|span|div|label)\b[^>]*>([\s\S]{1,40}?)<\//i,
    /\bGrade\s*(?:Level)?\s*[:#]\s*(0?[1-9]|1[0-2]|PK|Pre-?K|KG|K|Freshman|Sophomore|Junior|Senior)\b/i,
  ];
  for (const html of pages) {
    if (!html) continue;
    for (const re of patterns) {
      const m = html.match(re);
      if (m) {
        const val = parseGradeValue(text(m[1]));
        if (val != null) return val;
      }
    }
  }
  return null;
}
function detectHsGrade(grade, gradYear, ctx = null) {
  const gNum = Number(String(grade ?? '').match(/\d+/)?.[0]);
  if (Number.isFinite(gNum) && gNum >= 9 && gNum <= 12) return gNum;
  if (ctx) {
    const fromCourses = inferGradeFromCourses(ctx.classes, ctx.transcript);
    if (fromCourses >= 9 && fromCourses <= 12) return fromCourses;
  }
  const gy = Number(gradYear);
  if (Number.isFinite(gy) && gy >= 2024 && gy <= 2036) {
    const now = new Date();
    const springYr = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
    const derived = 12 - (gy - springYr);
    if (derived >= 9 && derived <= 12) return derived;
  }
  return null;
}
function serverWeightedPoints(grade, tier) {
  if (grade == null || grade === '' || isNaN(Number(grade))) return null;
  const g = Math.min(100, Math.round(Number(grade)));
  if (g < 70) return 0;
  const max = tier === 3 ? 6.0 : tier === 2 ? 5.5 : 5.0;
  return Math.round((max - (100 - g) * 0.1) * 10) / 10;
}
function extractAccountWeightedGpa(raw) {
  const st = raw?.state;
  const metaGpa = Number(raw?.meta?.weightedGpa);
  const hasCourseData = !!(st && typeof st === 'object' && (Array.isArray(st.transcript) || Array.isArray(st.classes)));
  if (!hasCourseData) {
    return (Number.isFinite(metaGpa) && metaGpa >= 0.5 && metaGpa <= 6.0) ? metaGpa : null;
  }
  const now = new Date();
  const springYr = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
  const curSchoolYear = `${springYr - 1}-${springYr}`;
  const rawGradYear = Number(st.profile?.gradYear || raw?.meta?.gradYear);
  const detGrade = detectHsGrade(
    (st.profile?.gradeOverride || null) ?? st.profile?.grade ?? raw?.meta?.grade,
    Number.isFinite(rawGradYear) && rawGradYear >= 2024 ? rawGradYear : null,
    { classes: st.classes, transcript: st.transcript }
  );
  const gradYear = (Number.isFinite(rawGradYear) && rawGradYear >= 2024 && rawGradYear <= 2036)
    ? rawGradYear
    : (detGrade ? springYr + (12 - detGrade) : springYr + 2);
  const normCourseKeys = c => {
    const code = String(c.code || '').trim().split(/[\s\-._/]/)[0].toUpperCase()
      .replace(/(?:Y[12]|YR|HY|HA|HB|SM|[SF][12]|[AB][12]|[YSABHP12])$/, '');
    const name = String(c.name || c.title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return { code, name };
  };
  const isCurrentTx = t => {
    const yr = String(t.year || '').replace(/\s+/g, '');
    if (yr) {
      if (yr === curSchoolYear) return true;
      const ym = yr.match(/20\d{2}/);
      if (ym && Number(ym[0]) === springYr - 1) return true;
      return !!(detGrade && Number(t.gradeLevel) === detGrade);
    }
    return !t.gradeLevel || !detGrade || Number(t.gradeLevel) === detGrade;
  };
  const toRoundedNum = v => (v != null && v !== '' && !isNaN(Number(v))) ? Math.round(Number(v)) : null;
  const semGrade = (c, sem) => {
    const off = toRoundedNum(c.rc?.[sem]);
    if (off != null) return off;
    const qs = sem === 's1' ? ['q1', 'q2'] : ['q3', 'q4'];
    const vals = qs.map(q => toRoundedNum(c.rc?.[q] ?? c.q?.[q]?.avg ?? c.q?.[q]?.average)).filter(v => v != null);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  };
  const curTxKeys = new Set();
  const items = [];
  for (const t of Array.isArray(st.transcript) ? st.transcript : []) {
    if (!t || t.status === 'planned') continue;
    if (isCurrentTx(t)) {
      const tk = normCourseKeys(t);
      for (const k of ['s1', 's2']) {
        if (t[k] != null && t[k] !== '' && !isNaN(Number(t[k]))) {
          if (tk.code) curTxKeys.add(`c:${tk.code}|${k}`);
          if (tk.name) curTxKeys.add(`n:${tk.name}|${k}`);
        }
      }
    }
    if (t.isWaiver || t.passfail || t.cbe || t.optOut || Number(t.credits) === 0) continue;
    const tier = (t.dual && gradYear >= 2030) ? 3 : (Number(t.tier) || 1);
    const mult = Math.max(1, Math.round((Number(t.credits) || 0.5) / 0.5));
    for (const k of ['s1', 's2']) {
      const wp = serverWeightedPoints(t[k], tier);
      if (wp != null) items.push({ wp, mult });
    }
  }
  if (st.settings?.includeCurrent !== false) {
    for (const c of Array.isArray(st.classes) ? st.classes : []) {
      if (!c || c.isWaiver || c.passfail || c.cbe || c.optOut || Number(c.credits) === 0) continue;
      const tier = (c.dual && gradYear >= 2030) ? 3 : (Number(c.tier) || 1);
      const mult = Math.max(1, Math.round((Number(c.credits) || 0.5) / 0.5));
      const ck = normCourseKeys(c);
      for (const sem of ['s1', 's2']) {
        if ((ck.code && curTxKeys.has(`c:${ck.code}|${sem}`)) || (ck.name && curTxKeys.has(`n:${ck.name}|${sem}`))) continue;
        const wp = serverWeightedPoints(semGrade(c, sem), tier);
        if (wp != null) items.push({ wp, mult });
      }
    }
  }
  let wSum = 0, wN = 0;
  for (const x of items) { wSum += x.wp * x.mult; wN += x.mult; }
  return wN ? Math.round((wSum / wN) * 1000) / 1000 : null;
}
function normCdf(z) {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}
const COHORT_CACHE_TTL_MS = 15 * 60 * 1000;
const cohortGpaCache = new Map();
function invalidateCohortCacheForAccount(id, payload) {
  const rawSchool = String(payload?.state?.profile?.schoolName || payload?.meta?.schoolName || '').trim();
  const school = rawSchool ? getCampusProfile(rawSchool).key : '';
  const g = detectHsGrade(
    (payload?.state?.profile?.gradeOverride || null) ?? payload?.state?.profile?.grade ?? payload?.meta?.grade,
    payload?.state?.profile?.gradYear ?? payload?.meta?.gradYear,
    { classes: payload?.state?.classes, transcript: payload?.state?.transcript }
  );
  const targetKey = school && g ? `${school}|${g}` : '';
  for (const [k, v] of cohortGpaCache) {
    if ((targetKey && k === targetKey) || v.entries?.some(e => e.id === id)) {
      cohortGpaCache.delete(k);
    }
  }
}
async function loadAnonymizedCohortGpas(schoolName, grade, gradYear, excludeAccountId = '') {
  const rawSchool = String(schoolName || '').trim();
  const targetSchool = rawSchool ? getCampusProfile(rawSchool).key : '';
  const targetGrade = detectHsGrade(grade, gradYear);
  if (!targetSchool || targetSchool === 'fisd' || targetSchool.startsWith('nonhs:') || !targetGrade) return [];
  const cacheKey = `${targetSchool}|${targetGrade}`;
  const cached = cohortGpaCache.get(cacheKey);
  if (cached && Date.now() - cached.at < COHORT_CACHE_TTL_MS) {
    return cached.entries.filter(e => e.id !== excludeAccountId).map(e => e.gpa);
  }
  const rawRecords = new Map();
  let cloudFailed = false;
  if (STORAGE_MODE === 'upstash') {
    try {
      const all = await upstashCmd(['HGETALL', UPSTASH_HASH]);
      if (Array.isArray(all)) {
        for (let i = 0; i < all.length; i += 2) {
          const id = all[i], sealed = all[i + 1];
          if (rawRecords.has(id)) continue;
          const dec = unseal(sealed);
          if (dec) rawRecords.set(id, dec);
        }
      } else if (all && typeof all === 'object') {
        for (const [id, sealed] of Object.entries(all)) {
          if (rawRecords.has(id)) continue;
          const dec = unseal(sealed);
          if (dec) rawRecords.set(id, dec);
        }
      }
    } catch { cloudFailed = true; }
  } else if (STORAGE_MODE === 'supabase') {
    try {
      const rows = await supaReq('deetwiz_accounts?select=id,payload');
      for (const r of Array.isArray(rows) ? rows : []) {
        if (!r?.id || rawRecords.has(r.id)) continue;
        const dec = unseal(r.payload);
        if (dec) rawRecords.set(r.id, dec);
      }
    } catch { cloudFailed = true; }
  }
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    for (const f of fs.readdirSync(DATA_DIR).filter(x => x.endsWith('.enc'))) {
      const id = f.slice(0, -4);
      if (rawRecords.has(id)) continue;
      const dec = loadAccountLocal(id);
      if (dec) rawRecords.set(id, dec);
    }
  } catch { }

  const entries = [];
  for (const [id, raw] of rawRecords.entries()) {
    const pRawSchool = String(raw?.state?.profile?.schoolName || raw?.meta?.schoolName || '').trim();
    const pSchool = pRawSchool ? getCampusProfile(pRawSchool).key : '';
    const pGrade = detectHsGrade(
      (raw?.state?.profile?.gradeOverride || null) ?? raw?.state?.profile?.grade ?? raw?.meta?.grade,
      raw?.state?.profile?.gradYear ?? raw?.meta?.gradYear,
      { classes: raw?.state?.classes, transcript: raw?.state?.transcript }
    );
    if (!pSchool || pSchool !== targetSchool || pGrade !== targetGrade) continue;
    const g = extractAccountWeightedGpa(raw);
    if (g != null && g >= 1.0 && g <= 6.0) entries.push({ id, gpa: g });
  }
  entries.sort((a, b) => b.gpa - a.gpa);
  if (!cloudFailed) cohortGpaCache.set(cacheKey, { at: Date.now(), entries });
  return entries.filter(e => e.id !== excludeAccountId).map(e => e.gpa);
}
function computeCohortRankEstimate({ gpa, projectedGpa = null, schoolName = 'Frisco ISD High School', grade = null, gradYear = null, classes = null, transcript = null, peerGpas = [] }) {
  const numGpa = Number(gpa);
  if (!Number.isFinite(numGpa) || numGpa <= 0) return null;
  const gLvl = detectHsGrade(grade, gradYear, { classes, transcript }) || 10;
  const campus = getCampusProfile(schoolName);
  const shift = FISD_GRADE_SHIFT[gLvl] || FISD_GRADE_SHIFT[10];

  // Grade- and campus-calibrated FISD distribution (skew-aware piecewise upper/lower spread
  // so Top 10% and 1st Quartile cutoffs match real Frisco ISD 6.0 dynamics per grade & campus).
  const priorMed = campus.med12 + shift.dMed;
  const priorSdUp = campus.sdUp * shift.sdScale;
  const priorSdLo = campus.sdLo * shift.sdScale;
  const validPeers = (Array.isArray(peerGpas) ? peerGpas : []).map(Number).filter(v => Number.isFinite(v) && v >= 1.0 && v <= 6.0);
  const allDeetWiz = [...validPeers, numGpa].sort((a, b) => b - a);
  const deetwizRank = allDeetWiz.findIndex(v => v <= numGpa + 1e-6) + 1;
  const deetwizTotal = allDeetWiz.length;

  // Empirical Bayes shrinkage: only shift campus FISD prior once a statistically meaningful
  // same-school, same-grade cohort (>= 25 peers) exists — prevents small-sample selection bias
  // or container restarts from making a student's hypothetical rank jump around!
  let med = priorMed, sdUp = priorSdUp, sdLo = priorSdLo;
  if (validPeers.length >= 25) {
    const sorted = [...validPeers].sort((a, b) => a - b);
    const pMed = sorted[Math.floor(sorted.length / 2)];
    const pMean = validPeers.reduce((a, b) => a + b, 0) / validPeers.length;
    const pVar = validPeers.reduce((a, b) => a + Math.pow(b - pMean, 2), 0) / validPeers.length;
    const pSd = Math.max(0.38, Math.min(0.90, Math.sqrt(pVar)));
    const w = Math.min(0.25, validPeers.length / (validPeers.length + 75));
    med = priorMed * (1 - w) + (pMed * 0.6 + pMean * 0.4) * w;
    sdUp = priorSdUp * (1 - w) + (pSd * 0.92) * w;
    sdLo = priorSdLo * (1 - w) + (pSd * 1.12) * w;
  }

  const classSize = Math.max(campus.size, deetwizTotal);
  const skewTopPct = (val, m, sUp, sLo) => {
    const sd = val >= m ? sUp : sLo;
    const z = (val - m) / sd;
    return Math.max(0.2, Math.min(99.5, (1 - normCdf(z)) * 100));
  };
  const quartileOf = topPct => {
    if (topPct <= 10) return 'Top 10%';
    if (topPct <= 25) return '1st Quartile';
    if (topPct <= 50) return '2nd Quartile';
    if (topPct <= 75) return '3rd Quartile';
    return '4th Quartile';
  };

  const rankFor = (val, useSeniorCurve = false) => {
    const m = useSeniorCurve ? (med - shift.dMed) : med;
    const sUp = useSeniorCurve ? (sdUp / shift.sdScale) : sdUp;
    const sLo = useSeniorCurve ? (sdLo / shift.sdScale) : sdLo;
    const modelTopPct = skewTopPct(val, m, sUp, sLo);
    let topPct = modelTopPct;
    if (!useSeniorCurve && validPeers.length >= 25) {
      const above = validPeers.filter(v => v > val + 1e-6).length;
      const empTopPct = Math.max(0.2, Math.min(99.5, ((above + 0.5) / (validPeers.length + 1)) * 100));
      const empW = Math.min(0.25, validPeers.length / (validPeers.length + 75));
      topPct = modelTopPct * (1 - empW) + empTopPct * empW;
    }
    const rank = Math.max(1, Math.min(classSize, Math.round((topPct / 100) * classSize)));
    const topRounded = Math.round(topPct * 10) / 10;
    return { topPct: topRounded, rank, quartile: quartileOf(topRounded) };
  };

  const cur = rankFor(numGpa, false);
  const projNum = Number(projectedGpa);
  // Evaluate projected 12th-grade finish against the peer-consistent 12th-grade campus curve
  const proj = Number.isFinite(projNum) && projNum > 0 ? rankFor(projNum, gLvl < 12) : null;

  // Campus & grade-calibrated FISD cutoffs (z = 1.2816 for Top 10%, z = 0.6745 for 1st Quartile)
  const top10Cutoff = Math.min(5.75, Math.round((med + 1.2816 * sdUp) * 1000) / 1000);
  const q1Cutoff = Math.min(5.55, Math.round((med + 0.6745 * sdUp) * 1000) / 1000);
  const seniorTop10Cutoff = Math.min(5.80, Math.round(((med - shift.dMed) + 1.2816 * (sdUp / shift.sdScale)) * 1000) / 1000);

  // Build 14 anonymized histogram buckets spanning 2.50 -> 6.00 (step 0.25)
  const buckets = [];
  for (let i = 0; i < 14; i++) {
    const lo = 2.5 + i * 0.25, hi = lo + 0.25, mid = lo + 0.125;
    const sd = mid >= med ? sdUp : sdLo;
    const density = Math.exp(-0.5 * Math.pow((mid - med) / sd, 2));
    buckets.push({ lo: Number(lo.toFixed(2)), hi: Number(hi.toFixed(2)), mid: Number(mid.toFixed(3)), height: Math.round(density * 100) });
  }
  const maxH = Math.max(...buckets.map(b => b.height), 1);
  buckets.forEach(b => { b.height = Math.max(6, Math.round((b.height / maxH) * 100)); });

  return {
    schoolName: campus.name,
    campusKey: campus.key,
    grade: gLvl,
    gradeLabel: `${gLvl}th Grade`,
    gpa: Math.round(numGpa * 1000) / 1000,
    estimatedRank: cur.rank,
    estimatedClassSize: classSize,
    topPct: cur.topPct,
    quartileLabel: cur.quartile,
    top10Cutoff,
    q1Cutoff,
    seniorTop10Cutoff,
    gapToTop10: Math.round((top10Cutoff - numGpa) * 1000) / 1000,
    projectedGpa: proj ? Math.round(projNum * 1000) / 1000 : null,
    projectedRank: proj ? proj.rank : null,
    projectedTopPct: proj ? proj.topPct : null,
    projectedQuartile: proj ? proj.quartile : null,
    rankDelta: proj ? cur.rank - proj.rank : 0,
    deetwizPeers: { rank: deetwizRank, total: deetwizTotal, peerCount: validPeers.length },
    cohortMean: Math.round(med * 1000) / 1000,
    curve: {
      med12: Math.round((med - shift.dMed) * 1000) / 1000,
      sdUp12: Math.round((sdUp / shift.sdScale) * 1000) / 1000,
      sdLo12: Math.round((sdLo / shift.sdScale) * 1000) / 1000,
      classSize,
    },
    buckets,
    hypothetical: true,
  };
}

function summarizeAccount(id, raw, sizeBytes = 0, fallbackTime = Date.now()) {
  const st = raw.state || {};
  const prof = st.profile || {};
  const meta = raw.meta || {};
  const classes = Array.isArray(st.classes) ? st.classes : [];
  const packs = Array.isArray(st.packs) ? st.packs : [];
  const service = Array.isArray(st.service) ? st.service : [];
  const serviceHours = Math.round(service.reduce((a, x) => a + (Number(x.hours) || 0), 0) * 10) / 10;
  const cardCount = packs.reduce((a, p) => a + (Array.isArray(p.cards) ? p.cards.length : 0), 0);
  return {
    id,
    username: st.auth?.user || meta.username || '—',
    name: prof.name || meta.name || 'Unnamed Student',
    firstName: prof.firstName || (meta.name ? String(meta.name).split(/\s+/)[0] : ''),
    schoolName: prof.schoolName || meta.schoolName || 'Frisco ISD',
    grade: prof.grade || meta.grade || null,
    gradYear: prof.gradYear || null,
    schoolEmail: prof.schoolEmail || '',
    classCount: classes.length,
    classes: classes.slice(0, 12).map(c => ({ name: c.name || c.title || '', code: c.code || '', tier: c.tier || 1 })),
    transcriptCount: Array.isArray(st.transcript) ? st.transcript.length : 0,
    packCount: packs.length,
    packs: packs.slice(0, 20).map(p => ({ title: p.title || 'Untitled Pack', cards: Array.isArray(p.cards) ? p.cards.length : 0 })),
    cardCount,
    serviceCount: service.length,
    serviceHours,
    canvasConnected: !!(st.canvas?.connected || raw.canvasToken),
    attendanceAbsences: st.hac?.attendance?.absences ?? 0,
    attendanceTardies: st.hac?.attendance?.tardies ?? 0,
    streak: st.game?.streak || 0,
    appearance: prof.appearance || 'auto',
    createdAt: raw.createdAt || fallbackTime,
    updatedAt: raw.updatedAt || meta.lastLoginAt || fallbackTime,
    lastSync: st.auth?.lastSync || meta.lastLoginAt || null,
    sizeBytes,
  };
}
async function listAccounts() {
  const byId = new Map();
  let unreadable = 0;
  if (STORAGE_MODE === 'upstash') {
    const absorbHash = all => {
      if (Array.isArray(all)) {
        for (let i = 0; i < all.length; i += 2) {
          const id = all[i], sealed = all[i + 1];
          if (byId.has(id)) continue;
          const raw = unseal(sealed);
          if (raw) byId.set(id, summarizeAccount(id, raw, Buffer.byteLength(String(sealed), 'utf8')));
          else unreadable++;
        }
      } else if (all && typeof all === 'object') {
        for (const [id, sealed] of Object.entries(all)) {
          if (byId.has(id)) continue;
          const raw = unseal(sealed);
          if (raw) byId.set(id, summarizeAccount(id, raw, Buffer.byteLength(String(sealed), 'utf8')));
          else unreadable++;
        }
      }
    };
    try { absorbHash(await upstashCmd(['HGETALL', UPSTASH_HASH])); }
    catch (e) { console.error('Upstash list failed:', e.message); }
    try { absorbHash(await upstashCmd(['HGETALL', UPSTASH_ARCHIVE_HASH])); }
    catch { }
  } else if (STORAGE_MODE === 'supabase') {
    try {
      const rows = await supaReq('deetwiz_accounts?select=id,payload');
      for (const r of Array.isArray(rows) ? rows : []) {
        if (!/^[a-f0-9]{16,64}$/i.test(String(r.id || ''))) continue;
        const raw = unseal(r.payload);
        if (raw) byId.set(r.id, summarizeAccount(r.id, raw, Buffer.byteLength(String(r.payload), 'utf8')));
        else unreadable++;
      }
    } catch (e) { console.error('Supabase list failed:', e.message); }
  }
  storageHealth.unreadableAccounts = unreadable;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const f of fs.readdirSync(DATA_DIR).filter(x => x.endsWith('.enc'))) {
    const id = f.slice(0, -4);
    if (byId.has(id)) continue;
    const full = path.join(DATA_DIR, f);
    let stat = null;
    try { stat = fs.statSync(full); } catch { continue; }
    const raw = loadAccountLocal(id);
    if (raw) byId.set(id, summarizeAccount(id, raw, stat.size, stat.birthtimeMs || stat.mtimeMs));
  }
  const users = [...byId.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const now = Date.now(), day = 864e5, today = dayKeyCT(now);
  const st = await ensureTelemetryLoaded();
  pruneLive(now);

  // Build per-account device/install/online enrichment
  const devices = Object.values(st.devices || {});
  const devsByAcct = new Map();
  for (const dev of devices) {
    if (!dev.accountId) continue;
    if (!devsByAcct.has(dev.accountId)) devsByAcct.set(dev.accountId, []);
    devsByAcct.get(dev.accountId).push(dev);
  }
  const onlineByAcct = new Map();
  const seenOnlineDevices = new Map();
  for (const sess of liveSessions.values()) {
    const prev = seenOnlineDevices.get(sess.deviceId);
    if (!prev || sess.lastSeen > prev.lastSeen) seenOnlineDevices.set(sess.deviceId, sess);
    if (sess.accountId) onlineByAcct.set(sess.accountId, sess);
  }
  const userById = new Map(users.map(u => [u.id, u]));
  for (const u of users) {
    const uDevs = devsByAcct.get(u.id) || [];
    const liveSess = onlineByAcct.get(u.id);
    u.isOnline = !!liveSess;
    u.liveRoute = liveSess?.route || null;
    u.installedApp = uDevs.some(d => d.installed) || !!liveSess?.standalone;
    u.installedAt = uDevs.filter(d => d.installedAt).map(d => d.installedAt).sort((a, b) => a - b)[0] || null;
    u.deviceCount = uDevs.length;
    u.platform = liveSess?.platform || uDevs.sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0))[0]?.platform || null;
    u.source = uDevs.find(d => d.source && d.source !== 'direct')?.source || uDevs[0]?.source || 'direct';
    u.notifEnabled = uDevs.some(d => d.notif);
  }

  const schools = {};
  for (const u of users) { const sc = u.schoolName || 'Frisco ISD'; schools[sc] = (schools[sc] || 0) + 1; }

  // Live concurrent summary
  const activeSessions = [...seenOnlineDevices.values()].sort((a, b) => b.lastSeen - a.lastSeen);
  const liveList = activeSessions.slice(0, 40).map(sess => {
    const u = sess.accountId ? userById.get(sess.accountId) : null;
    return {
      name: u ? u.name : 'Visitor',
      username: u ? u.username : null,
      schoolName: u ? u.schoolName : null,
      signedIn: !!sess.accountId,
      platform: sess.platform,
      browser: sess.browser,
      standalone: !!sess.standalone,
      source: sess.source,
      route: sess.route,
      secAgo: Math.max(0, Math.round((now - sess.lastSeen) / 1000)),
    };
  });

  // Device, install, notification & referral breakdowns
  const installedDevs = devices.filter(d => d.installed);
  const platforms = { ios: 0, android: 0, desktop: 0 };
  const installPlatforms = { ios: 0, android: 0, desktop: 0 };
  const sources = {};
  let notifDevices = 0;
  for (const d of devices) {
    if (platforms[d.platform] != null) platforms[d.platform]++;
    if (d.installed && installPlatforms[d.installPlatform || d.platform] != null) installPlatforms[d.installPlatform || d.platform]++;
    const src = d.source || 'direct';
    sources[src] = (sources[src] || 0) + 1;
    if (d.notif) notifDevices++;
  }

  // Determine true Day-1 launch timestamp across first visitor, first device, earliest daily bucket, and earliest user signup
  const dayKeys = Object.keys(st.daily || {}).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
  const tsCandidates = [
    st.firstVisitAt,
    ...devices.map(d => d.firstSeen),
    ...users.map(u => u.createdAt),
    dayKeys.length ? Date.parse(`${dayKeys[0]}T12:00:00Z`) : null,
  ].filter(v => typeof v === 'number' && v > 0 && !isNaN(v));
  const firstSeenAt = tsCandidates.length ? Math.min(...tsCandidates) : (st.createdAt || now);
  if (!st.firstVisitAt || firstSeenAt < st.firstVisitAt) st.firstVisitAt = firstSeenAt;

  // Build Day-1 -> Today complete daily history (Central Time), backfilling any account signup dates
  const signupsByDay = {};
  for (const u of users) {
    if (!u.createdAt) continue;
    const dk = dayKeyCT(u.createdAt);
    signupsByDay[dk] = (signupsByDay[dk] || 0) + 1;
  }
  const makeDayRow = dk => {
    const b = st.daily[dk] || {};
    const uniq = Math.max(b.uniqueCount || 0, Array.isArray(b.visitorIds) ? b.visitorIds.length : 0);
    const acctSignups = signupsByDay[dk] || 0;
    const signups = Math.max(b.signups || 0, acctSignups);
    return {
      date: dk,
      visitors: Math.max(uniq, signups),
      visits: Math.max(b.visits || 0, uniq, signups),
      signups,
      installs: b.installs || 0,
      packs: b.packs || 0,
      peakConcurrent: b.peakConcurrent || 0,
    };
  };
  const firstDayKey = dayKeyCT(firstSeenAt);
  const daysSinceLaunch = Math.max(1, Math.min(400, Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${firstDayKey}T12:00:00Z`)) / day) + 1));
  const historyAll = [];
  for (let i = daysSinceLaunch - 1; i >= 0; i--) historyAll.push(makeDayRow(dayKeyCT(now - i * day)));
  const history30 = [];
  for (let i = 29; i >= 0; i--) history30.push(makeDayRow(dayKeyCT(now - i * day)));
  const history = history30.slice(-14);

  const todayBucket = history[history.length - 1] || { visitors: 0, visits: 0, signups: 0, installs: 0, peakConcurrent: 0 };
  const signups7d = history.slice(-7).reduce((a, x) => a + x.signups, 0);
  const installs7d = history.slice(-7).reduce((a, x) => a + x.installs, 0);
  const uniqueVisitors = Math.max(devices.length, st.totals?.uniqueVisitors || 0, users.length);
  const totalInstalls = Math.max(installedDevs.length, st.totals?.installs || 0);
  const totalVisits = Math.max(st.totals?.visits || 0, uniqueVisitors);

  return {
    users,
    stats: {
      totalUsers: users.length,
      allTimeSignups: Math.max(users.length, st.totals?.signups || 0),
      signupsToday: todayBucket.signups,
      signups7d,
      active24h: users.filter(u => now - (u.updatedAt || 0) < day).length,
      active7d: users.filter(u => now - (u.updatedAt || 0) < 7 * day).length,
      totalPacks: users.reduce((a, u) => a + u.packCount, 0),
      totalCards: users.reduce((a, u) => a + u.cardCount, 0),
      totalServiceHours: Math.round(users.reduce((a, u) => a + u.serviceHours, 0) * 10) / 10,
      canvasConnected: users.filter(u => u.canvasConnected).length,
      schools,
    },
    live: {
      onlineNow: activeSessions.length,
      onlineSignedIn: activeSessions.filter(s => s.accountId).length,
      onlineGuests: activeSessions.filter(s => !s.accountId).length,
      onlineInstalled: activeSessions.filter(s => s.standalone).length,
      peakToday: Math.max(todayBucket.peakConcurrent || 0, activeSessions.length),
      peakAllTime: Math.max(st.peakConcurrentAllTime || 0, activeSessions.length),
      peakAllTimeAt: st.peakConcurrentAt || null,
      sessions: liveList,
    },
    analytics: {
      firstSeenAt,
      daysLive: daysSinceLaunch,
      uniqueVisitors,
      visitorsToday: todayBucket.visitors,
      visitsToday: todayBucket.visits,
      totalVisits,
      totalInstalls,
      installsToday: todayBucket.installs,
      installs7d,
      installRate: uniqueVisitors ? Math.min(100, Math.round((totalInstalls / uniqueVisitors) * 100)) : 0,
      usersWithApp: users.filter(u => u.installedApp).length,
      notifDevices,
      totalSyncs: st.totals?.syncs || 0,
      platforms,
      installPlatforms,
      sources,
      history,
      history30,
      historyAll,
    },
    storage: {
      mode: STORAGE_MODE,
      permanent: STORAGE_MODE !== 'local',
      verified: STORAGE_MODE === 'local' ? true : storageHealth.verified,
      error: storageHealth.lastError,
      unreadableAccounts: unreadable,
      dir: STORAGE_MODE === 'upstash' ? 'Upstash Redis Cloud (Encrypted)' : STORAGE_MODE === 'supabase' ? 'Supabase Postgres Cloud (Encrypted)' : DATA_DIR,
      isRender: !!process.env.RENDER,
    },
  };
}

/* ---------------- HTML helpers ---------------- */
const safeCodePoint = cp => (cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : '');
const decode = s => String(s)
  .replace(/&nbsp;/gi, ' ')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&#x27;/gi, "'")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, n) => safeCodePoint(parseInt(n, 10)))
  .replace(/&amp;/gi, '&');
const text = html => decode(String(html || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const num = s => { const m = String(s ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; };
const toISO = d => { const m = String(d).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null; };
const attr = (tag, a) => {
  const s = String(tag || '');
  const m = s.match(new RegExp(`(?:^|\\s)${a}\\s*=\\s*"([^"]*)"`, 'i')) || s.match(new RegExp(`(?:^|\\s)${a}\\s*=\\s*'([^']*)'`, 'i'));
  return m ? decode(m[1]) : null;
};
const hasBoolAttr = (tag, name) => new RegExp(`(?:^|\\s)${name}(?:\\s*=|\\s|\\/?>|$)`, 'i').test(String(tag || '').replace(/=\s*(?:"[^"]*"|'[^']*')/g, '='));
const byId = (html, idPart) => { const m = String(html).match(new RegExp(`<(span|div|td|label)\\b[^>]*id="[^"]*${idPart}[^"]*"[^>]*>([\\s\\S]*?)</\\1>`, 'i')); return m ? text(m[2]) : ''; };

function stripNestedTables(s) {
  let out = '', depth = 0, last = 0;
  const re = /<\/?table\b[^>]*>/gi;
  let m;
  while ((m = re.exec(s))) {
    if (m[0][1] === '/') {
      if (depth > 0) {
        depth--;
        if (depth === 0) last = re.lastIndex;
      }
    } else {
      if (depth === 0) out += s.slice(last, m.index);
      depth++;
    }
  }
  if (depth === 0) out += s.slice(last);
  return out;
}

function tables(html, idRe) {
  const out = []; const re = /<table\b[^>]*>/gi; let m;
  while ((m = re.exec(html))) {
    const id = attr(m[0], 'id') || '';
    const start = re.lastIndex; let depth = 1; const t = /<\/?table\b[^>]*>/gi; t.lastIndex = start; let e;
    while ((e = t.exec(html))) { depth += e[0][1] === '/' ? -1 : 1; if (!depth) break; }
    const end = e ? e.index : html.length;
    if (idRe && !idRe.test(id)) continue;
    const inner = stripNestedTables(html.slice(start, end));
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
    if ((type === 'checkbox' || type === 'radio') && !hasBoolAttr(m[0], 'checked')) continue;
    f.set(name, attr(m[0], 'value') ?? '');
  }
  for (const m of html.matchAll(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi)) {
    const name = attr(`<textarea${m[1]}>`, 'name'); if (!name) continue;
    f.set(name, decode(m[2]));
  }
  for (const m of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const name = attr(`<select${m[1]}>`, 'name'); if (!name) continue;
    const opts = [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)];
    const sel = opts.find(o => hasBoolAttr(`<option${o[1]}>`, 'selected')) || opts[0];
    if (sel) f.set(name, attr(`<option${sel[1]}>`, 'value') ?? text(sel[2]));
  }
  return f;
}
function selectOptions(html, nameRe) {
  for (const m of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi)) {
    const tag = `<select${m[1]}>`, name = attr(tag, 'name') || attr(tag, 'id') || '';
    if (!nameRe.test(name)) continue;
    return { name, options: [...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].map(o => ({ value: attr(`<option${o[1]}>`, 'value') ?? text(o[2]), text: text(o[2]), selected: hasBoolAttr(`<option${o[1]}>`, 'selected') })) };
  }
  return null;
}

/* ---------------- Cookie-aware HTTP session ---------------- */
function session() {
  const jar = new Map();
  const jarByOrigin = new Map();
  const originOf = u => { try { return new URL(u).origin.toLowerCase(); } catch { return ''; } };
  const store = (res, reqOrigin) => {
    let origJar = jarByOrigin.get(reqOrigin);
    if (!origJar && reqOrigin) { origJar = new Map(); jarByOrigin.set(reqOrigin, origJar); }
    for (const c of res.headers.getSetCookie?.() || []) {
      const [kv] = c.split(';'); const i = kv.indexOf('=');
      if (i > 0) {
        const k = kv.slice(0, i).trim(), v = kv.slice(i + 1);
        jar.set(k, v);
        if (origJar) origJar.set(k, v);
      }
    }
  };
  const cookieFor = reqOrigin => {
    const origJar = jarByOrigin.get(reqOrigin);
    if (!origJar || !origJar.size) return '';
    return [...origJar].map(([k, v]) => `${k}=${v}`).join('; ');
  };
  async function go(url, opts = {}, hops = 0) {
    if (!isAllowedAuthUrl(url)) throw httpErr(400, 'Disallowed redirect target.');
    const reqOrigin = originOf(url);
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 22000);
    try {
      const ck = cookieFor(reqOrigin);
      const reqHeaders = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 DeetWiz/3.0',
        Accept: 'text/html,application/json,*/*',
        ...(ck ? { Cookie: ck } : {}),
        ...(opts.headers || {}),
      };
      const res = await fetch(url, { ...opts, signal: ctrl.signal, redirect: 'manual', headers: reqHeaders });
      store(res, reqOrigin);
      const loc = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && loc && hops < 8) {
        let nextUrl;
        try { nextUrl = new URL(loc, url).href; } catch { throw httpErr(502, 'Invalid redirect URL.'); }
        if (!isAllowedAuthUrl(nextUrl)) throw httpErr(400, 'Disallowed redirect target.');
        return go(nextUrl, { method: 'GET' }, hops + 1);
      }
      return { status: res.status, html: await res.text(), url, link: res.headers.get('link') || '' };
    } finally { clearTimeout(to); }
  }
  const post = (url, form, referer) => go(url, { method: 'POST', body: form.toString(), headers: { 'Content-Type': 'application/x-www-form-urlencoded', Referer: referer || url } });
  return { go, post, jar, jarByOrigin };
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

const GRADE_MARK_RE = /^(?:E\+|E-|E|S\+|S-|S|N|U|M|P|D|I|NG|CR|NC|A\+|A-|A|B\+|B-|B|C\+|C-|C|D\+|D-|F)$/;

/** Preserve both numeric grades (0-100) and elementary standards / letter marks (E, S, N, U, M, P, D, A-F) */
function parseGradeMark(raw) {
  const cleaned = String(raw ?? '')
    .replace(/\b(?:cycle|current|quarter|marking\s*period|overall|final)?\s*(?:average|avg|grade|mark)\b\s*:?/gi, '')
    .replace(/%/g, '')
    .trim();
  if (!cleaned) return { average: null, rawAverage: '' };
  const strippedNum = cleaned.replace(/,/g, '');
  if (/^-?\d+(?:\.\d+)?$/.test(strippedNum)) {
    return { average: Number(strippedNum), rawAverage: cleaned };
  }
  const token = cleaned.split(/\s+/)[0].toUpperCase();
  if (GRADE_MARK_RE.test(token)) {
    return { average: token, rawAverage: token };
  }
  const n = num(cleaned);
  if (n != null) return { average: n, rawAverage: cleaned };
  return { average: null, rawAverage: cleaned };
}

function parseAssignments(html) {
  const chunks = String(html).split(/<div[^>]*class=["'][^"']*\bAssignmentClass\b[^"']*["'][^>]*>/i).slice(1);
  return chunks.map(ch => {
    const rawName = text(ch.match(/<a\b[^>]*class=["'][^"']*\bsg-header-heading\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/i)?.[1] || '');
    const avgMatch = [...ch.matchAll(/<span\b[^>]*class=["']([^"']*)["'][^>]*>([\s\S]*?)<\/span>/gi)]
      .find(m => /\bsg-header-heading\b/i.test(m[1]) && /\bsg-right\b/i.test(m[1]));
    const avgTxt = text(avgMatch?.[2] || '');
    const { average, rawAverage } = parseGradeMark(avgTxt);
    const ts = tables(ch);
    const at = ts.find(t => /CourseAssignments/i.test(t.id)) || ts.find(t => t.headers.some(h => /^assignment/i.test(h)));
    const ct = ts.find(t => /CourseCategories/i.test(t.id)) || ts.find(t => t.headers.some(h => /category weight/i.test(h)));
    let assignments = [], categories = [];
    if (at) {
      const H = at.headers;
      const iDue = col(H, /date due/i), iName = col(H, /^assignment/i), iCat = col(H, /category/i), iScore = col(H, /^score/i), iTot = col(H, /total points/i), iW = col(H, /^weight$/i);
      assignments = at.rows.filter(r => r.length > 3).map(r => {
        const raw = text(r[iScore]);
        const isNum = /^-?\d/.test(raw);
        const status = isNum ? (raw.match(/^-?\d+(?:\.\d+)?\s+([A-Za-z]+)\b/)?.[1] || '').toUpperCase() : raw.toUpperCase();
        const parsedW = iW >= 0 ? num(text(r[iW])) : null;
        return { date: toISO(text(r[iDue])), name: text(r[iName]).replace(/^\*\s*/, ''), category: text(r[iCat]), score: isNum ? num(raw) : null, status, rawScore: raw, total: num(text(r[iTot])) ?? 100, weight: parsedW ?? 1 };
      }).filter(a => a.name);
    }
    if (ct) {
      const H = ct.headers; const iC = Math.max(0, col(H, /category/i)), iW = col(H, /weight/i), iP = col(H, /percent/i);
      categories = ct.rows.filter(r => r.length > 2 && !/^total/i.test(text(r[iC]))).map(r => ({ name: text(r[iC]), weight: num(text(r[iW])) ?? 0, percent: iP >= 0 ? num(text(r[iP])) : null }));
    }
    return { ...splitName(rawName), rawName, average, rawAverage, assignments, categories };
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
  return t.rows.map(r => {
    const o = { code: text(r[iC]), title: text(r[iD]), teacher: iT >= 0 ? text(r[iT]) : '', period: iP >= 0 ? num(text(r[iP])) : null, credit: iCr >= 0 ? num(text(r[iCr])) : null, rawMarks: {} };
    for (const k in map) {
      const m = parseGradeMark(text(r[map[k]]));
      o[k] = m.average;
      if (m.rawAverage) o.rawMarks[k] = m.rawAverage;
    }
    return o;
  }).filter(r => r.code || r.title);
}

function parseSchedule(html) {
  const t = tables(html, /Schedule/i).find(x => x.headers.length); if (!t) return [];
  const H = t.headers; const iC = col(H, /^course$/i), iD = col(H, /description/i), iP = col(H, /period/i), iT = col(H, /teacher/i), iR = col(H, /room/i), iS = col(H, /status/i);
  return t.rows.map(r => {
    const tCell = iT >= 0 ? String(r[iT] || '') : '';
    const mail = tCell.match(/mailto:([^"'\s>?]+)/i)?.[1] || '';
    return { code: text(r[iC]), title: text(r[iD]), period: num(text(r[iP])), teacher: text(tCell), teacherEmail: decode(mail), room: iR >= 0 ? text(r[iR]) : '', status: iS >= 0 ? text(r[iS]) : '' };
  }).filter(r => r.code && !/dropped|withdrawn/i.test(r.status));
}

function parseIPR(html) {
  const t = tables(html, /InterimProgress/i).find(x => x.headers.length) || tables(html).find(x => x.headers.some(h => /^course$/i.test(h)) && x.headers.some(h => /mark|grade|avg/i.test(h)));
  if (!t) return [];
  const H = t.headers;
  const iC = col(H, /^course$/i), iD = col(H, /description/i), iM = col(H, /mark|grade|avg/i), iCm = col(H, /comment/i);
  return t.rows.map(r => {
    const pm = iM >= 0 ? parseGradeMark(text(r[iM])) : { average: null, rawAverage: '' };
    return { code: iC >= 0 ? text(r[iC]) : '', title: iD >= 0 ? text(r[iD]) : '', mark: pm.average, rawMark: pm.rawAverage, comment: iCm >= 0 ? text(r[iCm]) : '' };
  }).filter(r => (r.code || r.title) && (r.mark != null || r.comment));
}

function parseTranscript(html) {
  const years = [];
  const groups = String(html).split(/<(?:td|div)[^>]*class="[^"]*sg-transcript-group[^"]*"[^>]*>/i).slice(1);
  for (const g of groups) {
    const year = byId(g, 'lblYearValue'), grade = num(byId(g, 'lblGradeValue')), building = byId(g, 'lblBuildingValue');
    const t = tables(g, /Courses/i).find(x => x.headers.length) || tables(g).find(x => x.headers.some(h => /description|course\s*(name|title)/i.test(h)));
    if (!t) continue;
    const H = t.headers;
    const iC = col(H, /^course$/i, /course\s*(code|#|id|num)/i, /^code$/i);
    const iD = col(H, /description/i, /course\s*(name|title)/i, /^title$/i);
    const iL = col(H, /^(level|weight|tier|honors|type|attr)$/i, /course\s*(level|type|weight)/i);
    const i1 = col(H, /sem\s*1|^s1$|1st\s*sem|term\s*1/i);
    const i2 = col(H, /sem\s*2|^s2$|2nd\s*sem|term\s*2/i);
    const iCr = col(H, /credit/i);
    const courses = t.rows.map(r => ({
      code: iC >= 0 ? text(r[iC]) : '',
      title: iD >= 0 ? text(r[iD]) : '',
      level: iL >= 0 ? text(r[iL]) : '',
      s1: i1 >= 0 ? text(r[i1]) : '',
      s2: i2 >= 0 ? text(r[i2]) : '',
      credit: iCr >= 0 ? num(text(r[iCr])) : null,
    })).filter(c => c.title && !/total/i.test(c.code + c.title.slice(0, 6)));
    years.push({ year, grade, building, courses });
  }
  const gpa = {};
  const gt = tables(html, /GPA/i).find(x => x.rows.length);
  if (gt) for (const r of gt.rows) { const label = text(r[0]).toLowerCase(), val = text(r[1] || ''); if (!val) continue; if (/unweighted/.test(label)) gpa.unweighted = num(val); else if (/weighted/.test(label)) gpa.weighted = num(val); else if (/rank/.test(label)) gpa.rank = val; }
  return { years, gpa };
}

const HAC_TEST_SCORES_PATH = 'HAC → Grades → Texas Test Scores → Click here to go to the Texas Student Portal (English version)';
const PORTAL_HOST_ALLOWLIST = ['texasassessment.gov', 'txfamilyportal.org', 'cambiumast.com', 'friscoisd.org'];
const ACCESS_CODE_STOPWORDS = new Set(['CLICK', 'ENTER', 'PORTAL', 'SCORES', 'TEXAS', 'ACCESS', 'UNIQUE', 'STUDENT', 'PARENT', 'LOGIN', 'ENGLISH', 'SPANISH', 'STAAR', 'ONLINE', 'FAMILY', 'ASSESSMENT']);

/** Parse HAC TestScores.aspx → STAAR EOCs, SAT, PSAT, ACT, AP scores (kept backward-compatible) */
function parseTestScores(html) {
  const out = { eocs: {}, scores: [], raw: [] };
  for (const t of tables(html)) {
    if (!t.rows.length) continue;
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

/** Strict SSRF allowlist for Texas Student Portal / HAC URLs */
function isAllowedPortalUrl(rawUrl, baseUrl = HAC) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  let u;
  try { u = new URL(rawUrl, baseUrl); } catch { return false; }
  const host = u.hostname.toLowerCase();
  if (!host) return false;
  let base;
  try { base = new URL(baseUrl); } catch { base = null; }
  const baseHost = base ? base.hostname.toLowerCase() : '';
  const isLocalMock = base && (baseHost === 'localhost' || baseHost === '127.0.0.1');
  if (isLocalMock && u.origin.toLowerCase() === base.origin.toLowerCase() && (u.protocol === 'http:' || u.protocol === 'https:')) {
    return true;
  }
  if (u.protocol !== 'https:') return false;
  if (base && u.origin.toLowerCase() === base.origin.toLowerCase()) return true;
  return PORTAL_HOST_ALLOWLIST.some(dom => host === dom || host.endsWith(`.${dom}`));
}

function normalizeSchoolYear(raw, fallbackDate = '') {
  const s = String(raw || '').trim();
  const mRange4 = s.match(/\b(20\d{2})\s*[-–/]\s*(20\d{2})\b/);
  if (mRange4) return `${mRange4[1]}-${mRange4[2].slice(-2)}`;
  const mRange2 = s.match(/\b(20\d{2})\s*[-–/]\s*(\d{2})\b/);
  if (mRange2) return `${mRange2[1]}-${mRange2[2]}`;
  const dateStr = String(fallbackDate || s);
  const mIso = dateStr.match(/\b(20\d{2})-(\d{2})-\d{2}\b/);
  if (mIso) {
    const y = Number(mIso[1]), mo = Number(mIso[2]);
    return mo >= 8 ? `${y}-${String((y + 1) % 100).padStart(2, '0')}` : `${y - 1}-${String(y % 100).padStart(2, '0')}`;
  }
  const mUs = dateStr.match(/\b(\d{1,2})\/\d{1,2}\/(20\d{2})\b/);
  if (mUs) {
    const mo = Number(mUs[1]), y = Number(mUs[2]);
    return mo >= 8 ? `${y}-${String((y + 1) % 100).padStart(2, '0')}` : `${y - 1}-${String(y % 100).padStart(2, '0')}`;
  }
  const mSeason = s.match(/\b(spring|summer|may|april|march|february|january|june|july|fall|winter|december|november|october|september|august)\s+(20\d{2})\b/i);
  if (mSeason) {
    const y = Number(mSeason[2]);
    const isFall = /fall|winter|december|november|october|september|august/i.test(mSeason[1]);
    return isFall ? `${y}-${String((y + 1) % 100).padStart(2, '0')}` : `${y - 1}-${String(y % 100).padStart(2, '0')}`;
  }
  const mYr = s.match(/\b(20\d{2})\b/);
  if (mYr) {
    const y = Number(mYr[1]);
    return `${y - 1}-${String(y % 100).padStart(2, '0')}`;
  }
  return '';
}

function normalizeStaarPerf(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/master/i.test(s)) return 'Masters';
  if (/meet/i.test(s)) return 'Meets';
  if (/did\s*not\s*meet|\bdnm\b|fail|unsatisfactory/i.test(s)) return 'Did Not Meet';
  if (/approach|pass|satisfactory/i.test(s)) return 'Approaches';
  return '';
}

function classifyStaarTest(rawName, rawSubject = '') {
  const name = String(rawName || '').trim();
  const subj = String(rawSubject || '').trim();
  const combined = `${name} ${subj}`;
  if (!name) return null;
  if (/\b(PSAT|SAT|ACT|AP\s|TELPAS|MAP|COGAT|IOWA|TSIA)\b/i.test(name) && !/\b(STAAR|EOC)\b/i.test(name)) return null;

  // EOC checks (Algebra I, Biology, English I, English II, U.S. History)
  const isEocHint = /\b(eoc|end[- ]of[- ]course|algebra\s*(i|1)\b|biology\b|english\s*(i|ii|1|2)\b|u\.?s\.?\s*history\b)\b/i.test(combined);
  if (isEocHint && /\b(staar|eoc|algebra\s*(i|1)\b|biology|english\s*(i|ii|1|2)\b|u\.?s\.?\s*hist)/i.test(combined)) {
    if (/algebra\s*(i|1)\b(?!\s*(i|2))/i.test(combined)) return { category: 'EOC', subject: 'Math', eocKey: 'alg1', testName: 'Algebra I EOC' };
    if (/bio(?:logy)?\b/i.test(combined)) return { category: 'EOC', subject: 'Science', eocKey: 'bio', testName: 'Biology EOC' };
    if (/english\s*(ii|2)\b/i.test(combined)) return { category: 'EOC', subject: 'English', eocKey: 'eng2', testName: 'English II EOC' };
    if (/english\s*(i|1)\b(?!\s*(i|2))/i.test(combined)) return { category: 'EOC', subject: 'English', eocKey: 'eng1', testName: 'English I EOC' };
    if (/u\.?s\.?\s*hist(?:ory)?\b/i.test(combined)) return { category: 'EOC', subject: 'Social Studies', eocKey: 'ush', testName: 'U.S. History EOC' };
  }

  // STAAR Grades 3-8 checks
  const gradeMatch = combined.match(/\b(?:grade\s*([3-8])|([3-8])(?:rd|th)\s*grade|\bg([3-8])\b)/i);
  const gNum = gradeMatch ? (gradeMatch[1] || gradeMatch[2] || gradeMatch[3]) : '';
  const hasStaar = /\bstaar\b/i.test(combined);
  if (hasStaar || gNum) {
    let subject = 'General';
    if (/math/i.test(combined)) subject = 'Math';
    else if (/read|rla|language\s*arts|ela\b|english/i.test(combined)) subject = 'Reading';
    else if (/sci/i.test(combined)) subject = 'Science';
    else if (/soc(?:ial)?\s*stud|hist/i.test(combined)) subject = 'Social Studies';
    else if (/writ/i.test(combined)) subject = 'Writing';
    else if (subj) subject = subj;
    const testName = gNum && subject !== 'General' ? `Grade ${gNum} ${subject} STAAR` : name.replace(/\s+/g, ' ');
    return { category: 'STAAR', subject, eocKey: null, testName };
  }
  return null;
}

/** Extract STAAR & EOC rows from any HAC or Texas Student Portal HTML page */
function extractStaarEocRows(html, defaultYear = '') {
  const raw = String(html || '');
  const out = [];
  const headingYear = normalizeSchoolYear(
    raw.match(/<h[1-4][^>]*>([\s\S]{0,120}(?:20\d{2}\s*[-–/]\s*(?:20)?\d{2}|(?:spring|fall)\s+20\d{2})[\s\S]{0,60})<\/h[1-4]>/i)?.[1] || ''
  ) || normalizeSchoolYear(defaultYear);

  // 1) Parse HTML tables
  for (const t of tables(raw)) {
    if (!t.rows.length) continue;
    const iYear = col(t.headers, /year|school\s*year|admin/i);
    const iTest = col(t.headers, /test|exam|assessment|subtest/i);
    const iSubj = col(t.headers, /subject|content/i);
    const iDate = col(t.headers, /date/i);
    const iScore = col(t.headers, /scale|score|result|value/i);
    const iLevel = col(t.headers, /level|perf|status|pass|met|master|category/i);
    for (const r of t.rows) {
      const cells = r.map(text);
      const line = cells.join(' ');
      if (!line || line.length < 4) continue;
      const rawTest = iTest >= 0 ? cells[iTest] : cells[0];
      const rawSubj = iSubj >= 0 ? cells[iSubj] : '';
      const cls = classifyStaarTest(rawTest, rawSubj);
      if (!cls) continue;
      const rawDate = iDate >= 0 ? cells[iDate] : (cells.find(c => /\d{1,2}\/\d{1,2}\/20\d{2}|20\d{2}-\d{2}-\d{2}/.test(c)) || '');
      const date = toISO(rawDate) || (/\b20\d{2}-\d{2}-\d{2}\b/.test(rawDate) ? rawDate.match(/\b20\d{2}-\d{2}-\d{2}\b/)[0] : rawDate);
      const year = normalizeSchoolYear(iYear >= 0 ? cells[iYear] : '', date) || headingYear || normalizeSchoolYear(line, date);
      const yrNums = new Set((String(year || '').match(/20\d{2}/g) || []).map(Number));
      const scaleScore = iScore >= 0
        ? num(cells[iScore])
        : cells.reduce((found, c, idx) => {
            if (found != null || idx === iYear || idx === iDate) return found;
            if (/^\s*20\d{2}(?:\s*[-–/]\s*(?:20)?\d{2})?\s*$/.test(c)) return found;
            const v = num(c);
            if (v != null && v >= 500 && v <= 9000 && !yrNums.has(v)) return v;
            return found;
          }, null);
      const rawLevel = iLevel >= 0 ? cells[iLevel] : (cells.find(c => /master|meet|approach|did\s*not|pass|fail/i.test(c)) || '');
      const performance = normalizeStaarPerf(rawLevel || line) || (scaleScore != null ? 'Approaches' : '');
      if (!performance && scaleScore == null) continue;
      out.push({
        year: year || 'Unknown',
        testName: cls.testName,
        subject: cls.subject,
        category: cls.category,
        date: date || '',
        scaleScore,
        performance: performance || 'Approaches',
        passed: performance !== 'Did Not Meet',
        _eocKey: cls.eocKey,
      });
    }
  }

  // 2) Parse embedded JSON state if portal embeds scores in a <script type="application/json"> block
  for (const m of raw.matchAll(/<script\b[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const obj = extractJson(m[1]);
    const list = Array.isArray(obj) ? obj : (Array.isArray(obj?.scores) ? obj.scores : Array.isArray(obj?.assessments) ? obj.assessments : []);
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const cls = classifyStaarTest(item.testName || item.name || item.assessmentName || '', item.subject || '');
      if (!cls) continue;
      const date = toISO(item.date || item.testDate || '') || String(item.date || item.testDate || '').slice(0, 10);
      const year = normalizeSchoolYear(item.year || item.schoolYear || '', date) || headingYear || 'Unknown';
      const scaleScore = num(item.scaleScore ?? item.score);
      const performance = normalizeStaarPerf(item.performance || item.performanceLevel || item.level || '') || 'Approaches';
      out.push({
        year,
        testName: cls.testName,
        subject: cls.subject,
        category: cls.category,
        date,
        scaleScore,
        performance,
        passed: performance !== 'Did Not Meet',
        _eocKey: cls.eocKey,
      });
    }
  }
  return out;
}

/** Extract the "Click here to go to the Texas Student Portal (English version)" link/SSO form & Unique Access Code */
function extractPortalLinkAndCode(html, pageUrl = HAC) {
  const raw = String(html || '');
  let portalUrl = null;
  let portalPriority = 0;
  let ssoForm = null;
  let accessCode = null;

  const resolve = href => {
    const h = String(href || '').trim();
    if (!h || /^javascript:|^mailto:|^#/i.test(h)) return null;
    try { return new URL(h, pageUrl).href; } catch { return null; }
  };

  // 1) Scan anchor tags for the exact Texas Student Portal link
  for (const m of raw.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const tag = `<a${m[1]}>`;
    const href = attr(tag, 'href') || '';
    const txt = text(m[2]);
    const onclick = attr(tag, 'onclick') || '';
    const winUrl = onclick.match(/window\.open\(\s*['"]([^'"]+)['"]/i)?.[1] || '';
    const target = resolve(href) || resolve(winUrl);
    if (!target) continue;
    const isSpanish = /\b(spanish|español)\b|\/es\b|lang=es/i.test(`${txt} ${target}`);
    let prio = 0;
    if (/click\s+here\s+to\s+go\s+to\s+the\s+texas\s+student\s+portal\s*\(\s*english/i.test(txt)) prio = 100;
    else if (/click\s+here\s+to\s+go\s+to\s+the\s+texas\s+student\s+portal/i.test(txt) && !isSpanish) prio = 90;
    else if (/texas\s+(?:student|assessment|family)\s+portal/i.test(txt) && !isSpanish) prio = 80;
    else if (/(?:texasassessment\.gov|txfamilyportal\.org|cambiumast\.com|texasstudentportal)/i.test(target) && !isSpanish) prio = 70;
    else if (/texas\s+student\s+portal/i.test(txt)) prio = 40;
    if (prio > portalPriority) {
      portalPriority = prio;
      portalUrl = target;
    }
  }

  // 2) Scan <form> blocks for Cambium SIS auto-login POST forms (English preferred over /es)
  for (const fm of raw.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)) {
    const fTag = `<form${fm[1]}>`, fBody = fm[2];
    const action = resolve(attr(fTag, 'action') || '');
    const method = (attr(fTag, 'method') || 'GET').toUpperCase();
    const isPortalForm = action && /(?:cambiumast\.com|texasassessment\.gov|txfamilyportal\.org|texasstudentportal)/i.test(action);
    const isSpanish = action && (/\/es\b|lang=es/i.test(action) || /spanish|español/i.test(fBody));
    if (isPortalForm && method === 'POST' && (!ssoForm || (ssoForm.isSpanish && !isSpanish))) {
      ssoForm = { action, fields: serializeForm(fBody), isSpanish: !!isSpanish };
    }
    // Check hidden inputs for Cambium accesscode
    for (const inp of fBody.matchAll(/<input\b[^>]*>/gi)) {
      const nm = (attr(inp[0], 'name') || attr(inp[0], 'id') || '').toLowerCase();
      const val = (attr(inp[0], 'value') || '').trim().toUpperCase();
      if (/access_?code|unique_?code|portal_?code|tea_?code/.test(nm) && /^[A-Z0-9]{5,12}$/.test(val) && !ACCESS_CODE_STOPWORDS.has(val)) {
        accessCode = accessCode || val;
      }
    }
  }

  // 3) Check iframes pointing to Texas Student Portal
  if (!portalUrl) {
    for (const m of raw.matchAll(/<iframe\b[^>]*>/gi)) {
      const src = resolve(attr(m[0], 'src') || '');
      if (src && /(?:texasassessment\.gov|txfamilyportal\.org|cambiumast\.com|texasstudentportal)/i.test(src)) {
        portalUrl = src;
        break;
      }
    }
  }

  // 4) Extract Unique Access Code from labeled elements or page text
  if (!accessCode) {
    const idVal = byId(raw, 'AccessCode') || byId(raw, 'UniqueCode') || byId(raw, 'PortalCode') || byId(raw, 'PortalCd');
    const cleanIdVal = String(idVal || '').trim().toUpperCase();
    if (/^[A-Z0-9]{5,12}$/.test(cleanIdVal) && !ACCESS_CODE_STOPWORDS.has(cleanIdVal)) {
      accessCode = cleanIdVal;
    }
  }
  if (!accessCode) {
    const plain = text(raw);
    const patterns = [
      /unique\s+(?:student\s+)?access\s+code\s*[:#\-–]?\s*([A-Z0-9]{5,12})\b/i,
      /tea\s+(?:student\s+)?portal\s+(?:access\s+)?code\s*[:#\-–]?\s*([A-Z0-9]{5,12})\b/i,
      /portal\s+cd\s*[:#\-–]?\s*([A-Z0-9]{5,12})\b/i,
      /access\s+code\s*[:#\-–]?\s*([A-Z0-9]{5,12})\b/i,
    ];
    for (const re of patterns) {
      const m = plain.match(re);
      const cand = m ? m[1].toUpperCase() : '';
      if (cand && !ACCESS_CODE_STOPWORDS.has(cand) && (/\d/.test(cand) || cand.length === 6)) {
        accessCode = cand;
        break;
      }
    }
  }
  return { portalUrl, ssoForm, accessCode };
}

/** Discover Texas Test Scores sub-tab links from HAC Grades / Classes navigation HTML */
function discoverHacTestScoreLinks(html, baseUrl) {
  const found = [];
  const seen = new Set();
  const baseOrigin = (() => { try { return new URL(baseUrl).origin.toLowerCase(); } catch { return ''; } })();
  const add = rawHref => {
    const h = String(rawHref || '').trim();
    if (!h || /^javascript:|^mailto:|^#/i.test(h)) return;
    try {
      const u = new URL(h, baseUrl);
      if (u.origin.toLowerCase() !== baseOrigin) return;
      const href = u.href;
      if (!seen.has(href)) { seen.add(href); found.push(href); }
    } catch { }
  };
  for (const m of String(html || '').matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const tag = `<a${m[1]}>`, href = attr(tag, 'href') || '', txt = text(m[2]);
    if (/texas\s*test|test\s*score|state\s*test|staar/i.test(`${txt} ${href}`)) add(href);
  }
  for (const m of String(html || '').matchAll(/<iframe\b[^>]*>/gi)) {
    const src = attr(m[0], 'src') || '';
    if (/texas\s*test|test\s*score|state\s*test/i.test(src)) add(src);
  }
  return found;
}

/** Discover school-year switcher links on a Texas Student Portal page (e.g. 2025-26, 2024-25) */
function discoverPortalYearUrls(html, pageUrl, baseUrl) {
  const urls = [];
  const seen = new Set([pageUrl]);
  const add = (href, year) => {
    try {
      const resolved = new URL(href, pageUrl).href;
      if (!seen.has(resolved) && isAllowedPortalUrl(resolved, baseUrl)) {
        seen.add(resolved);
        urls.push({ url: resolved, year });
      }
    } catch { }
  };
  for (const m of String(html || '').matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const tag = `<a${m[1]}>`, href = attr(tag, 'href') || '', txt = text(m[2]);
    const yr = normalizeSchoolYear(txt) || normalizeSchoolYear(href);
    if (yr && href && !/^javascript:|^#/i.test(href)) add(href, yr);
  }
  // Also check GET <select name="*year*"> options if no direct links were found
  if (!urls.length) {
    const sel = selectOptions(html, /year|schoolyear/i);
    if (sel) {
      for (const opt of sel.options) {
        const yr = normalizeSchoolYear(opt.value) || normalizeSchoolYear(opt.text);
        if (!yr || opt.selected) continue;
        try {
          const u = new URL(pageUrl);
          u.searchParams.set(sel.name || 'year', opt.value);
          add(u.href, yr);
        } catch { }
      }
    }
  }
  return urls.slice(0, 4);
}

/** Bounded fetch with strict host allowlist verified on EVERY redirect hop (timeout <= 8s, <= 5 redirects) */
async function safePortalFetch(sess, targetUrl, baseUrl, opts = {}, maxHops = 5) {
  let curUrl = targetUrl;
  let method = opts.method || 'GET';
  let body = opts.body;
  let extraHeaders = opts.headers || {};
  const cookie = () => [...(sess?.jar || [])].map(([k, v]) => `${k}=${v}`).join('; ');
  const store = res => {
    if (!sess?.jar) return;
    for (const c of res.headers.getSetCookie?.() || []) {
      const [kv] = c.split(';'); const i = kv.indexOf('=');
      if (i > 0) sess.jar.set(kv.slice(0, i).trim(), kv.slice(i + 1));
    }
  };
  for (let hop = 0; hop <= maxHops; hop++) {
    if (!isAllowedPortalUrl(curUrl, baseUrl)) return null;
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 8000);
    let res;
    try {
      const headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 DeetWiz/12.1',
        Accept: 'text/html,application/json,*/*',
        ...(cookie() ? { Cookie: cookie() } : {}),
        ...extraHeaders,
      };
      res = await fetch(curUrl, { method, body, headers, signal: ctrl.signal, redirect: 'manual' });
      store(res);
    } catch { return null; }
    finally { clearTimeout(to); }
    const loc = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && loc) {
      let nextUrl;
      try { nextUrl = new URL(loc, curUrl).href; } catch { return null; }
      if (!isAllowedPortalUrl(nextUrl, baseUrl)) return null;
      curUrl = nextUrl;
      method = 'GET';
      body = undefined;
      extraHeaders = {};
      continue;
    }
    const html = await res.text().catch(() => '');
    return { status: res.status, html, url: curUrl, contentType: res.headers.get('content-type') || '' };
  }
  return null;
}

function ensureSession(cookieJar, baseUrl = HAC) {
  if (cookieJar && typeof cookieJar.go === 'function' && typeof cookieJar.post === 'function') return cookieJar;
  const s = session();
  const baseOrigin = (() => { try { return new URL(baseUrl || HAC).origin.toLowerCase(); } catch { return ''; } })();
  let origJar = null;
  if (baseOrigin && s.jarByOrigin) {
    origJar = s.jarByOrigin.get(baseOrigin);
    if (!origJar) { origJar = new Map(); s.jarByOrigin.set(baseOrigin, origJar); }
  }
  const put = (k, v) => {
    s.jar.set(k, v);
    if (origJar) origJar.set(k, v);
  };
  if (cookieJar instanceof Map) {
    for (const [k, v] of cookieJar.entries()) put(String(k), String(v));
  } else if (typeof cookieJar === 'string') {
    for (const part of cookieJar.split(';')) {
      const i = part.indexOf('=');
      if (i > 0) put(part.slice(0, i).trim(), part.slice(i + 1).trim());
    }
  } else if (cookieJar && typeof cookieJar === 'object') {
    for (const [k, v] of Object.entries(cookieJar)) put(String(k), String(v));
  }
  return s;
}

/**
 * Scrape Frisco ISD HAC -> Grades -> Texas Test Scores -> Texas Student Portal (STAAR & EOC).
 * Gracefully degrades to extracted portalUrl + accessCode + direct HAC rows if the external
 * portal blocks server-side HTML scraping — NEVER throws or fails HAC sync.
 */
async function hacScrapeTestScores(cookieJar, baseUrl = HAC, extraHtml = {}) {
  const base = String(baseUrl || HAC).replace(/\/$/, '');
  const emptyResult = () => ({
    syncedAt: new Date().toISOString(),
    portalUrl: 'https://www.texasassessment.gov/',
    portalLinkFound: false,
    hacPath: HAC_TEST_SCORES_PATH,
    accessCode: null,
    years: [],
    scores: [],
    eocs: {},
    standardized: [],
    portalScraped: false,
  });

  try {
    const s = ensureSession(cookieJar, base);
    const safeGet = async url => {
      try {
        const r = await s.go(url);
        if (!r || r.status >= 400 || !r.html) return null;
        if (/LogOnDetails\.Password|page cannot be found|404\s*-\s*file or directory not found/i.test(r.html.slice(0, 2500))) return null;
        return r;
      } catch { return null; }
    };

    // Stage 1: Fetch standard TestScores.aspx & Grades shell tab navigation in parallel
    const [stdPage, gradesPage] = await Promise.all([
      safeGet(`${base}/HomeAccess/Content/Student/TestScores.aspx`),
      safeGet(`${base}/HomeAccess/Grades`),
    ]);

    const pages = [];
    const visited = new Set([`${base}/HomeAccess/Content/Student/TestScores.aspx`, `${base}/HomeAccess/Grades`]);
    if (stdPage) pages.push(stdPage);
    if (gradesPage) pages.push(gradesPage);

    // Stage 2: Discover "Texas Test Scores" links from Grades/TestScores HTML + probe standard eSchoolPLUS routes
    const discovered = [
      ...(gradesPage ? discoverHacTestScoreLinks(gradesPage.html, gradesPage.url || `${base}/HomeAccess/Grades`) : []),
      ...(stdPage ? discoverHacTestScoreLinks(stdPage.html, stdPage.url || `${base}/HomeAccess/Content/Student/TestScores.aspx`) : []),
    ];
    const fallbackRoutes = [
      `${base}/HomeAccess/Content/Student/TexasTestScores.aspx`,
      `${base}/HomeAccess/Grades/TexasTestScores`,
      `${base}/HomeAccess/Classes/TestScores`,
      `${base}/HomeAccess/Classes/Classwork`,
    ];
    const candidates = [...new Set([...discovered, ...fallbackRoutes])].filter(u => !visited.has(u));

    let portalUrl = null, ssoForm = null, accessCode = null;
    const inspectPage = p => {
      const info = extractPortalLinkAndCode(p.html, p.url || base);
      if (info.portalUrl && !portalUrl) portalUrl = info.portalUrl;
      if (info.ssoForm && !ssoForm) ssoForm = info.ssoForm;
      if (info.accessCode && !accessCode) accessCode = info.accessCode;
    };
    for (const p of pages) inspectPage(p);

    // Probe candidate Texas Test Scores routes until we find the portal link/code
    for (const candUrl of candidates) {
      if (portalUrl && accessCode) break;
      visited.add(candUrl);
      const r = await safeGet(candUrl);
      if (!r) continue;
      pages.push(r);
      inspectPage(r);
      // If this was a Classes/Classwork shell, check if it revealed a TexasTestScores sub-tab
      if (!portalUrl && /classes\/classwork/i.test(candUrl)) {
        for (const sub of discoverHacTestScoreLinks(r.html, r.url || candUrl)) {
          if (visited.has(sub)) continue;
          visited.add(sub);
          const sr = await safeGet(sub);
          if (sr) { pages.push(sr); inspectPage(sr); }
        }
      }
    }

    // Also inspect Registration.aspx HTML (if provided) for fallback Unique Access Code
    if (!accessCode && extraHtml?.regHtml) {
      const regInfo = extractPortalLinkAndCode(extraHtml.regHtml, `${base}/HomeAccess/Content/Student/Registration.aspx`);
      if (regInfo.accessCode) accessCode = regInfo.accessCode;
    }

    // Extract direct HAC standardized tests (SAT/PSAT/ACT/AP) + direct HAC STAAR/EOC rows
    const stdParsed = stdPage ? parseTestScores(stdPage.html) : { eocs: {}, scores: [], raw: [] };
    const rawRows = [];
    for (const p of pages) {
      rawRows.push(...extractStaarEocRows(p.html));
    }

    // Stage 3: Safe bounded fetch of Texas Student Portal (allowlisted hosts ONLY) for multi-year STAAR & EOC
    let portalScraped = false;
    let browserPortalUrl = portalUrl;
    const portalFetchTarget = portalUrl && isAllowedPortalUrl(portalUrl, base) ? portalUrl : null;
    const canPostSso = !portalFetchTarget && ssoForm && isAllowedPortalUrl(ssoForm.action, base);

    if (portalFetchTarget || canPostSso) {
      const firstPortal = portalFetchTarget
        ? await safePortalFetch(s, portalFetchTarget, base)
        : await safePortalFetch(s, ssoForm.action, base, {
            method: 'POST',
            body: ssoForm.fields.toString(),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          });

      if (firstPortal && firstPortal.status < 400 && firstPortal.html) {
        if (!browserPortalUrl && firstPortal.url && !/\/api\/auth\/autologin/i.test(firstPortal.url)) {
          browserPortalUrl = firstPortal.url;
        }
        const pInfo = extractPortalLinkAndCode(firstPortal.html, firstPortal.url);
        if (!accessCode && pInfo.accessCode) accessCode = pInfo.accessCode;

        const firstRows = extractStaarEocRows(firstPortal.html);
        if (firstRows.length) {
          portalScraped = true;
          rawRows.push(...firstRows);
        }

        // Discover and fetch additional school years (e.g. 2024-25, 2023-24) in parallel
        const extraYears = discoverPortalYearUrls(firstPortal.html, firstPortal.url, base);
        if (extraYears.length) {
          const yearPages = await Promise.all(
            extraYears.map(async y => {
              const r = await safePortalFetch(s, y.url, base);
              return r && r.status < 400 && r.html ? { html: r.html, year: y.year } : null;
            })
          );
          for (const yp of yearPages) {
            if (!yp) continue;
            const yRows = extractStaarEocRows(yp.html, yp.year);
            if (yRows.length) {
              portalScraped = true;
              rawRows.push(...yRows);
            }
          }
        }
      }
    }

    // Deduplicate & merge STAAR/EOC rows cleanly across HAC + all portal years
    const perfRank = { 'Masters': 4, 'Meets': 3, 'Approaches': 2, 'Did Not Meet': 1 };
    const byKey = new Map();
    for (const row of rawRows) {
      const yr = row.year && row.year !== 'Unknown' ? row.year : normalizeSchoolYear('', row.date) || 'Other';
      const dedupKey = `${yr}|${row.testName.toLowerCase()}`;
      const cleanRow = {
        year: yr,
        testName: row.testName,
        subject: row.subject,
        category: row.category,
        date: row.date || '',
        scaleScore: row.scaleScore ?? null,
        performance: row.performance || 'Approaches',
        passed: row.performance !== 'Did Not Meet',
      };
      const prev = byKey.get(dedupKey);
      if (!prev) {
        byKey.set(dedupKey, { row: cleanRow, eocKey: row._eocKey });
      } else {
        // Prefer richer row (has scaleScore, higher performance, or more specific date)
        const prevScore = (prev.row.scaleScore != null ? 2 : 0) + (perfRank[prev.row.performance] || 0);
        const nextScore = (cleanRow.scaleScore != null ? 2 : 0) + (perfRank[cleanRow.performance] || 0);
        if (nextScore > prevScore || (!prev.row.date && cleanRow.date)) {
          byKey.set(dedupKey, { row: cleanRow, eocKey: row._eocKey || prev.eocKey });
        }
      }
    }

    const scores = [...byKey.values()]
      .map(x => x.row)
      .sort((a, b) => String(b.year).localeCompare(String(a.year)) || (a.category === b.category ? a.testName.localeCompare(b.testName) : a.category === 'EOC' ? -1 : 1));

    const years = [...new Set(scores.map(r => r.year).filter(y => y && y !== 'Other'))].sort((a, b) => b.localeCompare(a));

    // Populate backward-compatible eocs map (highest achievement wins for HS graduation EOC tracker)
    const eocs = { ...(stdParsed.eocs || {}) };
    const eocStatusMap = { 'Masters': 'masters', 'Meets': 'meets', 'Approaches': 'approaches', 'Did Not Meet': 'dnm' };
    const eocRank = { masters: 4, meets: 3, approaches: 2, dnm: 1 };
    for (const { row, eocKey } of byKey.values()) {
      if (!eocKey) continue;
      const st = eocStatusMap[row.performance] || 'approaches';
      const cur = eocs[eocKey];
      if (!cur || (eocRank[st] || 0) >= (eocRank[cur.status] || 0)) {
        eocs[eocKey] = { status: st, score: row.scaleScore, date: row.date };
      }
    }

    const safeBrowserUrl = browserPortalUrl && !/\/api\/auth\/autologin/i.test(browserPortalUrl)
      ? browserPortalUrl
      : 'https://www.texasassessment.gov/';

    return {
      syncedAt: new Date().toISOString(),
      portalUrl: safeBrowserUrl,
      portalLinkFound: Boolean(portalUrl || ssoForm),
      hacPath: HAC_TEST_SCORES_PATH,
      accessCode: accessCode || null,
      years,
      scores,
      eocs,
      standardized: stdParsed.scores || [],
      portalScraped,
    };
  } catch {
    return emptyResult();
  }
}

/** Normalize CSS color strings (hex / rgb / named) so HAC legend swatches match calendar cells */
function normColor(c) {
  const s = String(c || '').trim().toLowerCase();
  if (!s) return '';
  const m = s.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
  if (m) return '#' + [m[1], m[2], m[3]].map(v => Number(v).toString(16).padStart(2, '0')).join('');
  if (/^#[0-9a-f]{3}$/.test(s)) return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  return s;
}
function bgOf(tagHtml) {
  const m = String(tagHtml || '').match(/background(?:-color)?\s*:\s*([^;"']+)/i);
  if (m) return normColor(m[1]);
  const bg = attr(tagHtml, 'bgcolor');
  return bg ? normColor(bg) : '';
}

/** Parse one HAC MonthlyView.aspx page → dated absence/tardy records + legend mapping + visible month/year */
function parseAttendance(html) {
  const raw = String(html || '');
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  let viewYear = new Date().getFullYear(), viewMonth = new Date().getMonth() + 1;
  const mh = raw.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\b/i);
  if (mh) { viewMonth = MONTHS[mh[1].slice(0, 3).toLowerCase()] || viewMonth; viewYear = Number(mh[2]); }
  const pad = n => String(n).padStart(2, '0');

  // 1) Parse HAC Attendance Legend (color swatch -> attendance meaning, e.g. "#ff9999" -> "Unexcused Absence")
  const colorLegend = new Map();
  for (const tr of raw.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const tds = [...tr[1].matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi)];
    if (tds.length >= 2 && tds.length <= 6) {
      for (let i = 0; i < tds.length - 1; i++) {
        const bg = bgOf(`<td${tds[i][1]}>`) || bgOf(tds[i][2]);
        const lbl = text(tds[i + 1][2]);
        if (bg && lbl && lbl.length > 2 && lbl.length < 80 && /(absent|absence|tardy|excused|unexcused|medical|parent|school|truant|illness|late)/i.test(lbl)) {
          colorLegend.set(bg, lbl);
        }
      }
    }
  }

  const seen = new Map();
  const addRec = (iso, kind, isExc, label) => {
    const cleanLabel = String(label || '').replace(/^\d{1,2}\/\d{1,2}\/\d{4}\s*[-–:]\s*/, '').replace(/\s+/g, ' ').trim()
      || (kind === 'tardy' ? 'Tardy' : isExc ? 'Excused Absence' : 'Unexcused Absence');
    const key = iso ? `${iso}:${kind}` : `${kind}-${seen.size}`;
    const prev = seen.get(key);
    if (!prev) {
      seen.set(key, { date: iso, kind, excused: kind === 'absence' ? !!isExc : false, code: kind === 'tardy' ? 'T' : isExc ? 'E' : 'U', label: cleanLabel });
    } else if (kind === 'absence' && !isExc) {
      // If any period on that date is unexcused, keep it flagged unexcused so the student gets notified to report it!
      prev.excused = false; prev.code = 'U'; prev.label = cleanLabel;
    }
  };

  // 2) Scan calendar <td> cells (checking title on <td>, title on inner <span>/<a>, AND legend background color!)
  const cellRe = /<td\b([^>]*)>([\s\S]*?)<\/td>/gi;
  let foundAnyCell = false;
  for (const m of raw.matchAll(cellRe)) {
    const openTag = `<td${m[1]}>`, inner = m[2];
    const outerTitle = attr(openTag, 'title') || '';
    const innerTitle = inner.match(/\btitle="([^"]+)"/i)?.[1] ? decode(inner.match(/\btitle="([^"]+)"/i)[1]) : '';
    const bg = bgOf(openTag) || bgOf(inner);
    const legendLabel = bg ? (colorLegend.get(bg) || '') : '';
    const info = [outerTitle, innerTitle, legendLabel].filter(Boolean).join(' · ').trim();
    if (!info) continue;

    // Ignore calendar navigation/header tooltips like "Go to the previous month" or weekend/other-month blank cells
    if (/go to the (previous|next) month/i.test(info)) continue;
    const innerTxt = text(inner);
    const lines = [outerTitle, innerTitle, legendLabel].flatMap(x => String(x || '').split(/[\r\n]+/)).map(x => x.trim()).filter(Boolean);
    const full = lines.join(' ');
    const absLines = lines.filter(l => {
      const lineIsTardy = /\b(tardy|tardies|late\s*arrival)\b/i.test(l);
      const lineHasExplicitAbs = /(absent|absence|truant|not\s*present|out\s*of\s*class)/i.test(l);
      if (lineIsTardy && !lineHasExplicitAbs) return false;
      return /(absent|absence|unexcused|excused|truant|medical|illness|parent\s*note|college\s*visit|not\s*present|out\s*of\s*class)/i.test(l) && !/^\s*present\s*$/i.test(l);
    });
    const hasAbs = absLines.length > 0;
    const hasTardy = /\b(tardy|tardies|late\s*arrival)\b/i.test(full);
    if (!hasAbs && !hasTardy) continue;
    foundAnyCell = true;

    let iso = toISO(full);
    if (!iso) {
      // Skip cells belonging to adjacent months or legend color swatches without a day number
      if (/other-?month|sg-asp-calendar-othermonth/i.test(openTag)) continue;
      const dm = innerTxt.match(/^(0?[1-9]|[12]\d|3[01])\b/) || innerTxt.match(/\b(0?[1-9]|[12]\d|3[01])\b/);
      if (dm) iso = `${viewYear}-${pad(viewMonth)}-${pad(Number(dm[1]))}`;
      else if (!outerTitle && !innerTitle) continue;
    }

    if (hasAbs) {
      const absText = absLines.join(' ');
      const hasUnexc = /\b(unexcused|unverified|truant|pending|absent\s*-\s*u)\b/i.test(absText) || (!/\b(excused|medical|doctor|dr\.?\s*note|college|school\s*related|field\s*trip|parent\s*note|verified|approved|religious|testing)\b/i.test(absText));
      const absLine = absLines.find(l => /(absent|absence|unexcused|excused|medical|illness|parent|college|truant)/i.test(l)) || absText;
      addRec(iso, 'absence', !hasUnexc, absLine);
    }
    if (hasTardy) {
      const tLine = lines.find(l => /tardy|late/i.test(l)) || 'Tardy';
      addRec(iso, 'tardy', false, tLine);
    }
  }

  // Fallback for non-table markup
  if (!foundAnyCell) {
    for (const m of raw.matchAll(/title="([^"]+)"/gi)) {
      const t = decode(m[1]).trim();
      const isTardy = /\b(tardy|tardies|late\s*arrival)\b/i.test(t);
      const isExplicitAbs = /(absent|absence|truant|not\s*present|out\s*of\s*class)/i.test(t);
      if ((isExplicitAbs || (!isTardy && /(unexcused|excused)/i.test(t))) && !/\bpresent\b/i.test(t)) {
        const isExc = /\bexcused\b/i.test(t) && !/\bunexcused\b/i.test(t);
        addRec(toISO(t), 'absence', isExc, t);
      }
      if (isTardy) addRec(toISO(t), 'tardy', false, t);
    }
  }

  const records = [...seen.values()].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const absRecs = records.filter(r => r.kind === 'absence');
  const tardyRecs = records.filter(r => r.kind === 'tardy');
  return {
    absences: absRecs.length,
    excused: absRecs.filter(r => r.excused).length,
    unexcused: absRecs.filter(r => !r.excused).length,
    tardies: tardyRecs.length,
    records,
    viewMonth,
    viewYear,
  };
}

/** Walk backward across the current school year on HAC Attendance/MonthlyView.aspx (Aug → today) */
async function fetchAllAttendance(s) {
  const urls = [`${HAC}/HomeAccess/Content/Attendance/MonthlyView.aspx`, `${HAC}/HomeAccess/Content/Student/MonthlyView.aspx`];
  let attUrl = '', pageHtml = '';
  for (const u of urls) {
    try {
      const r = await s.go(u);
      if (r.status < 400 && r.html && !/LogOnDetails|404|not found/i.test(r.html.slice(0, 2000))) { attUrl = u; pageHtml = r.html; break; }
    } catch { }
  }
  if (!pageHtml) return { absences: 0, excused: 0, unexcused: 0, tardies: 0, records: [] };

  const merged = new Map();
  const absorb = parsed => {
    for (const rec of parsed.records || []) {
      const k = rec.date ? `${rec.date}:${rec.kind}` : `${rec.kind}-${merged.size}`;
      const prev = merged.get(k);
      if (!prev) merged.set(k, rec);
      else if (rec.kind === 'absence' && !rec.excused) { prev.excused = false; prev.code = 'U'; prev.label = rec.label; }
    }
  };

  let curHtml = pageHtml;
  let curParsed = parseAttendance(curHtml);
  absorb(curParsed);

  // Determine the August start of the current school year so we gather ALL absences this year
  const now = new Date(), schoolStartYr = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  const visitedMonths = new Set([`${curParsed.viewYear}-${curParsed.viewMonth}`]);

  for (let hop = 0; hop < 10; hop++) {
    if (curParsed.viewYear < schoolStartYr || (curParsed.viewYear === schoolStartYr && curParsed.viewMonth <= 8)) break;
    // Find ASP.NET Calendar previous-month __doPostBack link
    const prevLink = curHtml.match(/<a\b[^>]*title="Go to the previous month"[^>]*href="javascript:__doPostBack\('([^']+)','([^']+)'\)"/i)
      || curHtml.match(/href="javascript:__doPostBack\('([^']*cld[^']*|[^']*Attendance[^']*)','(V\d+)'\)"[^>]*>(?:&lt;|<|&#60;)/i);
    if (!prevLink) break;
    const form = serializeForm(curHtml);
    form.set('__EVENTTARGET', decode(prevLink[1]));
    form.set('__EVENTARGUMENT', decode(prevLink[2]));
    try {
      const r = await s.post(attUrl, form);
      if (r.status >= 400 || !r.html || /LogOnDetails/i.test(r.html)) break;
      const p = parseAttendance(r.html);
      const mk = `${p.viewYear}-${p.viewMonth}`;
      if (visitedMonths.has(mk)) break;
      visitedMonths.add(mk);
      absorb(p);
      curHtml = r.html;
      curParsed = p;
    } catch { break; }
  }

  const records = [...merged.values()].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const absRecs = records.filter(r => r.kind === 'absence');
  const tardyRecs = records.filter(r => r.kind === 'tardy');
  return {
    absences: absRecs.length,
    excused: absRecs.filter(r => r.excused).length,
    unexcused: absRecs.filter(r => !r.excused).length,
    tardies: tardyRecs.length,
    records,
  };
}

async function hacSync(username, password) {
  const s = await hacLogin(username, password);
  const base = `${HAC}/HomeAccess/Content/Student`;
  const get = async p => { try { const r = await s.go(`${base}/${p}`); return r.status < 400 ? r.html : ''; } catch { return ''; } };
  const [reg, sched, report, ipr, transcript, asg, testScores, attendance] = await Promise.all([
    get('Registration.aspx'), get('Classes.aspx'), get('ReportCards.aspx'), get('InterimProgress.aspx'),
    get('Transcript.aspx'), get('Assignments.aspx'), hacScrapeTestScores(s, HAC), fetchAllAttendance(s),
  ]);
  if (!asg || /LogOnDetails/i.test(asg)) throw httpErr(401, 'HAC signed you out — please sign in again.');

  // Backfill Unique Access Code from Registration.aspx if Texas Test Scores page didn't expose it
  if (testScores && !testScores.accessCode && reg) {
    const regInfo = extractPortalLinkAndCode(reg, `${base}/Registration.aspx`);
    if (regInfo.accessCode) testScores.accessCode = regInfo.accessCode;
  }

  const cleanRegVal = (val, lblRe) => {
    const v = String(val || '').replace(lblRe, '').replace(/^[:\-\s]+/, '').trim();
    return v && !/^(n\/a|none|unknown|homeroom|locker)$/i.test(v) ? v : '';
  };
  const parsedSchedule = parseSchedule(sched);
  const parsedReport = parseReportCard(report);
  const parsedTranscript = parseTranscript(transcript);
  const parsedGrade = extractHacGrade({ reg, sched, report, transcriptHtml: transcript, asg });
  const rawDob = cleanRegVal(byId(reg, 'lblBirthDate') || byId(reg, 'BirthDate') || byId(reg, 'lblDOB'), /^(birth\s*date|dob)\s*:?\s*/i);
  const parseBirthMmDd = raw => {
    const sRaw = String(raw || '').trim();
    const m1 = sRaw.match(/^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-]\d{2,4})?$/);
    if (m1) {
      const mo = Number(m1[1]), da = Number(m1[2]);
      if (mo >= 1 && mo <= 12 && da >= 1 && da <= 31) return `${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
    }
    const m2 = sRaw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m2) {
      const mo = Number(m2[2]), da = Number(m2[3]);
      if (mo >= 1 && mo <= 12 && da >= 1 && da <= 31) return `${m2[2]}-${m2[3]}`;
    }
    return '';
  };
  const student = {
    name: byId(reg, 'lblRegStudentName') || byId(reg, 'StudentName') || text(asg.match(/class="sg-banner-chooser"[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/i)?.[1] || ''),
    grade: parsedGrade,
    building: byId(reg, 'lblBuildingName') || byId(reg, 'Building'),
    homeroom: cleanRegVal(byId(reg, 'lblHomeroom'), /^homeroom\s*:?\s*/i),
    locker: cleanRegVal(byId(reg, 'lblLocker'), /^locker\s*:?\s*/i),
    language: cleanRegVal(byId(reg, 'lblLanguage'), /^language\s*:?\s*/i),
    birthday: parseBirthMmDd(rawDob),
  };

  const runs = selectOptions(asg, /ReportCardRuns/i);
  const quarters = {};
  const qKey = o => {
    const m = String(o.text || '').match(/(?:run|q|quarter|mp|cycle|marking\s*period)\s*#?\s*([1-6])/i);
    const n = m ? Number(m[1]) : (num(o.text) ?? num(o.value));
    return n >= 1 && n <= 6 ? `q${n}` : null;
  };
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
  // If HAC pages didn't expose lblGrade, infer accurately from active FISD course codes/names + transcript!
  if (student.grade == null) {
    const allActive = [...(quarters[curKey] || []), ...parsedSchedule, ...parsedReport];
    const inferred = inferGradeFromCourses(allActive, parsedTranscript);
    if (inferred != null) { student.grade = inferred; student.gradeSource = 'courses'; }
  }
  return {
    student, currentQuarter: curKey, quarters,
    schedule: parsedSchedule, reportCard: parsedReport, ipr: parseIPR(ipr),
    transcript: parsedTranscript, testScores, attendance,
    fetchedAt: new Date().toISOString(),
  };
}

/* ---------------- Frisco ISD Canvas LMS Connector ---------------- */
const toDayCT = dt => {
  if (!dt) return '';
  const ms = Date.parse(dt);
  return Number.isFinite(ms) ? dayKeyCT(ms) : String(dt).slice(0, 10);
};
async function fetchCanvasPaginated(getJson, ep, maxPages = 4) {
  const out = [];
  let nextUrl = ep;
  for (let page = 0; page < maxPages && nextUrl; page++) {
    const res = typeof getJson.page === 'function' ? await getJson.page(nextUrl) : { data: await getJson(nextUrl), link: '' };
    if (!Array.isArray(res?.data)) return page === 0 ? null : out;
    out.push(...res.data);
    const mNext = String(res?.link || '').match(/<([^>]+)>\s*;\s*rel="next"/i);
    if (!mNext) break;
    try {
      const u = new URL(mNext[1], CANVAS);
      if (CANVAS_ORIGIN && u.origin.toLowerCase() !== CANVAS_ORIGIN) break;
      nextUrl = u.pathname + u.search;
    } catch { break; }
  }
  return out;
}
async function canvasFetchWithSession(getJson) {
  const start = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const end = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const coursesRaw = await fetchCanvasPaginated(getJson, '/api/v1/courses?enrollment_state=active&per_page=50&include[]=term&include[]=total_scores', 4);
  if (!Array.isArray(coursesRaw)) return null;
  const courses = coursesRaw.filter(c => c && c.name && !c.access_restricted_by_date).map(c => ({
    id: c.id, name: c.name, code: c.course_code || '', url: safeHref(`${CANVAS}/courses/${c.id}`),
  }));
  const ctxQuery = courses.slice(0, 15).map(c => `context_codes[]=course_${c.id}`).join('&');
  const [plannerRaw, todoRaw, annRaw, missRaw] = await Promise.all([
    fetchCanvasPaginated(getJson, `/api/v1/planner/items?start_date=${start}&end_date=${end}&per_page=80`, 4).catch(() => []),
    fetchCanvasPaginated(getJson, '/api/v1/users/self/todo?per_page=40', 4).catch(() => []),
    ctxQuery ? fetchCanvasPaginated(getJson, `/api/v1/announcements?${ctxQuery}&per_page=15`, 4).catch(() => []) : Promise.resolve([]),
    fetchCanvasPaginated(getJson, '/api/v1/users/self/missing_submissions?per_page=30&include[]=course', 4).catch(() => []),
  ]);
  const courseById = new Map(courses.map(c => [c.id, c]));
  const items = [];
  for (const it of Array.isArray(plannerRaw) ? plannerRaw : []) {
    const p = it.plannable || {}; const dt = it.plannable_date || p.due_at || p.todo_date;
    if (!p.title || !dt) continue;
    items.push({
      id: `cv-${it.plannable_type || 'item'}-${it.plannable_id || p.id}`,
      title: p.title, due: toDayCT(dt), dueAt: dt,
      type: it.plannable_type === 'quiz' ? 'quiz' : it.plannable_type === 'calendar_event' ? 'event' : 'assignment',
      courseId: it.course_id, courseName: it.context_name || courseById.get(it.course_id)?.name || '',
      points: p.points_possible ?? null,
      submitted: !!it.submissions?.submitted,
      missing: !!it.submissions?.missing && !(it.submissions?.submitted || it.submissions?.excused),
      url: safeHref(it.html_url),
    });
  }
  for (const td of Array.isArray(todoRaw) ? todoRaw : []) {
    const a = td.assignment || {}; if (!a.name) continue;
    const id = `cv-assignment-${a.id}`;
    if (!items.some(x => x.id === id)) items.push({
      id, title: a.name, due: a.due_at ? toDayCT(a.due_at) : null, dueAt: a.due_at,
      type: 'assignment', courseId: td.course_id, courseName: td.context_name || courseById.get(td.course_id)?.name || '',
      points: a.points_possible ?? null, submitted: false, missing: false, url: safeHref(td.html_url || a.html_url),
    });
  }
  const announcements = (Array.isArray(annRaw) ? annRaw : []).slice(0, 10).map(a => ({
    id: String(a.id), title: a.title || 'Announcement', message: text(a.message || '').slice(0, 220),
    date: a.posted_at ? toDayCT(a.posted_at) : '', course: courseById.get(Number(String(a.context_code || '').replace('course_', '')))?.name || '',
    url: safeHref(a.html_url),
  }));
  const missing = (Array.isArray(missRaw) ? missRaw : []).map(m => ({
    id: String(m.id), title: m.name, due: m.due_at ? toDayCT(m.due_at) : '',
    points: m.points_possible ?? null, course: m.course?.name || courseById.get(m.course_id)?.name || '', url: safeHref(m.html_url),
  }));
  return { connected: true, courses, items, announcements, missing, fetchedAt: new Date().toISOString() };
}

function normalizeCanvasInput(raw) {
  let s = String(raw || '').trim().replace(/^["']+|["']+$/g, '').trim();
  if (/^bearer\s+/i.test(s)) s = s.replace(/^bearer\s+/i, '').trim();
  if (/^webcal:\/\//i.test(s)) s = 'https://' + s.slice(9);
  return s;
}

function canvasIcsUrl(raw, baseUrl = CANVAS) {
  const s = normalizeCanvasInput(raw);
  if (!/^https?:\/\//i.test(s)) return '';
  try {
    const u = new URL(s), base = new URL(baseUrl);
    if (u.origin.toLowerCase() !== base.origin.toLowerCase()) return '';
    if (!/^\/feeds\/calendars\/user_[\w-]+\.ics$/i.test(u.pathname)) return '';
    return `${base.origin}${u.pathname}`;
  } catch { return ''; }
}

function parseCanvasIcs(icsText, baseUrl = CANVAS) {
  const unfolded = String(icsText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '');
  if (!/BEGIN:VCALENDAR/i.test(unfolded)) return null;
  const unesc = s => String(s || '').replace(/\\[nN]/g, ' ').replace(/\\([,;\\])/g, '$1').replace(/\s+/g, ' ').trim();
  const startCut = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
  const endCut = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const coursesMap = new Map();
  const items = [];
  let idx = 0;

  for (const block of unfolded.matchAll(/BEGIN:VEVENT\n([\s\S]*?)END:VEVENT/gi)) {
    idx++;
    const props = {};
    for (const line of block[1].split('\n')) {
      const colon = line.indexOf(':');
      if (colon <= 0) continue;
      const key = line.slice(0, colon).split(';')[0].trim().toUpperCase();
      if (!props[key]) props[key] = line.slice(colon + 1).trim();
    }
    const rawSummary = unesc(props.SUMMARY || '');
    if (!rawSummary) continue;
    const rawDt = props.DTSTART || props.DUE || props.DTEND || '';
    let due = '', dueAt = '';
    const mDate = rawDt.match(/^(\d{4})(\d{2})(\d{2})$/);
    const mTime = rawDt.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/i);
    if (mDate) {
      due = `${mDate[1]}-${mDate[2]}-${mDate[3]}`;
      dueAt = `${due}T23:59:00`;
    } else if (mTime) {
      dueAt = `${mTime[1]}-${mTime[2]}-${mTime[3]}T${mTime[4]}:${mTime[5]}:${mTime[6]}${mTime[7] ? 'Z' : ''}`;
      const ms = Date.parse(dueAt);
      due = mTime[7] && !isNaN(ms) ? dayKeyCT(ms) : `${mTime[1]}-${mTime[2]}-${mTime[3]}`;
    }
    if (!due) continue;

    let title = rawSummary, courseTag = '';
    const mBracket = rawSummary.match(/\s*\[([^\[\]]+)\]\s*$/);
    if (mBracket && mBracket.index > 0) {
      title = rawSummary.slice(0, mBracket.index).trim();
      courseTag = mBracket[1].trim();
    }
    const rawUrl = unesc(props.URL || '');
    let itemUrl = '';
    if (rawUrl) {
      try {
        const parsedU = new URL(rawUrl, baseUrl);
        if (/^https?:$/i.test(parsedU.protocol)) itemUrl = parsedU.href;
      } catch { }
    }
    const numCourse = Number((itemUrl.match(/(?:course_|\/courses\/)(\d+)/i) || [])[1]) || null;
    const courseId = numCourse || (courseTag ? `ics-${courseTag.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : null);
    if (courseId && (courseTag || numCourse) && !coursesMap.has(courseId)) {
      coursesMap.set(courseId, {
        id: courseId,
        name: courseTag || `Course ${numCourse}`,
        code: courseTag || '',
        url: numCourse ? `${baseUrl}/courses/${numCourse}` : baseUrl,
      });
    }
    if (due < startCut || due > endCut) continue;
    const uid = unesc(props.UID || `item-${idx}`);
    const type = /quiz/i.test(`${uid} ${title}`) ? 'quiz' : /assignment/i.test(`${uid} ${itemUrl}`) ? 'assignment' : 'event';
    items.push({
      id: `cv-ics-${uid.replace(/[^a-zA-Z0-9_-]/g, '') || idx}`,
      title,
      due,
      dueAt,
      type,
      courseId,
      courseName: courseTag,
      points: null,
      submitted: false,
      missing: false,
      url: itemUrl,
    });
  }
  return {
    connected: true,
    courses: [...coursesMap.values()],
    items,
    announcements: [],
    missing: [],
    fetchedAt: new Date().toISOString(),
  };
}

/** Helper: follow standard HTML SAML auto-POST redirects after an IdP login (never bypasses MFA/CAPTCHA) */
async function followSamlPost(s, res) {
  let cur = res;
  for (let hop = 0; hop < 3; hop++) {
    const mAct = cur.html.match(/<form\b[^>]*action="([^"]+)"[^>]*>/i);
    if (!mAct || !/name="SAMLResponse"/i.test(cur.html)) break;
    let actionUrl;
    try { actionUrl = new URL(decode(mAct[1]), cur.url).href; } catch { break; }
    if (!isAllowedAuthUrl(actionUrl)) break;
    const form = serializeForm(cur.html);
    cur = await s.post(actionUrl, form, cur.url);
  }
  return cur;
}

/** Attempt Canvas sync on fisd.instructure.com using saved token / .ics feed URL OR the student's FISD credentials */
async function canvasSync(username, password, canvasToken) {
  const cleanSecret = normalizeCanvasInput(canvasToken);
  if (cleanSecret) {
    const icsUrl = canvasIcsUrl(cleanSecret);
    if (icsUrl) {
      try {
        const r = await fetch(icsUrl, { headers: { Accept: 'text/calendar,text/plain,*/*' }, redirect: 'manual', signal: AbortSignal.timeout(15000) });
        if (r.ok) {
          const parsed = parseCanvasIcs(await r.text(), CANVAS);
          if (parsed) return { ...parsed, method: 'ics' };
        }
      } catch { }
    } else if (!/^https?:\/\//i.test(cleanSecret) && !/\.ics(?:$|\?)/i.test(cleanSecret)) {
      try {
        const getJson = async ep => {
          const r = await fetch(`${CANVAS}${ep}`, { headers: { Authorization: `Bearer ${cleanSecret}`, Accept: 'application/json' }, redirect: 'manual', signal: AbortSignal.timeout(15000) });
          if (!r.ok) return null; return r.json();
        };
        getJson.page = async ep => {
          const r = await fetch(`${CANVAS}${ep}`, { headers: { Authorization: `Bearer ${cleanSecret}`, Accept: 'application/json' }, redirect: 'manual', signal: AbortSignal.timeout(15000) });
          if (!r.ok) return { data: null, link: '' };
          return { data: await r.json(), link: r.headers.get('link') || '' };
        };
        const out = await canvasFetchWithSession(getJson);
        if (out) return { ...out, method: 'token' };
      } catch { }
    }
  }
  const makeGetter = s => {
    const fn = async ep => {
      const r = await s.go(`${CANVAS}${ep}`, { headers: { Accept: 'application/json' } });
      if (r.status !== 200) return null;
      try { return JSON.parse(r.html.replace(/^while\(1\);/, '')); } catch { return null; }
    };
    fn.page = async ep => {
      const r = await s.go(`${CANVAS}${ep}`, { headers: { Accept: 'application/json' } });
      if (r.status !== 200) return { data: null, link: '' };
      try { return { data: JSON.parse(r.html.replace(/^while\(1\);/, '')), link: r.link || '' }; } catch { return { data: null, link: '' }; }
    };
    return fn;
  };
  // 1) Try direct Canvas credential login (/login/ldap, /login/canvas)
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
      const out = await canvasFetchWithSession(makeGetter(s));
      if (out) return { ...out, method: 'credentials' };
    } catch { }
  }
  // 2) Try standard SAML/Portal HTML form redirect from fisd.instructure.com/login/saml (stops cleanly if MFA/CAPTCHA/JS-SSO)
  try {
    const s = session();
    const page = await s.go(`${CANVAS}/login/saml`);
    if (page.status < 400 && !/captcha|recaptcha|turnstile|mfa|two-factor/i.test(page.html)) {
      const pwInput = page.html.match(/<input\b[^>]*type="password"[^>]*>/i);
      const userInput = page.html.match(/<input\b[^>]*name="([^"]*(?:user|login|id|email)[^"]*)"[^>]*>/i);
      const formTag = page.html.match(/<form\b[^>]*>/i);
      if (pwInput && userInput && formTag) {
        const pwName = attr(pwInput[0], 'name');
        const act = attr(formTag[0], 'action');
        if (pwName) {
          let postUrl = page.url;
          if (act) { try { postUrl = new URL(act, page.url).href; } catch { postUrl = ''; } }
          if (postUrl && isAllowedAuthUrl(postUrl)) {
            const form = serializeForm(page.html);
            form.set(userInput[1], username);
            form.set(pwName, password);
            let res = await s.post(postUrl, form, page.url);
            res = await followSamlPost(s, res);
            const out = await canvasFetchWithSession(makeGetter(s));
            if (out) return { ...out, method: 'sso-credentials' };
          }
        }
      }
    }
  } catch { }
  return {
    connected: false,
    reason: 'sso',
    canvasUrl: CANVAS,
    message: 'Frisco ISD Canvas (fisd.instructure.com) uses Portal SSO — paste a 1-time Canvas Access Token in Account to connect.',
  };
}

/* ---------------- Documents → text (docx / pptx) ---------------- */
const MAX_ZIP_ENTRIES = 2000;
const MAX_ZIP_ENTRY_BYTES = 10 * 1024 * 1024;
const MAX_ZIP_TOTAL_BYTES = 25 * 1024 * 1024;
function unzip(buf) {
  const files = {}; let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) return files;
  let p = buf.readUInt32LE(eocd + 16);
  const n = Math.min(buf.readUInt16LE(eocd + 10), MAX_ZIP_ENTRIES);
  let totalOut = 0;
  for (let i = 0; i < n && p + 46 <= buf.length; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20), nlen = buf.readUInt16LE(p + 28), elen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    if (p + 46 + nlen > buf.length) break;
    const name = buf.toString('utf8', p + 46, p + 46 + nlen);
    p += 46 + nlen + elen + clen;
    if (name !== 'word/document.xml' && !/^ppt\/slides\/slide\d+\.xml$/.test(name)) continue;
    if (off + 30 > buf.length) continue;
    try {
      const lnlen = buf.readUInt16LE(off + 26), lelen = buf.readUInt16LE(off + 28);
      const start = off + 30 + lnlen + lelen;
      if (start + csize > buf.length) continue;
      const data = buf.subarray(start, start + csize);
      const out = method === 8 ? zlib.inflateRawSync(data, { maxOutputLength: MAX_ZIP_ENTRY_BYTES }) : data;
      if (out.length > MAX_ZIP_ENTRY_BYTES) continue;
      totalOut += out.length;
      if (totalOut > MAX_ZIP_TOTAL_BYTES) break;
      files[name] = out;
    } catch { }
  }
  return files;
}
function officeText(buf, ext) {
  const z = unzip(buf), xml2txt = x => decode(x.toString('utf8').replace(/<\/(w:p|a:p)>/g, '\n').replace(/<[^>]+>/g, '')).replace(/\n{3,}/g, '\n\n').trim();
  if (ext === 'docx') return z['word/document.xml'] ? xml2txt(z['word/document.xml']) : '';
  const slides = Object.keys(z).filter(k => /^ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a, b) => num(a) - num(b));
  return slides.map((k, i) => `Slide ${i + 1}:\n${xml2txt(z[k])}`).join('\n\n');
}

/* ---------------- AI study packs (Fast Cached Gemini + Persistent Background Jobs + Local Fallback) ---------------- */
const PACK_PROMPT = (subjects, lockedSubject, classes = '') => `You are a Frisco ISD K-12 & AP study coach. Build a rich, thorough, Thea-style progressive study pack grounded strictly in the provided source.
Return ONLY valid JSON:
{"title":"2-6 word topic name","subject":${lockedSubject ? JSON.stringify(lockedSubject) : `"exact match from: ${subjects.join(', ')}"`},"summary":"2-3 crisp sentences from the source","keyPoints":["6-9 must-know takeaways from the source"],"conceptMap":{"center":"Main Topic","branches":[{"label":"2-4 word subtopic","detail":"4-8 word takeaway"}]},"cards":[{"front":"term or question","back":"concise answer (<=20 words)","tier":"easy|medium|hard","visual":null}],"questions":[{"q":"exam-style question","choices":["A","B","C","D"],"answer":0,"tier":"easy|medium|hard","hint":"short helpful nudge if missed","whyRight":"1-2 concise sentences explaining why the right answer is correct from the source","whyWrong":["","brief reason B is wrong","brief reason C is wrong","brief reason D is wrong"],"sourceRef":"short supporting fact/quote from the source","visual":null}]}
Rules:
1. Scale depth generously to the source: generate 15-28 high-yield flashcards (minimum 15 for substantive sources) and 12-21 progressive exam questions (minimum 12 for substantive sources). Never truncate to tiny 6-8 card packs when the source has rich detail.
2. Order BOTH cards and questions progressively by "tier": first third "easy" (Foundations: definitions & key facts), middle third "medium" (Application: cause/effect, steps, comparisons), final third "hard" (Exam Mastery: multi-step synthesis, AP/STAAR/EOC-level reasoning).
3. Every question MUST have 4 choices, 0-based "answer" index (varied across 0-3), "whyRight", "whyWrong" (exact length 4, "" at answer index), "sourceRef", and "hint".
4. CONDITIONAL VISUAL DIAGRAMS — set "visual": null whenever plain text is clearer! Never spam useless diagrams. Include a structured "visual" object ONLY when a diagram genuinely helps explain the solution (e.g. a math/physics formula breakdown, science/process flowchart, biological/chemical cycle, history timeline, side-by-side comparison, or coordinate/function graph). Supported schemas ONLY:
   - {"type":"flowchart","title":"...","steps":["step 1","step 2","step 3"]} (3-6 steps)
   - {"type":"cycle","title":"...","steps":["stage 1","stage 2","stage 3"]} (3-6 cyclic stages)
   - {"type":"timeline","title":"...","items":[{"label":"1776","sub":"Event detail"}]} (3-5 events)
   - {"type":"comparison","title":"...","left":{"title":"A","points":["p1","p2"]},"right":{"title":"B","points":["p1","p2"]}}
   - {"type":"formula","title":"...","formula":"F = m * a","parts":[{"sym":"F","meaning":"Net force (N)"},{"sym":"m","meaning":"Mass (kg)"}]}
   - {"type":"graph","title":"...","xLabel":"Time","yLabel":"Value","points":[{"x":0,"y":1,"label":"Start"},{"x":2,"y":5,"label":"Peak"}]}
5. Include 4-6 conceptMap branches.${lockedSubject ? '' : `\n6. Subject auto-detection: infer the single best matching subject folder from [${subjects.map(s => JSON.stringify(s)).join(', ')}] using BOTH the source material AND the student's enrolled classes${classes ? ` (${classes})` : ''} — e.g., map Biology/Chemistry/Physics/Earth topics to Science, Algebra/Geometry/Calculus/Stats to Math, Literature/Rhetoric/Essay/Debate to English, World/US History/Gov/Econ/Human Geo/Psych to Social Studies, Spanish/French/Latin/ASL to World Language, Computer Science/Coding/PLTW/Engineering/Robotics to Tech & Engineering, Art/Music/Band/Choir/Theatre/3D Modeling to Fine Arts, and use Other only if no subject folder fits.`}`;

/** Strictly validate & sanitize optional conditional visual diagrams (returns null when invalid or empty) */
function sanitizeVisual(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const type = String(v.type || '').trim().toLowerCase();
  const cleanStr = (s, max = 90) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  const title = cleanStr(v.title || '', 72);
  if (type === 'flowchart' || type === 'cycle') {
    const steps = (Array.isArray(v.steps) ? v.steps : []).map(s => cleanStr(s, 88)).filter(Boolean).slice(0, 6);
    if (steps.length < 3) return null;
    return { type, title: title || (type === 'cycle' ? 'Cycle' : 'Process Flow'), steps };
  }
  if (type === 'timeline') {
    const items = (Array.isArray(v.items) ? v.items : [])
      .filter(it => it && typeof it === 'object')
      .map(it => ({ label: cleanStr(it.label, 36), sub: cleanStr(it.sub || it.detail || '', 88) }))
      .filter(it => it.label)
      .slice(0, 5);
    if (items.length < 3) return null;
    return { type: 'timeline', title: title || 'Timeline', items };
  }
  if (type === 'comparison') {
    const normSide = side => {
      if (!side || typeof side !== 'object') return null;
      const st = cleanStr(side.title || side.label || '', 44);
      const pts = (Array.isArray(side.points) ? side.points : []).map(p => cleanStr(p, 84)).filter(Boolean).slice(0, 5);
      return st && pts.length >= 2 ? { title: st, points: pts } : null;
    };
    const left = normSide(v.left), right = normSide(v.right);
    if (!left || !right) return null;
    return { type: 'comparison', title: title || `${left.title} vs. ${right.title}`, left, right };
  }
  if (type === 'formula') {
    const formula = cleanStr(v.formula || '', 120);
    const parts = (Array.isArray(v.parts) ? v.parts : [])
      .filter(p => p && typeof p === 'object')
      .map(p => ({ sym: cleanStr(p.sym || p.symbol || '', 24), meaning: cleanStr(p.meaning || p.desc || '', 88) }))
      .filter(p => p.sym && p.meaning)
      .slice(0, 6);
    if (!formula || parts.length < 2) return null;
    return { type: 'formula', title: title || 'Formula Breakdown', formula, parts };
  }
  if (type === 'graph') {
    const points = (Array.isArray(v.points) ? v.points : [])
      .filter(pt => pt && typeof pt === 'object' && Number.isFinite(Number(pt.x)) && Number.isFinite(Number(pt.y)))
      .map(pt => {
        const out = { x: Number(pt.x), y: Number(pt.y) };
        const lbl = cleanStr(pt.label || '', 28);
        if (lbl) out.label = lbl;
        return out;
      })
      .slice(0, 12);
    if (points.length < 2) return null;
    return {
      type: 'graph',
      title: title || 'Coordinate Plot',
      xLabel: cleanStr(v.xLabel || 'X', 28),
      yLabel: cleanStr(v.yLabel || 'Y', 28),
      points,
    };
  }
  return null;
}

const TIER_ORDER = { easy: 0, medium: 1, hard: 2 };
function normalizeTier(raw, idx, total) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'easy' || s === 'foundation' || s === 'foundations' || s === 'warmup' || s === '1') return 'easy';
  if (s === 'medium' || s === 'med' || s === 'application' || s === 'intermediate' || s === '2') return 'medium';
  if (s === 'hard' || s === 'mastery' || s === 'advanced' || s === 'boss' || s === '3') return 'hard';
  if (total <= 1) return 'easy';
  const ratio = idx / total;
  return ratio < 0.34 ? 'easy' : ratio < 0.67 ? 'medium' : 'hard';
}

/** Normalize & validate any AI / mock / local study pack into canonical v12.1 progressive schema */
function normalizePack(raw, { subjects, lockedSubject, classesStr = '', labelWithHint = '', extractedText = '' } = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const rawCards = (Array.isArray(src.cards) ? src.cards : [])
    .filter(c => c && c.front && c.back)
    .slice(0, 35);
  const cards = rawCards
    .map((c, idx) => ({
      front: String(c.front).trim().slice(0, 400),
      back: String(c.back).trim().slice(0, 600),
      tier: normalizeTier(c.tier, idx, rawCards.length),
      visual: sanitizeVisual(c.visual),
    }))
    .sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]);

  const rawQs = (Array.isArray(src.questions) ? src.questions : [])
    .filter(q => q && q.q && Array.isArray(q.choices) && q.choices.length >= 2)
    .slice(0, 28);
  const questions = rawQs
    .map((q, idx) => {
      const ch = q.choices.slice(0, 5).map(x => String(x || '').trim());
      const ans = Math.max(0, Math.min(ch.length - 1, Number(q.answer) || 0));
      const rawWrong = Array.isArray(q.whyWrong) ? q.whyWrong : (Array.isArray(q.wrongReasons) ? q.wrongReasons : []);
      const wrongArr = ch.map((_, i) => i === ans ? '' : String(rawWrong[i] || 'Does not match what the source states for this concept.').trim().slice(0, 260));
      const whyRight = String(q.whyRight || q.explain || '').trim().slice(0, 320);
      const sourceRef = String(q.sourceRef || q.sourceQuote || '').trim().slice(0, 240);
      const hint = String(q.hint || '').trim().slice(0, 160) || `Think back to ${sourceRef ? sourceRef.slice(0, 64) : 'the core rule in your notes'}.`;
      return {
        q: String(q.q).trim().slice(0, 320),
        choices: ch,
        answer: ans,
        tier: normalizeTier(q.tier, idx, rawQs.length),
        hint,
        explain: whyRight,
        whyRight,
        wrongReasons: wrongArr,
        whyWrong: wrongArr,
        sourceQuote: sourceRef,
        sourceRef,
        visual: sanitizeVisual(q.visual),
      };
    })
    .sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]);

  const title = String(src.title || 'Study Pack').trim().slice(0, 80);
  const conceptMap = src.conceptMap?.branches?.length
    ? {
        center: String(src.conceptMap.center || title || 'Overview').slice(0, 50),
        branches: src.conceptMap.branches.slice(0, 6).map(b => ({ label: String(b.label || '').slice(0, 40), detail: String(b.detail || '').slice(0, 80) })).filter(b => b.label),
      }
    : {
        center: String(title || 'Overview').slice(0, 50),
        branches: cards.slice(0, 6).map(c => ({ label: c.front.slice(0, 32), detail: c.back.slice(0, 64) })),
      };

  const resolvedSubject = lockedSubject || inferSubject(
    `${title}\n${src.summary || ''}\n${extractedText}`,
    labelWithHint,
    subjects,
    classesStr,
    src.subject
  );

  return {
    title,
    subject: resolvedSubject,
    summary: String(src.summary || '').trim(),
    keyPoints: (Array.isArray(src.keyPoints) ? src.keyPoints : []).map(x => String(x || '').trim()).filter(Boolean).slice(0, 12),
    conceptMap,
    cards,
    questions,
  };
}

function compactSourceText(raw, maxChars = 28000) {
  const cleaned = String(raw || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (cleaned.length <= maxChars) return cleaned;
  const head = Math.floor(maxChars * 0.72), tail = maxChars - head - 24;
  return `${cleaned.slice(0, head)}\n\n[...]\n\n${cleaned.slice(-tail)}`;
}

function extractBalancedObject(str, startIdx) {
  let depth = 0, inStr = false, esc = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return str.slice(startIdx, i + 1);
    }
  }
  return null;
}

function stripTrailingCommas(str) {
  let out = '', inStr = false, esc = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      out += ch;
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; out += ch; continue; }
    if (ch === ',') {
      let j = i + 1;
      while (j < str.length && /\s/.test(str[j])) j++;
      if (str[j] === '}' || str[j] === ']') continue;
    }
    out += ch;
  }
  return out;
}

function escapeControlCharsInStrings(str) {
  let out = '', inStr = false, esc = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) { out += ch; esc = false; continue; }
      if (ch === '\\') { out += ch; esc = true; continue; }
      if (ch === '"') { out += ch; inStr = false; continue; }
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') { out += '\\r'; continue; }
      if (ch === '\t') { out += '\\t'; continue; }
      out += ch;
      continue;
    }
    if (ch === '"') inStr = true;
    out += ch;
  }
  return out;
}

function extractJson(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/^\uFEFF/, '').trim();
  if (!cleaned) return null;

  const tryParse = s => {
    if (!s) return null;
    try { return JSON.parse(s); } catch { }
    const noTrail = stripTrailingCommas(s);
    try { return JSON.parse(noTrail); } catch { }
    try { return JSON.parse(escapeControlCharsInStrings(noTrail)); } catch { }
    return null;
  };

  let parsed = tryParse(cleaned);
  if (parsed && typeof parsed === 'object') return parsed;

  for (const m of cleaned.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) {
    parsed = tryParse(m[1].trim());
    if (parsed && typeof parsed === 'object') return parsed;
  }

  const unfenced = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  if (unfenced !== cleaned) {
    parsed = tryParse(unfenced);
    if (parsed && typeof parsed === 'object') return parsed;
  }

  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first >= 0 && last > first) {
    parsed = tryParse(cleaned.slice(first, last + 1));
    if (parsed && typeof parsed === 'object') return parsed;
    const balanced = extractBalancedObject(cleaned, first);
    if (balanced) {
      parsed = tryParse(balanced);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  }
  return null;
}

function youtubeId(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    let id = null;
    if (host === 'youtu.be') {
      id = u.pathname.split('/').filter(Boolean)[0] || null;
    } else if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else {
        const m = u.pathname.match(/^\/(?:shorts|live|embed|v)\/([^/?#]+)/i);
        if (m) id = m[1];
      }
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function cleanYouTubeDescription(desc = '') {
  return String(desc || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l && !/^https?:\/\/\S+$/i.test(l) && !/^(subscribe|follow me|patreon|merch|instagram|twitter|tiktok|facebook|discord|business inquiries|sponsor)/i.test(l))
    .map(l => l.replace(/https?:\/\/\S+/gi, '').trim())
    .filter(l => l.length >= 3)
    .join('\n')
    .slice(0, 3500);
}

async function fetchYouTubeContext(rawUrl) {
  const id = youtubeId(rawUrl);
  if (!id) return null;
  const deadline = Date.now() + 8000;
  const rem = () => Math.max(700, deadline - Date.now());
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const ANDROID_UA = 'com.google.android.youtube/19.29.37 (Linux; U; Android 11) gzip';

  let title = '', author = '', description = '', keywords = [], tracks = [];

  // Tier 1: YouTube InnerTube player API (ANDROID -> IOS fallback, bypasses desktop consent walls on servers)
  const ytClients = [
    { ua: ANDROID_UA, client: { clientName: 'ANDROID', clientVersion: '19.29.37', androidSdkVersion: 30, hl: 'en', gl: 'US' } },
    { ua: 'com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iOS 17_5_1 like Mac OS X;)', client: { clientName: 'IOS', clientVersion: '19.29.1', deviceMake: 'Apple', deviceModel: 'iPhone16,2', hl: 'en', gl: 'US' } },
  ];
  for (const cfg of ytClients) {
    if (tracks.length && title) break;
    if (deadline - Date.now() < 1800) break;
    try {
      const itRes = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'User-Agent': cfg.ua, 'Accept-Language': 'en-US,en;q=0.9' },
        body: JSON.stringify({ context: { client: cfg.client }, videoId: id }),
        signal: AbortSignal.timeout(Math.min(2400, rem())),
      });
      if (itRes.ok) {
        const itData = await itRes.json().catch(() => null);
        if (itData?.videoDetails) {
          if (!title) title = String(itData.videoDetails.title || '').trim();
          if (!author) author = String(itData.videoDetails.author || '').trim();
          if (!description) description = String(itData.videoDetails.shortDescription || '').trim();
          if (!keywords.length && Array.isArray(itData.videoDetails.keywords)) keywords = itData.videoDetails.keywords.slice(0, 18).map(String);
        }
        const itTracks = itData?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
        if (!tracks.length && Array.isArray(itTracks) && itTracks.length) tracks = itTracks;
      }
    } catch { }
  }

  // Tier 2: Watch page HTML fallback (when InnerTube lacked captions or metadata)
  if ((!tracks.length || !title) && deadline - Date.now() > 1400) {
    try {
      const headers = { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', Accept: 'text/html,application/xhtml+xml,*/*;q=0.8', Cookie: 'CONSENT=YES+1' };
      const pageRes = await fetch(`https://www.youtube.com/watch?v=${id}&hl=en`, { headers, signal: AbortSignal.timeout(Math.min(3200, rem())) });
      if (pageRes.ok) {
        const html = await pageRes.text();
        let player = null;
        const mPlayer = html.match(/ytInitialPlayerResponse\s*=\s*\{/);
        if (mPlayer) {
          const objStr = extractBalancedObject(html, mPlayer.index + mPlayer[0].length - 1);
          if (objStr) { try { player = JSON.parse(objStr); } catch { } }
        }
        if (!title) {
          title = player?.videoDetails?.title || '';
          if (!title) {
            const mt = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
              || html.match(/<title>([\s\S]*?)<\/title>/i);
            title = mt ? decode(mt[1]).replace(/\s*-\s*YouTube\s*$/i, '').trim() : '';
          }
        }
        if (!author) author = player?.videoDetails?.author || '';
        if (!description) description = player?.videoDetails?.shortDescription || '';
        if (!keywords.length && Array.isArray(player?.videoDetails?.keywords)) keywords = player.videoDetails.keywords.slice(0, 18).map(String);
        if (!tracks.length) {
          let htmlTracks = player?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
          if (!Array.isArray(htmlTracks) || !htmlTracks.length) {
            const mTracks = html.match(/"captionTracks"\s*:\s*(\[[\s\S]*?\])/);
            if (mTracks) { try { htmlTracks = JSON.parse(mTracks[1]); } catch { } }
          }
          if (Array.isArray(htmlTracks) && htmlTracks.length) tracks = htmlTracks;
        }
      }
    } catch { }
  }

  // Tier 3: YouTube oEmbed metadata fallback (ultra-reliable public endpoint for title + author)
  if (!title && deadline - Date.now() > 700) {
    try {
      const oeRes = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(Math.min(1800, rem())),
      });
      if (oeRes.ok) {
        const oe = await oeRes.json().catch(() => null);
        if (oe?.title) title = String(oe.title).trim();
        if (!author && oe?.author_name) author = String(oe.author_name).trim();
      }
    } catch { }
  }

  // Fetch caption track (json3 -> xml fallback)
  let transcript = '';
  if (Array.isArray(tracks) && tracks.length && deadline - Date.now() > 600) {
    const track = tracks.find(t => /^en\b/i.test(t.languageCode || '') && t.kind !== 'asr')
      || tracks.find(t => /^en\b/i.test(t.languageCode || ''))
      || tracks[0];
    const baseUrl = track?.baseUrl;
    if (baseUrl) {
      const cleanBase = new URL(String(baseUrl).replace(/\\u0026/g, '&'), 'https://www.youtube.com').href;
      const parseCap = rawCap => {
        if (!rawCap) return '';
        if (rawCap.trim().startsWith('{')) {
          try {
            const j = JSON.parse(rawCap);
            return (j.events || []).flatMap(ev => (ev.segs || []).map(s => s.utf8 || '')).join(' ').replace(/\s+/g, ' ').trim();
          } catch { return ''; }
        }
        if (/<text\b|<p\b|<s\b/i.test(rawCap)) {
          return [...rawCap.matchAll(/<(?:text|p)\b[^>]*>([\s\S]*?)<\/(?:text|p)>/gi)]
            .map(m => decode(decode(m[1].replace(/<[^>]+>/g, ' '))))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        }
        return '';
      };
      const jsonUrl = cleanBase.includes('fmt=') ? cleanBase.replace(/fmt=[^&]+/, 'fmt=json3') : `${cleanBase}&fmt=json3`;
      try {
        const capRes = await fetch(jsonUrl, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, signal: AbortSignal.timeout(Math.min(2400, rem())) });
        if (capRes.ok) transcript = parseCap(await capRes.text());
      } catch { }
      if (transcript.length < 80 && deadline - Date.now() > 600) {
        try {
          const xmlUrl = cleanBase.replace(/[&?]fmt=[^&]+/g, '');
          const xmlRes = await fetch(xmlUrl, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(Math.min(2200, rem())) });
          if (xmlRes.ok) {
            const parsedXml = parseCap(await xmlRes.text());
            if (parsedXml.length > transcript.length) transcript = parsedXml;
          }
        } catch { }
      }
    }
  }

  const cleanDesc = cleanYouTubeDescription(description);
  const metaParts = [
    title ? `# ${title}` : '',
    cleanDesc || '',
    keywords.length ? `Key Terms: ${keywords.join(', ')}.` : '',
    author ? `Channel: ${author}.` : '',
  ].filter(Boolean);
  const metaText = metaParts.join('\n\n');
  if (!title && !transcript && !metaText) return null;
  return { id, title, author, description: cleanDesc, keywords, transcript, metaText };
}

const STOP_WORDS = new Set('the,be,to,of,and,a,in,that,have,i,it,for,not,on,with,he,as,you,do,at,this,but,his,by,from,they,we,say,her,she,or,an,will,my,one,all,would,there,their,what,so,up,out,if,about,who,get,which,go,me,when,make,can,like,time,no,just,him,know,take,into,year,your,good,some,could,them,see,other,than,then,now,look,only,come,its,over,think,also,back,after,use,two,how,our,work,first,well,way,even,new,want,because,any,these,give,day,most,us,is,are,was,were,been,being,has,had,does,did,should,must,may,might,very,more,many,much,such,each,every,both,between,through,during,before,under,within,without,however,therefore,thus,while,where,since,until,using,used,called,known,including,example,slide,notes,chapter,section,page'.split(','));
const WEAK_FRONTS = new Set(['it', 'this', 'that', 'they', 'these', 'those', 'there', 'here', 'we', 'you', 'he', 'she', 'which', 'who', 'what', 'one', 'some', 'many', 'all', 'each', 'both', 'another', 'note', 'tip', 'example', 'source', 'date', 'name', 'http', 'https']);
const SUBJECT_HINTS = [
  [/\b(science|bio|biology|chem|chemistry|phys|physics|anat|anatomy|enviro|astronomy|earth|forensic|aquatic)\b/i, /\b(cell|cells|dna|rna|atp|mitosis|meiosis|atom|atoms|molecule|electron|proton|neutron|enzyme|photosynthesis|respiration|organelle|mitochondria|chloroplast|velocity|acceleration|gravity|force|newton|momentum|energy|chemical|reaction|acid|base|mole|stoichiometry|periodic|ecosystem|evolution|gene|allele|chromosome|membrane|osmosis|diffusion|thermodynamics|kinetics|equilibrium|tectonic|magma|crust|mantle|subduction|lithosphere|earthquake|homeostasis|neuron|wavelength)\b/gi],
  [/\b(math|mathematics|alg|algebra|geom|geometry|calc|calculus|precalc|stat|statistics|trig|trigonometry)\b/i, /\b(equation|equations|function|functions|derivative|integral|limit|polynomial|quadratic|matrix|matrices|theorem|triangle|sine|cosine|tangent|logarithm|slope|intercept|variable|exponent|probability|algebra|geometry|calculus|trigonometry|vector|hypotenuse|radius|circumference|parabola|asymptote|factor|integer|inequality|median|variance)\b/gi],
  [/\b(social\s*studies|hist|history|gov|government|econ|economics|geog|geography|human\s*geo|world\s*geo|psych|psychology|sociology)\b/i, /\b(revolution|constitution|treaty|empire|colony|colonies|amendment|democracy|republic|president|congress|economy|gdp|inflation|civilization|dynasty|reconstruction|industrial|suffrage|cold war|world war|imperialism|nationalism|feudalism|renaissance|enlightenment|slavery|abolition|mercantilism|monarchy|parliament|federalism|sovereignty|migration)\b/gi],
  [/\b(english|ela|lit|literature|lang(?:uage)?\s*arts|reading|writing|rhetoric|journalism|debate|speech)\b/i, /\b(metaphor|simile|theme|protagonist|antagonist|irony|rhetoric|ethos|pathos|logos|thesis|essay|stanza|sonnet|shakespeare|narrator|symbolism|foreshadowing|diction|syntax|allusion|imagery|allegory|hyperbole|motif|tone|juxtaposition|anaphora|characterization)\b/gi],
  [/\b(world\s*lang(?:uage)?s?|lote|span|spanish|fren|french|germ|german|chin|chinese|mandarin|latin|asl|japanese)\b/i, /\b(conjugate|conjugation|preterite|imperfect|subjunctive|vocabulario|español|français|pronoun|infinitive|reflexive|masculine|feminine|hablar|comer|vivir)\b/gi],
  [/\b(tech(?:nology)?|engr|engineering|pltw|comp(?:uter)?\s*sci(?:ence)?|cs|coding|programming|robotics|cyber)\b/i, /\b(algorithm|array|recursion|boolean|binary|compiler|database|sql|javascript|python|java|html|css|pointer|polymorphism|inheritance|encryption|protocol|cad|prototype|isometric|orthographic|multiview|dimensioning|caliper|microcontroller|circuit|robotics)\b/gi],
  [/\b(fine\s*arts?|art|music|band|choir|orchestra|theat(?:er|re)|drama|dance|3d\s*model(?:ing)?|animation)\b/i, /\b(melody|harmony|rhythm|tempo|crescendo|clef|octave|chord|symphony|perspective|chiaroscuro|sculpture|kiln|monologue|stagecraft|choreography|keyframe|rigging)\b/gi],
];

function inferSubject(rawText, label, subjects, classes = '', candidateSubject = '') {
  const subjectList = Array.isArray(subjects) && subjects.length ? subjects.map(String) : ['Science', 'Math', 'English', 'Social Studies', 'World Language', 'Tech & Engineering', 'Fine Arts', 'Other'];
  const fallbackOther = () => subjectList.find(s => /^other$/i.test(s.trim())) || subjectList.find(s => /other/i.test(s)) || subjectList[subjectList.length - 1] || 'Other';
  const cand = String(candidateSubject || '').trim();
  if (cand) {
    const exact = subjectList.find(s => s.toLowerCase() === cand.toLowerCase());
    if (exact) return exact;
    for (const [subRe] of SUBJECT_HINTS) {
      if (subRe.test(cand)) {
        const mapped = subjectList.find(s => subRe.test(s));
        if (mapped) return mapped;
      }
    }
  }

  const headText = String(label || '').trim();
  const bodyText = String(rawText || '').trim();
  const combined = `${headText}\n${bodyText}`;

  // 1) Check direct match with custom/named folders in subjectList (excluding generic "Other")
  for (const folderName of subjectList) {
    if (/^other$/i.test(folderName.trim()) || folderName.trim().length < 3) continue;
    const escaped = folderName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(headText)) return folderName;
  }

  // 2) Score domain hints across title/hint (3x weight), source body (1x), and enrolled class alignment
  const classNames = Array.isArray(classes)
    ? classes.map(String)
    : String(classes || '').split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
  const classBoost = new Map();
  const GENERIC_CLASS_WORDS = new Set(['ap', 'adv', 'advanced', 'dc', 'dual', 'credit', 'ib', 'level', 'honors', 'sem', 'intro', 'introduction', 'principles', 'foundations', 'studies', 'study', 'survey', 'topics', 'seminar', 'practicum', 'independent', 'academic', 'pre']);
  if (classNames.length && combined) {
    const lowCombined = combined.toLowerCase();
    for (const cn of classNames) {
      const parenMatch = cn.match(/\(([^)]+)\)\s*$/);
      const classTitleOnly = parenMatch ? cn.slice(0, parenMatch.index).trim() : cn;
      const tokens = (classTitleOnly.toLowerCase().match(/[a-z]{4,}/g) || []).filter(tk => !GENERIC_CLASS_WORDS.has(tk));
      const matchedTokens = tokens.filter(tk => lowCombined.includes(tk));
      if (matchedTokens.length) {
        for (let idx = 0; idx < SUBJECT_HINTS.length; idx++) {
          if (SUBJECT_HINTS[idx][0].test(cn)) {
            classBoost.set(idx, (classBoost.get(idx) || 0) + matchedTokens.length * 3);
          }
        }
      }
    }
  }

  let bestIdx = -1, bestScore = 0;
  for (let idx = 0; idx < SUBJECT_HINTS.length; idx++) {
    const [subRe, kwRe] = SUBJECT_HINTS[idx];
    const headHits = ((headText.match(kwRe) || []).length + (subRe.test(headText) ? 2 : 0)) * 3;
    const bodyHits = (bodyText.match(kwRe) || []).length;
    const score = headHits + bodyHits + (classBoost.get(idx) || 0);
    if (score > bestScore) { bestScore = score; bestIdx = idx; }
  }

  if (bestIdx >= 0 && bestScore >= 2) {
    const matchedFolder = subjectList.find(s => SUBJECT_HINTS[bestIdx][0].test(s));
    if (matchedFolder) return matchedFolder;
  }
  return fallbackOther();
}

function localPackFromText(rawText, label, subjects, forcedSubject, classes = '') {
  const subjectList = Array.isArray(subjects) && subjects.length ? subjects.map(String) : ['Science', 'Math', 'English', 'Social Studies', 'World Language', 'Other'];
  const cleanMd = s => String(s || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/__([^_]+)__/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\s+/g, ' ').trim();
  const normKey = s => cleanMd(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const normalized = String(rawText || '').replace(/\r\n?/g, '\n').trim();
  const lines = normalized.split('\n').map(l => l.trim()).filter(Boolean);

  // Subject selection: strictly respect forcedSubject when provided; otherwise auto-detect using source + classes
  const subject = forcedSubject ? String(forcedSubject).trim() : inferSubject(normalized, label, subjectList, classes);

  const headings = [];
  const headingBodies = [];
  const cards = [];
  const seenFronts = new Set();
  const proseLines = [];

  const pushCard = (front, back) => {
    const f = cleanMd(front).replace(/^[:\-–—•*]+\s*/, '').replace(/\s*[:\-–—]+$/, '').slice(0, 160);
    const b = cleanMd(back).replace(/^[:\-–—•*]+\s*/, '').slice(0, 280);
    const k = normKey(f);
    if (!f || !b || f.length < 2 || b.length < 4 || !k || seenFronts.has(k)) return false;
    if (WEAK_FRONTS.has(k) || /^slide\s+\d+$/i.test(f) || /^\d{1,2}:\d{2}/.test(f)) return false;
    if (normKey(b) === k) return false;
    seenFronts.add(k);
    cards.push({ front: f, back: b });
    return true;
  };

  let activeHeading = null;
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^slide\s+\d+\s*:?$/i.test(raw)) { activeHeading = null; continue; }
    const mdHead = raw.match(/^#{1,4}\s+(.+)$/);
    if (mdHead) {
      const h = cleanMd(mdHead[1]).replace(/[:\-–—]+$/, '');
      if (h.length >= 3 && h.length <= 70) { headings.push(h); activeHeading = h; }
      continue;
    }
    const stripped = raw.replace(/^(?:[-*•◦▪‣▸►]+|\d+[.)])\s+/, '');
    const isBullet = stripped !== raw;

    // 1. Bold term + definition: "**Term:** def", "**Term** - def", "**Term** is def"
    const mBold = stripped.match(/^\*\*([^*]{2,80}?)\s*[:–—-]\*\*\s*(.{5,})$/)
      || stripped.match(/^\*\*([^*]{2,80})\*\*\s*(?:[:–—-]\s*|\s+(?:is|are|was|were|means|refers to)\s+)(.{5,})$/i);
    if (mBold) { pushCard(mBold[1], mBold[2]); continue; }

    // 2. Tab-separated term/definition
    if (stripped.includes('\t')) {
      const [f, ...rest] = stripped.split('\t').map(x => x.trim()).filter(Boolean);
      if (f && rest.length && pushCard(f, rest.join(' — '))) continue;
    }

    // 3. Colon / dash / equals definition line
    const mDef = stripped.match(/^([^:–—=\n]{2,80}?)\s*(?::\s+|\s+[–—-]\s+|\s*=\s+)(.{6,})$/);
    if (mDef && !/^https?$/i.test(mDef[1].trim()) && mDef[1].trim().split(/\s+/).length <= 10) {
      if (pushCard(mDef[1], mDef[2])) continue;
    }

    // 4. Standalone short heading line
    if (!isBullet && stripped.length >= 3 && stripped.length <= 60 && !/[.!?]$/.test(stripped) && stripped.split(/\s+/).length <= 8 && i + 1 < lines.length) {
      const h = cleanMd(stripped);
      headings.push(h);
      activeHeading = h;
      continue;
    }

    const cleanedLine = cleanMd(stripped);
    if (cleanedLine.length >= 12) {
      proseLines.push(cleanedLine);
      if (activeHeading && cleanedLine.length >= 18) {
        headingBodies.push({ heading: activeHeading, body: cleanedLine });
        activeHeading = null;
      }
    }
  }

  // Extract sentences from prose
  const sentences = proseLines
    .flatMap(l => l.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/))
    .map(s => s.trim())
    .filter(s => s.length >= 20 && s.length <= 320);

  // Pass B: Definitional sentences ("X is/are/means/produces/occurs in Y")
  for (const s of sentences) {
    if (cards.length >= 28) break;
    const m = s.match(/^(?:The\s+|A\s+|An\s+)?([A-Za-z][A-Za-z0-9'()/\- ]{1,55}?)\s+(is|are|was|were|refers to|means|produces|converts|controls|causes|represents|consists of|involves|occurs in|breaks down|uses|creates|forms|measures|describes)\s+(.{10,240}?)[.!?]?$/i);
    if (m && m[1].trim().split(/\s+/).length <= 7) {
      const term = m[1].trim();
      const capTerm = term[0].toUpperCase() + term.slice(1);
      pushCard(capTerm, `${m[2]} ${m[3].trim()}`);
    }
  }

  // Pass C: Heading + body cards
  for (const hb of headingBodies) {
    if (cards.length >= 26) break;
    pushCard(hb.heading, hb.body);
  }

  // Word frequency scoring for key sentences & concept extraction
  const freq = new Map();
  for (const w of normalized.toLowerCase().match(/[a-z][a-z0-9'-]{3,}/g) || []) {
    if (!STOP_WORDS.has(w)) freq.set(w, (freq.get(w) || 0) + 1);
  }
  const scoreSentence = s => {
    const ws = s.toLowerCase().match(/[a-z][a-z0-9'-]{3,}/g) || [];
    let sc = 0;
    const uniq = new Set(ws);
    for (const w of uniq) if (!STOP_WORDS.has(w)) sc += Math.min(4, freq.get(w) || 1);
    if (/\d/.test(s)) sc += 2;
    if (s.length >= 45 && s.length <= 200) sc += 3;
    return sc;
  };
  const rankedSentences = sentences
    .map((s, idx) => ({ s, idx, score: scoreSentence(s) }))
    .sort((a, b) => b.score - a.score);

  // Target card count scales generously with source depth (15-28 cards for substantive sources)
  const isSubstantive = normalized.length >= 500 || sentences.length >= 10 || lines.length >= 12;
  const targetCards = isSubstantive ? Math.min(28, Math.max(15, Math.ceil(normalized.length / 110))) : Math.min(18, Math.max(cards.length, 10));

  // Pass D: Key-concept cards from top ranked sentences
  if (cards.length < targetCards) {
    for (const { s } of rankedSentences) {
      if (cards.length >= targetCards) break;
      const capPhrase = s.slice(1).match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})\b/)?.[1];
      let term = capPhrase && !STOP_WORDS.has(capPhrase.toLowerCase()) ? capPhrase : '';
      if (!term) {
        const words = (s.match(/\b[A-Za-z][a-z]{4,}\b/g) || []).filter(w => !STOP_WORDS.has(w.toLowerCase()));
        words.sort((a, b) => (freq.get(b.toLowerCase()) || 0) - (freq.get(a.toLowerCase()) || 0) || b.length - a.length);
        term = words[0] ? words[0][0].toUpperCase() + words[0].slice(1) : '';
      }
      if (term) pushCard(term, s);
    }
  }

  // Pass D2: Clause & application cards for long/dense sources still short of 15 cards
  if (isSubstantive && cards.length < 15) {
    const clauses = normalized
      .split(/(?:\n+|(?<=[.!?;])\s+)/)
      .map(cleanMd)
      .filter(c => c.length >= 24 && c.length <= 240);
    for (const cl of clauses) {
      if (cards.length >= 18) break;
      const words = (cl.match(/\b[A-Za-z][a-zA-Z0-9-]{4,}\b/g) || []).filter(w => !STOP_WORDS.has(w.toLowerCase()));
      words.sort((a, b) => (freq.get(b.toLowerCase()) || 0) - (freq.get(a.toLowerCase()) || 0) || b.length - a.length);
      if (words.length >= 2) {
        const front = `${words[0][0].toUpperCase() + words[0].slice(1)} & ${words[1][0].toUpperCase() + words[1].slice(1)}`;
        pushCard(front, cl);
      }
    }
    // Synthesize comparison/application prompts from existing core cards if still below 15 on substantive material
    const baseLen = cards.length;
    for (let i = 0; i < baseLen && cards.length < 15; i++) {
      const a = cards[i], b = cards[(i + 1) % baseLen];
      if (!a || !b || a === b) continue;
      pushCard(`Compare: ${a.front} vs. ${b.front}`, `${a.front}: ${a.back.slice(0, 95)} | ${b.front}: ${b.back.slice(0, 95)}`);
    }
  }

  // Pass E: Guarantee at least 3 cards even for minimal short notes
  if (cards.length < 3) {
    const chunks = normalized.split(/(?:\n+|(?<=[.!?;])\s+)/).map(cleanMd).filter(c => c.length >= 8);
    for (let i = 0; i < chunks.length && cards.length < Math.min(6, chunks.length); i++) {
      pushCard(`Key Concept ${i + 1}`, chunks[i]);
    }
  }
  const finalCards = cards.slice(0, 28).map((c, idx, arr) => ({
    front: c.front,
    back: c.back,
    tier: normalizeTier('', idx, arr.length),
    visual: null,
  }));

  // Title
  const cleanLabel = String(label || '')
    .replace(/^https?:\/\/\S+$/i, '')
    .replace(/\b(?:Class|Subject):\s*[^.]+\.?/gi, '')
    .replace(/\.(docx|pptx|txt|md|csv|pdf)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const title = (headings[0] || (cleanLabel.length >= 3 && cleanLabel.length <= 60 ? cleanLabel : '') || finalCards[0]?.front || 'Study Pack').slice(0, 80);

  // Detect conditional visuals ONLY when source genuinely has formula / timeline / cycle / process / comparison structure
  const localVisuals = {};
  // 1) Formula visual if explicit equation appears (e.g. "F = ma", "y = mx + b", "a^2 + b^2 = c^2")
  const eqMatch = normalized.match(/\b([A-Za-z][A-Za-z0-9_]{0,6})\s*=\s*([A-Za-z0-9_+\-*/^(). ]{3,48})/);
  if (eqMatch && /[+\-*/^]|\b[a-z]\s+[a-z]\b/i.test(eqMatch[2])) {
    const lhs = eqMatch[1].trim(), rhs = eqMatch[2].trim().replace(/[.,;]+$/, '');
    const syms = [...new Set([lhs, ...(rhs.match(/\b[A-Za-z][A-Za-z0-9_]{0,5}\b/g) || [])])].slice(0, 5);
    if (syms.length >= 2) {
      localVisuals.formula = sanitizeVisual({
        type: 'formula',
        title: `${title} Formula`,
        formula: `${lhs} = ${rhs}`,
        parts: syms.map(sym => {
          const hit = finalCards.find(c => c.front.toLowerCase().includes(sym.toLowerCase()) || c.back.toLowerCase().includes(sym.toLowerCase()));
          return { sym, meaning: hit ? hit.front : `Variable ${sym} in the relationship` };
        }),
      });
    }
  }
  // 2) Timeline visual if 3+ distinct historical years exist in the source
  const yearHits = [];
  const seenYrs = new Set();
  for (const s of [...sentences, ...finalCards.map(c => `${c.front}: ${c.back}`)]) {
    const ym = s.match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/);
    if (ym && !seenYrs.has(ym[1])) {
      seenYrs.add(ym[1]);
      yearHits.push({ label: ym[1], sub: s.replace(ym[1], '').replace(/\s+/g, ' ').trim().slice(0, 72) });
    }
  }
  if (yearHits.length >= 3) {
    yearHits.sort((a, b) => Number(a.label) - Number(b.label));
    localVisuals.timeline = sanitizeVisual({ type: 'timeline', title: `${title} Timeline`, items: yearHits.slice(0, 5) });
  }
  // 3) Cycle or Flowchart visual if source explicitly describes cyclic stages or ordered steps
  if (/\b(cycle|regenerat|loop|repeats?)\b/i.test(normalized) && finalCards.length >= 3) {
    localVisuals.cycle = sanitizeVisual({
      type: 'cycle',
      title: `${title} Cycle`,
      steps: finalCards.slice(0, Math.min(5, finalCards.length)).map(c => c.front.slice(0, 48)),
    });
  } else if (/\b(first|second|third|step\s*1|stage\s*1|next|finally|then|process|pathway)\b/i.test(normalized) && finalCards.length >= 3) {
    localVisuals.flowchart = sanitizeVisual({
      type: 'flowchart',
      title: `${title} Process`,
      steps: finalCards.slice(0, Math.min(5, finalCards.length)).map(c => c.front.slice(0, 48)),
    });
  }
  // 4) Comparison visual if source contrasts two clear concepts (e.g. aerobic vs anaerobic, divergent vs convergent)
  const cmpPairs = [
    [/\baerobic\b/i, /\banaerobic\b/i],
    [/\bmitosis\b/i, /\bmeiosis\b/i],
    [/\bdivergent\b/i, /\bconvergent\b/i],
    [/\bionic\b/i, /\bcovalent\b/i],
    [/\bprokaryot/i, /\beukaryot/i],
    [/\bphotosynthesis\b/i, /\brespiration\b/i],
  ];
  for (const [reA, reB] of cmpPairs) {
    const cA = finalCards.find(c => reA.test(c.front) || reA.test(c.back));
    const cB = finalCards.find(c => c !== cA && (reB.test(c.front) || reB.test(c.back)));
    if (cA && cB) {
      localVisuals.comparison = sanitizeVisual({
        type: 'comparison',
        title: `${cA.front} vs. ${cB.front}`,
        left: { title: cA.front, points: cA.back.split(/[;,.]+/).map(x => x.trim()).filter(x => x.length >= 4).slice(0, 3).concat([`Key term: ${cA.front}`]).slice(0, 3) },
        right: { title: cB.front, points: cB.back.split(/[;,.]+/).map(x => x.trim()).filter(x => x.length >= 4).slice(0, 3).concat([`Key term: ${cB.front}`]).slice(0, 3) },
      });
      break;
    }
  }

  // Summary
  let summary = '';
  if (rankedSentences.length >= 2) {
    const picked = rankedSentences.slice(0, 4).sort((a, b) => a.idx - b.idx).map(x => x.s);
    summary = picked.join(' ').slice(0, 520);
  } else if (finalCards.length) {
    summary = `Covers ${finalCards.length} core concepts from ${title}, including ${finalCards.slice(0, 5).map(c => c.front).join(', ')}.`;
  } else {
    summary = normalized.slice(0, 400);
  }

  // Key points
  const keyPoints = [];
  const seenKP = new Set();
  const addKP = txt => {
    const k = normKey(txt);
    if (!k || seenKP.has(k) || keyPoints.length >= 10) return;
    seenKP.add(k);
    keyPoints.push(txt.slice(0, 180));
  };
  for (const { s } of rankedSentences.slice(0, 8)) addKP(s);
  for (const c of finalCards) addKP(`${c.front}: ${c.back}`);

  // Progressive Easy -> Medium -> Hard 4-choice quiz questions (12-21 for substantive sources)
  const questions = [];
  const qTarget = isSubstantive ? Math.min(21, Math.max(12, finalCards.length)) : Math.min(12, finalCards.length);
  const usedVisualKeys = new Set();
  const pickConditionalVisual = (card, tier) => {
    const textBag = `${card.front} ${card.back}`;
    if (localVisuals.formula && !usedVisualKeys.has('formula') && /=|formula|equation|rate|force|energy/i.test(textBag)) {
      usedVisualKeys.add('formula'); return localVisuals.formula;
    }
    if (localVisuals.comparison && !usedVisualKeys.has('comparison') && tier !== 'easy' && /\b(vs|versus|compare|aerobic|anaerobic|mitosis|meiosis|divergent|convergent|ionic|covalent)\b/i.test(textBag)) {
      usedVisualKeys.add('comparison'); return localVisuals.comparison;
    }
    if (localVisuals.timeline && !usedVisualKeys.has('timeline') && /\b(1[5-9]\d{2}|20[0-2]\d)\b/.test(textBag)) {
      usedVisualKeys.add('timeline'); return localVisuals.timeline;
    }
    if (localVisuals.cycle && !usedVisualKeys.has('cycle') && /\b(cycle|krebs|calvin|regenerat|stage)\b/i.test(textBag)) {
      usedVisualKeys.add('cycle'); return localVisuals.cycle;
    }
    if (localVisuals.flowchart && !usedVisualKeys.has('flowchart') && /\b(first|step|stage|process|pathway|converts|splits)\b/i.test(textBag)) {
      usedVisualKeys.add('flowchart'); return localVisuals.flowchart;
    }
    return null;
  };

  if (finalCards.length >= 2) {
    const numChoices = Math.min(4, finalCards.length);
    for (let i = 0; i < qTarget; i++) {
      const card = finalCards[i % finalCards.length];
      const tier = normalizeTier('', i, qTarget);
      const isSecondPass = i >= finalCards.length;
      const reverse = (tier === 'medium' || isSecondPass) && !card.front.endsWith('?') && card.front.length <= 80 && !/^Compare:/i.test(card.front);
      const correctVal = reverse ? card.front : card.back;
      const pool = finalCards
        .filter(c => c !== card)
        .map(c => (reverse ? c.front : c.back))
        .filter(v => normKey(v) !== normKey(correctVal));
      const uniqPool = [];
      const seenPool = new Set([normKey(correctVal)]);
      for (const v of pool.sort((a, b) => Math.abs(a.length - correctVal.length) - Math.abs(b.length - correctVal.length))) {
        const k = normKey(v);
        if (!seenPool.has(k)) { seenPool.add(k); uniqPool.push(v); }
      }
      const distractors = uniqPool.slice(0, numChoices - 1);
      if (!distractors.length) continue;
      const ansIdx = (i * 3 + 1) % (distractors.length + 1);
      const choices = [...distractors];
      choices.splice(ansIdx, 0, correctVal);
      let q;
      if (tier === 'hard' && !reverse) {
        q = card.front.endsWith('?')
          ? card.front
          : `Exam application: Which statement accurately reflects the role of "${card.front}" in ${title}?`;
      } else if (reverse) {
        q = `Which concept from your notes matches: "${card.back}"?`;
      } else {
        q = card.front.endsWith('?') ? card.front : `Which best describes "${card.front}"?`;
      }
      const wrongReasons = choices.map((ch, idx) => {
        if (idx === ansIdx) return '';
        const other = finalCards.find(c => normKey(reverse ? c.front : c.back) === normKey(ch));
        return other
          ? `"${ch.slice(0, 60)}" refers to ${reverse ? other.back : other.front} in your source, not ${reverse ? card.back.slice(0, 50) : card.front}.`
          : `Does not match what the source states for ${card.front}.`;
      });
      const whyRight = `According to your source, ${card.front} is defined as: ${card.back}`.slice(0, 260);
      const sourceRef = `${card.front}: ${card.back}`.slice(0, 180);
      const visual = pickConditionalVisual(card, tier);
      questions.push({
        q,
        choices,
        answer: ansIdx,
        tier,
        hint: `Focus on how your notes define ${card.front.slice(0, 48)}.`,
        explain: whyRight,
        whyRight,
        wrongReasons,
        whyWrong: wrongReasons,
        sourceQuote: sourceRef,
        sourceRef,
        visual,
      });
    }
  }

  // Attach one relevant visual to a matching flashcard if available
  const firstVis = localVisuals.cycle || localVisuals.flowchart || localVisuals.formula;
  if (firstVis && finalCards.length) finalCards[0].visual = firstVis;

  const conceptMap = {
    center: title,
    branches: finalCards.slice(0, 6).map(c => ({ label: c.front.slice(0, 32), detail: c.back.slice(0, 64) })),
  };
  return normalizePack(
    { title, subject, summary, keyPoints, conceptMap, cards: finalCards, questions },
    { subjects: subjectList, lockedSubject: forcedSubject || '', classesStr: classes, labelWithHint: label, extractedText: normalized }
  );
}
const buildLocalPack = localPackFromText;

const RETRY_STATUSES = new Set([400, 403, 404, 429, 500, 502, 503]);
let _discoveredModels = { at: 0, list: [] };
let _workingModel = { name: '', at: 0 };
const packCache = new Map();
const PACK_CACHE_TTL = 20 * 60000;
const studyJobs = new Map();
const JOB_TTL_MS = 24 * 60 * 60 * 1000;
// Rolling real-world Study generation durations (seconds) — calibrated honestly to actual Gemini timing
const studyTimingAvg = { text: 22, youtube: 30, file: 34 };
function recordStudyDuration(kind, sec) {
  const k = ['text', 'youtube', 'file'].includes(kind) ? kind : 'text';
  if (!Number.isFinite(sec) || sec < 3 || sec > 120) return;
  studyTimingAvg[k] = Math.round((studyTimingAvg[k] * 0.7 + sec * 0.3) * 10) / 10;
}
function estimateStudyTiming(body = {}) {
  if (!GEMINI_KEY) {
    const est = AI_MOCK ? 2 : 3;
    return { estSec: est, minSec: 2, maxSec: 5 };
  }
  const kind = ['youtube', 'file', 'text'].includes(body.kind) ? body.kind : 'text';
  let est = studyTimingAvg[kind] || 24;
  if (kind === 'text') {
    const len = String(body.text || '').length;
    if (len > 8000) est += 8;
    else if (len > 3000) est += 4;
  } else if (kind === 'file') {
    const b64Len = String(body.data || '').length;
    const ext = String(body.name || '').split('.').pop().toLowerCase();
    if (/^(pdf|mp3|wav|m4a|mp4|mov|webm|png|jpe?g|webp|heic)$/i.test(ext)) est += 6;
    if (b64Len > 3 * 1024 * 1024) est += 10;
    else if (b64Len > 1024 * 1024) est += 5;
  } else if (kind === 'youtube') {
    est += 2;
  }
  const estSec = Math.max(12, Math.min(75, Math.round(est)));
  const minSec = Math.max(10, Math.round(estSec * 0.75));
  const maxSec = Math.min(90, Math.round(estSec * 1.4));
  return { estSec, minSec, maxSec };
}
function currentStudyEtaConfig() {
  if (!GEMINI_KEY) return { text: [2, 5], youtube: [3, 8], file: [2, 6] };
  const rng = sec => [Math.max(12, Math.round(sec * 0.75)), Math.min(85, Math.round(sec * 1.4))];
  return {
    text: rng(studyTimingAvg.text),
    youtube: rng(studyTimingAvg.youtube),
    file: rng(studyTimingAvg.file),
  };
}
const UPSTASH_JOB_PREFIX = 'deetwiz:studyjob:';
const STUDY_JOBS_FILE = path.join(path.dirname(DATA_DIR), 'study-jobs.json');
const JOB_CLOUD_WRITE_INTERVAL_MS = 10000;
const jobLastCloudWrite = new Map();
let studyJobsLoadedLocal = false;
let studyJobsSaveTimer = null;

function getCachedPack(key) {
  const hit = packCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > PACK_CACHE_TTL) { packCache.delete(key); return null; }
  return structuredClone(hit.pack);
}
function setCachedPack(key, pack) {
  if (!key || !pack) return;
  if (packCache.size >= 40) {
    const oldest = packCache.keys().next().value;
    if (oldest) packCache.delete(oldest);
  }
  packCache.set(key, { at: Date.now(), pack: structuredClone(pack) });
}
function serializeJob(j) {
  return {
    jobId: j.id,
    id: j.id,
    packId: j.packId,
    accountId: j.accountId || null,
    status: j.status,
    progress: j.progress ?? 0,
    stage: j.stage || '',
    etaSec: j.etaSec ?? 0,
    title: j.title || j.label || 'Study Pack',
    label: j.label || j.title || 'Study Pack',
    kind: j.kind || 'text',
    folderId: j.folderId || '',
    folderName: j.folderName || '',
    sourceMeta: j.sourceMeta || null,
    createdAt: j.createdAt || j.startedAt,
    startedAt: j.startedAt || j.createdAt,
    updatedAt: j.updatedAt || j.startedAt,
    finishedAt: j.finishedAt || null,
    cancelled: !!j.cancelled,
    savedToCloud: !!j.savedToCloud,
    pack: j.status === 'done' ? j.pack : null,
    error: j.status === 'error' ? j.error : null,
  };
}
function jobStatusPayload(job) {
  const now = Date.now();
  return {
    jobId: job.id,
    id: job.id,
    packId: job.packId,
    status: job.status,
    progress: job.progress ?? (job.status === 'done' ? 100 : 5),
    stage: job.stage || '',
    etaSec: job.status === 'done' || job.status === 'error' || job.status === 'cancelled' ? 0 : Math.max(0, Math.round(job.etaSec ?? 0)),
    etaTotal: job.etaTotal || 24,
    title: job.title || job.label || 'Study Pack',
    createdAt: job.createdAt || job.startedAt,
    updatedAt: job.updatedAt || job.startedAt,
    startedAt: job.startedAt || job.createdAt,
    finishedAt: job.finishedAt || null,
    elapsedMs: (job.finishedAt || now) - (job.startedAt || now),
    folderId: job.folderId || '',
    folderName: job.folderName || '',
    sourceMeta: job.sourceMeta || null,
    savedToCloud: !!job.savedToCloud,
    pack: job.status === 'done' ? job.pack : null,
    error: job.status === 'error' ? job.error : null,
  };
}
function loadStudyJobsLocal() {
  if (studyJobsLoadedLocal) return;
  studyJobsLoadedLocal = true;
  try {
    if (!fs.existsSync(STUDY_JOBS_FILE)) return;
    const parsed = JSON.parse(fs.readFileSync(STUDY_JOBS_FILE, 'utf8'));
    const now = Date.now();
    for (const [id, raw] of Object.entries(parsed || {})) {
      if (!raw || typeof raw !== 'object') continue;
      const refTime = raw.updatedAt || raw.finishedAt || raw.createdAt || 0;
      if (now - refTime > JOB_TTL_MS) continue;
      if (!studyJobs.has(id)) {
        const hydrated = { ...raw, id: raw.id || raw.jobId || id };
        // If a previous process exited mid-job and >2m elapsed, mark interrupted cleanly
        if (hydrated.status === 'running' && now - (hydrated.updatedAt || hydrated.startedAt || 0) > 120000) {
          hydrated.status = 'error';
          hydrated.error = 'Server restarted before generation finished — please try again.';
          hydrated.etaSec = 0;
          hydrated.finishedAt = now;
        }
        studyJobs.set(id, hydrated);
      }
    }
  } catch { }
}
function flushStudyJobsLocal() {
  clearTimeout(studyJobsSaveTimer);
  studyJobsSaveTimer = null;
  try {
    pruneStudyJobs();
    fs.mkdirSync(path.dirname(STUDY_JOBS_FILE), { recursive: true });
    const dump = {};
    const entries = [...studyJobs.entries()].slice(-100);
    for (const [id, j] of entries) dump[id] = serializeJob(j);
    const tmp = `${STUDY_JOBS_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(dump), 'utf8');
    fs.renameSync(tmp, STUDY_JOBS_FILE);
  } catch { }
}
function saveStudyJob(job, immediate = false) {
  if (!job?.id) return;
  studyJobs.set(job.id, job);
  if (immediate) flushStudyJobsLocal();
  else if (!studyJobsSaveTimer) studyJobsSaveTimer = setTimeout(flushStudyJobsLocal, 400);
  if (STORAGE_MODE === 'upstash') {
    const now = Date.now();
    const isTerminal = job.status !== 'running';
    const lastAt = jobLastCloudWrite.get(job.id) || 0;
    if (immediate || isTerminal || now - lastAt >= JOB_CLOUD_WRITE_INTERVAL_MS) {
      jobLastCloudWrite.set(job.id, now);
      const sealed = seal(serializeJob(job));
      upstashCmd(['SET', `${UPSTASH_JOB_PREFIX}${job.id}`, sealed, 'EX', '86400']).catch(() => {});
      if (isTerminal) jobLastCloudWrite.delete(job.id);
    }
  }
}
async function getStudyJob(jobId) {
  const id = String(jobId || '').trim();
  if (!id) return null;
  loadStudyJobsLocal();
  pruneStudyJobs();
  let job = studyJobs.get(id) || null;
  if (!job && STORAGE_MODE === 'upstash') {
    try {
      const raw = await upstashCmd(['GET', `${UPSTASH_JOB_PREFIX}${id}`]);
      const parsed = raw ? unseal(raw) : null;
      if (parsed && (parsed.id || parsed.jobId)) {
        job = { ...parsed, id: parsed.id || parsed.jobId };
        studyJobs.set(job.id, job);
      }
    } catch { }
  }
  return job;
}
function pruneStudyJobs() {
  const now = Date.now();
  for (const [id, j] of studyJobs) {
    if (now - (j.updatedAt || j.finishedAt || j.startedAt || 0) > JOB_TTL_MS) {
      studyJobs.delete(id);
      jobLastCloudWrite.delete(id);
    }
  }
  while (studyJobs.size > 200) {
    const oldest = studyJobs.keys().next().value;
    if (oldest) { studyJobs.delete(oldest); jobLastCloudWrite.delete(oldest); } else break;
  }
}
function studyCacheKey(body) {
  const locked = String(body.lockedSubject || '').trim().toLowerCase();
  const hint = String(body.hint || '').trim().toLowerCase().slice(0, 120);
  const subs = Array.isArray(body.subjects) ? body.subjects.map(String).join('|').toLowerCase() : '';
  if (body.kind === 'youtube') {
    const vid = youtubeId(body.url);
    return vid ? crypto.createHash('sha256').update(`yt:${vid}:${locked}:${hint}:${subs}`).digest('hex') : '';
  }
  if (body.kind === 'text') {
    const t = compactSourceText(body.text, 28000);
    return crypto.createHash('sha256').update(`txt:${t}:${locked}:${hint}:${subs}`).digest('hex');
  }
  if (body.kind === 'file' && body.data) {
    const h = crypto.createHash('sha256');
    h.update(`file:${body.name || ''}:`);
    h.update(String(body.data));
    h.update(`:${locked}:${hint}:${subs}`);
    return h.digest('hex');
  }
  return '';
}

async function discoverFlashModels() {
  if (_discoveredModels.list.length && Date.now() - _discoveredModels.at < 3600000) return _discoveredModels.list;
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
      headers: { 'x-goog-api-key': GEMINI_KEY },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return [];
    const j = await r.json().catch(() => ({}));
    const list = (j.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => String(m.name || '').replace(/^models\//, ''))
      .filter(n => /^gemini/i.test(n) && /flash/i.test(n) && !/(tts|image|audio|live|embedding|vision|exp-0)/i.test(n))
      .sort((a, b) => {
        const ver = s => { const m = s.match(/gemini-(\d+(?:\.\d+)?)/i); return m ? parseFloat(m[1]) : 0; };
        const diff = ver(b) - ver(a);
        if (diff !== 0) return diff;
        return (/lite/i.test(a) ? 0 : 1) - (/lite/i.test(b) ? 0 : 1);
      });
    _discoveredModels = { at: Date.now(), list };
    return list;
  } catch { return []; }
}

async function callGeminiModel(model, parts, allowThinkingOff = true) {
  const generationConfig = { responseMimeType: 'application/json', temperature: 0.25, maxOutputTokens: 8192 };
  if (allowThinkingOff && /^gemini-(2\.5|3)/i.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_KEY },
    body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
    signal: AbortSignal.timeout(45000),
  });
  const data = await res.json().catch(() => ({}));
  // If a newer model rejects thinkingConfig with 400, immediately retry the same model without it
  if (res.status === 400 && allowThinkingOff && /thinking/i.test(data?.error?.message || '')) {
    return callGeminiModel(model, parts, false);
  }
  return { res, data };
}

async function gemini(parts) {
  const cachedModel = (_workingModel.name && Date.now() - _workingModel.at < 30 * 60000) ? _workingModel.name : '';
  const baseModels = [...new Set([cachedModel, GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3-flash', 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean))];
  const tried = new Set();
  let lastErr = null, sawQuota = false;

  const tryList = async list => {
    for (const model of list) {
      if (!model || tried.has(model)) continue;
      tried.add(model);
      let res, data;
      try { ({ res, data } = await callGeminiModel(model, parts)); }
      catch (e) {
        const timedOut = e?.name === 'TimeoutError' || e?.name === 'AbortError';
        lastErr = httpErr(504, timedOut ? 'AI request timed out. Please try again.' : `AI network error: ${e.message}`);
        continue;
      }
      if (!res.ok) {
        const msg = data?.error?.message || `HTTP ${res.status}`;
        const isQuota = res.status === 429 || /quota|rate.?limit|resource.?exhausted/i.test(msg);
        if (isQuota) sawQuota = true;
        const rec = msg.match(/models\/(gemini-[\w.-]+)/i)?.[1];
        if (rec && !tried.has(rec)) list.push(rec);
        lastErr = Object.assign(httpErr(502, `AI error: ${msg}`), { upstreamStatus: res.status, quota: isQuota });
        if (RETRY_STATUSES.has(res.status)) continue;
        throw lastErr;
      }
      const txt = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
      const parsed = extractJson(txt);
      if (parsed) {
        _workingModel = { name: model, at: Date.now() };
        return parsed;
      }
      lastErr = httpErr(502, 'The AI returned something unexpected. Please try again.');
    }
    return null;
  };

  let out = await tryList([...baseModels]);
  if (out) return out;
  // Auto-discover active Gemini Flash models on this API key so model deprecations never break Study!
  const discovered = await discoverFlashModels();
  if (discovered.length) {
    out = await tryList([...discovered]);
    if (out) return out;
  }
  if (lastErr) { if (sawQuota) lastErr.quota = true; throw lastErr; }
  throw httpErr(502, 'The AI could not generate a study pack. Please try again.');
}

function mockPack(label) {
  const flowVisual = {
    type: 'flowchart',
    title: 'Aerobic Cellular Respiration Pathway',
    steps: [
      'Glucose (C₆H₁₂O₆) enters cytoplasm',
      'Glycolysis splits glucose → 2 Pyruvate (+2 ATP)',
      'Krebs Cycle in matrix → CO₂, NADH, FADH₂ (+2 ATP)',
      'Electron Transport Chain in cristae → ~34 ATP + H₂O',
    ],
  };
  const cycleVisual = {
    type: 'cycle',
    title: 'Krebs (Citric Acid) Cycle',
    steps: [
      'Acetyl-CoA joins 4C Oxaloacetate → 6C Citrate',
      'CO₂ released + NAD⁺ reduced to NADH',
      'Substrate-level phosphorylation makes ATP',
      'FADH₂ & NADH recharge Oxaloacetate to repeat',
    ],
  };
  const formulaVisual = {
    type: 'formula',
    title: 'Overall Cellular Respiration Equation',
    formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ~38 ATP',
    parts: [
      { sym: 'C₆H₁₂O₆', meaning: 'Glucose fuel broken down step-by-step' },
      { sym: '6O₂', meaning: 'Oxygen acting as final electron acceptor' },
      { sym: '6CO₂', meaning: 'Carbon dioxide exhaled from Krebs cycle' },
      { sym: '~38 ATP', meaning: 'Usable chemical energy produced for the cell' },
    ],
  };
  const compareVisual = {
    type: 'comparison',
    title: 'Aerobic Respiration vs. Anaerobic Fermentation',
    left: {
      title: 'Aerobic Respiration',
      points: ['Requires oxygen (O₂)', 'Uses mitochondria (Krebs + ETC)', 'High yield: ~36–38 ATP per glucose'],
    },
    right: {
      title: 'Anaerobic Fermentation',
      points: ['Runs without oxygen', 'Stays in cytoplasm only', 'Low yield: 2 ATP + regenerates NAD⁺'],
    },
  };
  const graphVisual = {
    type: 'graph',
    title: 'ATP Yield by Respiration Stage',
    xLabel: 'Stage',
    yLabel: 'Net ATP',
    points: [
      { x: 1, y: 2, label: 'Glycolysis (2)' },
      { x: 2, y: 2, label: 'Krebs (2)' },
      { x: 3, y: 34, label: 'ETC (~34)' },
    ],
  };

  const rawCards = [
    // Easy (Foundations) — 5 cards
    { front: 'ATP (Adenosine Triphosphate)', back: 'Primary usable energy currency of the cell', tier: 'easy', visual: null },
    { front: 'Mitochondria', back: 'Double-membraned organelle where aerobic respiration makes most ATP', tier: 'easy', visual: null },
    { front: 'Glycolysis', back: 'First stage in the cytoplasm; splits glucose into 2 pyruvate and nets 2 ATP', tier: 'easy', visual: flowVisual },
    { front: 'Aerobic Process', back: 'Metabolic pathway that requires oxygen to run', tier: 'easy', visual: null },
    { front: 'Anaerobic Process', back: 'Metabolic pathway that operates without oxygen', tier: 'easy', visual: null },
    // Medium (Application) — 5 cards
    { front: 'Pyruvate Oxidation', back: 'Links glycolysis to Krebs by converting pyruvate into Acetyl-CoA and releasing CO₂', tier: 'medium', visual: null },
    { front: 'Krebs (Citric Acid) Cycle', back: 'Matrix cycle that oxidizes Acetyl-CoA, releases CO₂, and loads NADH & FADH₂', tier: 'medium', visual: cycleVisual },
    { front: 'NADH & FADH₂', back: 'High-energy electron carriers that shuttle electrons to the inner membrane ETC', tier: 'medium', visual: null },
    { front: 'Electron Transport Chain (ETC)', back: 'Inner-membrane protein complexes that pump H⁺ to build a proton gradient', tier: 'medium', visual: null },
    { front: 'Fermentation', back: 'Anaerobic backup regenerating NAD⁺ so glycolysis can keep producing 2 ATP', tier: 'medium', visual: compareVisual },
    // Hard (Exam Mastery) — 5 cards
    { front: 'Role of Oxygen (O₂)', back: 'Final electron acceptor at the end of the ETC; combines with H⁺ to form water', tier: 'hard', visual: null },
    { front: 'Chemiosmosis & ATP Synthase', back: 'H⁺ ions flow down their gradient through ATP synthase to phosphorylate ADP into ~34 ATP', tier: 'hard', visual: null },
    { front: 'Substrate-Level vs. Oxidative Phosphorylation', back: 'Glycolysis/Krebs transfer phosphate directly (4 ATP); ETC uses proton motive force (~34 ATP)', tier: 'hard', visual: null },
    { front: 'Lactic Acid vs. Alcoholic Fermentation', back: 'Animal muscles produce lactate; yeast produces ethanol and CO₂ — both recycle NAD⁺', tier: 'hard', visual: null },
    { front: 'Why Cyanide Halts Aerobic ATP', back: 'Blocks the final ETC complex so electrons back up, proton pumping stops, and chemiosmosis collapses', tier: 'hard', visual: null },
  ];

  const rawQuestions = [
    // Easy (Foundations) — 4 questions
    {
      q: 'In which part of the cell does glycolysis take place?',
      choices: ['Cytoplasm', 'Nucleus', 'Mitochondrial matrix', 'Ribosome'],
      answer: 0,
      tier: 'easy',
      hint: 'This first step happens before pyruvate ever enters the mitochondria.',
      whyRight: 'Glycolysis runs in the cytoplasm and splits glucose into two pyruvate molecules, netting 2 ATP even without oxygen.',
      whyWrong: ['', 'The nucleus stores DNA rather than running glucose breakdown.', 'The mitochondrial matrix hosts the Krebs cycle, which follows glycolysis.', 'Ribosomes synthesize proteins instead of breaking down glucose.'],
      sourceRef: 'Glycolysis is the first stage in the cytoplasm and nets 2 ATP.',
      visual: null,
    },
    {
      q: 'Which sequence shows the correct order of aerobic cellular respiration stages?',
      choices: ['Krebs cycle → Glycolysis → ETC', 'Glycolysis → Krebs cycle → Electron transport chain', 'ETC → Fermentation → Glycolysis', 'Fermentation → Krebs cycle → ETC'],
      answer: 1,
      tier: 'easy',
      hint: 'Start with splitting glucose in the cytoplasm and end with the big ATP payoff.',
      whyRight: 'Glucose is first split during glycolysis in the cytoplasm, oxidized in the mitochondrial matrix during the Krebs cycle, and harvested for ~34 ATP in the ETC.',
      whyWrong: ['Pyruvate from glycolysis must be produced before the Krebs cycle can begin.', '', 'The ETC is the final stage, not the opening step.', 'Fermentation is an anaerobic alternative that bypasses the Krebs cycle and ETC.'],
      sourceRef: 'Cellular respiration proceeds from glycolysis to the Krebs cycle and finally the electron transport chain.',
      visual: flowVisual,
    },
    {
      q: 'What is the primary molecule cells use as immediate chemical energy currency?',
      choices: ['Glucose', 'Carbon dioxide', 'ATP', 'Water'],
      answer: 2,
      tier: 'easy',
      hint: 'Its full name is adenosine triphosphate.',
      whyRight: 'ATP stores usable energy in its phosphate bonds to power active transport, muscle contraction, and biosynthesis.',
      whyWrong: ['Glucose is stored fuel that must be broken down into ATP first.', 'Carbon dioxide is a waste product exhaled from respiration.', '', 'Water is formed as a byproduct when oxygen accepts electrons and H⁺.'],
      sourceRef: 'ATP is the primary usable energy currency of the cell.',
      visual: null,
    },
    {
      q: 'Which organelle houses both the Krebs cycle and the electron transport chain?',
      choices: ['Chloroplast', 'Golgi apparatus', 'Lysosome', 'Mitochondria'],
      answer: 3,
      tier: 'easy',
      hint: 'It has an inner folded membrane (cristae) and an interior matrix.',
      whyRight: 'Mitochondria contain the matrix for the Krebs cycle and the folded inner membrane for the ETC.',
      whyWrong: ['Chloroplasts perform photosynthesis in plant cells, not aerobic respiration.', 'The Golgi packages and ships proteins rather than making ATP via ETC.', 'Lysosomes digest cellular waste with hydrolytic enzymes.', ''],
      sourceRef: 'Mitochondria are double-membraned organelles where aerobic respiration makes most ATP.',
      visual: null,
    },
    // Medium (Application) — 4 questions
    {
      q: 'Which balanced equation summarizes complete aerobic cellular respiration?',
      choices: ['C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ~38 ATP', '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', 'C₆H₁₂O₆ → 2 Lactic Acid + 38 ATP', '6O₂ + 6H₂O → C₆H₁₂O₆ + 6CO₂'],
      answer: 0,
      tier: 'medium',
      hint: 'Glucose and oxygen are the inputs; CO₂, water, and ATP are the outputs.',
      whyRight: 'Aerobic respiration oxidizes one glucose molecule with six oxygen molecules to produce six CO₂, six H₂O, and roughly 36–38 ATP.',
      whyWrong: ['', 'That reverse reaction is photosynthesis, which stores light energy as glucose.', 'Lactic acid fermentation is anaerobic and yields only 2 ATP, not 38.', 'Oxygen and water cannot form glucose without a carbon source like CO₂.'],
      sourceRef: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ~38 ATP.',
      visual: formulaVisual,
    },
    {
      q: 'What is the main purpose of NADH and FADH₂ produced during glycolysis and the Krebs cycle?',
      choices: ['Directly contract muscle fibers', 'Carry high-energy electrons to the electron transport chain', 'Store genetic instructions in the matrix', 'Split water molecules using sunlight'],
      answer: 1,
      tier: 'medium',
      hint: 'Think about how energy travels from the Krebs cycle to the inner membrane.',
      whyRight: 'NADH and FADH₂ deliver high-energy electrons to inner-membrane protein complexes so they can pump protons for oxidative phosphorylation.',
      whyWrong: ['ATP — not NADH — directly powers myosin cross-bridges in muscles.', '', 'Mitochondrial DNA stores genetic information, not electron carriers.', 'Splitting water with light occurs in Photosystem II during photosynthesis.'],
      sourceRef: 'NADH and FADH₂ shuttle high-energy electrons to the inner membrane ETC.',
      visual: null,
    },
    {
      q: 'How does aerobic respiration differ from anaerobic fermentation in a human muscle cell?',
      choices: ['Fermentation happens in the mitochondria and needs O₂', 'Both produce ~38 ATP per glucose molecule', 'Aerobic respiration uses O₂ for ~36–38 ATP, while fermentation stays in the cytoplasm for 2 ATP', 'Aerobic respiration does not use glycolysis'],
      answer: 2,
      tier: 'medium',
      hint: 'Compare oxygen requirement, cell location, and total ATP yield.',
      whyRight: 'With oxygen, mitochondria complete Krebs and ETC for ~36–38 ATP; without oxygen, fermentation runs in the cytoplasm solely to regenerate NAD⁺ for glycolysis (2 ATP).',
      whyWrong: ['Fermentation is strictly anaerobic and takes place in the cytoplasm.', 'Fermentation yields only 2 net ATP per glucose compared to ~36–38 in aerobic respiration.', '', 'Both pathways start with glycolysis in the cytoplasm.'],
      sourceRef: 'Aerobic respiration requires O₂ (~36–38 ATP); anaerobic fermentation runs in the cytoplasm (2 ATP) to regenerate NAD⁺.',
      visual: compareVisual,
    },
    {
      q: 'Why must cells run fermentation when oxygen runs low during an all-out sprint?',
      choices: ['To build extra mitochondria immediately', 'To convert CO₂ directly into glucose', 'To pump protons across the outer membrane', 'To regenerate NAD⁺ so glycolysis can keep making 2 ATP'],
      answer: 3,
      tier: 'medium',
      hint: 'Glycolysis stalls if every NAD⁺ is stuck as NADH.',
      whyRight: 'Fermentation transfers electrons from NADH onto pyruvate (forming lactate), freeing NAD⁺ so glycolysis can continue generating 2 ATP per glucose.',
      whyWrong: ['Organelle biogenesis takes hours/days, not seconds during a sprint.', 'Animals cannot fix CO₂ into glucose via fermentation.', 'Fermentation does not involve electron transport or proton pumping.', ''],
      sourceRef: 'Fermentation regenerates NAD⁺ so glycolysis can keep producing 2 ATP without oxygen.',
      visual: null,
    },
    // Hard (Exam Mastery) — 4 questions
    {
      q: 'If oxygen is suddenly removed from an active cell, why does the Krebs cycle stop even though it does not directly consume O₂?',
      choices: ['The ETC backs up, so NADH and FADH₂ cannot be oxidized back to NAD⁺ and FAD', 'Glucose can no longer cross the plasma membrane', 'Glycolysis reverses and destroys pyruvate', 'ATP synthase begins consuming oxygen instead'],
      answer: 0,
      tier: 'hard',
      hint: 'Trace what happens to the electron carriers when the final electron acceptor disappears.',
      whyRight: 'Without O₂ as the final electron acceptor, the ETC halts; NADH and FADH₂ accumulate while NAD⁺ and FAD run out, starving the Krebs cycle of oxidized coenzymes.',
      whyWrong: ['', 'Glucose transport into cells does not directly require oxygen.', 'Glycolysis continues via fermentation rather than running in reverse.', 'ATP synthase harnesses H⁺ flow and does not bind oxygen.'],
      sourceRef: 'Oxygen acts as the final electron acceptor at the end of the ETC; without it, electron carriers cannot recycle.',
      visual: null,
    },
    {
      q: 'How does the proton (H⁺) gradient across the inner mitochondrial membrane directly drive ATP synthesis?',
      choices: ['Protons break glucose bonds directly in the intermembrane space', 'H⁺ ions flow down their electrochemical gradient through ATP synthase, rotating it to join ADP + Pi', 'Protons bind to pyruvate to form Acetyl-CoA', 'H⁺ ions convert lactic acid into oxygen gas'],
      answer: 1,
      tier: 'hard',
      hint: 'Recall chemiosmosis and the molecular turbine embedded in the cristae.',
      whyRight: 'During chemiosmosis, H⁺ ions diffuse from the high-concentration intermembrane space back into the matrix through ATP synthase, powering phosphorylation of ADP into ATP.',
      whyWrong: ['Glucose is split in the cytoplasm during glycolysis, never in the intermembrane space.', '', 'Pyruvate oxidation is catalyzed by pyruvate dehydrogenase, not the H⁺ gradient.', 'Cells do not produce O₂ gas from lactic acid.'],
      sourceRef: 'H⁺ ions flow down their gradient through ATP synthase to phosphorylate ADP into ~34 ATP.',
      visual: null,
    },
    {
      q: 'Which stage accounts for the dramatic jump in ATP production shown across aerobic respiration?',
      choices: ['Glycolysis alone (~2 ATP)', 'Krebs cycle alone (~2 ATP)', 'Electron transport chain & chemiosmosis (~34 ATP)', 'Pyruvate oxidation (~0 ATP)'],
      answer: 2,
      tier: 'hard',
      hint: 'Compare the small 2-ATP substrate-level steps against oxidative phosphorylation.',
      whyRight: 'While glycolysis and the Krebs cycle each net only 2 ATP via substrate-level phosphorylation, the ETC + chemiosmosis harvests stored electrons to produce ~34 ATP.',
      whyWrong: ['Glycolysis only yields 2 net ATP per glucose.', 'The Krebs cycle nets 2 ATP directly; its biggest output is NADH/FADH₂.', '', 'Pyruvate oxidation generates NADH and CO₂ without making direct ATP.'],
      sourceRef: 'Glycolysis (2 ATP) and Krebs (2 ATP) feed the ETC & chemiosmosis (~34 ATP).',
      visual: graphVisual,
    },
    {
      q: 'A toxin pokes holes in the inner mitochondrial membrane so H⁺ ions leak freely back into the matrix. What happens to ATP production and heat?',
      choices: ['ATP production doubles while oxygen consumption stops', 'Both glycolysis and heat release stop completely', 'NADH stops donating electrons to the ETC', 'ATP synthesis via chemiosmosis drops sharply while energy dissipates as heat'],
      answer: 3,
      tier: 'hard',
      hint: 'Think of uncoupling: electrons still flow, but the proton dam has a leak.',
      whyRight: 'Leaking H⁺ collapses the proton motive force so ATP synthase makes far less ATP, while electron transport continues and releases the lost gradient energy as heat.',
      whyWrong: ['Collapsing the proton gradient reduces ATP output rather than doubling it.', 'Glycolysis still operates in the cytoplasm and heat actually increases.', 'Electrons keep flowing even faster when back-pressure from the gradient drops.', ''],
      sourceRef: 'Chemiosmosis requires an intact inner membrane H⁺ gradient to drive ATP synthase.',
      visual: null,
    },
  ];

  return normalizePack({
    title: 'Cellular Respiration',
    subject: 'Science',
    summary: `Study pack generated from “${String(label).slice(0, 60)}”. Cellular respiration converts glucose and oxygen into ~38 ATP, CO₂, and water through glycolysis, the Krebs cycle, and oxidative phosphorylation in the electron transport chain.`,
    keyPoints: [
      'Glycolysis splits glucose into 2 pyruvate in the cytoplasm, netting 2 ATP (anaerobic)',
      'Pyruvate oxidation links glycolysis to the Krebs cycle inside the mitochondria',
      'Krebs cycle in the mitochondrial matrix releases CO₂ and loads NADH & FADH₂',
      'Electron transport chain + chemiosmosis generate ~34 ATP using O₂ as final electron acceptor',
      'Without O₂, fermentation regenerates NAD⁺ in the cytoplasm so glycolysis continues (2 ATP)',
      'Intact inner mitochondrial membrane (cristae) is essential to hold the H⁺ gradient',
    ],
    conceptMap: {
      center: 'Cellular Respiration',
      branches: [
        { label: 'Glycolysis', detail: 'Cytoplasm · splits glucose · 2 ATP' },
        { label: 'Krebs Cycle', detail: 'Matrix · CO₂, NADH & FADH₂ · 2 ATP' },
        { label: 'ETC & Chemiosmosis', detail: 'Inner membrane · O₂ acceptor · ~34 ATP' },
        { label: 'Fermentation', detail: 'No O₂ · recycles NAD⁺ · 2 ATP' },
      ],
    },
    cards: rawCards,
    questions: rawQuestions,
  });
}

async function generatePack(body, onProgress) {
  const report = (progress, stage, etaSec = 0) => {
    if (typeof onProgress === 'function') onProgress({ progress, stage, etaSec });
  };
  const cKey = studyCacheKey(body);
  if (cKey) {
    const cached = getCachedPack(cKey);
    if (cached) {
      report(93, 'Saving to your cloud deck', 0);
      return { ...cached, cached: true };
    }
  }
  const subjects = Array.isArray(body.subjects) && body.subjects.length ? body.subjects.slice(0, 20).map(String) : ['Science', 'Math', 'English', 'Social Studies', 'World Language', 'Tech & Engineering', 'Fine Arts', 'Other'];
  const lockedSubject = body.lockedSubject ? String(body.lockedSubject).trim().slice(0, 80) : '';
  const classesStr = body.classes ? String(body.classes).slice(0, 600) : '';
  const hintStr = body.hint ? String(body.hint).slice(0, 300) : '';
  const promptText = PACK_PROMPT(subjects, lockedSubject, classesStr) + (hintStr ? `\nNote: ${hintStr}` : '') + (classesStr ? `\nStudent's classes: ${classesStr}` : '');
  const parts = [{ text: promptText }];
  let label = '';
  let extractedText = '';

  const timing = estimateStudyTiming(body);
  const baseEta = timing.estSec;
  const genStartedAt = Date.now();
  report(12, 'Reading your source', baseEta);
  let ytFallbackText = '';
  if (body.kind === 'youtube') {
    const url = String(body.url || '').trim();
    const vid = youtubeId(url);
    if (!vid) throw httpErr(400, 'Please enter a valid YouTube link.');
    const cleanUrl = `https://www.youtube.com/watch?v=${vid}`;
    report(18, 'Fetching YouTube captions & info', Math.max(4, baseEta - 2));
    const yt = await fetchYouTubeContext(cleanUrl);
    label = yt?.title || hintStr || cleanUrl;
    if (yt?.transcript && yt.transcript.length >= 50) {
      const compactYt = compactSourceText(yt.transcript, 28000);
      extractedText = [yt.title, yt.description ? yt.description.slice(0, 900) : '', compactYt].filter(Boolean).join('\n\n');
      parts.push({ text: `YOUTUBE: ${yt.title || cleanUrl}${yt.author ? ` (${yt.author})` : ''}\n${yt.description ? `DESC: ${yt.description.slice(0, 600)}\n` : ''}TRANSCRIPT:\n${compactYt}` });
    } else {
      ytFallbackText = [yt?.metaText || '', hintStr ? `Student focus: ${hintStr}` : ''].filter(Boolean).join('\n\n').trim();
      if (ytFallbackText.length >= 20) extractedText = ytFallbackText;
      if (yt?.title) parts[0].text += `\nVideo title: ${yt.title.slice(0, 200)}`;
      if (yt?.description) parts[0].text += `\nVideo description: ${yt.description.slice(0, 800)}`;
      parts.push({ fileData: { fileUri: cleanUrl } });
    }
  } else if (body.kind === 'file') {
    const name = String(body.name || 'file'), ext = name.split('.').pop().toLowerCase(), mime = String(body.mime || '');
    const buf = Buffer.from(String(body.data || ''), 'base64'); label = name;
    if (!buf.length) throw httpErr(400, 'That file is empty.');
    if (ext === 'docx' || ext === 'pptx') {
      const t = officeText(buf, ext);
      if (!t) throw httpErr(400, 'No readable text found in that file.');
      extractedText = compactSourceText(t, 28000);
      parts.push({ text: `MATERIAL (${name}):\n${extractedText}` });
    } else if (/^(txt|md|csv)$/.test(ext) || mime.startsWith('text/')) {
      const t = buf.toString('utf8').trim();
      if (!t) throw httpErr(400, 'No readable text found in that file.');
      extractedText = compactSourceText(t, 28000);
      parts.push({ text: `MATERIAL (${name}):\n${extractedText}` });
    } else if (/pdf|image\/|audio\/|video\//.test(mime) || /^(pdf|png|jpe?g|webp|heic|heif|mp3|wav|m4a|aac|ogg|mp4|mov|webm)$/.test(ext)) {
      const m = (mime && mime !== 'application/octet-stream') ? mime : ({ pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' })[ext];
      parts.push({ inlineData: { mimeType: m, data: buf.toString('base64') } });
    } else throw httpErr(400, `Unsupported file type (.${ext}). Try PDF, Word, PowerPoint, photo, audio, or text.`);
  } else if (body.kind === 'text') {
    const t = String(body.text || '').trim(); if (t.length < 20) throw httpErr(400, 'Paste at least a few sentences.');
    extractedText = compactSourceText(t, 28000);
    parts.push({ text: `MATERIAL:\n${extractedText}` }); label = body.hint || t.slice(0, 60);
  } else throw httpErr(400, 'Unknown source type.');

  const elapsedSoFar = (Date.now() - genStartedAt) / 1000;
  report(28, 'Analyzing key concepts', Math.max(2, Math.round(baseEta - elapsedSoFar)));
  const labelWithHint = [label, hintStr].filter(Boolean).join(' · ');
  const normOpts = { subjects, lockedSubject, classesStr, labelWithHint, extractedText };

  if (!GEMINI_KEY) {
    if (AI_MOCK) {
      // Step cleanly through milestones in <1.0s so QA sees live monotonic % progress end-to-end
      const pause = ms => new Promise(r => setTimeout(r, ms));
      await pause(180);
      report(55, 'Forging Easy → Hard flashcards', 1);
      await pause(200);
      report(78, 'Crafting progressive quiz & visuals', 1);
      await pause(180);
      const mp = mockPack(label);
      mp.subject = lockedSubject || (extractedText ? inferSubject(extractedText, labelWithHint, subjects, classesStr) : inferSubject('', labelWithHint, subjects, classesStr, mp.subject));
      const res = { ...mp, mock: true };
      if (cKey) setCachedPack(cKey, res);
      return res;
    }
    if (extractedText && extractedText.trim().length >= 20) {
      report(55, 'Forging Easy → Hard flashcards', 1);
      const built = localPackFromText(extractedText, labelWithHint, subjects, lockedSubject, classesStr);
      report(78, 'Crafting progressive quiz & visuals', 1);
      const res = { ...built, local: true };
      if (cKey) setCachedPack(cKey, res);
      return res;
    }
    if (body.kind === 'youtube') {
      throw httpErr(422, 'Couldn’t read public captions or info from that YouTube video (it may be private or caption-free). Try another video or paste your notes!');
    }
    throw httpErr(422, 'AI PDF/photo/audio reading isn’t enabled on this local server — paste notes or upload .docx, .pptx, or .txt files.');
  }

  // Honest asymptotic progress ticker calibrated to real Gemini response times (never freezes at "1s left"!)
  const tickTimer = setInterval(() => {
    const sec = (Date.now() - genStartedAt) / 1000;
    const pct = Math.min(93, Math.round(28 + 65 * (1 - Math.exp(-sec / Math.max(8, baseEta * 0.62)))));
    const rem = Math.max(0, Math.round(baseEta - sec));
    const stg = pct < 45
      ? 'Analyzing key concepts'
      : pct < 68
        ? 'Forging Easy → Hard flashcards'
        : pct < 85
          ? 'Crafting quiz, explanations & visuals'
          : 'Polishing final study pack';
    report(pct, stg, rem);
  }, 1500);

  let out;
  try {
    out = await gemini(parts);
    recordStudyDuration(body.kind, (Date.now() - genStartedAt) / 1000);
  } catch (e) {
    // If Gemini rejected direct YouTube fileData, automatically retry with video title/description/chapters text!
    if (body.kind === 'youtube' && ytFallbackText.length >= 16) {
      try {
        report(52, 'Building from video topic & chapters', Math.max(4, Math.round(baseEta * 0.5)));
        out = await gemini([
          { text: `${promptText}\nCreate a thorough, curriculum-accurate Frisco ISD study pack for the student based on this YouTube video's title, chapters, and description:\n\n${ytFallbackText}` },
        ]);
        recordStudyDuration(body.kind, (Date.now() - genStartedAt) / 1000);
      } catch { out = null; }
    }
    if (!out) {
      if (extractedText && extractedText.trim().length >= 20) {
        report(78, 'Crafting progressive quiz & visuals', 1);
        const res = { ...localPackFromText(extractedText, labelWithHint, subjects, lockedSubject, classesStr), local: true };
        if (cKey) setCachedPack(cKey, res);
        return res;
      }
      throw e;
    }
  } finally {
    clearInterval(tickTimer);
  }

  report(94, 'Organizing cards & quizzes', 1);
  const normalized = normalizePack(out, normOpts);
  if (normalized.cards.length < 3) {
    if (extractedText && extractedText.trim().length >= 20) {
      const res = { ...localPackFromText(extractedText, labelWithHint, subjects, lockedSubject, classesStr), local: true };
      if (cKey) setCachedPack(cKey, res);
      return res;
    }
    throw httpErr(502, 'Couldn’t extract enough concepts from that source.');
  }
  if (cKey) setCachedPack(cKey, normalized);
  return normalized;
}

const SERVER_SUBJECT_META = [
  { key: 'science', name: 'Science', color: '#30d158' },
  { key: 'math', name: 'Math', color: '#0a84ff' },
  { key: 'english', name: 'English', color: '#ff9f0a' },
  { key: 'social', name: 'Social Studies', color: '#fa243c' },
  { key: 'lote', name: 'World Language', color: '#bf5af2' },
  { key: 'tech', name: 'Tech & Engineering', color: '#a1a1aa' },
  { key: 'finearts', name: 'Fine Arts', color: '#ff375f' },
  { key: 'other', name: 'Other', color: '#8e8e93' },
];

/** Persist a completed background Study Pack directly into the student's cloud account so closing the app never loses it! */
async function persistJobPackToCloud(accountId, job, pack) {
  if (!accountId || !pack) return false;
  try {
    return await withAccountLock(accountId, async () => {
      const cur = await loadAccount(accountId);
      if (!cur?.state) return false;
      const st = cur.state;
      st.folders ||= [];
      st.packs ||= [];
      if (st.packs.some(p => p.id === job.packId)) return true;
      let folder = job.folderId ? st.folders.find(f => f.id === job.folderId) : null;
      if (!folder && pack.subject) {
        folder = st.folders.find(f => String(f.name || '').toLowerCase() === String(pack.subject).toLowerCase());
        if (!folder) {
          const std = SERVER_SUBJECT_META.find(m => m.name.toLowerCase() === String(pack.subject).toLowerCase());
          if (std) {
            folder = st.folders.find(f => f.key === std.key);
            if (!folder) {
              folder = { id: `fld_${std.key}`, key: std.key, name: std.name, color: std.color, updatedAt: Date.now() };
              st.folders.push(folder);
            }
          }
        }
      }
      if (!folder) folder = st.folders.find(f => f.key === 'other') || st.folders[0];
      const folderId = folder?.id || job.folderId || 'other';
      const now = Date.now();
      st.packs.push({
        id: job.packId,
        folderId,
        title: pack.title || 'Study Pack',
        summary: pack.summary || '',
        keyPoints: pack.keyPoints || [],
        conceptMap: pack.conceptMap || null,
        source: job.sourceMeta || { type: job.kind || 'text', label: job.label || 'Notes' },
        created: now,
        updatedAt: now,
        cards: (pack.cards || []).map((c, idx) => ({
          id: `${job.packId}_c${idx}`,
          front: c.front,
          back: c.back,
          tier: c.tier || normalizeTier('', idx, (pack.cards || []).length),
          visual: c.visual || null,
        })),
        questions: pack.questions || [],
      });
      st.game ||= { stats: {} };
      st.game.stats ||= {};
      st.game.stats.packs = (st.game.stats.packs || 0) + 1;
      st.meta = { ...(st.meta || {}), updatedAt: now };
      await saveAccount(accountId, cur);
      return true;
    });
  } catch (e) {
    console.error('Background study job cloud persist failed:', e.message);
    return false;
  }
}

function startStudyJob(body, accountIdOverride = null) {
  loadStudyJobsLocal();
  pruneStudyJobs();
  const tok = body?.token ? unsealSession(body.token) : null;
  const accountId = accountIdOverride || (tok ? (tok.id || acctId(tok.u)) : null);
  const jobId = `job_${crypto.randomBytes(8).toString('hex')}`;
  const packId = `pk_${crypto.randomBytes(6).toString('hex')}`;
  const now = Date.now();
  const timing = estimateStudyTiming(body);
  const initEta = timing.estSec;
  const title = String(body.label || body.hint || body.name || 'Study Pack').slice(0, 60);
  const job = {
    id: jobId,
    packId,
    accountId,
    kind: body.kind || 'text',
    title,
    label: title,
    folderId: body.folderId || '',
    folderName: body.folderName || '',
    sourceMeta: body.sourceMeta || null,
    status: 'running',
    progress: 5,
    stage: 'Reading your source',
    etaSec: initEta,
    etaTotal: initEta,
    createdAt: now,
    startedAt: now,
    updatedAt: now,
    finishedAt: null,
    cancelled: false,
    savedToCloud: false,
    pack: null,
    error: null,
  };
  const advance = (pct, stage, etaSec, immediate = false) => {
    if (job.cancelled) return;
    job.progress = Math.max(job.progress || 0, Math.min(100, Math.round(pct)));
    if (stage) job.stage = stage;
    if (etaSec != null) job.etaSec = Math.max(0, Math.round(etaSec));
    job.updatedAt = Date.now();
    saveStudyJob(job, immediate);
  };
  saveStudyJob(job, true);

  setImmediate(async () => {
    try {
      if (job.cancelled) return;
      const pack = await generatePack(body, ev => {
        if (job.cancelled || !ev) return;
        if (typeof ev === 'string') advance(job.progress, ev, job.etaSec);
        else advance(ev.progress ?? job.progress, ev.stage, ev.etaSec);
      });
      if (job.cancelled) return;
      if (pack?.title) job.title = String(pack.title).slice(0, 80);
      advance(93, 'Saving to your cloud deck', 1);
      if (accountId) job.savedToCloud = await persistJobPackToCloud(accountId, job, pack);
      if (job.cancelled) return;
      job.pack = pack;
      job.status = 'done';
      job.progress = 100;
      job.stage = 'Ready!';
      job.etaSec = 0;
      job.finishedAt = Date.now();
      job.updatedAt = job.finishedAt;
      saveStudyJob(job, true);
      recordMetricEvent('pack').catch(() => {});
    } catch (e) {
      if (job.cancelled) return;
      job.status = 'error';
      job.error = e.message || 'Could not generate study pack.';
      job.etaSec = 0;
      job.finishedAt = Date.now();
      job.updatedAt = job.finishedAt;
      saveStudyJob(job, true);
    }
  });

  return job;
}

/* ---------------- Server routing ---------------- */
const hits = new Map();
function limited(ip, key, max, windowMs) {
  const k = `${ip}:${key}`, now = Date.now(), arr = (hits.get(k) || []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(k, arr); return arr.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 3600000)) hits.delete(k); }, 600000).unref();
function readBody(req, limit) {
  const fmtLim = limit >= 1024 * 1024 ? `${Math.round((limit / (1024 * 1024)) * 10) / 10} MB` : `${limit} bytes`;
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(httpErr(413, `Payload too large (max ${fmtLim}).`)); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(httpErr(400, 'Bad request')); } });
    req.on('error', reject);
  });
}
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

/** Tombstone-aware server-side CRDT union merge so stale devices NEVER wipe Service Hours, Packs, Events, or CBE courses saved on another device! */
function mergeAccountStates(existing, incoming) {
  if (!existing || typeof existing !== 'object') return incoming && typeof incoming === 'object' ? structuredClone(incoming) : {};
  if (!incoming || typeof incoming !== 'object') return structuredClone(existing);
  const mergeTsMaps = (m1, m2) => {
    const res = {};
    for (const src of [m1, m2]) {
      if (!src || typeof src !== 'object') continue;
      for (const [k, v] of Object.entries(src)) {
        const ts = Number(v) || 0;
        if (ts > (res[k] || 0)) res[k] = ts;
      }
    }
    return res;
  };
  const out = structuredClone(incoming);
  const buckets = ['packs', 'folders', 'service', 'events', 'transcript'];
  out.deletedIds = out.deletedIds && typeof out.deletedIds === 'object' ? out.deletedIds : {};
  for (const b of buckets) {
    out.deletedIds[b] = mergeTsMaps(existing.deletedIds?.[b], out.deletedIds[b]);
  }
  const del = out.deletedIds;

  // Dismissed notifications & notifications
  const cutoff90d = Date.now() - 90 * 864e5;
  out.dismissedNotifs = { ...(existing.dismissedNotifs || {}), ...(out.dismissedNotifs || {}) };
  for (const [k, ts] of Object.entries(out.dismissedNotifs)) {
    if (typeof ts === 'number' && ts < cutoff90d) delete out.dismissedNotifs[k];
  }
  const nMap = new Map();
  for (const n of [...(existing.notifications || []), ...(out.notifications || [])]) {
    if (!n?.key || out.dismissedNotifs[n.key]) continue;
    const prev = nMap.get(n.key);
    if (!prev) nMap.set(n.key, structuredClone(n));
    else nMap.set(n.key, { ...((n.at || 0) >= (prev.at || 0) ? n : prev), read: !!(prev.read || n.read) });
  }
  out.notifications = [...nMap.values()].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 40);

  // Folders (dedupe by id/key & build remap table)
  const folderIdMap = new Map(), byFKey = new Map(), byFId = new Map(), mergedFolders = [];
  const addFolder = f => {
    if (!f?.id || del.folders[f.id]) return;
    if (byFId.has(f.id)) return;
    if (f.key && byFKey.has(f.key)) { folderIdMap.set(f.id, byFKey.get(f.key).id); return; }
    const copy = structuredClone(f);
    mergedFolders.push(copy);
    byFId.set(copy.id, copy);
    if (copy.key) byFKey.set(copy.key, copy);
  };
  for (const f of out.folders || []) addFolder(f);
  for (const f of existing.folders || []) addFolder(f);
  out.folders = mergedFolders;

  // Packs + per-card SRS & tombstone merge
  const mergeCards = (a = [], b = [], delMap = {}, srsResetAt = 0) => {
    const m = new Map();
    const applyReset = c => {
      if (srsResetAt > 0 && Number(c?.srs?.last || 0) < srsResetAt) delete c.srs;
      return c;
    };
    const isDeleted = c => {
      const dTs = Number(delMap?.[c.id] || 0);
      return dTs > 0 && dTs >= Number(c.updatedAt || 0);
    };
    for (const c of a) {
      if (!c?.id || isDeleted(c)) continue;
      m.set(c.id, applyReset(structuredClone(c)));
    }
    for (const c of b) {
      if (!c?.id || isDeleted(c)) continue;
      const cur = m.get(c.id);
      if (!cur) {
        m.set(c.id, applyReset(structuredClone(c)));
      } else {
        const bCopy = applyReset(structuredClone(c));
        const curUp = Number(cur.updatedAt || 0), bUp = Number(bCopy.updatedAt || 0);
        if (bUp > curUp) {
          const newerSrs = Number(cur.srs?.last || 0) > Number(bCopy.srs?.last || 0) ? cur.srs : bCopy.srs;
          m.set(c.id, bCopy);
          if (newerSrs) m.get(c.id).srs = structuredClone(newerSrs);
        } else if (Number(bCopy.srs?.last || 0) > Number(cur.srs?.last || 0)) {
          cur.srs = structuredClone(bCopy.srs);
        }
      }
    }
    for (const [id, c] of m) {
      const dTs = Number(delMap?.[id] || 0);
      if (dTs > 0 && Number(c.updatedAt || 0) > dTs) delete delMap[id];
    }
    return [...m.values()];
  };
  const packMap = new Map();
  for (const p of out.packs || []) {
    if (!p?.id || del.packs[p.id]) continue;
    const copy = structuredClone(p);
    const dCards = mergeTsMaps(copy.deletedCardIds, null);
    const resetAt = Number(copy.srsResetAt || 0);
    copy.cards = mergeCards(copy.cards, [], dCards, resetAt);
    if (Object.keys(dCards).length) copy.deletedCardIds = dCards;
    if (resetAt > 0) copy.srsResetAt = resetAt;
    packMap.set(p.id, copy);
  }
  for (const ep of existing.packs || []) {
    if (!ep?.id || del.packs[ep.id]) continue;
    const mappedFolder = folderIdMap.get(ep.folderId) || ep.folderId;
    const cur = packMap.get(ep.id);
    if (!cur) {
      const copy = { ...structuredClone(ep), folderId: mappedFolder };
      const dCards = mergeTsMaps(copy.deletedCardIds, null);
      const resetAt = Number(copy.srsResetAt || 0);
      copy.cards = mergeCards(copy.cards, [], dCards, resetAt);
      if (Object.keys(dCards).length) copy.deletedCardIds = dCards;
      if (resetAt > 0) copy.srsResetAt = resetAt;
      packMap.set(ep.id, copy);
    } else {
      const cT = cur.updatedAt || cur.lastStudied || cur.created || 0;
      const eT = ep.updatedAt || ep.lastStudied || ep.created || 0;
      const win = eT > cT ? structuredClone(ep) : cur;
      const oth = eT > cT ? cur : ep;
      const mergedDelCards = mergeTsMaps(win.deletedCardIds, oth.deletedCardIds);
      const mergedSrsResetAt = Math.max(Number(win.srsResetAt || 0), Number(oth.srsResetAt || 0));
      win.folderId = folderIdMap.get(win.folderId) || win.folderId;
      win.cards = mergeCards(win.cards, oth.cards, mergedDelCards, mergedSrsResetAt);
      if (Object.keys(mergedDelCards).length) win.deletedCardIds = mergedDelCards;
      if (mergedSrsResetAt > 0) win.srsResetAt = mergedSrsResetAt;
      win.lastStudied = Math.max(cur.lastStudied || 0, ep.lastStudied || 0) || undefined;
      win.matchBest = (cur.matchBest && ep.matchBest) ? Math.min(cur.matchBest, ep.matchBest) : (cur.matchBest || ep.matchBest);
      packMap.set(ep.id, win);
    }
  }
  out.packs = [...packMap.values()];

  // Service Hours, Events, Manual/CBE Courses & Reported Absences
  const mergeById = (inc = [], ext = [], delMap = {}) => {
    const m = new Map();
    const itemTs = x => Number(x?.updatedAt || x?.xelloAt || 0);
    const isDeleted = x => {
      const dTs = Number(delMap?.[x.id] || 0);
      return dTs > 0 && dTs >= itemTs(x);
    };
    const consider = x => {
      if (!x?.id || isDeleted(x)) return;
      const cur = m.get(x.id);
      if (!cur || itemTs(x) > itemTs(cur)) m.set(x.id, structuredClone(x));
    };
    for (const x of inc) consider(x);
    for (const x of ext) consider(x);
    for (const [id, x] of m) {
      const dTs = Number(delMap?.[id] || 0);
      if (dTs > 0 && itemTs(x) > dTs) delete delMap[id];
    }
    return [...m.values()];
  };
  out.service = mergeById(out.service, existing.service, del.service);
  out.events = mergeById(out.events, existing.events, del.events);
  const incHacTx = (out.transcript || []).filter(t => t && t.source !== 'manual');
  const extHacTx = (existing.transcript || []).filter(t => t && t.source !== 'manual');
  const hacTx = incHacTx.length ? incHacTx : extHacTx;
  if (incHacTx.length && extHacTx.length) {
    const extByKey = new Map(extHacTx.map(t => [`${t.code || ''}|${t.year || ''}|${t.name || ''}`, t]));
    for (const t of hacTx) {
      const e = extByKey.get(`${t.code || ''}|${t.year || ''}|${t.name || ''}`);
      if (e && (e.updatedAt || 0) > (t.updatedAt || 0)) {
        if (e.tierSet) { t.tier = e.tier; t.tierSet = true; t.dual = !!e.dual; }
        if (e.cbe !== undefined) {
          t.cbe = !!e.cbe;
          if (e.cbe) t.passfail = true;
          else if (e.passfail !== undefined) t.passfail = !!e.passfail;
          else if (e.cbe === false) t.passfail = false;
        }
        if (e.optOut !== undefined) t.optOut = !!e.optOut;
        if (e.subjectSet) { t.subject = e.subject; t.subjectSet = true; }
        t.updatedAt = e.updatedAt;
      }
    }
  }
  const mergedManualTx = mergeById((out.transcript || []).filter(t => t?.source === 'manual'), (existing.transcript || []).filter(t => t?.source === 'manual'), del.transcript);
  out.transcript = [...hacTx, ...mergedManualTx];

  out.reportedAbsences = { ...(existing.reportedAbsences || {}), ...(out.reportedAbsences || {}) };
  for (const [k, v] of Object.entries(existing.reportedAbsences || {})) {
    if ((v?.at || 0) > (out.reportedAbsences[k]?.at || 0)) out.reportedAbsences[k] = v;
  }

  // Ring, Game, StudyStats, TestScores, Canvas, Classes & Profile/Settings
  if (existing.ring?.date) {
    if (!out.ring?.date || existing.ring.date > out.ring.date) out.ring = structuredClone(existing.ring);
    else if (existing.ring.date === out.ring.date) {
      out.ring.cardsToday = Math.max(out.ring.cardsToday || 0, existing.ring.cardsToday || 0);
      out.ring.checksToday = Math.max(out.ring.checksToday || 0, existing.ring.checksToday || 0);
      out.ring.closed = !!(out.ring.closed || existing.ring.closed);
    }
  }
  if (existing.game) {
    out.game = out.game || {};
    out.game.xp = Math.max(out.game.xp || 0, existing.game.xp || 0);
    out.game.streak = Math.max(out.game.streak || 0, existing.game.streak || 0);
    out.game.bestStreak = Math.max(out.game.bestStreak || 0, existing.game.bestStreak || 0);
    out.game.freezes = Math.max(out.game.freezes || 0, existing.game.freezes || 0);
    if (existing.game.lastActive && (!out.game.lastActive || existing.game.lastActive > out.game.lastActive)) out.game.lastActive = existing.game.lastActive;
    out.game.activity = { ...(existing.game.activity || {}), ...(out.game.activity || {}) };
    for (const [d, n] of Object.entries(existing.game.activity || {})) out.game.activity[d] = Math.max(out.game.activity[d] || 0, n || 0);
    out.game.stats = out.game.stats || {};
    for (const k of ['cards', 'correct', 'sessions', 'packs', 'ringsClosed']) {
      out.game.stats[k] = Math.max(out.game.stats[k] || 0, existing.game.stats?.[k] || 0);
    }
  }
  const canvasTs = cv => {
    if (!cv || typeof cv !== 'object') return 0;
    const raw = cv.lastSync || cv.updatedAt || cv.fetchedAt || 0;
    if (typeof raw === 'number') return raw;
    const parsed = Date.parse(String(raw));
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const extCv = existing.canvas;
  const incCv = out.canvas;
  const extDis = Number(extCv?.disconnectedAt || 0);
  const incDis = Number(incCv?.disconnectedAt || 0);
  const extSync = canvasTs(extCv);
  const incSync = canvasTs(incCv);
  if (incDis > 0 && incDis >= extSync && incDis >= extDis && !incCv?.connected) {
    out.canvas = { connected: false, courses: [], items: [], disconnectedAt: incDis };
  } else if (extDis > 0 && extDis >= incSync && extDis >= incDis && !extCv?.connected) {
    out.canvas = { connected: false, courses: [], items: [], disconnectedAt: extDis };
  } else if (extCv?.connected && (!incCv?.connected || extSync > incSync) && !(incDis > 0 && incDis >= extSync)) {
    out.canvas = structuredClone(extCv);
  }
  if (!out.classes?.length && existing.classes?.length) {
    out.classes = structuredClone(existing.classes);
  } else if (out.classes?.length && existing.classes?.length) {
    const extByKey = new Map(existing.classes.map(c => [c.key, c]));
    for (const c of out.classes) {
      const e = extByKey.get(c.key);
      if (!e) continue;
      if (!c.teacherEmail && e.teacherEmail) c.teacherEmail = e.teacherEmail;
      if ((e.updatedAt || 0) > (c.updatedAt || 0)) {
        if (e.tierSet) { c.tier = e.tier; c.tierSet = true; c.dual = e.dual; c.credits = e.credits; c.isWaiver = !!e.isWaiver; }
        if (e.subjectSet) { c.subject = e.subject; c.subjectSet = true; }
        if (e.teacherEmail !== undefined) c.teacherEmail = e.teacherEmail;
        if (e.hsCredit !== undefined) c.hsCredit = !!e.hsCredit;
        c.optOut = !!e.optOut;
        c.updatedAt = e.updatedAt;
      }
    }
  }
  const incUp = out.meta?.updatedAt || 0, extUp = existing.meta?.updatedAt || 0;
  if (existing.profile && typeof existing.profile === 'object') {
    out.profile = out.profile || {};
    for (const k of ['name', 'firstName', 'school', 'schoolName', 'schoolEmail', 'homeroom', 'locker', 'hacGrade']) {
      if (!out.profile[k] && existing.profile[k]) out.profile[k] = existing.profile[k];
    }
    if ((out.profile.grade == null || out.profile.grade === '') && existing.profile.grade != null) {
      out.profile.grade = existing.profile.grade;
      if (existing.profile.gradYear) out.profile.gradYear = existing.profile.gradYear;
    }
    if (extUp > incUp) {
      if (existing.profile.appearance) out.profile.appearance = existing.profile.appearance;
      if (existing.profile.birthday !== undefined) {
        out.profile.birthday = existing.profile.birthday || null;
      }
      if (existing.profile.gradeOverride !== undefined) {
        if (existing.profile.gradeOverride) {
          out.profile.gradeOverride = existing.profile.gradeOverride;
          out.profile.grade = existing.profile.gradeOverride;
          if (existing.profile.gradYear) out.profile.gradYear = existing.profile.gradYear;
        } else {
          out.profile.gradeOverride = null;
          if (existing.profile.grade != null) out.profile.grade = existing.profile.grade;
          if (existing.profile.gradYear) out.profile.gradYear = existing.profile.gradYear;
        }
      }
    } else {
      if (out.profile.birthday === undefined && existing.profile.birthday) {
        out.profile.birthday = existing.profile.birthday;
      } else if (out.profile.birthday === '') {
        out.profile.birthday = null;
      }
      if (out.profile.gradeOverride === undefined && existing.profile.gradeOverride && !incUp) {
        out.profile.gradeOverride = existing.profile.gradeOverride;
        out.profile.grade = existing.profile.gradeOverride;
        if (existing.profile.gradYear) out.profile.gradYear = existing.profile.gradYear;
      } else if (out.profile.gradeOverride === null || out.profile.gradeOverride === '') {
        out.profile.gradeOverride = null;
      }
    }
  }
  if (extUp > incUp && existing.settings) {
    out.settings = { ...(out.settings || {}), ...existing.settings };
  }
  out.meta = { ...(existing.meta || {}), ...(out.meta || {}), updatedAt: Math.max(incUp, extUp, Date.now()) };
  return out;
}

const server = http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(SEC_HEADERS)) res.setHeader(k, v);
  try {
    const rawHost = String(req.headers.host || '').trim();
    if (!rawHost || !/^(\[[0-9a-fA-F:]+\]|[\w.-]+)(:\d{1,5})?$/.test(rawHost)) {
      return json(res, 400, { error: 'Invalid Host header' });
    }
    let url;
    try { url = new URL(req.url || '/', `http://${rawHost}`); }
    catch { return json(res, 400, { error: 'Bad request URL' }); }
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
    const ip = String(req.headers['cf-connecting-ip'] || req.headers['true-client-ip'] || xff[0] || req.socket?.remoteAddress || '').trim();
    const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    const safeOriginHost = /^[\w.-]+(:\d+)?$/.test(rawHost) ? rawHost : `localhost:${PORT}`;
    const origin = (PUBLIC_ORIGIN && /^https?:\/\/[\w.-]+(:\d+)?$/i.test(PUBLIC_ORIGIN)) ? PUBLIC_ORIGIN : `${proto}://${safeOriginHost}`;

    if (url.pathname.startsWith('/api/')) {
      if (url.pathname === '/api/health') {
        return json(res, 200, { ok: true, version: APP_VERSION, storage: STORAGE_MODE, verified: storageHealth.verified });
      }
      if (url.pathname === '/api/config') return json(res, 200, { version: APP_VERSION, ai: !!GEMINI_KEY || AI_MOCK, localFallback: true, canvasUrl: CANVAS, contactEmail: CONTACT_EMAIL, studyEta: currentStudyEtaConfig() });
      // Support GET /api/study/job/status?id=<jobId> (requires auth token in header)
      if (url.pathname === '/api/study/job/status' && req.method === 'GET') {
        const c = unsealSession(extractAuthToken(req, null));
        if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const callerId = c.id || acctId(c.u);
        const jid = url.searchParams.get('id') || url.searchParams.get('jobId') || '';
        const job = await getStudyJob(jid);
        if (!job) return json(res, 404, { error: 'Job expired or completed earlier.', expired: true });
        if (job.accountId !== callerId) return json(res, 403, { error: 'Forbidden.' });
        return json(res, 200, jobStatusPayload(job));
      }
      if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });

      // Lightweight live presence, visitor & PWA install heartbeat
      if (url.pathname === '/api/telemetry/ping') {
        if (limited(ip, 'ping', 180, 600000)) return json(res, 200, { ok: true });
        const body = await readBody(req, 4000);
        await recordTelemetryPing(body);
        return json(res, 200, { ok: true });
      }

      // Sign in with HAC -> authenticate HAC first, then auto-create/load DeetWiz Cloud Account & sync Canvas
      if (url.pathname === '/api/hac/login' || url.pathname === '/api/auth/login') {
        if (limited(ip, 'login', 10, 600000)) return json(res, 429, { error: 'Too many sign-in attempts. Wait a few minutes.' });
        const { username, password } = await readBody(req, 4000);
        if (!username || !password) return json(res, 400, { error: 'Enter your FISD student ID and password.' });
        const u = String(username).trim(), p = String(password);
        const id = acctId(u);
        const existing = await loadAccount(id);
        const hac = await hacSync(u, p);
        const canvas = await canvasSync(u, p, existing?.canvasToken).catch(() => ({ connected: false, reason: 'error', canvasUrl: CANVAS }));
        let isNew = false, savedState = null;
        await withAccountLock(id, async () => {
          const latest = await loadAccount(id);
          isNew = !latest;
          const nextRec = latest || { createdAt: Date.now(), state: null };
          nextRec.meta = {
            ...(nextRec.meta || {}),
            username: u,
            name: hac.student?.name || nextRec.meta?.name || '',
            schoolName: hac.student?.building || nextRec.meta?.schoolName || '',
            grade: hac.student?.grade || nextRec.meta?.grade || null,
            lastLoginAt: Date.now(),
          };
          if (hac.testScores) {
            nextRec.testScores = hac.testScores;
            if (nextRec.state && typeof nextRec.state === 'object') {
              nextRec.state.testScores = hac.testScores;
            }
          }
          await saveAccount(id, nextRec);
          savedState = nextRec.state || null;
        });
        if (isNew) recordMetricEvent('signup').catch(() => {});
        const token = seal({ id, u, p, t: Date.now() });
        return json(res, 200, { token, accountId: id, isNew, account: savedState, data: hac, canvas });
      }

      // Sync HAC + Canvas using saved token
      if (url.pathname === '/api/hac/sync' || url.pathname === '/api/sync') {
        if (limited(ip, 'sync', 35, 600000)) return json(res, 429, { error: 'Syncing too frequently — wait a moment.' });
        const body = await readBody(req, 4000);
        const c = unsealSession(extractAuthToken(req, body));
        if (!c) return json(res, 401, { error: 'Session expired. Please sign in again.', relogin: true });
        try {
          const id = c.id || acctId(c.u);
          const existing = await loadAccount(id);
          const [hac, canvas] = await Promise.all([hacSync(c.u, c.p), canvasSync(c.u, c.p, existing?.canvasToken)]);
          let outState = existing?.state || null, outUpdatedAt = existing?.updatedAt || null;
          if (hac.testScores) {
            await withAccountLock(id, async () => {
              const latest = (await loadAccount(id)) || { createdAt: Date.now(), state: null };
              latest.testScores = hac.testScores;
              if (latest.state && typeof latest.state === 'object') latest.state.testScores = hac.testScores;
              await saveAccount(id, latest).catch(() => {});
              outState = latest.state || null;
              outUpdatedAt = Date.now();
            });
          } else {
            const latest = await loadAccount(id);
            if (latest) { outState = latest.state || null; outUpdatedAt = latest.updatedAt || null; }
          }
          recordMetricEvent('sync').catch(() => {});
          return json(res, 200, { data: hac, canvas, account: outState, updatedAt: outUpdatedAt });
        } catch (e) { if (e.status === 401) return json(res, 401, { error: e.message, relogin: true }); throw e; }
      }

      // Dedicated Frisco ISD HAC -> Texas Test Scores -> Texas Student Portal (STAAR & EOC) endpoint
      if (url.pathname === '/api/hac/test-scores') {
        if (limited(ip, 'test-scores', 25, 600000)) return json(res, 429, { error: 'Refreshing too frequently — wait a moment.' });
        const body = await readBody(req, 4000);
        const c = unsealSession(extractAuthToken(req, body));
        if (!c) return json(res, 401, { error: 'Session expired. Please sign in again.', relogin: true });
        try {
          const id = c.id || acctId(c.u);
          const s = await hacLogin(c.u, c.p);
          const [testScores, regRes] = await Promise.all([
            hacScrapeTestScores(s, HAC),
            s.go(`${HAC}/HomeAccess/Content/Student/Registration.aspx`).catch(() => null),
          ]);
          if (testScores && !testScores.accessCode && regRes?.status < 400 && regRes?.html) {
            const regInfo = extractPortalLinkAndCode(regRes.html, `${HAC}/HomeAccess/Content/Student/Registration.aspx`);
            if (regInfo.accessCode) testScores.accessCode = regInfo.accessCode;
          }
          await withAccountLock(id, async () => {
            const cur = (await loadAccount(id)) || { createdAt: Date.now() };
            cur.testScores = testScores;
            if (cur.state && typeof cur.state === 'object') {
              cur.state.testScores = testScores;
              cur.state.hac = { ...(cur.state.hac || {}), eocs: { ...(cur.state.hac?.eocs || {}), ...(testScores.eocs || {}) } };
            }
            await saveAccount(id, cur);
          });
          return json(res, 200, { ok: true, testScores });
        } catch (e) { if (e.status === 401) return json(res, 401, { error: e.message, relogin: true }); throw e; }
      }

      // Fast cross-device cloud pull (zero HAC roundtrip — syncs packs, folders, service, settings & connections across phone <-> computer!)
      if (url.pathname === '/api/account/pull') {
        const body = await readBody(req, 4000);
        const c = unsealSession(extractAuthToken(req, body)); if (!c) return json(res, 401, { error: 'Unauthorized', relogin: true });
        const id = c.id || acctId(c.u);
        const cur = await loadAccount(id);
        const account = cur?.state ? { ...cur.state, ...(cur.testScores && !cur.state.testScores ? { testScores: cur.testScores } : {}) } : null;
        return json(res, 200, { exists: !!account, account, canvasLinked: !!cur?.canvasToken, testScores: cur?.testScores || account?.testScores || null, updatedAt: cur?.updatedAt || null });
      }

      // Save DeetWiz account data to server cloud storage (tombstone-aware merge across all devices!)
      if (url.pathname === '/api/account/save') {
        const body = await readBody(req, 5 * 1024 * 1024);
        const { state, canvasToken } = body;
        const c = unsealSession(extractAuthToken(req, body)); if (!c) return json(res, 401, { error: 'Unauthorized', relogin: true });
        const id = c.id || acctId(c.u);
        const savedAccount = await withAccountLock(id, async () => {
          const cur = (await loadAccount(id)) || { createdAt: Date.now() };
          const mergedState = state ? mergeAccountStates(cur.state, state) : cur.state;
          cur.meta = {
            ...(cur.meta || {}),
            username: c.u,
            name: mergedState?.profile?.name || cur.meta?.name || '',
            schoolName: mergedState?.profile?.schoolName || cur.meta?.schoolName || '',
            grade: mergedState?.profile?.grade || cur.meta?.grade || null,
            gradYear: mergedState?.profile?.gradYear || cur.meta?.gradYear || null,
            lastSavedAt: Date.now(),
          };
          if (mergedState) {
            cur.state = mergedState;
            const wg = extractAccountWeightedGpa({ state: mergedState, meta: { ...cur.meta, weightedGpa: null } });
            if (wg != null) cur.meta.weightedGpa = wg;
            else delete cur.meta.weightedGpa;
            if (mergedState.testScores) cur.testScores = mergedState.testScores;
          }
          if (canvasToken !== undefined) cur.canvasToken = canvasToken ? String(canvasToken).trim() : null;
          await saveAccount(id, cur);
          return cur.state || null;
        });
        return json(res, 200, { ok: true, savedAt: Date.now(), account: savedAccount });
      }

      // Self-serve permanent cloud account deletion (verifies student session token)
      if (url.pathname === '/api/account/delete') {
        const body = await readBody(req, 4000);
        const c = unsealSession(extractAuthToken(req, body)); if (!c) return json(res, 401, { error: 'Sign in again to verify account deletion.', relogin: true });
        const id = c.id || acctId(c.u);
        const deleted = await deleteAccount(id);
        return json(res, 200, { ok: true, deleted });
      }

      // Privacy-preserving hypothetical rank estimate among same-school, same-grade peers
      if (url.pathname === '/api/gpa/rank-estimate') {
        if (limited(ip, 'rank', 60, 60000)) return json(res, 429, { error: 'Too many requests.' });
        const body = await readBody(req, 16000);
        const c = unsealSession(extractAuthToken(req, body));
        if (!c) return json(res, 401, { error: 'Sign in required.', relogin: true });
        const callerId = c.id || acctId(c.u);
        let schoolName = String(body.schoolName || '').trim();
        let grade = (body.grade != null && body.grade !== '') ? body.grade : null;
        let gradYear = (body.gradYear != null && body.gradYear !== '') ? body.gradYear : null;
        let classes = Array.isArray(body.classes) && body.classes.length ? body.classes : null;
        let transcript = Array.isArray(body.transcript) && body.transcript.length ? body.transcript : null;
        const cur = await loadAccount(callerId);
        if (cur) {
          schoolName = schoolName || cur.state?.profile?.schoolName || cur.meta?.schoolName || '';
          grade = grade ?? (cur.state?.profile?.gradeOverride || null) ?? cur.state?.profile?.grade ?? cur.meta?.grade ?? null;
          gradYear = gradYear ?? cur.state?.profile?.gradYear ?? cur.meta?.gradYear ?? null;
          classes = classes || (cur.state?.classes?.length ? cur.state.classes : null);
          transcript = transcript || (cur.state?.transcript?.length ? cur.state.transcript : null);
        }
        const resolvedGrade = detectHsGrade(grade, gradYear, { classes, transcript }) || 10;
        const peerGpas = await loadAnonymizedCohortGpas(schoolName, resolvedGrade, gradYear, callerId);
        const estimate = computeCohortRankEstimate({
          gpa: body.gpa,
          projectedGpa: body.projectedGpa,
          schoolName: schoolName || 'Frisco ISD High School',
          grade: resolvedGrade,
          gradYear,
          classes,
          transcript,
          peerGpas,
        });
        if (!estimate) return json(res, 400, { error: 'Valid GPA required.' });
        return json(res, 200, { ok: true, estimate });
      }

      // Connect Canvas with an optional access token or .ics calendar feed URL (fallback if FISD Portal SSO blocks server password login)
      if (url.pathname === '/api/canvas/connect') {
        const body = await readBody(req, 8000);
        const { canvasToken } = body;
        const c = unsealSession(extractAuthToken(req, body)); if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const cleanInput = normalizeCanvasInput(canvasToken);
        const cv = await canvasSync(c.u, c.p, cleanInput);
        if (!cv.connected) return json(res, 401, { error: 'Canvas didn’t accept that token. Generate one in Canvas → Account → Settings → New Access Token.' });
        const id = c.id || acctId(c.u);
        await withAccountLock(id, async () => {
          const cur = (await loadAccount(id)) || { createdAt: Date.now() };
          cur.meta = { ...(cur.meta || {}), username: c.u };
          if (cv.method === 'token' || cv.method === 'ics') cur.canvasToken = cleanInput;
          await saveAccount(id, cur);
        });
        return json(res, 200, { canvas: cv });
      }

      if (url.pathname === '/api/study/generate') {
        if (limited(ip, 'ai', 25, 3600000)) return json(res, 429, { error: 'Hourly study pack limit reached — try again soon.' });
        const body = await readBody(req, 21 * 1024 * 1024);
        const c = unsealSession(extractAuthToken(req, body));
        if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const pack = await generatePack(body);
        recordMetricEvent('pack').catch(() => {});
        return json(res, 200, { pack });
      }
      // Async background study generation (persisted to Upstash + local JSON, survives closing PWA or switching apps!)
      if (url.pathname === '/api/study/jobs') {
        if (limited(ip, 'ai', 25, 3600000)) return json(res, 429, { error: 'Hourly study pack limit reached — try again soon.' });
        const body = await readBody(req, 21 * 1024 * 1024);
        const tok = extractAuthToken(req, body);
        const c = unsealSession(tok);
        if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const callerId = c.id || acctId(c.u);
        if (body.kind === 'youtube' && !youtubeId(body.url)) return json(res, 400, { error: 'Please enter a valid YouTube link.' });
        if (body.kind === 'text' && String(body.text || '').trim().length < 20) return json(res, 400, { error: 'Paste at least a few sentences.' });
        const job = startStudyJob({ ...body, token: tok }, callerId);
        return json(res, 202, {
          jobId: job.id,
          id: job.id,
          packId: job.packId,
          status: job.status,
          progress: job.progress,
          stage: job.stage,
          etaSec: job.etaSec,
          etaTotal: job.etaTotal,
          title: job.title,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt,
          startedAt: job.startedAt,
        });
      }
      if (url.pathname === '/api/study/job/status') {
        const body = await readBody(req, 2000);
        const c = unsealSession(extractAuthToken(req, body));
        if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const callerId = c.id || acctId(c.u);
        const jid = body.jobId || body.id || '';
        const job = await getStudyJob(jid);
        if (!job) return json(res, 404, { error: 'Job expired or completed earlier.', expired: true });
        if (job.accountId !== callerId) return json(res, 403, { error: 'Forbidden.' });
        return json(res, 200, jobStatusPayload(job));
      }
      if (url.pathname === '/api/study/job/cancel') {
        const body = await readBody(req, 2000);
        const c = unsealSession(extractAuthToken(req, body));
        if (!c) return json(res, 401, { error: 'Sign in first.', relogin: true });
        const callerId = c.id || acctId(c.u);
        const jid = body.jobId || body.id || '';
        const job = await getStudyJob(jid);
        if (job && job.accountId !== callerId) return json(res, 403, { error: 'Forbidden.' });
        if (job && job.status === 'running') {
          job.cancelled = true;
          job.status = 'cancelled';
          job.etaSec = 0;
          job.finishedAt = Date.now();
          job.updatedAt = job.finishedAt;
          saveStudyJob(job, true);
        }
        return json(res, 200, { ok: true });
      }

      // Password-protected Admin User Database API (requires ADMIN_KEY env var)
      if (url.pathname === '/api/admin/login') {
        if (limited(ip, 'admin-login', 10, 600000)) return json(res, 429, { error: 'Too many admin sign-in attempts. Wait a few minutes.' });
        if (!ADMIN_KEY) return json(res, 503, { error: 'ADMIN_KEY is not configured on this server. Set ADMIN_KEY in Render → Environment (or locally before starting server.js) to unlock the User Database.' });
        const { key } = await readBody(req, 2000);
        if (!key || !safeEqual(String(key).trim(), ADMIN_KEY.trim())) return json(res, 401, { error: 'Invalid admin key.' });
        const exp = Date.now() + 14 * 864e5;
        const adminToken = seal({ admin: true, exp });
        return json(res, 200, { adminToken, expiresAt: exp });
      }
      if (url.pathname === '/api/admin/users') {
        const { adminToken } = await readBody(req, 4000);
        const tok = unseal(adminToken);
        if (!tok || !tok.admin || !tok.exp || Date.now() > tok.exp) return json(res, 401, { error: 'Admin session expired. Sign in again.' });
        return json(res, 200, await listAccounts());
      }
      if (url.pathname === '/api/admin/restore') {
        const { adminToken, snapshot } = await readBody(req, 5 * 1024 * 1024);
        const tok = unseal(adminToken);
        if (!tok || !tok.admin || !tok.exp || Date.now() > tok.exp) return json(res, 401, { error: 'Admin session expired. Sign in again.' });
        if (!snapshot || typeof snapshot !== 'object') return json(res, 400, { error: 'Invalid snapshot JSON.' });
        const st = await ensureTelemetryLoaded();
        const inc = freshTelemetry();
        const an = snapshot.analytics || {};
        inc.firstVisitAt = an.firstSeenAt || null;
        inc.peakConcurrentAllTime = snapshot.live?.peakAllTime || 0;
        inc.totals = {
          visits: an.totalVisits || 0,
          uniqueVisitors: an.uniqueVisitors || 0,
          installs: an.totalInstalls || 0,
          signups: Math.max(snapshot.stats?.allTimeSignups || 0, snapshot.stats?.totalUsers || 0),
          syncs: an.totalSyncs || 0,
          packs: snapshot.stats?.totalPacks || 0,
        };
        for (const row of (an.historyAll || an.history30 || an.history || [])) {
          if (!row?.date || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) continue;
          inc.daily[row.date] = {
            visits: row.visits || 0, uniqueCount: row.visitors || 0,
            signups: row.signups || 0, installs: row.installs || 0,
            packs: row.packs || 0, peakConcurrent: row.peakConcurrent || 0,
          };
        }
        telState = mergeTelemetry(st, inc);
        await flushTelemetry(true);
        return json(res, 200, { ok: true, mergedDays: Object.keys(inc.daily).length });
      }
      if (url.pathname === '/api/admin/diagnostics') {
        const { adminToken } = await readBody(req, 4000);
        const tok = unseal(adminToken);
        if (!tok || !tok.admin || !tok.exp || Date.now() > tok.exp) return json(res, 401, { error: 'Admin session expired. Sign in again.' });
        const report = {
          storageMode: STORAGE_MODE,
          verified: STORAGE_MODE === 'local' ? true : storageHealth.verified,
          error: storageHealth.lastError,
          unreadableAccounts: storageHealth.unreadableAccounts,
          hasTokenSecretEnv: !!cleanEnv(process.env.TOKEN_SECRET),
          fallbackSecretsCount: FALLBACK_SECRETS.length,
          keys: [],
          primaryAccounts: 0,
          archiveAccounts: 0,
          recoveredSnapshots: 0,
        };
        if (STORAGE_MODE === 'upstash') {
          try {
            const keySet = new Set();
            try {
              let cursor = '0';
              for (let iter = 0; iter < 25; iter++) {
                const res = await upstashCmd(['SCAN', cursor, 'MATCH', 'deetwiz:*', 'COUNT', '200']);
                if (!Array.isArray(res) || res.length < 2) break;
                cursor = String(res[0] ?? '0');
                for (const k of Array.isArray(res[1]) ? res[1] : []) keySet.add(k);
                if (cursor === '0') break;
              }
            } catch {
              const keys = await upstashCmd(['KEYS', 'deetwiz:*']).catch(() => []);
              for (const k of Array.isArray(keys) ? keys : []) keySet.add(k);
            }
            for (const known of [UPSTASH_HASH, UPSTASH_ARCHIVE_HASH, UPSTASH_TEL_KEY, UPSTASH_TEL_BACKUP]) {
              const exists = await upstashCmd(['EXISTS', known]).catch(() => 0);
              if (Number(exists) > 0) keySet.add(known);
            }
            report.keys = [...keySet].sort();
            report.primaryAccounts = Number(await upstashCmd(['HLEN', UPSTASH_HASH])) || 0;
            report.archiveAccounts = Number(await upstashCmd(['HLEN', UPSTASH_ARCHIVE_HASH])) || 0;
            // Scan all daily snapshots & telemetry backups and merge any historical data monotonically!
            let st = await ensureTelemetryLoaded();
            const snapKeys = report.keys.filter(k => k.startsWith(UPSTASH_SNAP_PREFIX) || k === UPSTASH_TEL_BACKUP);
            for (const sk of snapKeys) {
              const raw = await upstashCmd(['GET', sk]).catch(() => null);
              const parsed = raw ? unseal(raw) : null;
              if (parsed) { st = mergeTelemetry(parsed, st); report.recoveredSnapshots++; }
            }
            // Also restore any archived accounts missing from primary hash & backfill signup totals
            const { users: recoveredAccts = [] } = await listAccounts().catch(() => ({ users: [] }));
            if (recoveredAccts.length) {
              st.totals.signups = Math.max(st.totals.signups || 0, recoveredAccts.length);
              st.totals.uniqueVisitors = Math.max(st.totals.uniqueVisitors || 0, recoveredAccts.length);
              const earliest = Math.min(...recoveredAccts.map(a => a.createdAt || a.updatedAt || Date.now()).filter(n => n > 1e12));
              if (Number.isFinite(earliest)) st.createdAt = Math.min(st.createdAt || earliest, earliest);
              for (const a of recoveredAccts) {
                const rawArc = await upstashCmd(['HGET', UPSTASH_HASH, a.id]).catch(() => null);
                if (!rawArc) {
                  const fromArc = await upstashCmd(['HGET', UPSTASH_ARCHIVE_HASH, a.id]).catch(() => null);
                  if (fromArc) await upstashCmd(['HSET', UPSTASH_HASH, a.id, fromArc]).catch(() => {});
                }
              }
            }
            telState = st;
            if (report.recoveredSnapshots > 0 || recoveredAccts.length > 0) await flushTelemetry(true);
          } catch (e) { report.error = e.message; report.verified = false; }
        } else {
          try {
            fs.mkdirSync(DATA_DIR, { recursive: true });
            report.primaryAccounts = fs.readdirSync(DATA_DIR).filter(x => x.endsWith('.enc')).length;
          } catch { }
        }
        return json(res, 200, report);
      }
      if (url.pathname === '/api/admin/user/delete') {
        const { adminToken, id } = await readBody(req, 4000);
        const tok = unseal(adminToken);
        if (!tok || !tok.admin || !tok.exp || Date.now() > tok.exp) return json(res, 401, { error: 'Admin session expired.' });
        if (!(await deleteAccount(id))) return json(res, 404, { error: 'Account not found.' });
        return json(res, 200, { ok: true });
      }
      return json(res, 404, { error: 'Not found' });
    }
    if (url.pathname === '/admin' || url.pathname === '/admin/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return fs.createReadStream(path.join(PUBLIC, 'admin.html')).pipe(res);
    }
    if (url.pathname === '/privacy' || url.pathname === '/privacy/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      return fs.createReadStream(path.join(PUBLIC, 'privacy.html')).pipe(res);
    }
    if (url.pathname === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`); }
    if (url.pathname === '/sitemap.xml') { res.writeHead(200, { 'Content-Type': 'application/xml' }); return res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${xmlEsc(origin)}/</loc><changefreq>weekly</changefreq></url><url><loc>${xmlEsc(origin)}/privacy</loc><changefreq>monthly</changefreq></url></urlset>`); }

    let decodedPath;
    try { decodedPath = decodeURIComponent(url.pathname); }
    catch { return json(res, 400, { error: 'Malformed URL' }); }
    if (decodedPath.includes('\0')) return json(res, 400, { error: 'Invalid path' });
    let file = path.resolve(PUBLIC, '.' + (decodedPath.startsWith('/') ? decodedPath : '/' + decodedPath));
    const rel = path.relative(PUBLIC, file);
    if (rel.startsWith('..') || path.isAbsolute(rel)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {
      if (path.extname(decodedPath)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
      file = path.join(PUBLIC, 'index.html');
    }
    const ext = path.extname(file).toLowerCase();
    const isSw = path.basename(file) === 'sw.js';
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': isSw || /\.(js|css|html|webmanifest)$/i.test(file) ? 'no-cache' : 'public, max-age=86400',
    });
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    if (!e.status) console.error('Server error:', e.message);
    if (!res.headersSent) json(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong. Please try again.' });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`\n  DeetWiz ${APP_VERSION} running → http://localhost:${PORT}\n  HAC: ${HAC}   Canvas: ${CANVAS}   AI: ${GEMINI_KEY ? GEMINI_MODEL : AI_MOCK ? 'mock' : 'local-fallback'}   DB: ${STORAGE_MODE}\n`);
    // Warm up Day-1 telemetry & persisted background study jobs on startup
    loadStudyJobsLocal();
    ensureTelemetryLoaded().catch(() => {});
  });
  const gracefulShutdown = async sig => {
    try { flushStudyJobsLocal(); await flushTelemetry(true); } catch { }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}
module.exports = { APP_VERSION, server, mergeAccountStates, parseGradeMark, parseAssignments, parseReportCard, parseSchedule, parseIPR, parseTranscript, parseTestScores, hacScrapeTestScores, isAllowedPortalUrl, isAllowedAuthUrl, extractStaarEocRows, extractPortalLinkAndCode, HAC_TEST_SCORES_PATH, parseAttendance, parseCanvasIcs, canvasIcsUrl, tables, serializeForm, officeText, seal, unseal, unsealSession, extractAuthToken, loadAccount, saveAccount, deleteAccount, listAccounts, FISD_CAMPUS_PROFILES, getCampusProfile, normalizeCampusKey, parseGradeValue, extractHacGrade, inferGradeFromCourses, detectHsGrade, extractAccountWeightedGpa, computeCohortRankEstimate, recordTelemetryPing, recordMetricEvent, resetTelemetryForTests, mergeTelemetry, flushTelemetry, safeEqual, acctId, extractJson, inferSubject, sanitizeVisual, normalizePack, localPackFromText, buildLocalPack, PACK_PROMPT, youtubeId, fetchYouTubeContext, generatePack, startStudyJob, getStudyJob, saveStudyJob, studyJobs, STUDY_JOBS_FILE, compactSourceText, MIME };
