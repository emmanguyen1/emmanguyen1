'use strict';
/**
 * generate.js - fetch GitHub activity, compute Luna's state, write SVGs + README.
 *
 *   node scripts/generate.js                 real run (needs GITHUB_TOKEN)
 *   node scripts/generate.js --mock          offline preview, writes to ./preview
 *
 * Mock options (all optional):
 *   --daysSince=0  --total=312  --merged7=1  --mergedConf=1  --stars=3
 *   --hour=23 (ET hour)  --month=10  --out=dir
 *   --react=pet|feed|play  --reactUser=octocat  --reactAgoMin=20   (fake visitor)
 *
 * Output is deterministic: no timestamps, and all "randomness" is seeded by the
 * username. Files change only when activity (or day/night/season) changes.
 */
const fs = require('fs');
const path = require('path');
const cfg = require('../config');
const { fetchActivity } = require('../src/github');
const { computeState } = require('../src/state');
const { renderPet } = require('../src/render-pet');
const { renderHeader } = require('../src/render-header');
const { renderCard } = require('../src/render-card');
const { renderStats } = require('../src/render-stats');
const { renderEaten, renderQuests, renderButton, renderLove } = require('../src/render-panels');
const interact = require('../src/interact');
const { seededRng, addDays, zonedParts, plural, esc } = require('../src/util');

const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, v] = a.replace(/^--/, '').split('='); return [k, v === undefined ? true : v];
}));

/** Build fake activity so the art can be previewed offline. */
function mockData(now) {
  const num = (k, d) => (args[k] !== undefined ? Number(args[k]) : d);
  const daysSince = num('daysSince', 1), total = num('total', 312);
  const today = zonedParts(now, cfg.timezone).dateStr;
  const rng = seededRng('mock');
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const date = addDays(today, -i);
    days.push({ date, count: i < daysSince ? 0 : rng() < 0.4 ? 0 : 1 + Math.floor(rng() * 6) });
  }
  if (days[364 - daysSince] && days[364 - daysSince].count === 0) days[364 - daysSince].count = 1; // ensure the last active day
  const live = days.filter((d) => d.count > 0);
  if (live.length) {
    live[live.length - 1].count = Math.max(live[live.length - 1].count, 1);
    let sum = days.reduce((a, d) => a + d.count, 0);
    while (sum < total && live.length) { live[Math.floor(rng() * live.length)].count++; sum++; }
    while (sum > total && live.length > 1) {
      const k = Math.floor(rng() * (live.length - 1)); // never touch the most recent active day
      const d = live[k];
      if (d.count > 1) { d.count--; sum--; } else { sum--; d.count = 0; live.splice(k, 1); }
    }
  }
  return {
    days, totalContributions: days.reduce((a, d) => a + d.count, 0), stars: num('stars', 2),
    mergedThisYear: 7, mergedRecentWeek: num('merged7', 1), mergedRecentConfetti: num('mergedConf', 0),
    languages: [
      { name: 'Python', color: '#3572A5', size: 52000 }, { name: 'JavaScript', color: '#f1e05a', size: 24000 },
      { name: 'HTML', color: '#e34c26', size: 15000 }, { name: 'CSS', color: '#563d7c', size: 6000 },
    ],
    pinned: [
      { name: 'watt2do', owner: cfg.username, description: null, pushedAt: new Date(now - 3 * 864e5).toISOString(), isArchived: false, url: 'https://github.com/emmanguyen1/watt2do', language: 'HTML', languageColor: '#e34c26' },
      { name: 'workBee', owner: cfg.username, description: 'workBee: current technical internships, jobs, and research across Health IT, Aerospace, FinTech, and more.', pushedAt: new Date(now - 40 * 864e5).toISOString(), isArchived: false, url: 'https://github.com/emmanguyen1/workBee', language: 'Python', languageColor: '#3572A5' },
      { name: 'Shaadiest', owner: 'AlexanderGiannak', description: null, pushedAt: new Date(now - 300 * 864e5).toISOString(), isArchived: false, url: 'https://github.com/AlexanderGiannak/Shaadiest', language: 'JavaScript', languageColor: '#f1e05a' },
      { name: 'tpa-ascend-search', owner: 'aineshkumar7official', description: 'Streamlit app tracking cheap nonstop flights from Tampa International.', pushedAt: new Date(now - 100 * 864e5).toISOString(), isArchived: false, url: 'https://github.com/aineshkumar7official/tpa-ascend-search', language: 'Python', languageColor: '#3572A5' },
    ],
  };
}

/** Fake visitor history for previews. */
function mockInteractions(now) {
  const ago = (min) => new Date(now - min * 60000).toISOString();
  const recent = [
    { user: 'octocat', action: 'feed', at: ago(60 * 30) },
    { user: 'hubot', action: 'pet', at: ago(60 * 52) },
  ];
  if (args.react) recent.unshift({ user: args.reactUser || 'octocat', action: args.react, at: ago(Number(args.reactAgoMin || 5)) });
  return { totals: { pet: 12, feed: 5, play: 3 }, last: recent[0], recent };
}

function ruleText(cfg) {
  const m = cfg.mood;
  return [
    `- **Ecstatic**: I contributed today and a pull request was merged in the last ${m.ecstaticMergedWithinDays} days. Luna hops and sparkles.`,
    `- **Happy**: my last contribution was within ${plural(m.happyWithinDays, 'day')}. Luna bobs along with open eyes.`,
    `- **Chill**: it has been quiet for 3 to ${m.chillWithinDays} days. Luna is half-lidded and relaxed.`,
    `- **Asleep**: ${m.chillWithinDays + 1} or more quiet days. Luna naps with floating zzz.`,
  ].join('\n');
}
function stageTable(cfg) {
  const rows = cfg.stages.map((s, i) => {
    const nxt = cfg.stages[i + 1];
    return `| ${s.name} | ${nxt ? `${s.min} to ${nxt.min - 1}` : `${s.min}+`} |`;
  });
  return ['| Stage | Contributions in the last year |', '| --- | --- |', ...rows].join('\n');
}

