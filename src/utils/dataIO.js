import { normalizeState } from '../data/defaults';
import { toKey } from './time';

export function exportData(state) {
  const { ui, ...data } = state;
  const payload = { app: 'study-streak', exportedAt: new Date().toISOString(), data };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `study-streak-backup-${toKey(Date.now())}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
}

export function parseImport(text) {
  let obj;
  try { obj = JSON.parse(text); } catch { throw new Error('That file is not valid JSON.'); }
  const data = obj && obj.app === 'study-streak' && obj.data ? obj.data : obj;
  if (!data || typeof data !== 'object' || !Array.isArray(data.sessions)) {
    throw new Error('This does not look like a Study Streak backup.');
  }
  return normalizeState(data);
}
