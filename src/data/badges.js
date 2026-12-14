import { goalFor } from '../utils/stats';
import { levelInfo } from '../utils/progress';

export const RARITY = {
  common: { label: 'Common', xp: 25 },
  rare: { label: 'Rare', xp: 50 },
  epic: { label: 'Epic', xp: 100 },
  legendary: { label: 'Legendary', xp: 250 },
};

export const BADGE_CATEGORIES = [
  { id: 'time', label: 'Study time' },
  { id: 'streak', label: 'Streaks' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'focus', label: 'Focus' },
  { id: 'habit', label: 'Habits' },
  { id: 'special', label: 'Special' },
];

const B = (id, name, description, category, rarity, icon, metric, target) => ({ id, name, description, category, rarity, icon, metric, target });
const RAR = ['common', 'common', 'rare', 'rare', 'epic', 'epic', 'legendary', 'legendary'];

const timeDefs = [[1, 'Warm Up', 'Clock'], [10, 'Getting Serious', 'BookOpen'], [25, 'Quarter Century', 'Hourglass'], [50, 'Half Century', 'Gauge'], [100, 'Centurion', 'Trophy'], [250, 'Deep Diver', 'Brain'], [500, 'Time Lord', 'Crown'], [1000, 'Thousand Club', 'Gem']];
const streakDefs = [[3, 'Spark'], [7, 'Week Warrior'], [14, 'Fortnight'], [30, 'Monthly Flame'], [60, 'Relentless'], [100, 'Hundred Days'], [365, 'Year of Focus']];
const sessionDefs = [[1, 'First Step', 'Star'], [10, 'Regular', 'Layers'], [50, 'Dedicated', 'Medal'], [100, 'Session Century', 'Award'], [500, 'Unstoppable', 'Rocket']];

