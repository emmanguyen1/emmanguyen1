'use strict';
/** icons.js - tiny pixel icons shared by the scene, buttons and the visitor-love panel. */
const { check } = require('./pixel');

const ICONS = {
  heart: {
    rows: check('heart', ['.RR.RR.', 'RrRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...']),
    pal: { R: '#e0556b', r: '#f9a3b3' },
  },
  fish: {
    rows: check('fish', ['...BBB....', '.BBBBBBB.B', 'BBeBBBBBBB', '.BBBBBBB.B', '...BBB....']),
    pal: { B: '#7db8e8', e: '#120d0d' },
  },
  yarn: {
    rows: check('yarn', ['..RRR..', '.RrRRR.', 'RRRrRRR', 'RrRRRrR', 'RRRrRRR', '.RRRrR.', '..RRR..']),
    pal: { R: '#d9647a', r: '#f5aab9' },
  },
};

module.exports = { ICONS };
