import { memo, useId } from 'react';
import { addDays, weekStartKey, formatDateLabel, formatDuration } from '../utils/time';

const short = (sec) => (sec >= 3600 ? `${(sec / 3600).toFixed(1)}h` : `${Math.round(sec / 60)}m`);

export const BarChart = memo(function BarChart({ data, height = 180, goal = 0, labelEvery = 1, showValues, ariaLabel = 'Bar chart' }) {
  const gid = useId().replace(/:/g, '');
  const W = 320;
  const top = 16;
  const bottom = 22;
  const ch = height - top - bottom;
  const max = Math.max(60, goal, ...data.map((x) => x.value));
  const slot = W / Math.max(1, data.length);
  const bw = Math.min(30, slot * 0.64);
  const values = showValues === undefined ? data.length <= 8 : showValues;
  const gy = top + ch - (goal / max) * ch;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${height}`} width="100%" role="img" aria-label={ariaLabel}>
      <defs>
        <linearGradient id={`b${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--accent)' }} />
          <stop offset="1" style={{ stopColor: 'var(--accent-strong)' }} />
        </linearGradient>
      </defs>
      <line className="chart-base" x1="0" x2={W} y1={top + ch} y2={top + ch} />
      {goal > 0 && <line className="chart-goal" x1="0" x2={W} y1={gy} y2={gy} />}
      {data.map((d, i) => {
        const h = d.value > 0 ? Math.max(3, (d.value / max) * ch) : 0;
        const x = i * slot + (slot - bw) / 2;
        const y = top + ch - h;
        return (
          <g key={i}>
            {h > 0 && <rect className="chart-bar" x={x} y={y} width={bw} height={h} rx={Math.min(6, bw / 2)} fill={`url(#b${gid})`} opacity={d.highlight ? 1 : 0.6} style={{ '--i': i }} />}
            {values && d.value > 0 && <text className="chart-val" x={x + bw / 2} y={y - 4} textAnchor="middle">{short(d.value)}</text>}
            {i % labelEvery === 0 && <text className="chart-lbl" x={x + bw / 2} y={height - 6} textAnchor="middle">{d.label}</text>}
          </g>
        );
      })}
    </svg>
  );
});

export const Heatmap = memo(function Heatmap({ map, today, weeks = 18, weekStart = 1, goalSec = 3600, minSec = 600 }) {
  const first = weekStartKey(addDays(today, -(weeks - 1) * 7), weekStart);
  const cells = [];
  for (let i = 0; i < weeks * 7; i++) {
    const key = addDays(first, i);
    const sec = map.get(key) || 0;
    const ratio = goalSec > 0 ? sec / goalSec : 0;
    const lvl = key > today ? -1 : sec <= 0 ? 0 : sec < minSec ? 1 : ratio < 0.6 ? 2 : ratio < 1 ? 3 : 4;
    cells.push(<span key={key} className="heat" data-l={lvl} title={`${formatDateLabel(key)}: ${formatDuration(sec)}`} />);
  }
  return (
    <div className="heat-grid" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }} role="img" aria-label="Study calendar heatmap">
      {cells}
    </div>
  );
});

export const Donut = memo(function Donut({ items, size = 140, stroke = 18, children }) {
  const total = items.reduce((a, b) => a + b.value, 0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const mid = size / 2;
  let acc = 0;
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={mid} cy={mid} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        {total > 0 && items.map((it, i) => {
          const len = (it.value / total) * c;
          const seg = Math.max(0, len - 2);
          const el = (
            <circle key={it.id || i} className="donut-seg" cx={mid} cy={mid} r={r} fill="none" stroke={it.color} strokeWidth={stroke}
              strokeDasharray={`${seg} ${c - seg}`} strokeDashoffset={-acc} transform={`rotate(-90 ${mid} ${mid})`} style={{ '--i': i }} />
          );
          acc += len;
          return el;
        })}
      </svg>
      <div className="donut-center">{children}</div>
    </div>
  );
});
