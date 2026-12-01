'use strict';
/**
 * github.js - one GraphQL request that gathers everything Luna eats.
 * Uses Node 20's built-in fetch, so there are no npm dependencies.
 */
const { addDays, zonedParts } = require('./util');

const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!, $qYear: String!, $qWeek: String!, $qConf: String!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100) {
      nodes {
        stargazerCount
        languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name color } }
        }
      }
    }
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name description pushedAt isArchived url stargazerCount
          owner { login }
          primaryLanguage { name color }
        }
      }
    }
  }
  year: search(query: $qYear, type: ISSUE, first: 1) { issueCount }
  week: search(query: $qWeek, type: ISSUE, first: 1) { issueCount }
  conf: search(query: $qConf, type: ISSUE, first: 1) { issueCount }
}`;

/** Fetch and normalise activity. Shape is documented in scripts/generate.js (mock uses the same). */
async function fetchActivity(cfg, now) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set. Run with --mock to preview without the API.');

  const today = zonedParts(now, cfg.timezone).dateStr;
  const prQuery = (since) => `author:${cfg.username} is:pr is:merged merged:>=${since}`;
  const variables = {
    login: cfg.username,
    // The API allows at most one year between from and to.
    from: new Date(now.getTime() - 364 * 864e5).toISOString(),
    to: now.toISOString(),
    qYear: prQuery(`${today.slice(0, 4)}-01-01`),
    qWeek: prQuery(addDays(today, -(cfg.mood.ecstaticMergedWithinDays - 1))),
    qConf: prQuery(addDays(today, -(cfg.confettiDays - 1))),
  };

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${cfg.username}-luna`,
    },
    body: JSON.stringify({ query: QUERY, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error('GitHub GraphQL errors: ' + JSON.stringify(json.errors));

  const u = json.data.user;
  const cal = u.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount }));

  // Languages: sum bytes across repos.
  const langMap = new Map();
  let stars = 0;
  for (const r of u.repositories.nodes) {
    stars += r.stargazerCount;
    for (const e of r.languages.edges) {
      const cur = langMap.get(e.node.name) || { name: e.node.name, color: e.node.color || '#b08968', size: 0 };
      cur.size += e.size;
      langMap.set(e.node.name, cur);
    }
  }
  const languages = [...langMap.values()].sort((a, b) => b.size - a.size || a.name.localeCompare(b.name));

  const pinned = u.pinnedItems.nodes.filter((n) => n && n.name).map((n) => ({
    name: n.name, owner: n.owner.login, description: n.description, pushedAt: n.pushedAt,
    isArchived: n.isArchived, url: n.url, stars: n.stargazerCount,
    language: n.primaryLanguage ? n.primaryLanguage.name : null,
    languageColor: n.primaryLanguage ? n.primaryLanguage.color : null,
  }));

  return {
    days, totalContributions: cal.totalContributions, stars, languages, pinned,
    mergedThisYear: json.data.year.issueCount,
    mergedRecentWeek: json.data.week.issueCount,
    mergedRecentConfetti: json.data.conf.issueCount,
  };
}

module.exports = { fetchActivity };
