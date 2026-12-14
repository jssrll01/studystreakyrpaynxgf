export const RANKS = [
  { level: 1, title: 'Newcomer' },
  { level: 3, title: 'Learner' },
  { level: 5, title: 'Focused' },
  { level: 8, title: 'Scholar' },
  { level: 12, title: 'Adept' },
  { level: 16, title: 'Expert' },
  { level: 20, title: 'Master' },
  { level: 30, title: 'Grandmaster' },
  { level: 40, title: 'Legend' },
];

export function rankFor(level) {
  let r = RANKS[0];
  for (const x of RANKS) if (level >= x.level) r = x;
  return r;
}

export function nextRank(level) {
  return RANKS.find((r) => r.level > level) || null;
}
