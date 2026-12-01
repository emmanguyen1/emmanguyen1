'use strict';
/** render-panels.js - language bar (eaten.svg), quest log (quests.svg), inventory buttons. */
const { fmt, truncate, wrap, plural } = require('./util');
const { svgOpen, panel } = require('./theme');
const { Pix, sprite, pixPanel, textWidth, charsFit } = require('./pixel');
const { ICONS } = require('./icons');
const { ago, fill } = require('./interact');

const up = (s) => String(s); // text keeps its natural case (the font has lowercase)

/* ------------------------------------------------------- What Luna has eaten */
/** Share out `n` cells between values using the largest-remainder method. */
function allocate(values, n) {
  const total = values.reduce((a, b) => a + b, 0);
  const raw = values.map((v) => (v / total) * n);
  const out = raw.map(Math.floor);
  let left = n - out.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) out[i]++; });
  return out;
}

function renderEaten(data, cfg) {
  const px = new Pix();
  let langs = data.languages.slice(0, cfg.maxLanguages);
  const rest = data.languages.slice(cfg.maxLanguages).reduce((a, l) => a + l.size, 0);
  if (rest > 0) langs = [...langs, { name: 'Other', color: '#b9a48f', size: rest }];
  const total = langs.reduce((a, l) => a + l.size, 0);
  const title = px.text(`What ${cfg.petName} has eaten`, 32, 22, 3, 'txa');

  if (!total) {
    const alt = `${cfg.petName} has not eaten any code yet.`;
    const content = panel(0, 0, 800, 120) + title + px.text('No languages found yet', 32, 76, 2, 'txm');
    return { alt, svg: svgOpen(800, 120, 'Languages', alt, cfg) + px.defs() + content + `</svg>` };
  }

  const cellsN = 90, cw = 8;
  const alloc = allocate(langs.map((l) => l.size), cellsN);
  let x = 32 + 8, cells = '';
  langs.forEach((l, i) => { if (alloc[i]) cells += `<rect x="${x}" y="72" width="${alloc[i] * cw}" height="24" fill="${l.color}"/>`; x += alloc[i] * cw; });
  const bar = `<rect x="32" y="64" width="${cellsN * cw + 16}" height="40" fill="var(--border)"/>` + cells;

  const legend = langs.map((l, i) => {
    const cx = 32 + (i % 3) * 250, cy = 124 + Math.floor(i / 3) * 30;
    const pct = Math.round((l.size / total) * 100);
    const label = `${truncate(up(l.name), 13)} ${pct < 1 ? '<1' : pct}%`;
    return `<rect x="${cx}" y="${cy}" width="14" height="14" fill="${l.color}"/><rect x="${cx}" y="${cy}" width="14" height="14" fill="none" stroke="var(--border)" stroke-width="2"/>` +
      px.text(label, cx + 24, cy - 2, 2, 'tx');
  }).join('');
  const H = 124 + Math.ceil(langs.length / 3) * 30 + 14;
  const alt = `Languages Luna has eaten: ${langs.map((l) => `${l.name} ${Math.round((l.size / total) * 100)}%`).join(', ')}.`;
  const content = panel(0, 0, 800, H) + title + bar + legend;
  return { alt, svg: svgOpen(800, H, 'Languages', alt, cfg) + px.defs() + content + `</svg>` };
}

/* ----------------------------------------------------------------- Quest log */
function questStatus(repo, cfg, nowMs) {
  if (repo.isArchived) return { label: 'Completed', fill: '#a9d18e' };
  const days = (nowMs - Date.parse(repo.pushedAt)) / 864e5;
  if (days <= cfg.questStatus.activeDays) return { label: 'In progress', fill: '#f2b84b' };
  if (days <= cfg.questStatus.restingDays) return { label: 'Resting', fill: '#9cc3e6' };
  return { label: 'Completed', fill: '#a9d18e' };
}

const SCROLL = ['.XXXXXXX.', 'XWWWWWWWX', 'XWXXXXXWX', 'XWWWWWWWX', 'XWXXXXXWX', 'XWWWWWWWX', 'XWXXXWWWX', 'XWWWWWWWX', '.XXXXXXX.'];

/** Pill with dark text. Returns its width so pills can be lined up from the right. */
function pill(px, xRight, y, label, fill) {
  const w = textWidth(label, 2) + 24;
  return { w, svg: pixPanel(xRight - w, y, w, 32, { fill, border: '#2a1d16', shade: fill, p: 4 }) + px.text(label, xRight - w + 12, y + 7, 2, 'txd') };
}

