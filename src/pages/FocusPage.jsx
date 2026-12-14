import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Pause, Square, X, Maximize2, Minimize2 } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useTimer } from '../hooks/useTimer';
import { useTimerActions } from '../hooks/useTimerActions';
import { useWakeLock } from '../hooks/useWakeLock';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';
import { subjectOf } from '../utils/stats';
import { PHASE_LABEL } from '../utils/timerEngine';
import { formatTimer } from '../utils/time';

export default function FocusPage() {
  const nav = useNavigate();
  const { state } = useApp();
  const t = useTimer();
  const acts = useTimerActions();
  const [fs, setFs] = useState(typeof document !== 'undefined' && !!document.fullscreenElement);
  const canFs = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;
  useWakeLock(true);

  const leaveFs = () => { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch { /* ignore */ } };
  const exit = () => { leaveFs(); nav('/timer'); };

  useEffect(() => {
    const onFs = () => setFs(!!document.fullscreenElement);
    const onKey = (e) => { if (e.key === 'Escape' && !document.fullscreenElement) nav('/timer'); };
    document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('fullscreenchange', onFs); window.removeEventListener('keydown', onKey); };
  }, [nav]);

  const toggleFs = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    } catch { /* ignore */ }
  };
  const stop = () => { acts.stop(); exit(); };
  const sub = subjectOf(state.subjects, state.timer.subjectId);

  return (
    <div className="focus-page">
      <div className="focus-top">
        <button type="button" className="icon-btn" aria-label="Exit focus mode" onClick={exit}><X size={24} /></button>
        {canFs && <button type="button" className="icon-btn" aria-label={fs ? 'Exit full screen' : 'Enter full screen'} onClick={toggleFs}>{fs ? <Minimize2 size={22} /> : <Maximize2 size={22} />}</button>}
      </div>
      <div className="stack gap-3 center" style={{ alignItems: 'center' }}>
        <span className="eyebrow">{t.paused ? 'Paused' : PHASE_LABEL[t.phase]} - {sub.name}</span>
        <span className={`focus-time num${t.paused ? ' is-paused fx-loop' : ''}`}>{formatTimer(t.display)}</span>
      </div>
      {t.countsDown && <div className="focus-bar"><ProgressBar value={t.progress} label="Timer progress" /></div>}
      <div className="focus-controls">
        {t.idle && <Button size="lg" icon={Play} onClick={() => acts.start()}>Start</Button>}
        {t.running && <Button size="lg" variant="secondary" icon={Pause} onClick={() => acts.pause()}>Pause</Button>}
        {t.paused && <Button size="lg" icon={Play} onClick={() => acts.resume()}>Resume</Button>}
        {!t.idle && <Button size="lg" variant="secondary" icon={Square} onClick={stop}>{t.isBreak ? 'End' : 'Save'}</Button>}
      </div>
    </div>
  );
}
