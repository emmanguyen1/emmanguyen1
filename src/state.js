'use strict';
/**
 * state.js - pure function: activity data -> Luna's state.
 * No drawing happens here, so thresholds are easy to reason about.
 */
const { zonedParts, dayDiff, addDays } = require('./util');
const { reactionOf } = require('./interact');

const MOODS = {
  ecstatic: 'Ecstatic', happy: 'Happy', chill: 'Chill', asleep: 'Asleep',
};

function seasonOf(month) {
  if (month === 12 || month <= 2) return 'winter';
  if (month <= 5) return 'spring';
  if (month <= 8) return 'summer';
  return 'autumn';
}

/**
 * @param data      normalised activity (see github.js)
 * @param cfg       config.js
 * @param now       Date
 * @param overrides optional { hour, month } for previews
 */
function computeState(data, cfg, now, overrides = {}) {
  const et = zonedParts(now, cfg.timezone);
  const today = et.dateStr;
  const hour = overrides.hour ?? et.hour;
  const month = overrides.month ?? et.month;

  // Last day with any contribution (calendar counts include private work
  // when "Private contributions" is enabled on the profile).
  let last = null;
  for (let i = data.days.length - 1; i >= 0; i--) {
    if (data.days[i].count > 0 && data.days[i].date <= today) { last = data.days[i].date; break; }
  }
  const daysSince = last ? Math.max(0, dayDiff(last, today)) : 999;

  // Streak: consecutive active days, still alive if today is quiet but yesterday was active.
  const byDate = new Map(data.days.map((d) => [d.date, d.count]));
  let cursor = byDate.get(today) > 0 ? today : addDays(today, -1);
  let streak = 0;
  while ((byDate.get(cursor) || 0) > 0) { streak++; cursor = addDays(cursor, -1); }

  // Mood
  const m = cfg.mood;
  let mood = 'asleep';
  if (daysSince === 0 && data.mergedRecentWeek > 0) mood = 'ecstatic';
  else if (daysSince <= m.happyWithinDays) mood = 'happy';
  else if (daysSince <= m.chillWithinDays) mood = 'chill';

  // Visitor reaction (pet / treat / play). A recent visit can wake a sleepy Luna.
  const reaction = reactionOf(data.interactions, now, cfg);
  let woken = false;
  if (reaction && cfg.interaction.wakesHer && (mood === 'asleep' || mood === 'chill')) { mood = 'happy'; woken = true; }

  // Hunger
  const hungerDays = Math.min(daysSince, cfg.hungerMaxDays);
  const hunger = { days: daysSince, shownDays: hungerDays, pct: hungerDays / cfg.hungerMaxDays };

  // Evolution
  const total = data.totalContributions;
  let idx = 0;
  cfg.stages.forEach((s, i) => { if (total >= s.min) idx = i; });
  const cur = cfg.stages[idx];
  const next = cfg.stages[idx + 1] || null;
  const stage = {
    ...cur, index: idx, next,
    progress: next ? (total - cur.min) / (next.min - cur.min) : 1,
    toNext: next ? next.min - total : 0,
  };

  // Level / XP
  const level = Math.floor(total / cfg.xpPerLevel) + 1;
  const xp = total % cfg.xpPerLevel;

  return {
    today, hour, month, total, daysSince, lastActive: last, streak,
    mood: { key: mood, label: MOODS[mood] }, reaction, woken,
    hunger, stage, level, xp, xpPerLevel: cfg.xpPerLevel,
    phase: hour >= cfg.nightStartHour || hour < cfg.nightEndHour ? 'night' : 'day',
    season: seasonOf(month),
    confetti: data.mergedRecentConfetti > 0,
    stars: data.stars,
    sceneStars: Math.min(data.stars, cfg.maxSceneStars),
    mergedThisYear: data.mergedThisYear,
  };
}

module.exports = { computeState };
