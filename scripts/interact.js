'use strict';
/**
 * interact.js - handle ONE visitor action (called by the workflow for a new issue).
 *
 * Inputs (environment variables, never shell-interpolated, so a hostile issue
 * title cannot run anything):
 *   LUNA_TITLE  the issue title, must be exactly luna:pet, luna:feed or luna:play
 *   LUNA_USER   the issue author's GitHub login
 *   LUNA_DATA   optional path override for the data file (tests)
 *
 * Effects: updates data/interactions.json and writes a reply for the issue to
 * $RUNNER_TEMP/luna-reply.md. The workflow then redraws Luna, commits, comments
 * with that reply and closes the issue.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const cfg = require('../config');
const I = require('../src/interact');

const file = path.resolve(process.env.LUNA_DATA || path.join(__dirname, '..', cfg.interaction.dataFile));
const replyFile = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'luna-reply.md');
const reply = (text) => fs.writeFileSync(replyFile, text + '\n');

if (!cfg.interaction.enabled) { reply('Visitor play is switched off right now.'); process.exit(0); }

const action = I.parseTitle(process.env.LUNA_TITLE);
const user = I.cleanUser(process.env.LUNA_USER);
if (!action) {
  reply(`Luna did not understand that. The buttons in the README fill in the right title for you: \`luna:pet\`, \`luna:feed\` or \`luna:play\`.`);
  console.log('Ignored: not a Luna command.');
  process.exit(0);
}

const data = I.load(file);
const res = I.apply(data, action, user, new Date(), cfg);
if (!res.ok) {
  reply(`Luna is still enjoying your last visit, @${user}. Come back in about ${res.minutesLeft} minute${res.minutesLeft === 1 ? '' : 's'}!`);
  console.log(`Cooldown for ${user}: ${res.minutesLeft} min left.`);
  process.exit(0);
}
I.save(file, data);
reply(I.fill(cfg.interaction.actions[action].comment, user));
console.log(`Recorded: ${user} -> ${action}. Totals: ${JSON.stringify(data.totals)}`);
