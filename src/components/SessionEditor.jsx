import { useEffect, useState } from 'react';
import { Heart, Star, Trash2 } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useToast } from '../context/ToastContext';
import Modal from './Modal';
import Button from './Button';
import Dropdown from './Dropdown';
import DatePicker from './DatePicker';
import TimePicker from './TimePicker';
import Stepper from './Stepper';
import Chip from './Chip';
import RatingRow from './RatingRow';
import Toggle, { SettingRow } from './Toggle';
import { toKey, pad2, todayKey, fromKey } from '../utils/time';

const hm = (ts) => { const d = new Date(ts); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const stamp = (dateKey, time) => {
  const d = fromKey(dateKey);
  const [h, m] = time.split(':').map(Number);
  d.setHours(h || 0, m || 0, 0, 0);
  return d.getTime();
};

export default function SessionEditor({ open, session, onClose }) {
  const { state, dispatch } = useApp();
  const toast = useToast();
  const s = state.settings;
  const isNew = !session;
  const [f, setF] = useState(null);
  const set = (p) => setF((x) => ({ ...x, ...p }));

  useEffect(() => {
    if (!open) return;
    if (session) {
      setF({ subjectId: session.subjectId, date: session.dateKey, time: hm(session.start), min: Math.max(1, Math.round(session.duration / 60)), note: session.note || '', mood: session.mood || 0, focus: session.focus || 0, favorite: !!session.favorite });
    } else {
      const ts = Date.now() - 30 * 60000;
      setF({ subjectId: state.timer.subjectId, date: toKey(ts), time: hm(ts), min: 30, note: '', mood: 0, focus: 0, favorite: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, session]);

  if (!f) return null;
  const subjects = state.subjects
    .filter((x) => !x.archived || (session && x.id === session.subjectId))
    .map((x) => ({ value: x.id, label: x.name, color: x.color }));

  const save = () => {
    const start = stamp(f.date, f.time);
    if (start > Date.now() + 60000) { toast.error('Start time is in the future'); return; }
    if (isNew) {
      dispatch({ type: 'SESSION_ADD', payload: { subjectId: f.subjectId, start, duration: f.min * 60, mode: 'stopwatch', note: f.note.trim().slice(0, 500) } });
      toast.success('Session added');
    } else {
      const patch = { subjectId: f.subjectId, note: f.note.trim().slice(0, 500), mood: f.mood, focus: f.focus, favorite: f.favorite };
      if (f.date !== session.dateKey || f.time !== hm(session.start)) patch.start = start;
      if (f.min !== Math.max(1, Math.round(session.duration / 60))) patch.duration = f.min * 60;
      dispatch({ type: 'SESSION_UPDATE', id: session.id, patch });
      toast.success('Session updated');
    }
    onClose();
  };

  const del = () => {
    const copy = session;
    dispatch({ type: 'SESSION_DELETE', id: copy.id });
    onClose();
    toast.undo('Session deleted', () => dispatch({ type: 'SESSION_RESTORE', session: copy }));
  };

  return (
    <Modal open={open} onClose={onClose} title={isNew ? 'Add session' : 'Edit session'} variant="sheet"
      footer={isNew ? (
        <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save}>Add</Button></>
      ) : (
        <><Button variant="secondary" icon={Trash2} onClick={del}>Delete</Button><Button onClick={save}>Save</Button></>
      )}>
      <div className="stack gap-4">
        <div className="field"><span className="field-label">Subject</span><Dropdown label="Subject" value={f.subjectId} options={subjects} onChange={(v) => set({ subjectId: v })} /></div>
        <div className="grid-2">
          <div className="field"><span className="field-label">Date</span><DatePicker value={f.date} max={todayKey()} weekStart={s.weekStart} label="Session date" onChange={(v) => set({ date: v })} /></div>
          <div className="field"><span className="field-label">Start time</span><TimePicker value={f.time} format={s.timeFormat} label="Start time" onChange={(v) => set({ time: v })} /></div>
        </div>
        <div className="field"><span className="field-label">Duration</span><Stepper value={f.min} min={1} max={720} step={5} unit="min" label="duration" onChange={(v) => set({ min: v })} /></div>
        <div className="field">
          <span className="field-label">Notes</span>
          <textarea className="textarea allow-select" maxLength={500} value={f.note} placeholder="What did you work on?" onChange={(e) => set({ note: e.target.value })} />
          {state.templates.length > 0 && (
            <div className="chips hide-scroll">
              {state.templates.map((t) => <Chip key={t.id} onClick={() => set({ note: (f.note ? `${f.note}\n` : '') + t.text })}>{t.name}</Chip>)}
            </div>
          )}
        </div>
        {!isNew && (
          <>
            <RatingRow label="Mood" icon={Heart} value={f.mood} onChange={(v) => set({ mood: v })} />
            <RatingRow label="Focus" icon={Star} value={f.focus} onChange={(v) => set({ focus: v })} />
            <SettingRow title="Favorite" desc="Pin this session in your favorites filter"><Toggle checked={f.favorite} label="Favorite" onChange={(v) => set({ favorite: v })} /></SettingRow>
          </>
        )}
      </div>
    </Modal>
  );
}
