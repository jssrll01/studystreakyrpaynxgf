import { addDays, weekStartKey, monthStartKey } from './time';

const cache = new WeakMap();

export function dayMap(sessions) {
  if (cache.has(sessions)) return cache.get(sessions);
  const map = new Map();
  for (const s of sessions) map.set(s.dateKey, (map.get(s.dateKey) || 0) + s.duration);
  cache.set(sessions, map);
  return map;
}

export function periodTotals(map, today, weekStart) {
  const ws = weekStartKey(today, weekStart);
  const ms = monthStartKey(today);
  let weekSec = 0, monthSec = 0, allSec = 0;
  map.forEach((sec, k) => {
    allSec += sec;
    if (k >= ms && k <= today) monthSec += sec;
    if (k >= ws && k <= today) weekSec += sec;
  });
  return { todaySec: map.get(today) || 0, weekSec, monthSec, allSec };
}

export function lastDays(map, endKey, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const key = addDays(endKey, -i);
    out.push({ key, sec: map.get(key) || 0 });
  }
  return out;
}

export function subjectTotals(sessions, fromKey = '0000-00-00', toKey = '9999-99-99') {
  const out = {};
  for (const s of sessions) {
    if (s.dateKey >= fromKey && s.dateKey <= toKey) out[s.subjectId] = (out[s.subjectId] || 0) + s.duration;
  }
  return out;
}

export function hourDistribution(sessions) {
  const dist = new Array(24).fill(0);
  for (const s of sessions) {
    let remaining = s.duration * 1000;
    let cursor = s.start;
    let guard = 0;
    while (remaining > 0 && guard++ < 72) {
      const d = new Date(cursor);
      const nextHour = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours() + 1, 0, 0, 0).getTime();
      const chunk = Math.min(remaining, Math.max(1, nextHour - cursor));
      dist[d.getHours()] += chunk / 1000;
      cursor += chunk;
      remaining -= chunk;
    }
  }
  return dist;
}

export function goalFor(state, key) {
  const log = state.goalLog;
  if (!log || !log.length) return state.settings.dailyGoalMin;
  let found = null;
  for (const g of log) if (g.key <= key) found = g;
  return (found || log[0]).min;
}

export function calcStreaks(map, minSec, freeze, endKey, opts = {}) {
  const pendingEnd = opts.pendingEnd !== false;
  let first = null;
  map.forEach((sec, k) => { if (sec >= minSec && k <= endKey && (first === null || k < first)) first = k; });
  freeze.forEach((k) => { if (k <= endKey && (first === null || k < first)) first = k; });
  if (first === null) return { current: 0, longest: 0, todayDone: false };
  let run = 0, longest = 0, key = first, guard = 0;
  while (key <= endKey && guard++ < 20000) {
    const q = (map.get(key) || 0) >= minSec;
    if (q) { run++; if (run > longest) longest = run; }
    else if (freeze.has(key)) { /* protected day */ }
    else if (!(pendingEnd && key === endKey)) run = 0;
    key = addDays(key, 1);
  }
  return { current: run, longest, todayDone: (map.get(endKey) || 0) >= minSec };
}

export function recoverableDay(map, minSec, freeze, today) {
  const y = addDays(today, -1);
  if ((map.get(y) || 0) >= minSec || freeze.has(y)) return null;
  const before = calcStreaks(map, minSec, freeze, addDays(today, -2), { pendingEnd: false }).current;
  return before > 0 ? y : null;
}

export function derive(state, today) {
  const map = dayMap(state.sessions);
  const minSec = state.settings.streakMinMin * 60;
  const freeze = new Set(state.progress.freezeUsed);
  return { map, minSec, freeze, streak: calcStreaks(map, minSec, freeze, today) };
}

export function productivityScore(state, map, today) {
  const days = lastDays(map, today, 7);
  const studied = days.filter((d) => d.sec >= state.settings.streakMinMin * 60).length;
  const consistency = studied / 7;
  let goalAcc = 0;
  days.forEach((d) => {
    const g = goalFor(state, d.key) * 60;
    goalAcc += g > 0 ? Math.min(1, d.sec / g) : 0;
  });
  const goal = goalAcc / 7;
  const since = addDays(today, -13);
  const rated = state.sessions.filter((s) => s.focus > 0 && s.dateKey >= since);
  const focus = rated.length ? rated.reduce((a, s) => a + s.focus, 0) / rated.length / 5 : 0.6;
  return Math.round((consistency * 0.4 + goal * 0.4 + focus * 0.2) * 100);
}

export function subjectOf(subjects, id) {
  return subjects.find((s) => s.id === id) || { id, name: 'Unassigned', color: '#A8A29E', archived: true, goalMin: 0 };
}
