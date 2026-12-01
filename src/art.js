'use strict';
/**
 * art.js - Luna as pixel art.
 *
 * Every sprite is an ASCII grid (one character = one pixel) that is converted to
 * SVG paths by pixel.js. Edit the grids below to change how she looks.
 *
 * Coordinate frame: every stage is drawn on the same 24 x 26 grid, feet on the
 * bottom edge (row 26), centred on column 12. Overlays (eyes, hats, wings...)
 * may use negative coordinates. All animation is in CELL units, because the
 * whole sprite is wrapped in a scale(u) group by the scene.
 *
 * Legend:  X outline   K fur      O orange   o light orange   W white   w shade
 *          P pink      E eye      e pupil    h eye shine      B/b collar
 *          A/a amber   C cream    T/t cap    M mouth          g grey metal
 */
const { sprite, check } = require('./pixel');

const PAL = {
  X: '#120d0d', K: '#2d2424', O: '#d9822b', o: '#eaa24d',
  W: '#fff6ea', w: '#e2d2bd', P: '#e59aa0', E: '#a8b03a', e: '#120d0d', h: '#ffffff',
  B: '#7db8e8', b: '#4f8fc4', A: '#f2b84b', a: '#c98a1a', C: '#fff1dc', c: '#e6cfa6',
  T: '#c9694a', t: '#a24f35', M: '#7a2e3b', g: '#6f605b', y: '#d9a441', m: '#c98a8a',
};

const rep = (c, n) => c.repeat(n);

/* ------------------------------------------------------------ base cat (24x26) */
const CAT = check('cat', [
  /* r0  */ '..XX' + rep('.', 16) + 'XX..',
  /* r1  */ '..XKX' + rep('.', 14) + 'XKX..',
  /* r2  */ '.XKPKX' + rep('.', 12) + 'XKPKX.',
  /* r3  */ '.XKPPKX' + rep('X', 10) + 'XKPPKX.',
  /* r4  */ 'X' + rep('K', 8) + 'OO' + rep('K', 12) + 'X',          // orange blaze
  /* r5  */ 'X' + rep('K', 7) + 'OOO' + rep('K', 12) + 'X',
  /* r6  */ 'X' + rep('K', 7) + 'OO' + rep('K', 13) + 'X',
  /* r7  */ 'X' + rep('K', 22) + 'X',                                // eyes go here
  /* r8  */ 'X' + rep('K', 22) + 'X',
  /* r9  */ 'X' + rep('K', 22) + 'X',
  /* r10 */ 'X' + rep('K', 10) + 'PP' + rep('K', 10) + 'X',          // nose
  /* r11 */ 'X' + rep('K', 17) + 'OOO' + rep('K', 2) + 'X',         // orange cheek
  /* r12 */ '.X' + rep('K', 8) + 'WWWW' + rep('K', 8) + 'X.',        // white chin
  /* r13 */ '..' + rep('X', 8) + 'WWWW' + rep('X', 8) + '..',
  /* r14 */ '....b' + rep('B', 14) + 'b....',                        // blue collar
  /* r15 */ '....X' + rep('b', 6) + 'AA' + rep('b', 6) + 'X....',    // gold tag
  /* r16 */ '...X' + rep('K', 5) + rep('W', 6) + rep('K', 5) + 'X...',
  /* r17 */ '..X' + rep('K', 6) + rep('W', 6) + rep('K', 4) + 'OO' + 'X..',
  /* r18 */ '..X' + rep('K', 6) + rep('W', 6) + rep('K', 3) + 'OOO' + 'X..',
  /* r19 */ '..X' + rep('K', 6) + rep('W', 6) + rep('K', 2) + 'OOOO' + 'X..',
  /* r20 */ '..X' + rep('K', 6) + rep('W', 6) + rep('K', 3) + 'OOO' + 'X..',
  /* r21 */ '..X' + rep('K', 6) + rep('W', 6) + rep('K', 6) + 'X..',
  /* r22 */ '..X' + rep('K', 6) + rep('W', 6) + rep('K', 6) + 'X..',
  /* r23 */ '..XX' + rep('X', 16) + 'XX..',
  /* r24 */ '.XWWX' + 'XWWWWX' + '..' + 'XWWWWX' + 'XWWX.',          // white paws
  /* r25 */ '.XXXX' + 'XXXXXX' + '..' + 'XXXXXX' + 'XXXX.',
]);

/* Tail sits behind the body, to the right (offset x=20, y=11). */
const TAIL = check('tail', [
  '...XXX.', '..XKKKX', '..XOOOX', '..XOOOX', '..XKKKX', '..XKKKX',
  '..XKKKX', '..XKKKX', '..XKKKX', '..XKKKX', 'XKKKKKX', 'XXXXXXX',
]);