function renderQuests(data, cfg, now) {
  const px = new Pix();
  const repos = data.pinned.slice(0, 4);
  const title = px.text('Quest log', 32, 22, 3, 'txa');
  if (!repos.length) {
    const alt = 'Quest log is empty.';
    const content = panel(0, 0, 800, 120) + title + px.text('Pin a few repositories to fill the quest log', 32, 76, 2, 'txm');
    return { alt, links: [], svg: svgOpen(800, 120, 'Quest log', alt, cfg) + px.defs() + content + `</svg>` };
  }
  const rowH = 76, top0 = 68;
  const H = top0 + repos.length * rowH + 8;
  const rows = repos.map((r, i) => {
    const y = top0 + i * rowH;
    const st = questStatus(r, cfg, now.getTime());
    const party = r.owner.toLowerCase() !== cfg.username.toLowerCase();
    const p1 = pill(px, 764, y + 8, st.label, st.fill);
    const p2 = party ? pill(px, 764 - p1.w - 8, y + 8, 'Party quest', '#f3b5a3') : null;
    const pillsLeft = 764 - p1.w - (p2 ? p2.w + 8 : 0);
    const name = truncate(up(r.name), Math.floor((pillsLeft - 100 - 12) / 18));
    const blurb = truncate(up(r.description || cfg.questBlurbs[r.name.toLowerCase()] || 'A quest with no description yet'), 42);
    const lang = r.language
      ? px.text(truncate(up(r.language), 12), 764, y + 42, 2, 'txm', 'end') +
        `<rect x="${764 - textWidth(truncate(up(r.language), 12), 2) - 22}" y="${y + 42}" width="14" height="14" fill="${r.languageColor || '#b08968'}" stroke="var(--border)" stroke-width="2"/>`
      : '';
    return pixPanel(16, y, 768, 68, { fill: 'var(--tile)', p: 4 }) +
      `<g transform="translate(38 ${y + 16}) scale(4)">${sprite(SCROLL, { X: 'var(--accent)', W: 'var(--panel)' })}</g>` +
      px.text(name, 100, y + 10, 3, 'tx') + px.text(blurb, 100, y + 42, 2, 'txm') + p1.svg + (p2 ? p2.svg : '') + lang;
  }).join('');
  const alt = `Quest log: ${repos.map((r) => `${r.name}, ${questStatus(r, cfg, now.getTime()).label}`).join('; ')}.`;
  const content = panel(0, 0, 800, H) + title + rows;
  return { alt, links: repos.map((r) => ({ name: r.name, url: r.url })), svg: svgOpen(800, H, 'Quest log', alt, cfg) + px.defs() + content + `</svg>` };
}

/* ----------------------------------------------------------- Inventory buttons */
/** A pixel button. `link` = { label, glyph } for text badges or { label, icon } for pixel icons. */
function renderButton(link, cfg) {
  const px = new Pix();
  const W = Math.max(184, 54 + textWidth(link.label, 2) + 24), H = 56;
  const alt = `${link.label} button`;
  let badge;
  if (link.icon) {
    const ic = ICONS[link.icon], cols = ic.rows[0].length, rows = ic.rows.length, k = 3;
    badge = `<rect x="14" y="14" width="28" height="28" fill="var(--tile)"/><rect x="14" y="14" width="28" height="28" fill="none" stroke="var(--border)" stroke-width="2"/>` +
      `<g transform="translate(${14 + (28 - cols * k) / 2} ${14 + (28 - rows * k) / 2}) scale(${k})">${sprite(ic.rows, ic.pal)}</g>`;
  } else {
    badge = `<rect x="14" y="14" width="28" height="28" fill="var(--accent)"/><rect x="14" y="14" width="28" height="28" fill="none" stroke="var(--border)" stroke-width="2"/>` +
      px.text(link.glyph, 28, 19, 2, 'txl', 'middle');
  }
  const content = pixPanel(0, 0, W, H, { fill: 'var(--btn)', p: 4 }) + badge + px.text(link.label, 54, 19, 2, 'tx');
  return { alt, svg: svgOpen(W, H, link.label, alt, cfg) + px.defs() + content + `</svg>` };
}

/* --------------------------------------------------------------- Visitor love */
function renderLove(inter, cfg, now) {
  const px = new Pix(), A = cfg.interaction.actions;
  const t = inter.totals;
  const tiles = [['pet', 'Pets'], ['feed', 'Treats'], ['play', 'Plays']].map(([k, label], i) => {
    const x = 32 + i * 176, ic = ICONS[A[k].icon];
    return pixPanel(x, 66, 160, 72, { fill: 'var(--tile)', p: 4 }) +
      `<g transform="translate(${x + 16} ${66 + 24}) scale(4)">${sprite(ic.rows, ic.pal)}</g>` +
      px.text(label, x + 56, 66 + 14, 2, 'txm') + px.text(String(t[k]), x + 56, 66 + 38, 3, 'tx');
  }).join('');

  let right, lastText;
  if (inter.last) {
    lastText = `${inter.last.user === 'a visitor' ? 'A visitor' : '@' + inter.last.user} ${A[inter.last.action].verb} ${cfg.petName} ${ago(inter.last.at, now)}`;
    const lines = wrap(lastText, charsFit(210, 2));
    right = px.text('Last visit', 568, 70, 2, 'txa') + lines.slice(0, 4).map((l, i) => px.text(l, 568, 94 + i * 22, 2, 'tx')).join('');
  } else {
    lastText = 'No visits yet';
    right = px.text('Last visit', 568, 70, 2, 'txa') + wrap(`No visits yet. Be the first to say hi to ${cfg.petName}!`, charsFit(210, 2)).map((l, i) => px.text(l, 568, 94 + i * 22, 2, 'tx')).join('');
  }
  const alt = `Visitor love: ${plural(t.pet, 'pet')}, ${plural(t.feed, 'treat')}, ${plural(t.play, 'play session')}. ${lastText}.`;
  const content = panel(0, 0, 800, 160) + px.text('Visitor love', 32, 22, 3, 'txa') + tiles + right;
  return { alt, lastText, svg: svgOpen(800, 160, 'Visitor love', alt, cfg) + px.defs() + content + `</svg>` };
}

module.exports = { renderEaten, renderQuests, renderButton, renderLove };
