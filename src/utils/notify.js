export function canNotify() {
  return typeof Notification !== 'undefined' && Notification.permission === 'granted';
}
export async function requestNotifyPermission() {
  if (typeof Notification === 'undefined') return 'unsupported';
  try { return await Notification.requestPermission(); } catch { return 'denied'; }
}
export function notify(title, body) {
  try {
    if (canNotify() && document.hidden) new Notification(title, { body, icon: '/icon-192.png', tag: 'study-streak' });
  } catch { /* ignore */ }
}
