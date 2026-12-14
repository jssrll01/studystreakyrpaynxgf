import { memo, useId } from 'react';

function ProgressRing({ value = 0, size = 160, stroke = 12, children, className = '', label }) {
  const id = useId().replace(/:/g, '');
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  const mid = size / 2;
  return (
    <div className={`ring ${className}`} style={{ width: size, height: size }} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id={`rg${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--accent)' }} />
            <stop offset="1" style={{ stopColor: 'var(--accent-strong)' }} />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx={mid} cy={mid} r={r} strokeWidth={stroke} />
        <circle
          className="ring-bar" cx={mid} cy={mid} r={r} strokeWidth={stroke}
          stroke={`url(#rg${id})`} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - v)}
          style={{ opacity: v > 0 ? 1 : 0 }}
          transform={`rotate(-90 ${mid} ${mid})`}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}
export default memo(ProgressRing);
