import { useEffect, useRef } from 'react';
import { Target, Flame, Zap, Snowflake } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import Button from './Button';
import { BadgeGlyph } from './BadgeIcon';
import { BADGES } from '../data/badges';
import { play } from '../utils/sound';
import { vibrate } from '../utils/haptics';

export function Confetti({ count = 90, duration = 2200, onDone }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const motion = document.documentElement.dataset.motion;
    if (motion === 'off') { if (onDone) onDone(); return undefined; }
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = (canvas.width = window.innerWidth * dpr);
    const h = (canvas.height = window.innerHeight * dpr);
    const cs = getComputedStyle(document.documentElement);
    const colors = ['--accent', '--accent-strong', '--text'].map((v) => cs.getPropertyValue(v).trim() || '#F59E0B').concat('#ffffff');
    const n = motion === 'reduced' ? Math.round(count / 3) : count;
    const parts = Array.from({ length: n }, () => ({
      x: w / 2 + (Math.random() - 0.5) * w * 0.2, y: h * 0.55,
      vx: (Math.random() - 0.5) * 14 * dpr, vy: (-Math.random() * 16 - 6) * dpr, g: 0.42 * dpr,
      s: (4 + Math.random() * 6) * dpr, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)], round: Math.random() < 0.35,
    }));
    const t0 = performance.now();
    let raf;
    const frame = (t) => {
      const p = (t - t0) / duration;
      ctx.clearRect(0, 0, w, h);
      parts.forEach((q) => {
        q.vy += q.g; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.r += q.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p * p);
        ctx.translate(q.x, q.y);
        ctx.rotate(q.r);
        ctx.fillStyle = q.c;
        if (q.round) { ctx.beginPath(); ctx.arc(0, 0, q.s / 2, 0, 6.28); ctx.fill(); }
        else ctx.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2);
        ctx.restore();
      });
      if (p < 1) raf = requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, w, h); if (onDone) onDone(); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} className="confetti" aria-hidden="true" />;
}

const KIND = {
  goal: { icon: Target, label: 'Goal reached' },
  streak: { icon: Flame, label: 'Streak' },
  level: { icon: Zap, label: 'Level up' },
  badge: { icon: Zap, label: 'Badge unlocked' },
  freeze: { icon: Snowflake, label: 'Streak freeze' },
};

export default function CelebrationHost() {
  const { state, dispatch } = useApp();
  const queue = state.ui.celebrations;
  const ev = queue[0];
  const evId = ev ? ev.id : null;

  useEffect(() => {
    if (!evId) return;
    play(ev.kind === 'badge' ? 'badge' : 'success');
    vibrate([20, 40, 20]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evId]);

  if (!ev) return null;
  const meta = KIND[ev.kind] || KIND.goal;
  const Icon = meta.icon;
  const badge = ev.badge ? BADGES.find((b) => b.id === ev.badge) : null;

  return (
    <div className="celebrate" role="alertdialog" aria-live="assertive" aria-label={ev.title}>
      <Confetti key={`c${ev.id}`} />
      <div className="celebrate-card" key={ev.id}>
        <div className="celebrate-icon">
          {badge ? <BadgeGlyph name={badge.icon} size={44} /> : <Icon size={44} />}
        </div>
        <p className="eyebrow">{meta.label}</p>
        <h2>{ev.title}</h2>
        <p className="muted">{ev.subtitle}</p>
        <Button block data-autofocus onClick={() => dispatch({ type: 'DISMISS_CELEBRATION' })}>Continue</Button>
        {queue.length > 1 && <span className="text-xs faint">{queue.length - 1} more to see</span>}
      </div>
    </div>
  );
}