export const BADGES = [
  ...timeDefs.map(([h, name, icon], i) => B(`time_${h}`, name, `Study for ${h} hour${h > 1 ? 's' : ''} in total.`, 'time', RAR[i], icon, 'totalSec', h * 3600)),
  ...streakDefs.map(([d, name], i) => B(`streak_${d}`, name, `Reach a ${d} day streak.`, 'streak', RAR[i], 'Flame', 'longestStreak', d)),
  ...sessionDefs.map(([n, name, icon], i) => B(`sessions_${n}`, name, `Complete ${n} session${n > 1 ? 's' : ''}.`, 'sessions', RAR[i], icon, 'sessionCount', n)),
  B('long_30', 'Half Hour Focus', 'Finish a single 30 minute session.', 'focus', 'common', 'Timer', 'longSessionSec', 1800),
  B('long_60', 'Hour of Power', 'Finish a single 1 hour session.', 'focus', 'rare', 'Zap', 'longSessionSec', 3600),
  B('long_120', 'Marathon', 'Finish a single 2 hour session.', 'focus', 'epic', 'Shield', 'longSessionSec', 7200),
  B('long_240', 'Endurance', 'Finish a single 4 hour session.', 'focus', 'legendary', 'Crown', 'longSessionSec', 14400),
  B('pomo_1', 'Tomato Timer', 'Complete your first Pomodoro.', 'focus', 'common', 'Coffee', 'pomodoroCount', 1),
  B('pomo_25', 'Pomodoro Pro', 'Complete 25 Pomodoros.', 'focus', 'rare', 'Coffee', 'pomodoroCount', 25),
  B('pomo_100', 'Pomodoro Master', 'Complete 100 Pomodoros.', 'focus', 'epic', 'Coffee', 'pomodoroCount', 100),
  B('days_7', 'Seven Study Days', 'Study on 7 different days.', 'habit', 'common', 'Calendar', 'daysStudied', 7),
  B('days_30', 'Thirty Study Days', 'Study on 30 different days.', 'habit', 'rare', 'Calendar', 'daysStudied', 30),
  B('days_100', 'Hundred Study Days', 'Study on 100 different days.', 'habit', 'epic', 'Calendar', 'daysStudied', 100),
  B('goal_7', 'Goal Getter', 'Hit your daily goal on 7 days.', 'habit', 'rare', 'Target', 'goalDays', 7),
  B('goal_30', 'Goal Machine', 'Hit your daily goal on 30 days.', 'habit', 'epic', 'Target', 'goalDays', 30),
  B('day_4h', 'Big Day', 'Study 4 hours in one day.', 'habit', 'rare', 'TrendingUp', 'maxDaySec', 14400),
  B('day_8h', 'Study Marathon', 'Study 8 hours in one day.', 'habit', 'legendary', 'Rocket', 'maxDaySec', 28800),
  B('night_owl', 'Night Owl', 'Study late at night.', 'special', 'rare', 'Moon', 'nightSessions', 1),
  B('early_bird', 'Early Bird', 'Study early in the morning.', 'special', 'rare', 'Sunrise', 'earlySessions', 1),
  B('polymath', 'Polymath', 'Study 3 different subjects.', 'special', 'common', 'Layers', 'subjectCount', 3),
  B('polymath_5', 'Renaissance', 'Study 5 different subjects.', 'special', 'rare', 'Sparkles', 'subjectCount', 5),
  B('notes_10', 'Note Taker', 'Add notes to 10 sessions.', 'special', 'common', 'BookOpen', 'notesCount', 10),
  B('rated_10', 'Reflective', 'Rate 10 sessions.', 'special', 'common', 'Heart', 'ratedCount', 10),
  B('level_5', 'Level 5', 'Reach level 5.', 'special', 'common', 'Star', 'level', 5),
  B('level_10', 'Level 10', 'Reach level 10.', 'special', 'rare', 'Star', 'level', 10),
  B('level_20', 'Level 20', 'Reach level 20.', 'special', 'epic', 'Crown', 'level', 20),
  B('quests_10', 'Challenger', 'Claim 10 challenge rewards.', 'special', 'rare', 'Medal', 'claimedCount', 10),
  B('freeze_1', 'Ice Saver', 'Save a streak with a freeze.', 'special', 'rare', 'Snowflake', 'freezeUsedCount', 1),
];

export function badgeContext(state, d) {
  let total = 0, long = 0, pomo = 0, notes = 0, night = 0, early = 0, rated = 0;
  const subs = new Set();
  for (const s of state.sessions) {
    total += s.duration;
    if (s.duration > long) long = s.duration;
    if (s.mode === 'pomodoro') pomo++;
    if (s.note && s.note.trim()) notes++;
    const h = new Date(s.start).getHours();
    if (h >= 22 || h < 4) night++;
    if (h >= 4 && h < 7) early++;
    if (s.mood > 0 || s.focus > 0) rated++;
    subs.add(s.subjectId);
  }
  let daysStudied = 0, maxDay = 0, goalDays = 0;
  d.map.forEach((sec, key) => {
    if (sec >= d.minSec) daysStudied++;
    if (sec > maxDay) maxDay = sec;
    const g = goalFor(state, key) * 60;
    if (g > 0 && sec >= g) goalDays++;
  });
  return {
    totalSec: total, sessionCount: state.sessions.length, longSessionSec: long, pomodoroCount: pomo,
    notesCount: notes, nightSessions: night, earlySessions: early, ratedCount: rated, subjectCount: subs.size,
    daysStudied, maxDaySec: maxDay, goalDays, longestStreak: d.streak.longest, currentStreak: d.streak.current,
    level: levelInfo(state.progress.xp).level, claimedCount: Object.keys(state.progress.claimed).length,
    freezeUsedCount: state.progress.freezeUsed.length,
  };
}

export function badgeProgress(badge, ctx) {
  const value = Math.min(badge.target, ctx[badge.metric] || 0);
  return { value, pct: badge.target > 0 ? value / badge.target : 0 };
}