(async () => {
  const now = new Date();
  const mock = !!args.mock;
  const outDir = path.resolve(__dirname, '..', args.out || (mock ? 'preview' : '.'));
  const assets = path.join(outDir, 'assets');
  fs.mkdirSync(assets, { recursive: true });

  const data = mock ? mockData(now) : await fetchActivity(cfg, now);
  data.interactions = mock ? mockInteractions(now) : interact.load(path.resolve(process.env.LUNA_DATA || path.join(__dirname, '..', cfg.interaction.dataFile)));
  const state = computeState(data, cfg, now, { hour: args.hour !== undefined ? +args.hour : undefined, month: args.month !== undefined ? +args.month : undefined });

  const header = renderHeader(cfg);
  const pet = renderPet(state, cfg);
  const card = renderCard(cfg);
  const stats = renderStats(state, cfg);
  const eaten = renderEaten(data, cfg);
  const quests = renderQuests(data, cfg, now);

  const love = cfg.interaction.enabled ? renderLove(data.interactions, cfg, now) : null;
  const files = {
    'header.svg': header.svg, 'pet.svg': pet.svg, 'card.svg': card.svg, 'stats.svg': stats.svg,
    'eaten.svg': eaten.svg, 'quests.svg': quests.svg,
  };
  for (const l of cfg.links) files[`btn-${l.key}.svg`] = renderButton(l, cfg).svg;
  if (love) {
    files['love.svg'] = love.svg;
    for (const [k, a] of Object.entries(cfg.interaction.actions)) files[`btn-${k}.svg`] = renderButton({ label: a.label, icon: a.icon }, cfg).svg;
  }

  for (const [name, content] of Object.entries(files)) {
    const kb = Buffer.byteLength(content) / 1024;
    if (kb > 500) throw new Error(`${name} is ${kb.toFixed(0)} KB (limit 500 KB)`);
    const p = path.join(assets, name);
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== content) fs.writeFileSync(p, content);
  }

  // README from template
  const buttons = cfg.links.map((l) => `<a href="${l.url}"><img src="assets/btn-${l.key}.svg" alt="Open ${esc(cfg.profile.name)}'s ${esc(l.label)}" height="52"></a>`).join('\n');
  // "Play with Luna": each button opens a pre-filled issue that the workflow turns into a reaction.
  const repo = `${cfg.username}/${cfg.username}`;
  const issueUrl = (k) => `https://github.com/${repo}/issues/new?title=${encodeURIComponent('luna:' + k)}&body=${encodeURIComponent(`Just press "Submit new issue" and ${cfg.petName} will react in a minute or two. You do not need to write anything.`)}`;
  const playSection = love
    ? [`### Play with ${cfg.petName}`, '',
        Object.entries(cfg.interaction.actions).map(([k, a]) => `<a href="${issueUrl(k)}"><img src="assets/btn-${k}.svg" alt="${esc(a.label)}: opens a new issue that ${esc(cfg.petName)} reacts to" height="52"></a>`).join('\n'), '',
        `<img src="assets/love.svg" alt="${esc(love.alt)}" width="800">`, '',
        `<sub>Click a button, then press <b>Submit new issue</b>. A GitHub Action reads it, ${cfg.petName} reacts within a minute or two, and the issue closes itself. You need a free GitHub account, and each visitor can play once every ${cfg.interaction.cooldownMinutes} minutes.</sub>`, ''].join('\n')
    : '';
  const questLinks = quests.links.length ? 'Open a quest: ' + quests.links.map((q) => `[${q.name}](${q.url})`).join(' | ') : '';
  const vars = {
    HEADER_ALT: header.alt, PET_ALT: pet.alt, CARD_ALT: card.alt, STATS_ALT: stats.alt, EATEN_ALT: eaten.alt, QUESTS_ALT: quests.alt,
    PLAY_SECTION: playSection, BUTTONS: buttons, QUEST_LINKS: questLinks, MOOD_RULES: ruleText(cfg), STAGE_TABLE: stageTable(cfg),
    PET: cfg.petName, NIGHT_START: `${cfg.nightStartHour > 12 ? cfg.nightStartHour - 12 : cfg.nightStartHour}pm`, NIGHT_END: `${cfg.nightEndHour}am`,
    HUNGER_MAX: String(cfg.hungerMaxDays), CONFETTI_DAYS: String(cfg.confettiDays), MAX_STARS: String(cfg.maxSceneStars),
  };
  let readme = fs.readFileSync(path.join(__dirname, '..', 'templates', 'README.template.md'), 'utf8');
  // Alt text goes inside double-quoted attributes, so escape quotes for *_ALT values only.
  readme = readme.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? (k.endsWith('_ALT') ? vars[k].replace(/"/g, '&quot;') : vars[k]) : ''));
  const rp = path.join(outDir, 'README.md');
  if (!fs.existsSync(rp) || fs.readFileSync(rp, 'utf8') !== readme) fs.writeFileSync(rp, readme);

  console.log(`Luna: ${state.stage.name}, ${state.mood.label}, ${state.phase}/${state.season}, ${state.total} contributions, ${state.daysSince}d since last.`);
  console.log(`Wrote ${Object.keys(files).length} SVGs and README.md to ${outDir}`);
})().catch((e) => { console.error(e); process.exit(1); });
