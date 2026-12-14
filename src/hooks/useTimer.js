import { useApp } from './useApp';
import { useNow } from './useNow';
import { elapsedMs, targetMsFor } from '../utils/timerEngine';

export function useTimer() {
  const { state } = useApp();
  const t = state.timer;
  const running = t.status === 'running';
  const now = useNow(running, 250);
  const at = running ? now : Date.now();
  const elapsed = elapsedMs(t, at);
  const target = t.status === 'idle' ? targetMsFor(t.mode, t.phase, state.settings, t.countdownMin) : t.targetMs;
  const remaining = target > 0 ? Math.max(0, target - elapsed) : 0;
  return {
    timer: t,
    status: t.status,
    running,
    paused: t.status === 'paused',
    idle: t.status === 'idle',
    mode: t.mode,
    phase: t.phase,
    isBreak: t.phase !== 'focus',
    elapsed,
    target,
    remaining,
    countsDown: target > 0,
    display: target > 0 ? remaining : elapsed,
    progress: target > 0 ? Math.min(1, elapsed / target) : 0,
  };
}
