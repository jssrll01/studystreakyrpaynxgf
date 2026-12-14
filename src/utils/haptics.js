let enabled = true;
export const setHapticsEnabled = (v) => { enabled = !!v; };
export function vibrate(pattern = 12) {
  if (!enabled) return;
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch { /* ignore */ }
}
