import { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { daysInMonth, formatDateLabel, formatMonthLabel, pad2, todayKey, weekdayNames } from '../utils/time';

export default function DatePicker({ value, onChange, min, max, weekStart = 1, label, placeholder = 'Select date' }) {
  const [open, setOpen] = useState(false);
  const today = todayKey();
  const [view, setView] = useState(() => (value || today).slice(0, 7));
  const [y, m] = view.split('-').map(Number);

  const cells = useMemo(() => {
    const lead = (new Date(y, m - 1, 1).getDay() - weekStart + 7) % 7;
    const out = [];
    for (let i = 0; i < lead; i++) out.push(null);
    for (let d = 1; d <= daysInMonth(y, m); d++) out.push(`${y}-${pad2(m)}-${pad2(d)}`);
    return out;
  }, [y, m, weekStart]);

  const shift = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    setView(`${d.getFullYear()}-${pad2(d.getMonth() + 1)}`);
  };
  const pick = (k) => { onChange(k); setOpen(false); };
  const blocked = (k) => (min && k < min) || (max && k > max);

  return (
    <>
      <button type="button" className="field-btn" aria-haspopup="dialog" onClick={() => { setView((value || today).slice(0, 7)); setOpen(true); }}>
        <Calendar size={18} />
        <span>{value ? formatDateLabel(value) : placeholder}</span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={label || 'Select date'} variant="sheet" footer={<Button variant="secondary" onClick={() => !blocked(today) && pick(today)}>Today</Button>}>
        <div className="cal-head">
          <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={22} /></button>
          <span className="cal-title">{formatMonthLabel(`${view}-01`)}</span>
          <button type="button" className="icon-btn" aria-label="Next month" onClick={() => shift(1)}><ChevronRight size={22} /></button>
        </div>
        <div className="cal-grid" role="grid">
          {weekdayNames(weekStart, 'narrow').map((d, i) => <span key={i} className="cal-dow">{d}</span>)}
          {cells.map((k, i) => (k ? (
            <button
              key={k} type="button" disabled={blocked(k)} aria-label={formatDateLabel(k)}
              className={`cal-day${k === value ? ' is-selected' : ''}${k === today ? ' is-today' : ''}`}
              onClick={() => pick(k)}
            >
              {Number(k.slice(8))}
            </button>
          ) : <span key={`e${i}`} />))}
        </div>
      </Modal>
    </>
  );
}
