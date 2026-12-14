import { uid } from './ids';
import { toKey } from './time';

export const GOAL_BONUS_XP = 50;
export const FREEZE_COST = 300;
export const RECOVER_COST = 150;
export const MAX_FREEZE = 5;

export const xpForSession = (sec) => Math.max(0, Math.floor((sec || 0) / 30));
export const levelFloor = (L) => 50 * (L - 1) * L;
export const xpBalance = (p) => Math.max(0, (p.xp || 0) - (p.xpSpent || 0));

export function levelInfo(xp) {
  const x = Math.max(0, xp || 0);
  const level = Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * x) / 50)) / 2));
  const base = levelFloor(level);
  const next = levelFloor(level + 1);
  return { level, base, next, into: x - base, needed: next - base, progress: (x - base) / (next - base), xp: x };
}

export function makeSession({ subjectId, start, end, duration, mode = 'stopwatch', note = '' }) {
  return {
    id: uid('s'),
    subjectId,
    start,
    end: end || start + duration * 1000,
    duration,
    dateKey: toKey(start),
    mode,
    note,
    mood: 0,
    focus: 0,
    favorite: false,
    xp: xpForSession(duration),
  };
}
