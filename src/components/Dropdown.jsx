import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { useMountTransition } from '../hooks/useMountTransition';

export default function Dropdown({ value, options, onChange, label, placeholder = 'Select', disabled = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const listRef = useRef(null);
  const typed = useRef({ q: '', t: 0 });
  const uid = useId();
  const { mounted, visible } = useMountTransition(open, 180);
  const selIdx = options.findIndex((o) => o.value === value);
  const selected = options[selIdx];

  const place = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const want = Math.min(320, options.length * 44 + 12);
    const below = vh - r.bottom - 12;
    const above = r.top - 12;
    const up = below < Math.min(want, 200) && above > below;
    const maxHeight = Math.max(120, Math.min(want, up ? above : below));
    const width = Math.max(r.width, 180);
    const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
    setPos({ left, width, maxHeight, up, top: up ? undefined : r.bottom + 6, bottom: up ? vh - r.top + 6 : undefined });
  }, [options.length]);

  useLayoutEffect(() => { if (open) place(); }, [open, place]);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => {
      if (listRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onScroll = (e) => { if (!listRef.current?.contains(e.target)) setOpen(false); };
    const onResize = () => setOpen(false);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, pos]);

  const firstEnabled = () => Math.max(0, options.findIndex((o) => !o.disabled));
  const openMenu = () => { setActive(selIdx >= 0 ? selIdx : firstEnabled()); setOpen(true); };
  const next = (from, dir) => {
    let i = from;
    for (let n = 0; n < options.length; n++) {
      i = (i + dir + options.length) % options.length;
      if (!options[i].disabled) return i;
    }
    return from;
  };
  const choose = (i) => {
    const o = options[i];
    if (!o || o.disabled) return;
    onChange(o.value);
    setOpen(false);
    btnRef.current?.focus();
  };

  const onKey = (e) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(k)) { e.preventDefault(); openMenu(); }
      return;
    }
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (k === 'ArrowDown') { e.preventDefault(); setActive((a) => next(a, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive((a) => next(a, -1)); }
    else if (k === 'Home') { e.preventDefault(); setActive(next(-1, 1)); }
    else if (k === 'End') { e.preventDefault(); setActive(next(options.length, -1)); }
    else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(active); }
    else if (k === 'Tab') setOpen(false);
    else if (k.length === 1) {
      const now = Date.now();
      const ty = typed.current;
      ty.q = now - ty.t > 600 ? k.toLowerCase() : ty.q + k.toLowerCase();
      ty.t = now;
      const i = options.findIndex((o) => !o.disabled && String(o.label).toLowerCase().startsWith(ty.q));
      if (i >= 0) setActive(i);
    }
  };

  return (
    <div className={`dd ${className}`}>
      <button
        ref={btnRef} type="button" className="dd-btn" disabled={disabled}
        role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={uid} aria-label={label}
        onClick={() => (open ? setOpen(false) : openMenu())} onKeyDown={onKey}
      >
        <span className={`dd-value${selected ? '' : ' dd-placeholder'}`}>
          {selected?.color && <span className="dot" style={{ background: selected.color }} />}
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={18} className="dd-chev" />
      </button>
      {mounted && pos && createPortal(
        <ul
          id={uid} ref={listRef} role="listbox" aria-label={label}
          className={`dd-menu${visible ? ' is-in' : ''}${pos.up ? ' is-up' : ''}`}
          style={{ left: pos.left, width: pos.width, maxHeight: pos.maxHeight, top: pos.top, bottom: pos.bottom }}
        >
          {options.map((o, i) => (
            <li
              key={String(o.value)} role="option" data-i={i} aria-selected={o.value === value} aria-disabled={o.disabled || undefined}
              className={`dd-opt${i === active ? ' is-active' : ''}${o.value === value ? ' is-selected' : ''}${o.disabled ? ' is-disabled' : ''}`}
              onPointerEnter={() => setActive(i)} onClick={() => choose(i)}
            >
              {o.color && <span className="dot" style={{ background: o.color }} />}
              <span className="dd-opt-label">{o.label}</span>
              {o.value === value && <Check size={18} />}
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </div>
  );
}
