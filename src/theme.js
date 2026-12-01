'use strict';
/**
 * theme.js - shared <svg> wrapper, colours (light + dark) and keyframes.
 *
 * Dark mode uses a prefers-color-scheme media query INSIDE each SVG. When an SVG
 * is shown through <img>, that query follows the viewer's operating-system theme.
 *
 * All animation is pure CSS and uses steps() timing so movement happens in whole
 * pixels, like a sprite on an old console.
 */
const { esc } = require('./util');
const { pixPanel } = require('./pixel');

const vars = (p) => Object.entries(p).map(([k, v]) => `--${k}:${v};`).join('');

function baseCss(cfg) {
  return (
    `:root{${vars(cfg.palette.light)}}` +
    `@media (prefers-color-scheme:dark){:root{${vars(cfg.palette.dark)}}}` +
    // text colour classes used by the bitmap font
    `.tx{fill:var(--ink)}.txm{fill:var(--muted)}.txa{fill:var(--accent)}.txd{fill:#2a1d16}.txl{fill:#fff6ea}` +
    `@media (prefers-reduced-motion:reduce){*{animation:none!important}.heartz,.zz{opacity:1!important}}`
  );
}

/* Sprite animations are written in CELL units (the sprite is inside scale(u)).
   Scene animations (clouds, particles...) are written in pixels. */
const KEYFRAMES = `
@keyframes cbob{0%,49%{transform:translateY(0)}50%,100%{transform:translateY(-1px)}}
@keyframes chop{0%{transform:translateY(0)}20%{transform:translateY(-2px)}40%{transform:translateY(-3px)}60%{transform:translateY(-2px)}80%{transform:translateY(0)}100%{transform:translateY(0)}}
@keyframes cbreath{0%,49%{transform:translateY(0)}50%,100%{transform:translateY(.5px)}}
@keyframes cwag{0%,44%{transform:translateX(0)}45%,89%{transform:translateX(1px)}90%,100%{transform:translateX(0)}}
@keyframes cflap{0%,49%{transform:translateY(0)}50%,100%{transform:translateY(-1px)}}
@keyframes cblink{0%,91%,100%{transform:scaleY(1)}92%,95%{transform:scaleY(.05)}}
@keyframes cglowk{0%,49%{opacity:1}50%,100%{opacity:.45}}
@keyframes cegg{0%{transform:translateX(0)}25%{transform:translateX(-1px)}50%{transform:translateX(0)}75%{transform:translateX(1px)}100%{transform:translateX(0)}}
@keyframes zzzk{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(16px,-32px)}}
@keyframes twk{0%,49%{opacity:1}50%,100%{opacity:.3}}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(48px)}}
@keyframes fallk{from{transform:translate(0,-24px)}to{transform:translate(var(--dx),380px)}}
@keyframes risek{from{transform:translate(0,380px)}to{transform:translate(var(--dx),-24px)}}
@keyframes growk{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes typek{from{clip-path:inset(-4px 100% -4px 0)}to{clip-path:inset(-4px -2px -4px 0)}}
@keyframes heartk{0%{opacity:0;transform:translateY(8px)}15%{opacity:1}100%{opacity:0;transform:translateY(-48px)}}
@keyframes bobpk{0%,49%{transform:translateY(0)}50%,100%{transform:translateY(-6px)}}
@keyframes hoppk{0%,100%{transform:translateY(0)}25%{transform:translateY(-20px)}50%{transform:translateY(-30px)}75%{transform:translateY(-16px)}}
@keyframes blinkk{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes popk{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
.cbob{animation:cbob 1.6s steps(1) infinite}
.chop{animation:chop .9s steps(1) infinite}
.cbreath{animation:cbreath 2.8s steps(1) infinite}
.cwag{animation:cwag 2.4s steps(1) infinite}
.cflap{animation:cflap 1.2s steps(1) infinite}
.cblink{transform-box:fill-box;transform-origin:50% 50%;animation:cblink 4.8s steps(1) infinite}
.cglow{animation:cglowk 1.6s steps(1) infinite}
.cegg{animation:cegg 1.6s steps(1) infinite}
.zz{opacity:0;animation:zzzk 3.2s steps(8) infinite}
.twk{animation:twk 1.8s steps(1) infinite}
.cloud{animation:drift 30s steps(12) infinite alternate}
.fallp{animation:fallk linear infinite;animation-timing-function:steps(48)}
.risep{animation:risek linear infinite;animation-timing-function:steps(48)}
.fillbar{transform-box:fill-box;transform-origin:0% 50%;animation:growk 1.2s steps(16) both}
.blk{animation:blinkk 1s steps(1) infinite}
.heartz{opacity:0;animation:heartk 3s steps(10) infinite}
.bobp{animation:bobpk 1.2s steps(1) infinite}
.hopp{animation:hoppk 1s steps(1) infinite}
`;

/** Open an <svg> with accessible title + description. Close it yourself. */
function svgOpen(w, h, title, desc, cfg, extraCss = '') {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" role="img" aria-labelledby="t d">` +
    `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>` +
    `<style>${baseCss(cfg)}${KEYFRAMES}${extraCss}</style>`
  );
}

/** Full-size panel that supplies its own background so text reads on any README theme. */
const panel = (x, y, w, h) => pixPanel(x, y, w, h);

module.exports = { svgOpen, panel, baseCss, KEYFRAMES };
