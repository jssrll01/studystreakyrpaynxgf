import { useEffect, useRef } from 'react';
import { useApp } from './useApp';
import { useToast } from '../context/ToastContext';
import { elapsedMs, isComplete } from '../utils/timerEngine';
import { play } from '../utils/sound';
import { vibrate } from '../utils/haptics';
import { notify } from '../utils/notify';

export function useTimerRunner() {
  const { state, dispatch } = useApp();
  const toast = useToast();
  const t = state.timer;

  useEffect(() => {
    if (t.status !== 'running' || t.targetMs <= 0) return undefined;
    const check = () => {
      const now = Date.now();
      if (isComplete(t, now)) dispatch({ type: 'TIMER_COMPLETE', now });
    };
    check();
    const id = setInterval(check, 500);
    const remaining = t.targetMs - elapsedMs(t, Date.now());
    const to = setTimeout(check, Math.max(0, remaining) + 20);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    window.addEventListener('pageshow', check);
    return () => {
      clearInterval(id);
      clearTimeout(to);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
      window.removeEventListener('pageshow', check);
    };
  }, [t, dispatch]);

  const seen = useRef(null);
  const alert = state.ui.phaseAlert;
  useEffect(() => {
    if (!alert || alert.id === seen.current) return;
    seen.current = alert.id;
    if (alert.stale) return;
    play(alert.sound);
    vibrate([40, 60, 40]);
    toast.success(alert.message);
    notify('Study Streak', alert.message);
  }, [alert, toast]);
}
