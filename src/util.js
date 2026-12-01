'use strict';
/** Small shared helpers: escaping, seeded randomness, date math, text wrapping. */

/** Escape text for use inside SVG/XML. */
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Round to 1 decimal so output stays small and stable. */
const fmt = (n) => Math.round(n * 10) / 10;

/** String -> 32-bit seed (xmur3). */
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

/** Deterministic RNG in [0,1) seeded by a string (mulberry32). */
function seededRng(seed) {
  let a = xmur3(seed)();
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wall-clock parts in a given IANA timezone. */
function zonedParts(date, timeZone) {
  const f = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour, dateStr: `${p.year}-${p.month}-${p.day}` };
}

const toUtc = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
/** Whole days from date string a to date string b (b - a). */
const dayDiff = (a, b) => Math.round((toUtc(b) - toUtc(a)) / 864e5);
/** Add n days to a YYYY-MM-DD string. */
const addDays = (s, n) => new Date(toUtc(s) + n * 864e5).toISOString().slice(0, 10);

/** Greedy word wrap. Returns an array of lines. */
function wrap(text, maxChars) {
  const lines = []; let cur = '';
  // words longer than a whole line (long usernames, URLs) are hard-split so nothing overflows
  const words = String(text).split(/\s+/).filter(Boolean).flatMap((w) => {
    const parts = [];
    for (let i = 0; i < w.length; i += maxChars) parts.push(w.slice(i, i + maxChars));
    return parts;
  });
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

const truncate = (s, n) => (String(s).length > n ? String(s).slice(0, n - 3).trimEnd() + '...' : String(s));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;

module.exports = { esc, fmt, seededRng, zonedParts, dayDiff, addDays, wrap, truncate, plural };
