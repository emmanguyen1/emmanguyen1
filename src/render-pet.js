'use strict';
/**
 * render-pet.js - the hero scene (pet.svg), in pixel art.
 *
 * Layers, back to front: stepped sky -> sun/moon + clouds -> GitHub stars ->
 * seasonal particles -> floor + rug -> Luna -> sparkles / zzz -> confetti ->
 * speech bubble -> name chip -> pixel frame.
 *
 * The scene grid is 8px per cell (100 x 45 cells). Particles use 4px cells.
 */
const { fmt, seededRng, wrap, truncate } = require('./util');
const { Pix, sprite, check, ellipse, mix, notched, pixPanel, textWidth, charsFit } = require('./pixel');
const { svgOpen } = require('./theme');
const { luna } = require('./art');
const { ICONS } = require('./icons');
const { fill } = require('./interact');

const W = 800, H = 360, U = 8;
const FLOOR_TOP = 272;
const PET_X0 = 144;      // left edge of the 24-cell sprite (centre = 240)
const PET_BOTTOM = 304;  // y of the sprite's bottom edge (feet)

/* Sky colours: [top, bottom] for each phase and season. Bands are blended between them. */
const SKY = {
  day: {
    spring: ['#ffe8dc', '#ffc9b8'], summer: ['#fff2cf', '#ffd07a'],
    autumn: ['#ffe3bf', '#f2a96c'], winter: ['#edf3f8', '#c3d9ec'],
  },
  night: {
    spring: ['#241f3d', '#4d3c59'], summer: ['#262548', '#5b4669'],
    autumn: ['#2a1f35', '#5a3b48'], winter: ['#1a2540', '#3f5270'],
  },
};
const FLOOR = { day: '#cf9a6c', night: '#5a4030' };
const RUG = { day: '#c9694a', night: '#a85a44' };
const SUN = { spring: '#ffd98a', summer: '#ffd04a', autumn: '#ffbf5c', winter: '#fff3cf' };

const SPRITES = {
  moon: check('moon', ['...CCC..', '..CC....', '.CC.....', '.CC.....', '.CC.....', '..CC....', '...CCC..']),
  cloud: check('cloud', ['...CCC......', '..CCCCC.CC..', '.CCCCCCCCCC.', 'CCCCCCCCCCCC', 'cccccccccccc']),
  star: check('star', ['..A..', '.AAA.', 'AAAAA', '.AAA.', '.A.A.']),
  spark: check('spark', ['.A.', 'AAA', '.A.']),
  z: check('z', ['ZZZZZ', '...Z.', '..Z..', '.Z...', 'ZZZZZ']),
};

const snap = (n, q) => Math.round(n / q) * q;
const spriteAt = (rows, pal, x, y, u, cls = '', style = '') =>
  `<g${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}><g transform="translate(${fmt(x)} ${fmt(y)}) scale(${u})">${sprite(rows, pal)}</g></g>`;

/* ------------------------------------------------------------------ backdrop */
function sky(phase, season) {
  const [a, b] = SKY[phase][season];
  const N = 8, bandH = 32;
  let out = '', dither = {};
  for (let i = 0; i < N; i++) {
    const col = mix(a, b, i / (N - 1));
    const y = i * bandH;
    const h = i === N - 1 ? FLOOR_TOP - y : bandH;
    out += `<rect y="${y}" width="${W}" height="${h}" fill="${col}"/>`;
    if (i > 0) { // one dithered row of the new colour at the top of each band
      for (let x = 0; x < W; x += 16) dither[col] = (dither[col] || '') + `M${x} ${y - U}h${U}v${U}h-${U}z`;
    }
  }
  return out + Object.entries(dither).map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
}

