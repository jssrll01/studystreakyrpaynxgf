import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useMountTransition } from '../hooks/useMountTransition';

let locks = 0;
const lock = () => { if (locks++ === 0) document.documentElement.classList.add('scroll-lock'); };
const unlock = () => { locks = Math.max(0, locks - 1); if (locks === 0) document.documentElement.classList.remove('scroll-lock'); };
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export default function Modal({ open, onClose, title, children, footer, variant = 'dialog', size = 'md', dismissable = true, hideClose = false }) {
  const { mounted, visible } = useMountTransition(open, 260);
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const drag = useRef(null);

  useEffect(() => {
    if (!mounted) return undefined;
    lock();
    return unlock;
  }, [mounted]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const t = setTimeout(() => {
      const el = panelRef.current;
      if (!el) return;
      const f = el.querySelector('[data-autofocus],input,textarea');
      (f || el).focus({ preventScroll: true });
    }, 80);
    const onKey = (e) => {
      if (e.key === 'Escape' && dismissable) { e.stopPropagation(); closeRef.current?.(); return; }
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll(FOCUSABLE)];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      if (prev && prev.focus) prev.focus({ preventScroll: true });
    };
  }, [open, dismissable]);

  const onDown = (e) => {
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (panelRef.current) panelRef.current.style.transition = 'none';
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.dy = dy;
    if (panelRef.current) panelRef.current.style.transform = `translateY(${dy}px)`;
  };
  const onUp = () => {
    if (!drag.current) return;
    const { dy } = drag.current;
    drag.current = null;
    const el = panelRef.current;
    if (el) { el.style.transition = ''; el.style.transform = ''; }
    if (dy > 110 && dismissable) closeRef.current?.();
  };

  if (!mounted) return null;

  return createPortal(
    <div className={`overlay overlay-${variant}${visible ? ' is-in' : ''}`} role="presentation">
      <div className="overlay-backdrop" onClick={dismissable ? () => closeRef.current?.() : undefined} />
      <div ref={panelRef} className={`panel panel-${variant} panel-${size}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        {variant === 'sheet' && (
          <div className="sheet-grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <span />
          </div>
        )}
        {(title || !hideClose) && (
          <header className="panel-head">
            <h2>{title}</h2>
            {!hideClose && (
              <button type="button" className="icon-btn" aria-label="Close" onClick={() => closeRef.current?.()}>
                <X size={20} />
              </button>
            )}
          </header>
        )}
        <div className="panel-body">{children}</div>
        {footer && <footer className="panel-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}
