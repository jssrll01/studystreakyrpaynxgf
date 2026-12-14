import { Minus, Plus } from 'lucide-react';
import { clamp } from '../utils/num';

export default function Stepper({ value, onChange, min = 0, max = 999, step = 1, unit, label = '', format }) {
  const set = (v) => onChange(clamp(v, min, max));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="stepper-btn" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => set(value - step)}>
        <Minus size={18} />
      </button>
      <span className="stepper-val" aria-live="polite">
        {format ? format(value) : value}
        {unit && <span className="stepper-unit">{unit}</span>}
      </span>
      <button type="button" className="stepper-btn" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => set(value + step)}>
        <Plus size={18} />
      </button>
    </div>
  );
}
