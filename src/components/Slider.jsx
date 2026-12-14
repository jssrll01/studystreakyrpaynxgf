import { useRef } from 'react';
import { clamp } from '../utils/num';

export default function Slider({ value, min = 0, max = 100, step = 1, onChange, label, format, disabled = false }) {
  const ref = useRef(null);
  const pct = max > min ? (value - min) / (max - min) : 0;

  const commit = (v) => {
    const snapped = clamp(Math.round((v - min) / step) * step + min, min, max);
    const out = +snapped.toFixed(6);
    if (out !== value) onChange(out);
  };
  const fromX = (x) => {
    const rect = ref.current.getBoundingClientRect();
    commit(min + clamp((x - rect.left) / rect.width, 0, 1) * (max - min));
  };
  const down = (e) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromX(e.clientX);
  };
  const move = (e) => {
    if (disabled || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    fromX(e.clientX);
  };
  const key = (e) => {
    if (disabled) return;
    if (e.key === 'Home') { e.preventDefault(); commit(min); return; }
    if (e.key === 'End') { e.preventDefault(); commit(max); return; }
    const big = (max - min) / 10;
    const map = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big };
    if (map[e.key] !== undefined) { e.preventDefault(); commit(value + map[e.key]); }
  };

  return (
    <div className="slider-wrap">
      <div
        ref={ref} className="slider" role="slider" tabIndex={disabled ? -1 : 0}
        aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
        aria-valuetext={format ? format(value) : undefined} aria-disabled={disabled}
        style={{ '--p': pct, opacity: disabled ? 0.5 : 1 }}
        onPointerDown={down} onPointerMove={move} onKeyDown={key}
      >
        <div className="slider-track"><div className="slider-fill" /></div>
        <div className="slider-thumb" />
      </div>
      {format && <span className="slider-val">{format(value)}</span>}
    </div>
  );
}
