import { useEffect, useRef, useState } from 'react';
import { Heart, Star } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import Modal from './Modal';
import Button from './Button';
import RatingRow from './RatingRow';
import { subjectOf } from '../utils/stats';
import { formatHMS } from '../utils/time';

export default function PostSession() {
  const { state, dispatch } = useApp();
  const id = state.ui.lastSessionId;
  const live = id ? state.sessions.find((x) => x.id === id) : null;
  const last = useRef(null);
  if (live) last.current = live;
  const sh = last.current;
  const [mood, setMood] = useState(0);
  const [focus, setFocus] = useState(0);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (live) { setMood(0); setFocus(0); setNote(live.note || ''); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const close = () => dispatch({ type: 'CLEAR_LAST_SESSION' });
  const save = () => {
    if (sh) dispatch({ type: 'SESSION_UPDATE', id: sh.id, patch: { mood, focus, note: note.trim().slice(0, 500) } });
    close();
  };
  const sub = sh ? subjectOf(state.subjects, sh.subjectId) : null;

  return (
    <Modal open={!!live} onClose={close} title="Session saved" variant="sheet"
      footer={<><Button variant="secondary" onClick={close}>Skip</Button><Button onClick={save}>Save</Button></>}>
      {sh && (
        <div className="stack gap-4">
          <div className="stack gap-1 center">
            <span className="num" style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>{formatHMS(sh.duration * 1000)}</span>
            <span className="muted">{sub.name} - +{sh.xp} XP</span>
          </div>
          <RatingRow label="How was your mood?" icon={Heart} value={mood} onChange={setMood} />
          <RatingRow label="How focused were you?" icon={Star} value={focus} onChange={setFocus} />
          <div className="field">
            <span className="field-label">Notes</span>
            <textarea className="textarea allow-select" maxLength={500} value={note} placeholder="Add a short note" onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
      )}
    </Modal>
  );
}
