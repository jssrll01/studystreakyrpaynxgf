import { Pause, Play } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTimer } from '../hooks/useTimer';
import { useTimerActions } from '../hooks/useTimerActions';
import { PHASE_LABEL } from '../utils/timerEngine';
import { formatTimer } from '../utils/time';

export default function MiniTimer() {
  const t = useTimer();
  const acts = useTimerActions();
  const { pathname } = useLocation();
  const nav = useNavigate();
  if (t.idle || pathname === '/timer') return null;
  return (
    <div className="mini" role="region" aria-label="Active timer">
      <button type="button" className="mini-main" onClick={() => nav('/timer')} aria-label="Open timer">
        <span className={`mini-dot${t.running ? ' is-live' : ''}`} />
        <span className="mini-label">{t.paused ? 'Paused' : PHASE_LABEL[t.phase]}</span>
        <span className="mini-time num">{formatTimer(t.display)}</span>
      </button>
      <button type="button" className="icon-btn" aria-label={t.running ? 'Pause' : 'Resume'} onClick={() => (t.running ? acts.pause() : acts.resume())}>
        {t.running ? <Pause size={20} /> : <Play size={20} />}
      </button>
    </div>
  );
}
