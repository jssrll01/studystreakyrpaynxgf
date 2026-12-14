import { useMemo } from 'react';
import { useApp } from './useApp';
import { dayMap, periodTotals, calcStreaks, goalFor, recoverableDay } from '../utils/stats';
import { levelInfo, xpBalance } from '../utils/progress';
import { rankFor } from '../data/ranks';

export function useDerived() {
  const { state, today } = useApp();
  return useMemo(() => {
    const map = dayMap(state.sessions);
    const minSec = state.settings.streakMinMin * 60;
    const freeze = new Set(state.progress.freezeUsed);
    const streak = calcStreaks(map, minSec, freeze, today);
    const totals = periodTotals(map, today, state.settings.weekStart);
    const goalSec = goalFor(state, today) * 60;
    const level = levelInfo(state.progress.xp);
    return {
      map, minSec, freeze, streak, ...totals, goalSec,
      goalPct: goalSec > 0 ? Math.min(1, totals.todaySec / goalSec) : 0,
      remainingSec: Math.max(0, goalSec - totals.todaySec),
      level, rank: rankFor(level.level), balance: xpBalance(state.progress),
      recoverable: recoverableDay(map, minSec, freeze, today),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.sessions, state.settings.streakMinMin, state.settings.weekStart, state.settings.dailyGoalMin, state.goalLog, state.progress, today]);
}
