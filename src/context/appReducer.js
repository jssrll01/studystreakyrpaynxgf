import { createDefaultState } from '../data/defaults';
import { toKey, addDays } from '../utils/time';
import { uid } from '../utils/ids';
import { clamp } from '../utils/num';
import { elapsedMs, isComplete, targetMsFor, pauseTimer, resumeTimer, IDLE_TIMER } from '../utils/timerEngine';
import { derive, calcStreaks, recoverableDay } from '../utils/stats';
import { BADGES, RARITY, badgeContext } from '../data/badges';
import { levelInfo, xpForSession, makeSession, xpBalance, GOAL_BONUS_XP, FREEZE_COST, RECOVER_COST, MAX_FREEZE } from '../utils/progress';
import { rankFor } from '../data/ranks';
import { getChallenges } from '../data/challenges';
import { goalFor } from '../utils/stats';

function settleBadges(state, events) {
  let s = state;
  const today = toKey(Date.now());
  for (let i = 0; i < 4; i++) {
    const ctx = badgeContext(s, derive(s, today));
    const fresh = BADGES.filter((b) => !s.progress.badges[b.id] && (ctx[b.metric] || 0) >= b.target);
    if (!fresh.length) break;
    const unlocked = { ...s.progress.badges };
    let xp = s.progress.xp;
    fresh.forEach((b) => {
      unlocked[b.id] = Date.now();
      xp += RARITY[b.rarity].xp;
      events.push({ kind: 'badge', title: b.name, subtitle: `${RARITY[b.rarity].label} badge unlocked`, badge: b.id });
    });
    s = { ...s, progress: { ...s.progress, badges: unlocked, xp } };
  }
  return s;
}

function commit(prev, next, events) {
  const evs = [...events];
  const s = settleBadges(next, evs);
  const l0 = levelInfo(prev.progress.xp).level;
  const l1 = levelInfo(s.progress.xp).level;
  if (l1 > l0) evs.push({ kind: 'level', title: `Level ${l1}`, subtitle: `Rank: ${rankFor(l1).title}` });
  if (!evs.length) return s;
  const queue = [...s.ui.celebrations, ...evs.map((e) => ({ ...e, id: uid('c') }))].slice(-8);
  return { ...s, ui: { ...s.ui, celebrations: queue } };
}

function recordSession(state, session) {
  const today = toKey(Date.now());
  const before = derive(state, today);
  let next = { ...state, sessions: [...state.sessions, session] };
  const after = derive(next, today);
  const events = [];
  let xp = session.xp;
  const goalSec = goalFor(state, session.dateKey) * 60;
  const b = before.map.get(session.dateKey) || 0;
  const a = after.map.get(session.dateKey) || 0;
  if (goalSec > 0 && b < goalSec && a >= goalSec) {
    xp += GOAL_BONUS_XP;
    events.push({ kind: 'goal', title: 'Daily goal reached', subtitle: `+${GOAL_BONUS_XP} XP bonus` });
  }
  if (after.streak.current > before.streak.current) {
    events.push({ kind: 'streak', title: `${after.streak.current} day streak`, subtitle: 'Keep the flame alive' });
  }
  next = { ...next, progress: { ...next.progress, xp: next.progress.xp + xp }, ui: { ...next.ui, lastSessionId: session.id } };
  return commit(state, next, events);
}

const alertOf = (message, sound, stale) => ({ id: uid('a'), message, sound, stale });

