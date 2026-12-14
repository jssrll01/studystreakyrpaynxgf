import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle } from 'lucide-react';
import { uid } from '../utils/ids';

const ToastCtx = createContext(null);
const ICONS = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());

  const remove = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((p) => p.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setItems((p) => p.filter((t) => t.id !== id)), 220);
  }, []);

  const push = useCallback((message, opts = {}) => {
    const id = uid('t');
    const duration = opts.duration ?? (opts.action ? 6000 : 3200);
    setItems((p) => [...p.slice(-2), { id, message, type: opts.type || 'info', action: opts.action, duration }]);
    timers.current.set(id, setTimeout(() => remove(id), duration));
    return id;
  }, [remove]);

  const api = useMemo(() => ({
    push,
    dismiss: remove,
    success: (m, o) => push(m, { ...o, type: 'success' }),
    error: (m, o) => push(m, { ...o, type: 'error' }),
    info: (m, o) => push(m, { ...o, type: 'info' }),
    warning: (m, o) => push(m, { ...o, type: 'warning' }),
    undo: (m, onUndo) => push(m, { type: 'info', duration: 6000, action: { label: 'Undo', onClick: onUndo } }),
  }), [push, remove]);

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="toast-host" role="status" aria-live="polite">
        {items.map((t) => {
          const Icon = ICONS[t.type] || Info;
          return (
            <div key={t.id} className={`toast toast-${t.type}${t.leaving ? ' is-leaving' : ''}`}>
              <span className="toast-icon"><Icon size={20} /></span>
              <span className="toast-msg">{t.message}</span>
              {t.action && (
                <button type="button" className="toast-action" onClick={() => { t.action.onClick?.(); remove(t.id); }}>
                  {t.action.label}
                </button>
              )}
              <span className="toast-bar" style={{ animationDuration: `${t.duration}ms` }} />
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const v = useContext(ToastCtx);
  if (!v) throw new Error('useToast must be used inside ToastProvider');
  return v;
}
