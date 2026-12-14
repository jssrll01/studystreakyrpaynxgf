export const IDLE_TIMER = {
  status: 'idle',
  mode: 'stopwatch',
  phase: 'focus',
  subjectId: 'sub_general',
  note: '',
  countdownMin: 45,
  targetMs: 0,
  startedAt: 0,
  accumulated: 0,
  phaseStart: 0,
  pausedAt: 0,
  cycle: 0,
};

export const PHASE_LABEL = { focus: 'Focus', short: 'Short break', long: 'Long break' };

export function elapsedMs(t, now = Date.now()) {
  if (t.status === 'running') return Math.max(0, t.accumulated + Math.max(0, now - t.startedAt));
  if (t.status === 'paused') return Math.max(0, t.accumulated);
  return 0;
}

export function targetMsFor(mode, phase, settings, countdownMin) {
  if (mode === 'pomodoro') {
    const p = settings.pomodoro;
    const min = phase === 'focus' ? p.work : phase === 'long' ? p.long : p.short;
    return Math.round(min * 60000);
  }
  if (mode === 'countdown' && phase === 'focus') return Math.round(countdownMin * 60000);
  return 0;
}

export function remainingMs(t, now = Date.now()) {
  return t.targetMs > 0 ? Math.max(0, t.targetMs - elapsedMs(t, now)) : 0;
}

export function isComplete(t, now = Date.now()) {
  return t.status === 'running' && t.targetMs > 0 && elapsedMs(t, now) >= t.targetMs;
}

export function pauseTimer(t, now) {
  if (t.status !== 'running') return t;
  return { ...t, status: 'paused', accumulated: elapsedMs(t, now), startedAt: 0, pausedAt: now };
}

export function resumeTimer(t, now) {
  if (t.status !== 'paused') return t;
  return { ...t, status: 'running', startedAt: now, pausedAt: 0 };
}