export function reducer(state, a) {
  switch (a.type) {
    case 'HYDRATE':
      return a.payload;

    case 'RESET': {
      const d = createDefaultState();
      if (a.keepSettings) { d.settings = state.settings; d.profile = { ...state.profile }; d.subjects = state.subjects; d.presets = state.presets; d.templates = state.templates; }
      return d;
    }

    case 'IMPORT':
      return { ...a.payload, ui: state.ui };

    case 'ONBOARD': {
      const p = a.payload;
      return {
        ...state,
        profile: { ...state.profile, name: (p.name || '').trim().slice(0, 24), avatarColor: p.avatarColor || state.profile.avatarColor, onboarded: true, createdAt: Date.now() },
        settings: { ...state.settings, dailyGoalMin: p.dailyGoalMin || state.settings.dailyGoalMin, accent: p.accent || state.settings.accent },
        progress: { ...state.progress, lastCheck: toKey(Date.now()) },
      };
    }

    case 'SET_PROFILE':
      return { ...state, profile: { ...state.profile, ...a.payload } };

    case 'SET_SETTINGS': {
      const p = a.payload;
      const settings = { ...state.settings, ...p };
      if (p.pomodoro) settings.pomodoro = { ...state.settings.pomodoro, ...p.pomodoro };
      if (p.reminders) settings.reminders = { ...state.settings.reminders, ...p.reminders };
      let goalLog = state.goalLog;
      if (p.dailyGoalMin !== undefined && p.dailyGoalMin !== state.settings.dailyGoalMin) {
        const key = toKey(Date.now());
        goalLog = goalLog.length ? goalLog : [{ key: '0000-00-00', min: state.settings.dailyGoalMin }];
        goalLog = [...goalLog.filter((g) => g.key !== key), { key, min: p.dailyGoalMin }].sort((x, y) => (x.key < y.key ? -1 : 1));
      }
      return { ...state, settings, goalLog };
    }

    case 'SUBJECT_ADD': {
      const p = a.payload;
      const subject = { id: uid('sub'), name: (p.name || 'Subject').trim().slice(0, 28), color: p.color || '#F59E0B', goalMin: p.goalMin || 0, archived: false };
      return { ...state, subjects: [...state.subjects, subject] };
    }
    case 'SUBJECT_UPDATE':
      return { ...state, subjects: state.subjects.map((s) => (s.id === a.id ? { ...s, ...a.patch } : s)) };
    case 'SUBJECT_DELETE': {
      const active = state.subjects.filter((s) => !s.archived);
      if (active.length <= 1 && active.some((s) => s.id === a.id)) return state;
      const used = state.sessions.some((s) => s.subjectId === a.id);
      const subjects = used ? state.subjects.map((s) => (s.id === a.id ? { ...s, archived: true } : s)) : state.subjects.filter((s) => s.id !== a.id);
      const fallback = subjects.find((s) => !s.archived).id;
      const timer = state.timer.subjectId === a.id ? { ...state.timer, subjectId: fallback } : state.timer;
      return { ...state, subjects, timer };
    }

    case 'PRESET_ADD':
      return { ...state, presets: [...state.presets, { id: uid('pr'), ...a.payload }] };
    case 'PRESET_DELETE':
      return { ...state, presets: state.presets.filter((p) => p.id !== a.id) };
    case 'TEMPLATE_ADD':
      return { ...state, templates: [...state.templates, { id: uid('tp'), ...a.payload }] };
    case 'TEMPLATE_DELETE':
      return { ...state, templates: state.templates.filter((p) => p.id !== a.id) };

    case 'TIMER_CONFIG': {
      const t = state.timer;
      const p = a.payload;
      const patch = {};
      if (p.subjectId !== undefined) patch.subjectId = p.subjectId;
      if (p.note !== undefined) patch.note = String(p.note).slice(0, 500);
      if (t.status === 'idle') {
        if (p.mode !== undefined && p.mode !== t.mode) { patch.mode = p.mode; patch.phase = 'focus'; patch.cycle = 0; }
        if (p.countdownMin !== undefined) patch.countdownMin = clamp(Math.round(p.countdownMin), 1, 600);
      }
      return { ...state, timer: { ...t, ...patch } };
    }

    case 'TIMER_START': {
      const t = state.timer;
      if (t.status !== 'idle') return state;
      const phase = t.mode === 'pomodoro' ? t.phase : 'focus';
      const targetMs = targetMsFor(t.mode, phase, state.settings, t.countdownMin);
      return { ...state, timer: { ...t, status: 'running', phase, targetMs, startedAt: a.now, accumulated: 0, phaseStart: a.now, pausedAt: 0 } };
    }
    case 'TIMER_PAUSE':
      return state.timer.status === 'running' ? { ...state, timer: pauseTimer(state.timer, a.now) } : state;
    case 'TIMER_RESUME':
      return state.timer.status === 'paused' ? { ...state, timer: resumeTimer(state.timer, a.now) } : state;

    case 'TIMER_STOP': {
      const t = state.timer;
      if (t.status === 'idle') return state;
      const el = elapsedMs(t, a.now);
      const idle = { ...t, ...IDLE_TIMER, mode: t.mode, subjectId: t.subjectId, countdownMin: t.countdownMin, note: '' };
      let next = { ...state, timer: idle };
      const sec = Math.floor(el / 1000);
      if (t.phase === 'focus' && !a.discard && sec >= state.settings.minSessionSec) {
        next = recordSession(next, makeSession({ subjectId: t.subjectId, start: t.phaseStart, end: a.now, duration: sec, mode: t.mode, note: t.note }));
      }
      return next;
    }

    case 'TIMER_SKIP_BREAK': {
      const t = state.timer;
      if (t.phase === 'focus') return state;
      const cycle = t.phase === 'long' ? 0 : t.cycle;
      return { ...state, timer: { ...t, ...IDLE_TIMER, mode: t.mode, subjectId: t.subjectId, countdownMin: t.countdownMin, note: t.note, cycle } };
    }

    case 'TIMER_COMPLETE': {
      const t = state.timer;
      if (!isComplete(t, a.now)) return state;
      const endTime = Math.min(a.now, t.startedAt + (t.targetMs - t.accumulated));
      const overshoot = a.now - endTime;
      const nextStart = overshoot > 30000 ? a.now : endTime;
      const stale = overshoot > 5000;
      const keep = { mode: t.mode, subjectId: t.subjectId, countdownMin: t.countdownMin, note: t.note };
      let next = state;
      if (t.phase === 'focus') {
        const session = makeSession({ subjectId: t.subjectId, start: t.phaseStart, end: endTime, duration: Math.round(t.targetMs / 1000), mode: t.mode, note: t.note });
        next = recordSession(state, session);
      }
      const p = state.settings.pomodoro;
      if (t.mode !== 'pomodoro') {
        return { ...next, timer: { ...IDLE_TIMER, ...keep, note: '' }, ui: { ...next.ui, phaseAlert: alertOf('Countdown complete. Session saved.', 'complete', stale) } };
      }
      const startPhase = (phase, cycle) => ({ ...IDLE_TIMER, ...keep, status: 'running', phase, cycle, targetMs: targetMsFor('pomodoro', phase, state.settings, 0), startedAt: nextStart, phaseStart: nextStart });
      const idlePhase = (phase, cycle) => ({ ...IDLE_TIMER, ...keep, phase, cycle });
      if (t.phase === 'focus') {
        const cycle = t.cycle + 1;
        const nextPhase = cycle % p.cycles === 0 ? 'long' : 'short';
        const timer = p.autoBreak ? startPhase(nextPhase, cycle) : idlePhase(nextPhase, cycle);
        return { ...next, timer, ui: { ...next.ui, phaseAlert: alertOf(`Focus complete. Time for a ${nextPhase === 'long' ? 'long' : 'short'} break.`, 'break', stale) } };
      }
      const cycle = t.phase === 'long' ? 0 : t.cycle;
      const timer = p.autoStartNext ? startPhase('focus', cycle) : idlePhase('focus', cycle);
      return { ...next, timer, ui: { ...next.ui, phaseAlert: alertOf('Break over. Ready to focus.', 'start', stale) } };
    }

    case 'SESSION_ADD': {
      const p = a.payload;
      const duration = Math.round(p.duration);
      if (!(duration > 0)) return state;
      const s = makeSession({ subjectId: p.subjectId, start: p.start, duration, mode: p.mode || 'stopwatch', note: p.note || '' });
      return recordSession(state, s);
    }

    case 'SESSION_UPDATE': {
      const old = state.sessions.find((s) => s.id === a.id);
      if (!old) return state;
      const p = a.patch;
      const merged = { ...old, ...p };
      if (p.duration !== undefined) merged.duration = Math.max(1, Math.round(p.duration));
      if (p.start !== undefined || p.duration !== undefined) {
        merged.dateKey = toKey(merged.start);
        merged.end = merged.start + merged.duration * 1000;
      }
      merged.mood = clamp(Math.round(merged.mood || 0), 0, 5);
      merged.focus = clamp(Math.round(merged.focus || 0), 0, 5);
      merged.xp = xpForSession(merged.duration);
      const delta = merged.xp - (old.xp || 0);
      const next = { ...state, sessions: state.sessions.map((s) => (s.id === a.id ? merged : s)), progress: { ...state.progress, xp: Math.max(0, state.progress.xp + delta) } };
      return commit(state, next, []);
    }

    case 'SESSION_DELETE': {
      const old = state.sessions.find((s) => s.id === a.id);
      if (!old) return state;
      return { ...state, sessions: state.sessions.filter((s) => s.id !== a.id), progress: { ...state.progress, xp: Math.max(0, state.progress.xp - (old.xp || 0)) } };
    }

    case 'SESSION_RESTORE': {
      const s = a.session;
      if (!s || state.sessions.some((x) => x.id === s.id)) return state;
      return { ...state, sessions: [...state.sessions, s], progress: { ...state.progress, xp: state.progress.xp + (s.xp || 0) } };
    }

    case 'DAY_CHECK': {
      const today = a.today;
      const p = state.progress;
      if (!p.lastCheck) return { ...state, progress: { ...p, lastCheck: today } };
      if (p.lastCheck >= today) return state;
      const d = derive(state, today);
      const freeze = new Set(p.freezeUsed);
      let tokens = p.freezeTokens;
      const used = [];
      let key = addDays(p.lastCheck, 1);
      const stop = addDays(today, -1);
      const earliest = addDays(today, -30);
      if (key < earliest) key = earliest;
      while (key <= stop) {
        const q = (d.map.get(key) || 0) >= d.minSec;
        if (!q && !freeze.has(key)) {
          const cur = calcStreaks(d.map, d.minSec, freeze, addDays(key, -1), { pendingEnd: false }).current;
          if (cur > 0 && tokens > 0) { freeze.add(key); tokens--; used.push(key); }
        }
        key = addDays(key, 1);
      }
      const next = { ...state, progress: { ...p, lastCheck: today, freezeTokens: tokens, freezeUsed: [...p.freezeUsed, ...used] } };
      const events = used.length ? [{ kind: 'freeze', title: 'Streak freeze used', subtitle: `${used.length} freeze token${used.length > 1 ? 's' : ''} protected your streak` }] : [];
      return commit(state, next, events);
    }

    case 'BUY_FREEZE': {
      const p = state.progress;
      if (xpBalance(p) < FREEZE_COST || p.freezeTokens >= MAX_FREEZE) return state;
      return { ...state, progress: { ...p, xpSpent: p.xpSpent + FREEZE_COST, freezeTokens: p.freezeTokens + 1 } };
    }

    case 'RECOVER_STREAK': {
      const p = state.progress;
      const d = derive(state, a.today);
      const day = recoverableDay(d.map, d.minSec, d.freeze, a.today);
      if (!day || xpBalance(p) < RECOVER_COST) return state;
      return { ...state, progress: { ...p, xpSpent: p.xpSpent + RECOVER_COST, freezeUsed: [...p.freezeUsed, day] } };
    }

    case 'CLAIM_CHALLENGE': {
      const { daily, weekly } = getChallenges(state, a.today);
      const c = [...daily, ...weekly].find((x) => x.key === a.key);
      if (!c || !c.done || c.claimed) return state;
      const next = { ...state, progress: { ...state.progress, xp: state.progress.xp + c.xp, claimed: { ...state.progress.claimed, [c.key]: Date.now() } } };
      return commit(state, next, []);
    }

    case 'MARK_REMINDER':
      return { ...state, progress: { ...state.progress, lastReminder: a.today } };

    case 'DISMISS_CELEBRATION':
      return { ...state, ui: { ...state.ui, celebrations: state.ui.celebrations.slice(1) } };

    case 'CLEAR_LAST_SESSION':
      return { ...state, ui: { ...state.ui, lastSessionId: null } };

    default:
      return state;
  }
}
