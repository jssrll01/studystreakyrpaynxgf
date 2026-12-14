import { useState } from 'react';
import { Clock } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { formatHM, pad2 } from '../utils/time';

export default function TimePicker({ value = '18:00', onChange, format = '24', label }) {
  const [open, setOpen] = useState(false);
  const [h = 0, m = 0] = String(value).split(':').map(Number);
  const set = (nh, nm) => onChange(`${pad2(nh)}:${pad2(nm)}`);
  const hourLabel = (i) => (format === '12' ? `${i % 12 || 12}${i >= 12 ? 'p' : 'a'}` : pad2(i));

  return (
    <>
      <button type="button" className="field-btn" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <Clock size={18} />
        <span>{formatHM(value, format)}</span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={label || 'Select time'} variant="sheet" footer={<Button block onClick={() => setOpen(false)}>Done</Button>}>
        <div className="stack gap-6">
          <div className="stack gap-2">
            <p className="eyebrow">Hour</p>
            <div className="tgrid">
              {Array.from({ length: 24 }, (_, i) => (
                <button key={i} type="button" className={`tcell${i === h ? ' is-selected' : ''}`} onClick={() => set(i, m)}>{hourLabel(i)}</button>
              ))}
            </div>
          </div>
          <div className="stack gap-2">
            <p className="eyebrow">Minute</p>
            <div className="tgrid">
              {Array.from({ length: 12 }, (_, i) => i * 5).map((mm) => (
                <button key={mm} type="button" className={`tcell${mm === m ? ' is-selected' : ''}`} onClick={() => set(h, mm)}>{pad2(mm)}</button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
