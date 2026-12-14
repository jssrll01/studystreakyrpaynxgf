import { useMemo, useRef } from 'react';
import { useApp } from './useApp';
import { useToast } from '../context/ToastContext';
import { elapsedMs } from '../utils/timerEngine';
import { play, unlockAudio } from '../utils/sound';
import { vibrate } from '../utils/haptics';

export function useTimerActions() {
  const { state, dispatch } = useApp();
  const toast = useToast();
  const ref = useRef(state);
  ref.current = state;

  return useMemo(() => {
    const feedback = (sound, pattern) => { unlockAudio(); play(sound); vibrate(pattern); };
    return {
      start() { feedback('start', 18); dispatch({ type: 'TIMER_START', now: Date.now() }); },
      pause() { feedback('pause', 10); dispatch({ type: 'TIMER_PAUSE', now: Date.now() }); },
      resume() { feedback('start', 10); dispatch({ type: 'TIMER_RESUME', now: Date.now() }); },
      stop() {
        const s = ref.current;
        const t = s.timer;
        const now = Date.now();
        const seconds = Math.floor(elapsedMs(t, now) / 1000);
        const isFocus = t.status !== 'idle' && t.phase === 'focus';
        const saved = isFocus && seconds >= s.settings.minSessionSec;
        feedback('complete', [20, 30, 20]);
        dispatch({ type: 'TIMER_STOP', now });
        if (isFocus && !saved) toast.info(`Sessions under ${s.settings.minSessionSec} seconds are not saved`);
        return { saved, seconds };
      },
      discard() { dispatch({ type: 'TIMER_STOP', now: Date.now(), discard: true }); },
      skipBreak() { dispatch({ type: 'TIMER_SKIP_BREAK', now: Date.now() }); },
      configure(patch) { dispatch({ type: 'TIMER_CONFIG', payload: patch }); },
    };
  }, [dispatch, toast]);
}
