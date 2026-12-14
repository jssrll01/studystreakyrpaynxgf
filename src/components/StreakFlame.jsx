import { Flame } from 'lucide-react';

export default function StreakFlame({ size = 28, lit = true, className = '' }) {
  return (
    <span className={`flame ${lit ? 'is-lit' : 'is-dim'} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <Flame size={size} strokeWidth={2.2} className="fx-loop" />
    </span>
  );
}