function sunOrMoon(state) {
  const cx = 13, cy = 8; // in cells
  if (state.phase === 'night') {
    return spriteAt(SPRITES.moon, { C: '#fff1dc' }, (cx - 4) * U, (cy - 3) * U, U);
  }
  const col = SUN[state.season];
  let s = ellipse(cx, cy, 4, 4, mix(col, '#ffffff', 0.55)).replace('<path ', '<path opacity=".45" ') + ellipse(cx, cy, 3, 3, col);
  if (state.season !== 'winter') {
    const far = state.season === 'summer' ? 6 : 5;
    const rays = [[0, -far], [0, far], [-far, 0], [far, 0], [4, -4], [-4, -4], [4, 4], [-4, 4]];
    s += rays.map(([dx, dy]) => `<rect x="${cx + dx}" y="${cy + dy}" width="1" height="1" fill="${col}"/>`).join('');
  }
  return `<g transform="scale(${U})">${s}</g>`;
}

function clouds() {
  const mk = (x, y, dur, delay) => `<g transform="translate(${x} ${y})"><g class="cloud" style="animation-duration:${dur}s;animation-delay:${delay}s">` +
    `<g transform="scale(${U})">${sprite(SPRITES.cloud, { C: '#ffffff', c: '#e4edf5' })}</g></g></g>`;
  return mk(400, 24, 34, 0) + mk(296, 96, 28, -9);
}

function githubStars(n, rng) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = snap(200 + rng() * 230, 4), y = snap(16 + rng() * 80, 4);
    out += spriteAt(SPRITES.star, { A: '#f2b84b' }, x, y, 4, 'twk', `animation-delay:${fmt(-rng() * 1.8)}s`);
  }
  return out;
}

function particles(season, rng) {
  let out = '';
  for (let i = 0; i < 18; i++) {
    const x = snap(8 + rng() * 780, 4), dx = snap((rng() - 0.5) * 80, 4);
    const dur = fmt(9 + rng() * 8), delay = fmt(-rng() * 14);
    const style = `--dx:${dx}px;animation-duration:${dur}s;animation-delay:${delay}s`;
    let shape, cls = 'fallp';
    if (season === 'spring') shape = `<rect width="8" height="4" fill="#f4a6b8"/><rect x="4" y="4" width="4" height="4" fill="#e987a0"/>`;
    else if (season === 'summer') { cls = 'risep'; shape = `<rect width="4" height="4" fill="#ffe08a"/>`; }
    else if (season === 'autumn') {
      const c = ['#d9822b', '#b5502f', '#e8a04a'][i % 3];
      shape = `<rect width="8" height="8" fill="${c}"/><rect x="0" y="0" width="4" height="4" fill="${mix(c, '#000000', 0.25)}"/>`;
    } else shape = `<rect width="${i % 3 === 0 ? 8 : 4}" height="${i % 3 === 0 ? 8 : 4}" fill="#ffffff"/>`;
    out += `<g transform="translate(${x} 0)"><g class="${cls}" style="${style}">${shape}</g></g>`;
  }
  return out;
}

function confetti(rng) {
  const cols = ['#c9694a', '#f2b84b', '#fff1dc', '#7db8e8', '#e59aa0', '#a9d18e'];
  let out = '';
  for (let i = 0; i < 28; i++) {
    const x = snap(70 + rng() * 340, 4), dx = snap((rng() - 0.5) * 60, 4);
    const dur = fmt(4 + rng() * 3), delay = fmt(-rng() * 6);
    const w = i % 2 ? 8 : 4, h = i % 2 ? 4 : 8;
    out += `<g transform="translate(${x} 0)"><g class="fallp" style="--dx:${dx}px;animation-duration:${dur}s;animation-delay:${delay}s">` +
      `<rect width="${w}" height="${h}" fill="${cols[i % cols.length]}"/></g></g>`;
  }
  return out;
}

