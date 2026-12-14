import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';

function Button({ variant = 'primary', size = 'md', loading = false, success = false, icon: Icon, block = false, className = '', children, onClick, disabled, type = 'button', ...rest }) {
  const [ripples, setRipples] = useState([]);
  const [busy, setBusy] = useState(false);
  const idRef = useRef(0);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const onDown = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = Math.max(r.width, r.height) * 2;
    const id = ++idRef.current;
    setRipples((p) => [...p.slice(-2), { id, x: e.clientX - r.left - s / 2, y: e.clientY - r.top - s / 2, s }]);
    setTimeout(() => { if (mounted.current) setRipples((p) => p.filter((x) => x.id !== id)); }, 650);
  }, []);

  const handleClick = async (e) => {
    if (!onClick) return;
    const res = onClick(e);
    if (res && typeof res.then === 'function') {
      setBusy(true);
      try { await res; } finally { if (mounted.current) setBusy(false); }
    }
  };

  const isLoading = loading || busy;
  const cls = `btn btn-${variant} btn-${size}${block ? ' btn-block' : ''}${isLoading ? ' is-loading' : ''}${success ? ' is-success' : ''} ${className}`;
  return (
    <button type={type} className={cls} disabled={disabled || isLoading} onPointerDown={onDown} onClick={handleClick} {...rest}>
      <span className="btn-ripples" aria-hidden="true">
        {ripples.map((r) => <span key={r.id} className="btn-ripple" style={{ left: r.x, top: r.y, width: r.s, height: r.s }} />)}
      </span>
      <span className="btn-content">{Icon && <Icon size={size === 'sm' ? 16 : 20} />}{children}</span>
      <span className="btn-state btn-spin" aria-hidden="true" />
      <span className="btn-state btn-check" aria-hidden="true"><Check size={22} strokeWidth={3} /></span>
    </button>
  );
}
export default memo(Button);
