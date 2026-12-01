'use strict';
/** render-header.js - pixel "typewriter" header (header.svg): the name types in, a cursor blinks. */
const { svgOpen } = require('./theme');
const { Pix, sprite, textWidth } = require('./pixel');

const STAR = ['..A..', '.AAA.', 'AAAAA', '.AAA.', '.A.A.'];

function renderHeader(cfg) {
  const W = 800, H = 150;
  const px = new Pix();
  const name = cfg.profile.name;
  const sub = cfg.profile.headerSubtitle;
  const nameU = textWidth(name, 8) <= 700 ? 8 : 6;
  const subU = textWidth(sub, 3) <= 740 ? 3 : 2;
  const nameW = textWidth(name, nameU), x0 = (W - nameW) / 2;
  const chars = name.length;

  // dashed pixel underline
  let dash = '';
  for (let x = x0; x < x0 + nameW; x += 16) dash += `M${x} 92h8v8h-8z`;

  const css =
    `.title{animation:typek ${(chars * 0.14).toFixed(1)}s steps(${chars}) both}` +
    `.cur{opacity:0;animation:blinkk 1s steps(1) ${(chars * 0.14).toFixed(1)}s infinite}` +
    `.ul{animation:typek 1.2s steps(14) ${(chars * 0.14).toFixed(1)}s both}` +
    `.sub{animation:popk .8s steps(4) ${(chars * 0.14 + 0.3).toFixed(1)}s both}`;

  const alt = `${cfg.profile.name}. ${cfg.profile.headerSubtitle}.`;
  const star = (x, y, d) => `<g class="twk" style="animation-delay:${d}s"><g transform="translate(${x} ${y}) scale(4)">${sprite(STAR, { A: 'var(--accent2)' })}</g></g>`;
  const body =
    px.text(name, W / 2, 8, nameU, 'tx title', 'middle') +
    `<rect class="cur" x="${x0 + nameW + 8}" y="8" width="${nameU * 3}" height="${nameU * 7}" fill="var(--accent)"/>` +
    `<path class="ul" fill="var(--accent)" d="${dash}"/>` +
    `<g class="sub">${px.text(sub, W / 2, 114, subU, 'txm', 'middle')}</g>` +
    star(86, 30, 0) + star(702, 46, -0.9) + star(48, 90, -1.4) + star(740, 96, -0.4);
  return { svg: svgOpen(W, H, cfg.profile.name, alt, cfg, css) + px.defs() + body + `</svg>`, alt };
}

module.exports = { renderHeader };
