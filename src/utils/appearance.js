import { ACCENTS } from '../data/themes';

export function resolveTheme(mode) {
  if (mode === 'dark' || mode === 'light') return mode;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyAppearance(s) {
  const root = document.documentElement;
  const theme = resolveTheme(s.theme);
  root.dataset.theme = theme;
  root.dataset.surface = s.surface;
  root.dataset.density = s.density;
  root.dataset.fontsize = s.fontSize;
  root.dataset.corners = s.corners;
  const osReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.dataset.motion = s.motion === 'off' ? 'off' : s.motion === 'reduced' || osReduce ? 'reduced' : 'full';
  const a = ACCENTS.find((x) => x.id === s.accent) || ACCENTS[0];
  const p = a[theme];
  root.style.setProperty('--accent', p.base);
  root.style.setProperty('--accent-strong', p.strong);
  root.style.setProperty('--accent-text', p.text);
  root.style.setProperty('--accent-ink', a.ink);
  try {
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.setAttribute('content', bg || '#F7F5F2');
      m.removeAttribute('media');
    });
  } catch { /* ignore */ }
  return theme;
}