/* Eyes (3 wide). Left eye at x=6, right eye at x=15. */
const EYES = {
  happy: { y: 7, rows: ['EEh', 'EeE', 'EeE'] },
  ecstatic: { y: 8, rows: ['.C.', 'C.C'] },          // ^ ^
  chill: { y: 8, rows: ['XXX', 'EeE'] },             // half-lidded
  asleep: { y: 9, rows: ['C.C', '.C.'] },            // closed, curved
};
const MOUTH = {
  happy: [{ y: 11, rows: ['P..P'] }, { y: 12, rows: ['.PP.'] }],
  ecstatic: [{ y: 11, rows: ['MMMM'] }, { y: 12, rows: ['MPPM'] }],
  chill: [{ y: 11, rows: ['PPPP'] }],
  asleep: [{ y: 11, rows: ['.PP.'] }],
};
const WHISKERS = [[-3, 10], [-3, 12], [24, 10], [24, 12]]; // 3 cells wide each

/* Night cap, drawn with x0 = 6 and rows from y = -6 to y = 3. */
const CAP = check('cap', [
  '.........WW.', '.........WW.', '........tTTt', '......tTTTTt', '.....tTTTTTt',
  '...tTTTTTTTt', '..tTTTTTTTTt', '.tTTTTTTTTTt', 'WWWWWWWWWWWW', 'wwwwwwwwwwww',
]);

/* Right wing (12 x 11). The left wing is its mirror image. */
const WING = check('wing', [
  '.......yyyyy', '....yyyCCCCy', '..yyCCCCCCCy', '.yCCCCCCCCCy', 'yCCCCCCCCCCy',
  'yCCCyCCCCCy.', 'yCCyCCCCCy..', '.yCCyCCCy...', '..yCCyCCy...', '...yCCyyy...', '....yyy.....',
]);
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

const HALO = check('halo', ['.AAAAAAAA.', 'A........A', '.AAAAAAAA.']);

/* ---------------------------------------------------------------- features */
// What each stage gets. Edit to change how the bot parts unlock.
const BOT = {
  junior: { antenna: 1, core: true },
  full: { antenna: 2, core: true, rivets: true, panels: true, joints: true },
  legend: { antenna: 2, core: true, rivets: true, panels: true, joints: true, wings: true, halo: true },
};

const g = (inner, cls = '', style = '') => `<g${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}>${inner}</g>`;
const spr = (rows, x, y) => sprite(rows, PAL, x, y);

/** Face overlays for a mood: eyes, mouth, whiskers, blush. */
function face(mood, dy = 0) {
  const e = EYES[mood] || EYES.happy;
  const eyes = spr(e.rows, 6, e.y + dy) + spr(e.rows, 15, e.y + dy);
  const blink = mood === 'happy' || mood === 'chill';
  const mouth = (MOUTH[mood] || MOUTH.happy).map((m) => spr(m.rows, 10, m.y + dy)).join('');
  const whiskers = WHISKERS.map(([x, y]) => spr(['WWW'], x, y + dy)).join('');
  const blush = mood === 'ecstatic' ? spr(['PP'], 4, 10 + dy) + spr(['PP'], 18, 10 + dy) : '';
  return g(eyes, blink ? 'cblink' : '') + mouth + whiskers + blush;
}

function botParts(o, dy = 0) {
  let s = '';
  if (o.rivets) s += spr(['A'], 2, 2 + dy) + spr(['A'], 21, 2 + dy);
  if (o.antenna) {
    const stalk = o.antenna === 2 ? 5 : 3;
    s += spr(Array(stalk).fill('gg'), 11, 3 - stalk + dy);
    s += g(spr(o.antenna === 2 ? ['aAAa', 'AAAA'] : ['AA', 'AA'], o.antenna === 2 ? 10 : 11, 3 - stalk - 2 + dy), 'cglow');
  }
  return s;
}

function bodyParts(o, dy = 0) {
  let s = '';
  if (o.core) s += g(spr(['AA', 'Aa'], 11, 18 + dy), 'cglow');
  if (o.panels) s += spr(['ggg', '...', 'ggg'], 4, 17 + dy) + spr(['A'], 3, 16 + dy);
  return s;
}

/** The sitting cat. */
function cat(mood, o) {
  const wings = o.wings
    ? g(spr(WING, 20, 9), 'cflap') + g(spr(mirror(WING), -8, 9), 'cflap')
    : '';
  const tail = g(spr(TAIL, 20, 11) + (o.joints ? spr(['A'], 24, 16) + spr(['A'], 24, 19) : ''), 'cwag');
  const cap = o.night ? spr(CAP, 6, -6) : '';
  const halo = o.halo ? g(spr(HALO, 7, -10), 'cglow') : '';
  return tail + wings + spr(CAT, 0, 0) + bodyParts(o) + face(mood) + botParts(o) + cap + halo;
}