function floor(phase) {
  const f = FLOOR[phase], dark = mix(f, '#000000', 0.2), light = mix(f, '#ffffff', 0.25);
  let seams = '';
  for (let r = 0; r < 4; r++) { // plank rows with staggered seams
    const y = FLOOR_TOP + 16 + r * 24;
    seams += `<rect y="${y}" width="${W}" height="4" fill="${dark}"/>`;
    for (let x = (r % 2) * 72 + 24; x < W; x += 144) seams += `<rect x="${x}" y="${y - 20}" width="4" height="20" fill="${dark}"/>`;
  }
  const cx = PET_X0 / U + 12, cy = PET_BOTTOM / U - 1; // rug centre in cells
  const rug = ellipse(cx, cy, 17, 3, RUG[phase]) + ellipse(cx, cy, 15, 2, '#f1d3a8') + ellipse(cx, cy, 13, 1, RUG[phase]);
  return `<rect y="${FLOOR_TOP}" width="${W}" height="${H - FLOOR_TOP}" fill="${f}"/>` +
    `<rect y="${FLOOR_TOP}" width="${W}" height="8" fill="${light}"/>${seams}<g transform="scale(${U})">${rug}</g>`;
}

/* ------------------------------------------------------------- speech bubble */
function bubble(cfg, px, lines) {
  const N = lines.length, per = cfg.speechSecondsPerLine;
  const u = 3, x0 = 448, y0 = 36, bw = 336;
  const maxChars = charsFit(bw - 48, u);
  const wrapped = lines.map((l) => wrap(String(l), maxChars));
  const rows = Math.min(6, Math.max(...wrapped.map((w) => w.length)));
  const bh = rows * 30 + 44;

  const texts = wrapped.map((ls, i) => {
    const top = y0 + (bh - (ls.length * 30 - 9)) / 2;
    const body = ls.map((l, k) => px.text(l, x0 + 24, top + k * 30, u, 'txb')).join('');
    const chars = Math.max(...ls.map((l) => l.length));
    const style = N > 1 ? ` style="--n:${chars};animation-delay:${fmt(i * per)}s"` : '';
    return `<g class="say${i === 0 ? ' first' : ''}"${style}>${body}</g>`;
  }).join('');

  const w = 100 / N, typeEnd = fmt(Math.min(w * 0.28, 9));
  const css = N > 1
    ? `@keyframes say{0%{opacity:1;clip-path:inset(-4px 100% -4px 0)}${typeEnd}%{opacity:1;clip-path:inset(-4px -2px -4px 0)}${fmt(w - 0.4)}%{opacity:1;clip-path:inset(-4px -2px -4px 0)}${fmt(w)}%{opacity:0}100%{opacity:0}}` +
      `.say{opacity:0;animation:say ${fmt(N * per)}s infinite;animation-fill-mode:backwards;animation-timing-function:steps(var(--n,16))}`
    : `.say{opacity:1}`;
  const tail = 3, ty = y0 + Math.min(bh - 48, 100);
  let tb = '', tf = '';
  for (let i = 0; i < tail; i++) { // staircase tail pointing down-left toward Luna
    const w2 = U * (tail - i), x = x0 - w2 + 4, y = ty + i * U;
    tb += `<rect x="${x - 4}" y="${y - 4}" width="${w2 + 8}" height="${U + 8}" fill="var(--border)"/>`;
    tf += `<rect x="${x}" y="${y}" width="${w2 + 8}" height="${U}" fill="var(--bubble)"/>`;
  }
  const svg = pixPanel(x0, y0, bw, bh, { fill: 'var(--bubble)' }) + tb + tf + texts;
  return { svg, css: css + `.say.first{opacity:1}.txb{fill:var(--ink)}` };
}


/** Pixel effects for the latest visitor action: hearts, a fish treat, or a bouncing yarn ball. */
function reactionFx(react, headY, rng) {
  if (!react) return '';
  const ic = ICONS[{ pet: 'heart', feed: 'fish', play: 'yarn' }[react.action]];
  if (react.action === 'pet') {
    return [168, 204, 240, 276, 312].map((x, i) =>
      spriteAt(ic.rows, ic.pal, x + (i % 2) * 8, headY + 8 + (i % 3) * 14, 4, 'heartz', `animation-delay:${fmt(i * 0.55)}s`)).join('');
  }
  if (react.action === 'feed') {
    return spriteAt(ic.rows, ic.pal, 376, 262, 5, 'bobp') +
      spriteAt(SPRITES.spark, { A: '#f2b84b' }, 440, 258, 4, 'twk') + spriteAt(SPRITES.spark, { A: '#ffffff' }, 368, 250, 4, 'twk', 'animation-delay:-.7s');
  }
  const thread = [[110, 292], [118, 298], [126, 292]].map(([x, y]) => `<rect x="${x}" y="${y}" width="8" height="4" fill="#d9647a"/>`).join('');
  return spriteAt(ic.rows, ic.pal, 64, 262, 5, 'hopp') + thread;
}

