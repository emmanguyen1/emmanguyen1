'use strict';
/**
 * interact.js - visitor interaction rules (pure helpers, no drawing).
 *
 * Data lives in data/interactions.json (committed by the workflow):
 *   { totals: {pet, feed, play}, last: {user, action, at} | null, recent: [ {user, action, at}, ... ] }
 *
 * Everything that comes from a visitor (issue title, user name) is treated as
 * untrusted: the title must match an exact command and the name must look like a
 * real GitHub login before it is ever stored or drawn.
 */
const fs = require('fs');
const path = require('path');

const ACTIONS = ['pet', 'feed', 'play'];
const empty = () => ({ totals: { pet: 0, feed: 0, play: 0 }, last: null, recent: [] });

const cleanUser = (u) => (/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(String(u || '')) ? String(u) : 'a visitor');
const validAction = (a) => ACTIONS.includes(a);
/** Exact command only, e.g. "luna:pet". Anything else is ignored. */
const parseTitle = (title) => {
  const m = /^luna:(pet|feed|play)$/.exec(String(title || '').trim().toLowerCase());
  return m ? m[1] : null;
};

function sanitize(raw) {
  const d = empty();
  if (!raw || typeof raw !== 'object') return d;
  ACTIONS.forEach((a) => { const n = Number(raw.totals && raw.totals[a]); d.totals[a] = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; });
  const entry = (e) => (e && validAction(e.action) && Number.isFinite(Date.parse(e.at)) ? { user: cleanUser(e.user), action: e.action, at: new Date(e.at).toISOString() } : null);
  d.last = entry(raw.last);
  d.recent = Array.isArray(raw.recent) ? raw.recent.map(entry).filter(Boolean) : [];
  return d;
}

function load(file) {
  try { return sanitize(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch { return empty(); }
}
function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

/** Record one action. Returns { ok, minutesLeft? }. Mutates `data` when ok. */
function apply(data, action, userRaw, now, cfg) {
  const ic = cfg.interaction;
  const user = cleanUser(userRaw);
  if (!validAction(action)) return { ok: false, reason: 'unknown' };
  if (user !== 'a visitor') {
    const prev = data.recent.find((e) => e.user.toLowerCase() === user.toLowerCase());
    if (prev) {
      const waitMs = ic.cooldownMinutes * 60000 - (now - Date.parse(prev.at));
      if (waitMs > 0) return { ok: false, reason: 'cooldown', minutesLeft: Math.ceil(waitMs / 60000) };
    }
  }
  const entry = { user, action, at: now.toISOString() };
  data.totals[action] += 1;
  data.last = entry;
  data.recent = [entry, ...data.recent].slice(0, ic.maxRecent);
  return { ok: true, user, entry };
}

/** The reaction Luna shows right now (the latest visit, if recent enough). */
function reactionOf(data, now, cfg) {
  const ic = cfg.interaction;
  if (!ic || !ic.enabled || !data || !data.last) return null;
  const ageHours = (now - Date.parse(data.last.at)) / 36e5;
  if (!(ageHours >= 0 && ageHours < ic.reactionHours)) return null;
  return { ...data.last, ageHours };
}

/** Fills {user}: a real login becomes @login, an unknown one becomes "friend". */
const fill = (tpl, user) => String(tpl).replace(/\{user\}/g, user === 'a visitor' ? 'friend' : '@' + user);

/** "5 minutes ago", "2 hours ago", "3 days ago". */
function ago(iso, now) {
  const m = Math.max(0, Math.floor((now - Date.parse(iso)) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'} ago`;
}

module.exports = { ACTIONS, empty, load, save, sanitize, apply, parseTitle, cleanUser, reactionOf, fill, ago };