/* --------------------------------------------------------------------- egg */
function eggGrid(progress) {
  const H = 22, W = 18, ox = 3, oy = 4;
  const rows = [];
  const half = (i) => {
    const y = ((i + 0.5) / H) * 2 - 1;
    const w = Math.round((W * Math.sqrt(1 - y * y) * (0.8 + 0.2 * (y + 1) / 2)) / 2) * 2;
    return Math.max(4, w);
  };
  const inside = (c, r) => r >= 0 && r < H && Math.abs(c - (W / 2 - 0.5)) <= half(r) / 2 - 0.5 + 0.001;
  const blob = (cx, cy, rx, ry, c, r) => ((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 <= 1;
  for (let r = 0; r < H; r++) {
    let line = '';
    for (let c = 0; c < W; c++) {
      if (!inside(c, r)) { line += '.'; continue; }
      const edge = !inside(c - 1, r) || !inside(c + 1, r) || !inside(c, r - 1) || !inside(c, r + 1);
      if (edge) { line += 'X'; continue; }
      let ch = 'C';
      if (blob(6, 9, 3.2, 4.2, c, r) || blob(13, 15, 3.4, 3.4, c, r) || blob(10, 5, 2.6, 2, c, r)) ch = 'K';
      else if (blob(9, 14, 2.2, 2.2, c, r) || blob(5, 15, 1.7, 1.7, c, r)) ch = 'O';
      else if (blob(14, 8, 1.8, 2.4, c, r)) ch = 'o';
      if (r === 12 || r === 13) ch = r === 12 ? 'B' : 'b';      // blue ribbon, like her collar
      line += ch;
    }
    rows.push(line);
  }
  // a crack appears once the egg is more than 60% of the way to hatching
  if (progress >= 0.6) {
    [[8, 5], [9, 6], [8, 7], [9, 8], [10, 9], [9, 10]].forEach(([c, r]) => {
      rows[r] = rows[r].slice(0, c) + 'X' + rows[r].slice(c + 1);
    });
  }
  return { rows, ox, oy };
}

function egg(mood, o) {
  const { rows, ox, oy } = eggGrid(o.progress || 0);
  const cap = o.night ? spr(CAP, 6, -1) : '';
  const cls = mood === 'ecstatic' || mood === 'happy' ? 'cegg' : '';
  return g(spr(rows, ox, oy) + cap, cls);
}

/* ---------------------------------------------------------------- hatchling */
function shellRows() {
  const W = 26, H = 5;
  const half = [13, 13, 13, 12, 10];
  const rows = [];
  for (let r = 0; r < H; r++) {
    let line = '';
    for (let c = 0; c < W; c++) {
      const d = Math.abs(c - (W / 2 - 0.5));
      const tooth = ((c % 4) < 2) ? 0 : 1;
      const within = d <= half[r] - 0.5 + 0.001;
      if (!within || r < tooth) { line += '.'; continue; }
      const edge = r === tooth || r === H - 1 || d > half[r] - 1.5;
      let ch = edge ? 'X' : 'C';
      if (!edge && ((c === 5 && r === 2) || (c === 20 && r === 3))) ch = 'K';
      if (!edge && c === 14 && r === 3) ch = 'O';
      line += ch;
    }
    rows.push(line);
  }
  return rows;
}

function hatchling(mood, o) {
  const dy = 8; // head sits lower so it peeks out of the shell
  const head = spr(CAT.slice(0, 15), 0, dy);
  const cap = o.night ? spr(CAP, 6, -6 + dy) : '';
  return head + face(mood, dy) + cap + spr(shellRows(), -1, 21);
}

/* --------------------------------------------------------------- public API */
const STAGE_TOP = { egg: 4, hatchling: 8, junior: -5, full: -5, legend: -10 };

/**
 * @returns {{svg:string, top:number}} svg in cell units; top = highest used row
 *          (negative numbers are above the 24x26 frame). Used to place the zzz.
 */
function luna(stage, mood, opts = {}) {
  const night = !!opts.night;
  let inner;
  if (stage === 'egg') inner = egg(mood, { night, progress: opts.progress });
  else if (stage === 'hatchling') inner = hatchling(mood, { night });
  else inner = cat(mood, { ...BOT[stage], night });
  const anim = mood === 'ecstatic' ? 'chop' : mood === 'happy' ? 'cbob' : mood === 'asleep' ? 'cbreath' : '';
  let top = STAGE_TOP[stage] ?? 0;
  if (night && top > -6) top = stage === 'egg' ? -1 : stage === 'hatchling' ? 2 : -6;
  return { svg: g(inner, anim), top };
}

/** Just Luna's face, for the player-card portrait (rows 0..15). */
function portrait(mood = 'happy') {
  return spr(CAT.slice(0, 16), 0, 0) + face(mood);
}

module.exports = { luna, portrait, PAL, spr };
