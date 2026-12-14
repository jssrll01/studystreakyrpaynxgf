let ctx = null;
const cfg = { enabled: true, volume: 0.6 };

export function setAudioConfig(c) { Object.assign(cfg, c); }

function getCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch { return null; }
  return ctx;
}

export function unlockAudio() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

const PATTERNS = {
  start: [[523, 0, 0.09], [784, 0.09, 0.14]],
  pause: [[659, 0, 0.08], [440, 0.08, 0.14]],
  complete: [[784, 0, 0.14], [988, 0.16, 0.14], [1175, 0.32, 0.3]],
  success: [[659, 0, 0.1], [784, 0.1, 0.1], [1047, 0.2, 0.28]],
  badge: [[880, 0, 0.1], [1109, 0.1, 0.1], [1319, 0.2, 0.1], [1760, 0.3, 0.32]],
  tick: [[1200, 0, 0.03]],
  break: [[587, 0, 0.12], [440, 0.14, 0.22]],
  error: [[220, 0, 0.22]],
};

export function play(name) {
  if (!cfg.enabled || cfg.volume <= 0) return;
  const c = getCtx();
  const notes = PATTERNS[name];
  if (!c || !notes) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const t0 = c.currentTime + 0.01;
  notes.forEach(([freq, delay, len]) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const peak = Math.max(0.0002, 0.2 * cfg.volume);
    gain.gain.setValueAtTime(0.0001, t0 + delay);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + len);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0 + delay);
    osc.stop(t0 + delay + len + 0.03);
  });
}
