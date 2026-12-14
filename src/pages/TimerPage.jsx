import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Pause, Square, Maximize2, SkipForward, Timer as TimerIcon, Hourglass, Coffee } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useDerived } from '../hooks/useDerived';
import { useTimer } from '../hooks/useTimer';
import { useTimerActions } from '../hooks/useTimerActions';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import IconButton from '../components/IconButton';
import Tabs from '../components/Tabs';
import Dropdown from '../components/Dropdown';
import Button from '../components/Button';
import Card from '../components/Card';
import Chip from '../components/Chip';
import Stepper from '../components/Stepper';
import Modal from '../components/Modal';
import ProgressRing from '../components/ProgressRing';
import ProgressBar from '../components/ProgressBar';
import PostSession from '../components/PostSession';
import { subjectOf } from '../utils/stats';
import { PHASE_LABEL } from '../utils/timerEngine';
import { formatTimer, formatHMS } from '../utils/time';

const MODES = [
  { value: 'stopwatch', label: 'Stopwatch', icon: TimerIcon },
  { value: 'pomodoro', label: 'Pomodoro', icon: Coffee },
  { value: 'countdown', label: 'Countdown', icon: Hourglass },
];
const QUICK = [15, 25, 45, 60, 90];

export default function TimerPage() {
  const { state } = useApp();
  const d = useDerived();
  const t = useTimer();
  const acts = useTimerActions();
  const toast = useToast();
  const nav = useNavigate();
  const s = state.settings;
  const storeNote = state.timer.note || '';
  const [finish, setFinish] = useState(false);
  const [note, setNote] = useState(storeNote);
  const subject = subjectOf(state.subjects, state.timer.subjectId);
  const subjects = useMemo(() => state.subjects.filter((x) => !x.archived).map((x) => ({ value: x.id, label: x.name, color: x.color })), [state.subjects]);

  useEffect(() => { setNote(storeNote); }, [storeNote]);
  useEffect(() => {
    if (note === storeNote) return undefined;
    const id = setTimeout(() => acts.configure({ note }), 500);
    return () => clearTimeout(id);
  }, [note, storeNote, acts]);

  const commitNote = () => { if (note !== storeNote) acts.configure({ note }); };
  const start = () => { commitNote(); acts.start(); };
  const onStop = () => { if (t.isBreak) acts.stop(); else setFinish(true); };
  const save = () => { commitNote(); acts.stop(); setFinish(false); };
  const discard = () => { acts.discard(); setFinish(false); toast.info('Session discarded'); };
  const startPreset = (p) => {
    const sid = subjects.some((x) => x.value === p.subjectId) ? p.subjectId : state.timer.subjectId;
    acts.configure({ mode: p.mode, subjectId: sid, countdownMin: p.mode === 'countdown' ? p.minutes : undefined });
    acts.start();
  };

  const ringValue = t.countsDown ? t.progress : (t.elapsed % 3600000) / 3600000;
  const label = t.paused ? 'Paused' : t.idle && t.mode !== 'pomodoro' ? 'Ready' : PHASE_LABEL[t.phase];
  const cycles = s.pomodoro.cycles;
  const tooShort = t.elapsed < s.minSessionSec * 1000;

  return (
    <div className="page">
      <PageHeader title="Timer" subtitle="Accurate in the background" right={<IconButton icon={Maximize2} label="Focus mode" variant="is-accent" onClick={() => nav('/focus')} />} />

      {t.idle ? (
        <Tabs ariaLabel="Timer mode" options={MODES} value={t.mode} onChange={(v) => acts.configure({ mode: v })} />
      ) : (
        <div className="mode-pill"><span className="pill pill-accent">{MODES.find((m) => m.value === t.mode).label}</span></div>
      )}

      <Card className="dial-wrap">
        <ProgressRing value={ringValue} size={272} stroke={16} label="Timer progress">
          <span className="eyebrow">{label}</span>
          <span className={`dial-time num${t.paused ? ' is-paused fx-loop' : ''}`}>{formatTimer(t.display)}</span>
          <span className="text-sm muted">{subject.name}</span>
        </ProgressRing>
        {t.mode === 'pomodoro' && (
          <div className="cycle-dots" aria-label={`Cycle ${Math.min(t.timer.cycle, cycles)} of ${cycles}`}>
            {Array.from({ length: cycles }, (_, i) => <span key={i} className={`cdot${i < t.timer.cycle ? ' is-on' : ''}`} />)}
          </div>
        )}
      </Card>

      <div className="timer-controls">
        {t.idle ? (
          <Button size="lg" icon={Play} onClick={start}>{t.isBreak ? 'Start break' : 'Start'}</Button>
        ) : (
          <>
            {t.running ? <Button size="lg" variant="secondary" icon={Pause} onClick={() => acts.pause()}>Pause</Button> : <Button size="lg" icon={Play} onClick={() => acts.resume()}>Resume</Button>}
            <Button size="lg" variant="secondary" icon={Square} onClick={onStop}>Stop</Button>
          </>
        )}
      </div>
      {t.isBreak && <Button variant="ghost" icon={SkipForward} onClick={() => acts.skipBreak()}>Skip break</Button>}

      {t.idle && t.mode === 'countdown' && (
        <Card>
          <div className="stack gap-3">
            <div className="row between"><span className="setting-title">Countdown length</span>
              <Stepper value={t.timer.countdownMin} min={5} max={600} step={5} unit="min" label="countdown minutes" onChange={(v) => acts.configure({ countdownMin: v })} />
            </div>
            <div className="quick-row hide-scroll">{QUICK.map((m) => <Chip key={m} active={t.timer.countdownMin === m} onClick={() => acts.configure({ countdownMin: m })}>{m} min</Chip>)}</div>
          </div>
        </Card>
      )}
      {t.idle && t.mode === 'pomodoro' && (
        <p className="text-sm muted center">{s.pomodoro.work} min focus, {s.pomodoro.short} min break, long break every {cycles}. <Link to="/settings" className="link-inline">Change</Link></p>
      )}

      <Card>
        <div className="stack gap-4">
          <div className="field"><span className="field-label">Subject</span><Dropdown label="Subject" value={state.timer.subjectId} options={subjects} onChange={(v) => acts.configure({ subjectId: v })} /></div>
          <div className="field">
            <span className="field-label">Session notes</span>
            <textarea className="textarea allow-select" maxLength={500} value={note} placeholder="What are you working on?" onChange={(e) => setNote(e.target.value)} onBlur={commitNote} />
            {state.templates.length > 0 && <div className="chips hide-scroll">{state.templates.map((x) => <Chip key={x.id} onClick={() => setNote((n) => (n ? `${n}\n` : '') + x.text)}>{x.name}</Chip>)}</div>}
          </div>
        </div>
      </Card>

      {t.idle && state.presets.length > 0 && (
        <div className="stack gap-3">
          <h2 className="h3">Quick start</h2>
          <div className="quick-row hide-scroll">{state.presets.map((p) => <Chip key={p.id} onClick={() => startPreset(p)}>{p.name}</Chip>)}</div>
        </div>
      )}

      <Card flat>
        <div className="row between text-sm"><span className="muted">Today</span><span className="num">{formatHMS(d.todaySec * 1000)}</span></div>
        <div style={{ marginTop: 'var(--s-2)' }}><ProgressBar value={d.goalPct} label="Daily goal" /></div>
      </Card>

      <Modal open={finish} onClose={() => setFinish(false)} title="Finish session?" size="sm"
        footer={<><Button variant="secondary" onClick={discard}>Discard</Button><Button onClick={save} data-autofocus>Save</Button></>}>
        <div className="stack gap-2 center">
          <span className="num" style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>{formatHMS(t.elapsed)}</span>
          <p className="muted text-sm">{tooShort ? `Sessions under ${s.minSessionSec} seconds are not saved.` : 'Save this session to your history, or discard it. Close this window to keep going.'}</p>
        </div>
      </Modal>
      <PostSession />
    </div>
  );
}
