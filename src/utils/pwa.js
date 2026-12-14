const listeners = new Set();
let waiting = null;
let applying = false;

export function onUpdate(fn) {
  listeners.add(fn);
  if (waiting) fn(waiting);
  return () => { listeners.delete(fn); };
}

export function applyUpdate() {
  if (waiting) {
    applying = true;
    waiting.postMessage({ type: 'SKIP_WAITING' });
  }
}

export function registerSW() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  const announce = (w) => { waiting = w; listeners.forEach((f) => f(w)); };
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!applying || reloading) return;
    reloading = true;
    window.location.reload();
  });
  const start = () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) announce(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) announce(nw);
        });
      });
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
}
