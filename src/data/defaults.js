import { IDLE_TIMER } from '../utils/timerEngine';
import { mergeDefaults, isPlainObject } from '../utils/storage';
import { toKey } from '../utils/time';

export const SCHEMA_VERSION = 1;

export const WIDGET_IDS = ['goal', 'streak', 'totals', 'quests', 'week', 'recent', 'insight'];

export function createDefaultState() {
  return {
    version: SCHEMA_VERSION,
    profile: { name: '', avatarColor: '#F59E0B', onboarded: false, createdAt: Date.now() },
    settings: {
      theme: 'auto', accent: 'amber', surface: 'neutral', density: 'comfortable', fontSize: 'medium',
      corners: 'rounded', motion: 'full',
      sound: true, volume: 0.6, haptics: true,
      defaultMode: 'stopwatch',
      pomodoro: { work: 25, short: 5, long: 15, cycles: 4, autoBreak: true, autoStartNext: false },
      countdownMinutes: 45,
      dailyGoalMin: 120, weeklyGoalMin: 600, weekStart: 1, timeFormat: '24', streakMinMin: 10,
      minSessionSec: 10,
      keepAwake: false, idleWarning: true, idleMinutes: 10,
      reminders: { enabled: false, time: '18:00' },
      widgets: WIDGET_IDS.map((id) => ({ id, visible: true })),
      badgeView: 'grid', badgeShowLocked: true,
    },
    subjects: [
      { id: 'sub_general', name: 'General', color: '#F59E0B', goalMin: 0, archived: false },
      { id: 'sub_math', name: 'Mathematics', color: '#EF4444', goalMin: 0, archived: false },
      { id: 'sub_science', name: 'Science', color: '#10B981', goalMin: 0, archived: false },
      { id: 'sub_lang', name: 'Languages', color: '#0EA5E9', goalMin: 0, archived: false },
      { id: 'sub_read', name: 'Reading', color: '#EC4899', goalMin: 0, archived: false },
    ],
    sessions: [],
    timer: { ...IDLE_TIMER },
    presets: [
      { id: 'pr_pomo', name: 'Pomodoro', mode: 'pomodoro', minutes: 25, subjectId: 'sub_general' },
      { id: 'pr_deep', name: 'Deep work 50', mode: 'countdown', minutes: 50, subjectId: 'sub_general' },
      { id: 'pr_sprint', name: 'Quick sprint 15', mode: 'countdown', minutes: 15, subjectId: 'sub_general' },
      { id: 'pr_open', name: 'Open session', mode: 'stopwatch', minutes: 0, subjectId: 'sub_general' },
    ],
    templates: [
      { id: 'tp_review', name: 'Review notes', text: 'Reviewed notes and summarized the key points.' },
      { id: 'tp_practice', name: 'Practice problems', text: 'Worked through practice problems.' },
      { id: 'tp_read', name: 'Reading', text: 'Read and highlighted the main ideas.' },
    ],
    goalLog: [],
    progress: { xp: 0, xpSpent: 0, freezeTokens: 1, freezeUsed: [], lastCheck: '', lastReminder: '', badges: {}, claimed: {} },
    ui: { celebrations: [], lastSessionId: null, phaseAlert: null },
  };
}

function validSession(s) {
  return isPlainObject(s) && typeof s.id === 'string' && Number.isFinite(s.start) && Number.isFinite(s.duration) && s.duration > 0;
}

function fixTimer(t) {
  const base = { ...IDLE_TIMER, ...(isPlainObject(t) ? t : {}) };
  const nums = ['targetMs', 'startedAt', 'accumulated', 'phaseStart', 'pausedAt', 'cycle', 'countdownMin'];
  for (const k of nums) if (!Number.isFinite(base[k])) base[k] = IDLE_TIMER[k];
  const okStatus = ['idle', 'running', 'paused'].includes(base.status);
  const okMode = ['stopwatch', 'pomodoro', 'countdown'].includes(base.mode);
  const okPhase = ['focus', 'short', 'long'].includes(base.phase);
  if (!okMode) base.mode = 'stopwatch';
  if (!okPhase) base.phase = 'focus';
  const broken = !okStatus
    || (base.status === 'running' && (base.startedAt <= 0 || base.startedAt > Date.now() + 3600000))
    || (base.status !== 'idle' && base.phaseStart <= 0);
  if (broken) {
    return { ...IDLE_TIMER, mode: base.mode, subjectId: base.subjectId, countdownMin: base.countdownMin || 45 };
  }
  return base;
}

export function normalizeState(input) {
  const def = createDefaultState();
  if (!isPlainObject(input)) return def;
  const s = mergeDefaults(def, input);
  s.version = SCHEMA_VERSION;
  s.sessions = s.sessions.filter(validSession).map((x) => ({
    mood: 0, focus: 0, favorite: false, note: '', mode: 'stopwatch', xp: 0, ...x,
    end: Number.isFinite(x.end) ? x.end : x.start + x.duration * 1000,
    dateKey: typeof x.dateKey === 'string' ? x.dateKey : toKey(x.start),
  }));
  const seen = new Set();
  s.subjects = s.subjects.filter((x) => isPlainObject(x) && typeof x.id === 'string' && !seen.has(x.id) && seen.add(x.id));
  if (!s.subjects.some((x) => !x.archived)) s.subjects = def.subjects;
  const known = new Set(WIDGET_IDS);
  const widgets = s.settings.widgets.filter((w) => isPlainObject(w) && known.has(w.id));
  WIDGET_IDS.forEach((id) => { if (!widgets.some((w) => w.id === id)) widgets.push({ id, visible: true }); });
  s.settings.widgets = widgets;
  s.goalLog = s.goalLog.filter((g) => isPlainObject(g) && typeof g.key === 'string' && Number.isFinite(g.min));
  s.timer = fixTimer(s.timer);
  if (!s.subjects.some((x) => x.id === s.timer.subjectId)) s.timer.subjectId = s.subjects.find((x) => !x.archived).id;
  s.ui = def.ui;
  return s;
}
