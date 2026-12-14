import { useEffect, useState } from 'react';

let deferred = null;
const subs = new Set();
const ping = () => subs.forEach((f) => f());

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; ping(); });
  window.addEventListener('appinstalled', () => { deferred = null; ping(); });
}

async function install() {
  if (!deferred) return 'unavailable';
  const d = deferred;
  deferred = null;
  ping();
  try {
    await d.prompt();
    const r = await d.userChoice;
    return r.outcome;
  } catch { return 'error'; }
}

export function useInstall() {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((n) => n + 1);
    subs.add(f);
    return () => { subs.delete(f); };
  }, []);
  const standalone = typeof window !== 'undefined'
    && ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true);
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone;
  return { canInstall: !!deferred && !standalone, standalone, ios, install };
}
