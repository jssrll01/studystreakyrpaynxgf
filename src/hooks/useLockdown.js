import { useEffect } from 'react';

const isEditable = (el) => !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);

export function useLockdown() {
  useEffect(() => {
    const stop = (e) => e.preventDefault();
    const onContext = (e) => { if (!isEditable(e.target)) e.preventDefault(); };
    const onSelect = (e) => { if (!isEditable(e.target)) e.preventDefault(); };
    const onCopy = (e) => { if (!isEditable(e.target)) e.preventDefault(); };
    const onDrag = (e) => { const t = e.target; if (t && (t.tagName === 'IMG' || t.tagName === 'A' || t.tagName === 'svg')) e.preventDefault(); };
    const onKey = (e) => {
      const k = e.key;
      const ctrl = e.ctrlKey || e.metaKey;
      if (/^F([1-9]|1[0-2])$/.test(k) && k !== 'F5') { e.preventDefault(); return; }
      if (ctrl && e.shiftKey && ['i', 'j', 'c', 'k', 'e'].includes(k.toLowerCase())) { e.preventDefault(); return; }
      if (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k.toLowerCase())) { e.preventDefault(); return; }
      if (ctrl && ['u', 's'].includes(k.toLowerCase())) { e.preventDefault(); return; }
      if (ctrl && ['+', '-', '=', '0'].includes(k)) { e.preventDefault(); return; }
      if (ctrl && k.toLowerCase() === 'a' && !isEditable(e.target)) e.preventDefault();
    };
    const onWheel = (e) => { if (e.ctrlKey) e.preventDefault(); };
    const onTouchMove = (e) => { if (e.touches && e.touches.length > 1) e.preventDefault(); };

    document.addEventListener('contextmenu', onContext);
    document.addEventListener('selectstart', onSelect);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);
    document.addEventListener('dragstart', onDrag);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('gesturestart', stop);
    document.addEventListener('gesturechange', stop);
    document.addEventListener('gestureend', stop);
    window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('selectstart', onSelect);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCopy);
      document.removeEventListener('dragstart', onDrag);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('gesturestart', stop);
      document.removeEventListener('gesturechange', stop);
      document.removeEventListener('gestureend', stop);
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, []);
}
