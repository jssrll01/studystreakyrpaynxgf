export const STORAGE_KEY = 'studystreak.v1';
export const BACKUP_KEY = 'studystreak.v1.backup';
export const CORRUPT_KEY = 'studystreak.v1.corrupt';

export const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function readRaw(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
export function writeRaw(key, value) {
  try { window.localStorage.setItem(key, value); return true; } catch { return false; }
}
export function removeKey(key) {
  try { window.localStorage.removeItem(key); } catch { /* ignore */ }
}
export function readJSON(key, fallback = null) {
  const raw = readRaw(key);
  if (raw == null) return fallback;
  try { const v = JSON.parse(raw); return v ?? fallback; } catch { return fallback; }
}
export function writeJSON(key, value) {
  try { return writeRaw(key, JSON.stringify(value)); } catch { return false; }
}

const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

export function mergeDefaults(def, val) {
  if (Array.isArray(def)) return Array.isArray(val) ? val : clone(def);
  if (isPlainObject(def)) {
    if (!isPlainObject(val)) return clone(def);
    const out = { ...val };
    for (const k of Object.keys(def)) out[k] = mergeDefaults(def[k], val[k]);
    return out;
  }
  if (val === undefined || val === null || typeof val !== typeof def) return def;
  if (typeof def === 'number' && !Number.isFinite(val)) return def;
  return val;
}
