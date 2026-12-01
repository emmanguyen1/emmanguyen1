'use strict';
/**
 * pixel.js - the tiny pixel-art engine.
 *
 *  - A built-in 5x7 bitmap font. GitHub strips external fonts, and system fonts
 *    differ per computer, so every letter is drawn from squares. That also makes
 *    text widths exact (6 cells per character), so wrapping never overflows.
 *  - sprite(): turns an ASCII grid into SVG paths (one <path> per colour).
 *  - Small helpers for discs, ellipses and colour blending.
 *
 * Everything is drawn with shape-rendering="crispEdges" (set on the <svg>).
 */
const { esc, fmt } = require('./util');

/* ------------------------------------------------------------------ font */
// 5 columns per glyph; capitals and digits use 7 rows, lowercase uses 9. '#' = filled.
const F = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  0: ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '.#...', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  ':': ['.....', '..#..', '..#..', '.....', '..#..', '..#..', '.....'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '|': ['..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  '(': ['...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.'],
  ')': ['.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...'],
  '%': ['##..#', '##..#', '...#.', '..#..', '.#...', '#..##', '#..##'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '_': ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
  '<': ['...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};


// Lowercase letters are 9 rows tall: row 0-1 ascender space, rows 2-6 the x-height,
// rows 7-8 descender space (g j p q y drop below the baseline).
const LOWER = {
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####', '.....', '.....'],
  b: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.', '.....', '.....'],
  c: ['.....', '.....', '.###.', '#...#', '#....', '#...#', '.###.', '.....', '.....'],
  d: ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####', '.....', '.....'],
  e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.', '.....', '.....'],
  f: ['..##.', '.#...', '####.', '.#...', '.#...', '.#...', '.#...', '.....', '.....'],
  g: ['.....', '.....', '.####', '#...#', '#...#', '#...#', '.####', '....#', '.###.'],
  h: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#', '.....', '.....'],
  i: ['.....', '..#..', '.....', '.##..', '..#..', '..#..', '.###.', '.....', '.....'],
  j: ['.....', '...#.', '.....', '..##.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '.....', '.....'],
  l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.', '.....', '.....'],
  m: ['.....', '.....', '##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '.....', '.....'],
  n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#', '.....', '.....'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.', '.....', '.....'],
  p: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '####.', '#....', '#....'],
  q: ['.....', '.....', '.####', '#...#', '#...#', '#...#', '.####', '....#', '....#'],
  r: ['.....', '.....', '#.##.', '##..#', '#....', '#....', '#....', '.....', '.....'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.', '.....', '.....'],
  t: ['.....', '.#...', '####.', '.#...', '.#...', '.#..#', '..##.', '.....', '.....'],
  u: ['.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#', '.....', '.....'],
  v: ['.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..', '.....', '.....'],
  w: ['.....', '.....', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.', '.....', '.....'],
  x: ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....', '.....'],
  y: ['.....', '.....', '#...#', '#...#', '#...#', '#...#', '.####', '....#', '.###.'],
  z: ['.....', '.....', '#####', '...#.', '..#..', '.#...', '#####', '.....', '.....'],
};
const EXTRA = {
  ',': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..', '..#..', '.#...'],
  ';': ['.....', '.....', '..#..', '.....', '.....', '..#..', '..#..', '..#..', '.#...'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '=': ['.....', '.....', '.....', '#####', '.....', '#####', '.....', '.....', '.....'],
  '[': ['.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.', '.....', '.....'],
  ']': ['.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.', '.....', '.....'],
  '#': ['.#.#.', '#####', '.#.#.', '.#.#.', '#####', '.#.#.', '.....', '.....', '.....'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#', '.....', '.....'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.###.', '.....', '.....'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...', '.....', '.....'],
};
Object.assign(F, LOWER, EXTRA);
const GLYPH_H = 9; // rows in a glyph box (caps use 7, lowercase uses up to 9)

const ADV = 6; // advance per character in cells (5 wide + 1 gap)
const glyphOf = (ch) => (F[ch] ? ch : '?');
const glyphId = (g) => 'g' + (g.charCodeAt(0).toString(16));

/** One glyph as a path in cell units (1 cell = 1 unit). */
function glyphPath(rows) {
  let d = '';
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      if (row[c] !== '#') { c++; continue; }
      let e = c; while (e < row.length && row[e] === '#') e++;
      d += `M${c} ${r}h${e - c}v1h-${e - c}z`;
      c = e;
    }
  });
  return d;
}

/** Exact pixel width of a string at cell size u. */
const textWidth = (str, u) => Math.max(0, String(str).length * ADV - 1) * u;
/** How many characters fit in a pixel width at cell size u. */
const charsFit = (px, u) => Math.floor((px + u) / (ADV * u));

/**
 * Collects the glyphs used in one SVG so <defs> only holds what is needed.
 * Usage: const px = new Pix(); px.text('HELLO', 10, 10, 2, 'tx'); ... px.defs()
 */
class Pix {
  constructor() { this.used = new Set(); }
  /** @param anchor 'start' | 'middle' | 'end' (horizontal alignment at x) */
  text(str, x, y, u, cls = 'tx', anchor = 'start', extra = '') {
    const s = String(str);
    const w = textWidth(s, u);
    const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    let uses = '';
    [...s].forEach((ch, i) => {
      const g = glyphOf(ch);
      if (g === ' ') return;
      this.used.add(g);
      uses += `<use href="#${glyphId(g)}" x="${i * ADV}"/>`;
    });
    return `<g class="${cls}" transform="translate(${fmt(x0)} ${fmt(y)}) scale(${u})"${extra}>${uses}</g>`;
  }
  defs() {
    const parts = [...this.used].sort().map((g) => `<path id="${glyphId(g)}" d="${glyphPath(F[g])}"/>`);
    return `<defs>${parts.join('')}</defs>`;
  }
}

/* ---------------------------------------------------------------- sprites */

/**
 * Turn an ASCII grid into SVG. Each character maps to a colour via `pal`
 * ('.' and unknown characters are transparent). Horizontal runs are merged.
 * Returns markup in CELL units - wrap it in <g transform="translate() scale(u)">.
 */
function sprite(rows, pal, ox = 0, oy = 0) {
  const byColor = new Map();
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      if (ch === '.' || !pal[ch]) { c++; continue; }
      let e = c; while (e < row.length && row[e] === ch) e++;
      const d = `M${c + ox} ${r + oy}h${e - c}v1h-${e - c}z`;
      byColor.set(pal[ch], (byColor.get(pal[ch]) || '') + d);
      c = e;
    }
  });
  return [...byColor.entries()].map(([fill, d]) => `<path fill="${esc(fill)}" d="${d}"/>`).join('');
}

/** Validate that every row has the same length (catches typos while designing). */
function check(name, rows) {
  const w = rows[0].length;
  rows.forEach((r, i) => { if (r.length !== w) throw new Error(`sprite ${name}: row ${i} has ${r.length} cells, expected ${w}`); });
  return rows;
}

/** Filled rectangle of cells as a single path (cell units). */
const cells = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

/** Pixel disc (cell units): radius r in cells, centred on cell (cx, cy). */
function disc(cx, cy, r, fill) {
  let d = '';
  for (let j = -r; j <= r; j++) {
    const half = Math.round(Math.sqrt(r * r + 0.25 - j * j));
    d += `M${cx - half} ${cy + j}h${half * 2 + 1}v1h-${half * 2 + 1}z`;
  }
  return `<path fill="${fill}" d="${d}"/>`;
}

/** Pixel ellipse (cell units), rx/ry in cells. */
function ellipse(cx, cy, rx, ry, fill) {
  let d = '';
  for (let j = -ry; j <= ry; j++) {
    const t = 1 - (j * j) / (ry * ry + 0.25);
    const half = Math.round(rx * Math.sqrt(Math.max(0, t)));
    d += `M${cx - half} ${cy + j}h${half * 2 + 1}v1h-${half * 2 + 1}z`;
  }
  return `<path fill="${fill}" d="${d}"/>`;
}

/** Linear blend of two #rrggbb colours. */
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Notched-corner "pixel" rectangle outline path (corner cut = p). */
function notched(x, y, w, h, p) {
  return `M${x + p} ${y}h${w - 2 * p}v${p}h${p}v${h - 2 * p}h-${p}v${p}h-${w - 2 * p}v-${p}h-${p}v-${h - 2 * p}h${p}z`;
}

/** A pixel panel: hard border + notched corners + inner shade strip. */
function pixPanel(x, y, w, h, { fill = 'var(--panel)', border = 'var(--border)', shade = 'var(--shade)', p = 4 } = {}) {
  return `<path d="${notched(x, y, w, h, p)}" fill="${border}"/>` +
    `<path d="${notched(x + p, y + p, w - 2 * p, h - 2 * p, p)}" fill="${fill}"/>` +
    `<rect x="${x + 2 * p}" y="${y + h - 2 * p}" width="${w - 4 * p}" height="${p}" fill="${shade}"/>`;
}

/** Segmented pixel bar. cells of 8px with a 2px gap; filled share = pct (0..1). */
function pixBar(x, y, w, pct, color, { h = 16, cell = 8, gap = 2 } = {}) {
  const n = Math.floor((w + gap) / (cell + gap));
  const filled = Math.max(pct > 0 ? 1 : 0, Math.round(Math.min(1, pct) * n));
  let track = '', fill = '';
  for (let i = 0; i < n; i++) {
    const cx = x + i * (cell + gap);
    const d = `M${cx} ${y}h${cell}v${h}h-${cell}z`;
    if (i < filled) fill += d; else track += d;
  }
  return `<path fill="var(--track)" d="${track}"/><path class="fillbar" fill="${color}" d="${fill}"/>`;
}

module.exports = { GLYPH_H, Pix, sprite, check, cells, disc, ellipse, mix, notched, pixPanel, pixBar, textWidth, charsFit, ADV };
