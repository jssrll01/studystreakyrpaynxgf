import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { useToast } from '../context/ToastContext';
import { useNow } from '../hooks/useNow';
import { useTimerRunner } from '../hooks/useTimerRunner';
import { useTimerActions } from '../hooks/useTimerActions';
import { useWakeLock } from '../hooks/useWakeLock';
import { elapsedMs, PHASE_LABEL } from '../utils/timerEngine';
import { formatTimer } from '../utils/time';
import { dayMap, goalFor } from '../utils/stats';
import { notify } from '../utils/notify';
import { play } from '../utils/sound';
import { NAV_ITEMS } from './BottomNav';

export default function TimerEffects() {
  const { state, dispatch, today } = useApp();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation();
  const acts = useTimerActions();
  const ref = useRef(state);
  ref.current = state;
  const t = state.timer;
  const s = state.settings;

  useTimerRunner();
  useWakeLock(s.keepAwake && t.status === 'running');

  const now = useNow(t.status === 'running', 1000);
  useEffect(() => {
    if (t.status === 'idle') { document.title = 'Study Streak'; return; }
    const el = elapsedMs(t, Date.now());
    const ms = t.targetMs > 0 ? Math.max(0, t.targetMs - el) : el;
    document.title = `${formatTimer(ms)} - ${t.status === 'paused' ? 'Paused' : PHASE_LABEL[t.phase]}`;
  }, [now, t]);
  useEffect(() => () => { document.title = 'Study Streak'; }, []);

  useEffect(() => {
    if (!s.idleWarning || t.status !== 'paused') return undefined;
    const wait = Math.max(1000, s.idleMinutes * 60000 - (Date.now() - t.pausedAt));
    const id = setTimeout(() => {
      toast.push(`Your timer has been paused for ${s.idleMinutes} minutes`, {
        type: 'warning', duration: 8000, action: { label: 'Resume', onClick: () => acts.resume() },
      });
      notify('Study Streak', 'Your timer is still paused.');
    }, wait);
    return () => clearTimeout(id);
  }, [t.status, t.pausedAt, s.idleWarning, s.idleMinutes, toast, acts]);

  useEffect(() => {
    const check = () => {
      const st = ref.current;
      const r = st.settings.reminders;
      if (!r.enabled || st.progress.lastReminder === today) return;
      const d = new Date();
      const [h, m] = String(r.time).split(':').map(Number);
      if (d.getHours() * 60 + d.getMinutes() < h * 60 + m) return;
      dispatch({ type: 'MARK_REMINDER', today });
      const sec = dayMap(st.sessions).get(today) || 0;
      if (sec >= goalFor(st, today) * 60) return;
      toast.push('Time to study. Keep your streak going.', {
        type: 'info', duration: 7000, action: { label: 'Open timer', onClick: () => nav('/timer') },
      });
      play('success');
      notify('Study Streak', 'Time to study. Keep your streak going.');
    };
    check();
    const id = setInterval(check, 20000);
    return () => clearInterval(id);
  }, [today, dispatch, toast, nav]);

  useEffect(() => {
    const onKey = (e) => {
      const el = e.target;
      const tag = el && el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (el && el.isContentEditable)) return;
      if (e.altKey && /^Digit[1-5]$/.test(e.code)) {
        e.preventDefault();
        nav(NAV_ITEMS[Number(e.code.slice(5)) - 1].to);
        return;
      }
      if (e.code === 'Space' && loc.pathname === '/timer' && tag !== 'BUTTON') {
        e.preventDefault();
        const tm = ref.current.timer;
        if (tm.status === 'idle') acts.start();
        else if (tm.status === 'running') acts.pause();
        else acts.resume();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav, loc.pathname, acts]);

  return null;
}
