'use strict';
/**
 * config.js - every knob for Luna lives here.
 * Edit this file to change text, thresholds, colors, stages and speech lines.
 * No other file needs to be touched for normal tweaks.
 */
module.exports = {
  // ---- Identity ------------------------------------------------------------
  username: 'emmanguyen1',
  petName: 'Luna',

  // ---- Intro content (used by the header, player card and speech bubble) ---
  profile: {
    name: 'Emma Nguyen',
    headerSubtitle: 'CS student at USF  |  data science, AI/ML, design',
    className: 'Computer Science student at USF, class of 2030',
    passion: 'Data science, AI/ML, designing',
    building:
      'workBee (job and research finder) and Watt2Do (battery safety scanner)',
    favoriteQuest:
      'Learning how to bring hardware to life with AI and software',
  },

  // ---- Speech bubble (rotates every 5.5 seconds, pure CSS) -----------------
  // 3-4 lines recommended. Long lines are wrapped automatically.
  speech: [
    'Hi, I am Luna! I live in this README and I snack on commits.',
    'This is Emma Nguyen, a CS student at USF, class of 2030.',
    'She loves data science, AI/ML, and designing things.',
    'Right now she is building workBee and Watt2Do.',
  ],
  speechSecondsPerLine: 5.5,

  // ---- Inventory buttons ---------------------------------------------------
  links: [
    { key: 'linkedin', label: 'LinkedIn', glyph: 'in', url: 'https://www.linkedin.com/in/emma-nguyen1/' },
    { key: 'devpost', label: 'Devpost', glyph: 'D', url: 'https://devpost.com/enguyen1601' },
    { key: 'github', label: 'GitHub', glyph: 'gh', url: 'https://github.com/emmanguyen1' },
  ],

  // ---- Visitor interaction (pet / treat / play buttons in the README) -------
  // Each button opens a pre-filled GitHub issue. A GitHub Action reads it, updates
  // data/interactions.json, redraws Luna and closes the issue. No JavaScript runs
  // in the README itself: GitHub does not allow that.
  interaction: {
    enabled: true,
    dataFile: 'data/interactions.json',
    reactionHours: 3, // how long Luna shows a reaction to the latest visitor
    cooldownMinutes: 10, // one visitor can play once per this many minutes
    wakesHer: true, // a visit wakes a sleepy or chill Luna up to happy
    maxRecent: 8, // visitors remembered for the cooldown and "last visit" line
    actions: {
      pet: {
        label: 'Pet Luna', verb: 'petted', icon: 'heart',
        say: 'Purr purr! Thanks for the pets, {user}!',
        comment: 'Purr purr! Luna loved the pets, {user}. Her hearts will float in the README for a few hours. It can take a few minutes for GitHub to refresh the picture.',
      },
      feed: {
        label: 'Give a treat', verb: 'gave a treat to', icon: 'fish',
        say: 'Yum! Thank you for the treat, {user}!',
        comment: 'Nom nom! Luna ate the treat, {user}. It can take a few minutes for GitHub to refresh the picture.',
      },
      play: {
        label: 'Play with yarn', verb: 'played with', icon: 'yarn',
        say: 'Wheee! That was so fun, {user}!',
        comment: 'Wheee! Luna is chasing the yarn, {user}. It can take a few minutes for GitHub to refresh the picture.',
      },
    },
  },

  // ---- Mood rules ----------------------------------------------------------
  // ecstatic: a contribution today AND a PR merged within `ecstaticMergedWithinDays`
  // happy:    last contribution within `happyWithinDays` days
  // chill:    last contribution within `chillWithinDays` days
  // asleep:   anything quieter than that
  mood: { ecstaticMergedWithinDays: 7, happyWithinDays: 2, chillWithinDays: 6 },

  // Hunger bar is "days since last contribution", filled up to this many days.
  hungerMaxDays: 7,

  // ---- Evolution (by total contributions in the last year) -----------------
  // `key` selects the drawing, so keep the keys. Change `min` freely.
  stages: [
    { key: 'egg', name: 'Egg', min: 0 },
    { key: 'hatchling', name: 'Hatchling', min: 50 },
    { key: 'junior', name: 'Junior Bot', min: 200 },
    { key: 'full', name: 'Full Bot', min: 500 },
    { key: 'legend', name: 'Legend', min: 1000 },
  ],
  xpPerLevel: 20, // level = floor(total / xpPerLevel) + 1

  // ---- Extras --------------------------------------------------------------
  confettiDays: 3, // confetti while a PR was merged in the last N days
  maxSceneStars: 12, // one scene star per GitHub star, capped here

  // ---- Time of day (US Eastern) -------------------------------------------
  timezone: 'America/New_York',
  nightStartHour: 22, // 10pm
  nightEndHour: 6, // 6am

  // ---- Quest log -----------------------------------------------------------
  questStatus: { activeDays: 30, restingDays: 180 }, // else "Completed"
  // Used when a repo has no GitHub description.
  questBlurbs: {
    watt2do: 'AI battery scanner with safe drop-off maps for Hillsborough County',
    workbee: 'Current tech internships, jobs and research with resume matching',
  },

  maxLanguages: 6, // extra languages are grouped into "Other"

  // ---- Colors: warm and cozy ----------------------------------------------
  palette: {
    light: {
      panel: '#fff4e3', border: '#4a3228', shade: '#f0dcc0', ink: '#4a3228', muted: '#8a6a58',
      accent: '#c9694a', accent2: '#e8a33d', track: '#f0dcc0', tile: '#ffe9cf',
      bubble: '#fffaf2', chip: '#fff4e3',
      barXp: '#e8a33d', barEvo: '#c9694a', barHunger: '#d9647a', btn: '#fff4e3',
    },
    dark: {
      panel: '#2b211c', border: '#8a6a58', shade: '#231a16', ink: '#f6e6d2', muted: '#c8a98f',
      accent: '#f08a5d', accent2: '#f2b84b', track: '#45342a', tile: '#382a22',
      bubble: '#3a2c25', chip: '#2b211c',
      barXp: '#f2b84b', barEvo: '#f08a5d', barHunger: '#ef7f98', btn: '#2b211c',
    },
  },
};