/* --------------------------------------------------------------------- scene */
function renderPet(state, cfg) {
  const rng = seededRng(cfg.username + ':scene');
  const px = new Pix();
  const { phase, season, stage } = state;
  const mood = state.mood.key;
  const art = luna(stage.key, mood, { night: phase === 'night', progress: stage.progress });
  // a recent visitor action becomes the first thing Luna says
  const react = state.reaction;
  const act = react && cfg.interaction.actions[react.action];
  const lines = act ? [fill(act.say, react.user), ...cfg.speech] : cfg.speech;
  const b = bubble(cfg, px, lines);

  // sleepy z's float up from the top of Luna's head
  const zFill = phase === 'night' ? '#f3e7c8' : '#6b4f8a';
  const headY = PET_BOTTOM - 26 * U + art.top * U;
  const zzz = mood === 'asleep'
    ? [[322, 44, 4], [342, 12, 5], [362, -26, 6]].map(([dx, dy, s], i) =>
        spriteAt(SPRITES.z, { Z: zFill }, dx, headY + dy, s, 'zz', `animation-delay:${fmt(i * 0.8)}s`)).join('') : '';
  const sparks = mood === 'ecstatic'
    ? [[160, 150], [340, 132], [128, 250], [352, 246], [236, 56]].map(([x, y], i) =>
        spriteAt(SPRITES.spark, { A: i % 2 ? '#ffffff' : '#f2b84b' }, x, y, 4, 'twk', `animation-delay:${fmt(i * -0.4)}s`)).join('') : '';

  const chipText = `${cfg.petName} the ${stage.name} | Mood: ${state.mood.label}`;
  const cw = textWidth(chipText, 2) + 32;
  const chipX = W - 24 - cw;

  const frame = notched(2, 2, W - 4, H - 4, 8);
  const parts = [
    `<clipPath id="scene"><path d="${notched(0, 0, W, H, 8)}"/></clipPath>`,
    `<g clip-path="url(#scene)">`,
    sky(phase, season), sunOrMoon(state), phase === 'day' ? clouds() : '',
    githubStars(state.sceneStars, rng), particles(season, rng),
    floor(phase),
    `<g transform="translate(${PET_X0} ${PET_BOTTOM - 26 * U}) scale(${U})">${art.svg}</g>`,
    sparks, zzz, reactionFx(react, headY, rng),
    state.confetti ? confetti(rng) : '',
    b.svg,
    pixPanel(chipX, 308, cw, 36, { fill: 'var(--chip)' }) + px.text(chipText, chipX + 16, 317, 2, 'tx'),
    `</g>`,
    `<path d="${frame}" fill="none" stroke="var(--border)" stroke-width="4"/>`,
  ];

  const alt = `${cfg.petName}, a tortoiseshell pet cat bot at the ${stage.name} stage, feels ${mood} (${state.daysSince === 0 ? 'contributed today' : state.daysSince >= 999 ? 'no recent contributions' : `last contribution ${state.daysSince} day${state.daysSince === 1 ? '' : 's'} ago`}). ` +
    `It is ${phase === 'night' ? 'night' : 'daytime'} in ${season}${state.confetti ? ', and confetti is falling for a recently merged pull request' : ''}. ` +
    `${react ? `A visitor, ${react.user}, just ${cfg.interaction.actions[react.action].verb} ${cfg.petName}${state.woken ? ' and woke her up' : ''}. ` : ''}A speech bubble introduces ${cfg.profile.name}. Drawn as pixel art.`;
  const svg = svgOpen(W, H, `${cfg.petName} the ${stage.name}`, alt, cfg, b.css) + px.defs() + parts.join('') + `</svg>`;
  return { svg, alt };
}

module.exports = { renderPet };
