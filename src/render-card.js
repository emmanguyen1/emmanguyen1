'use strict';
/** render-card.js - the player card (card.svg). */
const { wrap } = require('./util');
const { svgOpen, panel } = require('./theme');
const { Pix, pixPanel, charsFit } = require('./pixel');
const { portrait } = require('./art');

function renderCard(cfg) {
  const p = cfg.profile, px = new Pix();
  const rows = [
    ['Name', p.name], ['Class', p.className], ['Passion', p.passion],
    ['Currently Building', p.building], ['Favorite Quest', p.favoriteQuest],
  ].map(([k, v]) => ({ k, lines: wrap(String(v), charsFit(584, 2)) }));

  let y = 76;
  const body = rows.map((r) => {
    let out = px.text(r.k, 196, y, 2, 'txa');
    out += r.lines.map((l, i) => px.text(l, 196, y + 24 + i * 22, 2, 'tx')).join('');
    y += 24 + r.lines.length * 22 + 10;
    return out;
  }).join('');
  const H = Math.max(y + 8, 232);

  const alt = `Player card. ${rows.map((r) => `${r.k}: ${r.lines.join(' ')}`).join('. ')}.`;
  const content = panel(0, 0, 800, H) +
    px.text('Player card', 32, 22, 3, 'txa') +
    pixPanel(32, 68, 136, 116, { fill: 'var(--tile)', p: 4 }) +
    `<g transform="translate(${32 + (136 - 96) / 2} 88) scale(4)">${portrait('happy')}</g>` +
    px.text(cfg.petName, 100, 196, 2, 'txa', 'middle') +
    body;
  // build content first so px knows every glyph before its <defs> is written
  const svg = svgOpen(800, H, 'Player card', alt, cfg) + px.defs() + content + `</svg>`;
  return { svg, alt };
}

module.exports = { renderCard };
