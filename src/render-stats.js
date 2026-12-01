'use strict';
/** render-stats.js - Luna's stats panel (stats.svg). */
const { plural } = require('./util');
const { svgOpen, panel } = require('./theme');
const { Pix, pixPanel, pixBar, textWidth } = require('./pixel');

const fitU = (s, maxW) => (textWidth(s, 3) <= maxW ? 3 : 2);

function renderStats(state, cfg) {
  const s = state, st = s.stage, px = new Pix();
  const hungerText = s.daysSince >= 999 ? 'No meal yet' : s.daysSince === 0 ? 'Fed today' : `${plural(s.daysSince, 'day')} since last meal`;
  const evoValue = st.next ? `${st.toNext} to ${st.next.name}` : 'Max evolution';
  const alt = `Stats. Level ${s.level}, ${s.xp} of ${s.xpPerLevel} XP. Evolution: ${st.name}, ${st.next ? `${st.toNext} contributions to ${st.next.name}` : 'max evolution'}. ` +
    `Hunger: ${hungerText}. Mood: ${s.mood.label}. Streak: ${plural(s.streak, 'day')}. Pull requests merged this year: ${s.mergedThisYear}. Stars: ${s.stars}.`;

  const row = (y, label, value, pct, color) =>
    px.text(label, 32, y, 2, 'tx') + px.text(value, 480, y, 2, 'txm', 'end') + pixBar(32, y + 26, 448, pct, color);
  const tile = (x, y, label, value) => {
    const u = fitU(value, 104);
    return pixPanel(x, y, 128, 84, { fill: 'var(--tile)', p: 4 }) +
      px.text(label, x + 14, y + 14, 2, 'txm') +
      px.text(value, x + 14, y + 42, u, 'tx');
  };

  const content = panel(0, 0, 800, 270) +
    px.text(`${cfg.petName}'s stats`, 32, 22, 3, 'txa') +
    row(66, `Level ${s.level}`, `XP ${s.xp} / ${s.xpPerLevel}`, s.xp / s.xpPerLevel, 'var(--barXp)') +
    row(122, `Evolution: ${st.name}`, evoValue, st.progress, 'var(--barEvo)') +
    row(178, 'Hunger', hungerText, s.hunger.pct, 'var(--barHunger)') +
    px.text(`${s.total} contributions in the last year`, 32, 232, 2, 'txm') +
    tile(504, 62, 'Mood', s.mood.label) + tile(640, 62, 'Streak', plural(s.streak, 'day')) +
    tile(504, 158, 'Merged', `${s.mergedThisYear} ${s.mergedThisYear === 1 ? 'PR' : 'PRs'}`) + tile(640, 158, 'Stars', String(s.stars));
  const svg = svgOpen(800, 270, `${cfg.petName}'s stats`, alt, cfg) + px.defs() + content + `</svg>`;
  return { svg, alt };
}

module.exports = { renderStats };
