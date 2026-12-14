export const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

export function formatHMS(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${pad2(total / 3600)}:${pad2((total % 3600) / 60)}:${pad2(total % 60)}`;
}

export function formatTimer(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  if (total >= 3600) return formatHMS(ms);
  return `${pad2(total / 60)}:${pad2(total % 60)}`;
}

export function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${pad2(m)}m`;
  if (m > 0) return `${m}m`;
  return `${s}s`;
}

export function formatHours(sec, digits = 1) {
  return `${(Math.max(0, sec || 0) / 3600).toFixed(digits)}h`;
}

export function toKey(input) {
  const d = input instanceof Date ? input : new Date(input);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export const todayKey = () => toKey(Date.now());

export function fromKey(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function addDays(key, n) {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

export function diffDays(a, b) {
  return Math.round((fromKey(b) - fromKey(a)) / 86400000);
}

export function weekStartKey(key, weekStart = 1) {
  const d = fromKey(key);
  const diff = (d.getDay() - weekStart + 7) % 7;
  d.setDate(d.getDate() - diff);
  return toKey(d);
}

export const monthStartKey = (key) => `${key.slice(0, 8)}01`;
export const daysInMonth = (y, m) => new Date(y, m, 0).getDate();

export function formatClock(ts, format = '24') {
  const d = new Date(ts);
  return formatHM(`${pad2(d.getHours())}:${pad2(d.getMinutes())}`, format);
}

export function formatHM(hm, format = '24') {
  const [hh, mm] = String(hm || '00:00').split(':').map(Number);
  if (format === '12') {
    const suffix = hh >= 12 ? 'PM' : 'AM';
    return `${hh % 12 || 12}:${pad2(mm || 0)} ${suffix}`;
  }
  return `${pad2(hh || 0)}:${pad2(mm || 0)}`;
}

export function formatHourLabel(h, format = '24') {
  return formatHM(`${pad2(h)}:00`, format);
}

export function formatDateLabel(key) {
  return fromKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatLongDate(key) {
  return fromKey(key).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export function formatMonthLabel(key) {
  return fromKey(key).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function relativeDayLabel(key, today = todayKey()) {
  const d = diffDays(key, today);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  return formatDateLabel(key);
}

export function weekdayNames(weekStart = 1, style = 'short') {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(2023, 0, 1 + ((weekStart + i) % 7));
    out.push(d.toLocaleDateString(undefined, { weekday: style }));
  }
  return out;
}

export function greeting(hour = new Date().getHours()) {
  if (hour < 5) return 'Late night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
