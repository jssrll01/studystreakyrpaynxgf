import { weekStartKey } from '../utils/time';
import { goalFor } from '../utils/stats';

const D = (id, title, description, metric, target, xp) => ({ id, type: 'daily', title, description, metric, target, xp });
const W = (id, title, description, metric, target, xp) => ({ id, type: 'weekly', title, description, metric, target, xp });

export const DAILY_POOL = [
  D('d_min30', 'Warm-up', 'Study for 30 minutes today.', 'minToday', 30, 40),
  D('d_min60', 'Solid hour', 'Study for 60 minutes today.', 'minToday', 60, 70),
  D('d_min90', 'Deep session', 'Study for 90 minutes today.', 'minToday', 90, 100),
  D('d_sess2', 'Two sessions', 'Complete 2 sessions today.', 'sessionsToday', 2, 40),
  D('d_goal', 'Hit the goal', 'Reach your daily goal.', 'goalPctToday', 100, 60),
  D('d_pomo2', 'Pomodoro pair', 'Finish 2 Pomodoro sessions.', 'pomoToday', 2, 50),
  D('d_subj2', 'Switch it up', 'Study 2 different subjects today.', 'subjectsToday', 2, 50),
  D('d_long25', 'One long block', 'Complete a single 25 minute session.', 'longestToday', 25, 50),
];

export const WEEKLY_POOL = [
  W('w_min300', 'Five hours', 'Study 5 hours this week.', 'minWeek', 300, 200),
  W('w_min600', 'Ten hours', 'Study 10 hours this week.', 'minWeek', 600, 350),
  W('w_days5', 'Five days', 'Study on 5 different days.', 'daysWeek', 5, 150),
  W('w_sess10', 'Ten sessions', 'Complete 10 sessions this week.', 'sessionsWeek', 10, 150),
  W('w_goal4', 'Goal streak', 'Hit your daily goal on 4 days.', 'goalDaysWeek', 4, 200),
  W('w_subj3', 'Well rounded', 'Study 3 subjects this week.', 'subjectsWeek', 3, 120),
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

function pick(list, seed, n) {
  return [...list].sort((a, b) => hash(seed + a.id) - hash(seed + b.id)).slice(0, n);
}

function metricsFor(state, today) {
  const ws = weekStartKey(today, state.settings.weekStart);
  const m = { minToday: 0, sessionsToday: 0, pomoToday: 0, longestToday: 0, subjectsToday: 0, goalPctToday: 0, minWeek: 0, sessionsWeek: 0, daysWeek: 0, goalDaysWeek: 0, subjectsWeek: 0 };
  const subsT = new Set(), subsW = new Set(), days = new Map();
  for (const s of state.sessions) {
    if (s.dateKey === today) {
      m.sessionsToday++; m.minToday += s.duration / 60;
      if (s.mode === 'pomodoro') m.pomoToday++;
      m.longestToday = Math.max(m.longestToday, s.duration / 60);
      subsT.add(s.subjectId);
    }
    if (s.dateKey >= ws && s.dateKey <= today) {
      m.sessionsWeek++; m.minWeek += s.duration / 60; subsW.add(s.subjectId);
      days.set(s.dateKey, (days.get(s.dateKey) || 0) + s.duration);
    }
  }
  m.subjectsToday = subsT.size; m.subjectsWeek = subsW.size; m.daysWeek = days.size;
  days.forEach((sec, key) => { const g = goalFor(state, key) * 60; if (g > 0 && sec >= g) m.goalDaysWeek++; });
  const goalSec = goalFor(state, today) * 60;
  m.goalPctToday = goalSec > 0 ? Math.min(100, Math.floor((m.minToday * 60 * 100) / goalSec)) : 0;
  Object.keys(m).forEach((k) => { m[k] = Math.floor(m[k]); });
  return m;
}

export function getChallenges(state, today) {
  const m = metricsFor(state, today);
  const ws = weekStartKey(today, state.settings.weekStart);
  const build = (c, period) => {
    const key = `${c.id}:${period}`;
    const value = Math.min(c.target, m[c.metric] || 0);
    return { ...c, key, value, pct: c.target > 0 ? value / c.target : 0, done: value >= c.target, claimed: !!state.progress.claimed[key] };
  };
  return {
    daily: pick(DAILY_POOL, today, 3).map((c) => build(c, today)),
    weekly: pick(WEEKLY_POOL, ws, 3).map((c) => build(c, ws)),
  };
}
