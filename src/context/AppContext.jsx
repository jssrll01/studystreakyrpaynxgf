import { createContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { reducer } from './appReducer';
import { createDefaultState, normalizeState } from '../data/defaults';
import { STORAGE_KEY, BACKUP_KEY, CORRUPT_KEY, readRaw, writeRaw } from '../utils/storage';
import { applyAppearance } from '../utils/appearance';
import { setAudioConfig } from '../utils/sound';
import { setHapticsEnabled } from '../utils/haptics';
import { useToday } from '../hooks/useToday';

export const AppCtx = createContext(null);

function loadState() {
  const raw = readRaw(STORAGE_KEY);
  if (raw == null) return createDefaultState();
  try {
    return normalizeState(JSON.parse(raw));
  } catch {
    writeRaw(CORRUPT_KEY, raw);
    const backup = readRaw(BACKUP_KEY);
    if (backup) {
      try { return normalizeState(JSON.parse(backup)); } catch { /* fall through */ }
    }
    return createDefaultState();
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, createDefaultState);
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const today = useToday();
  const stateRef = useRef(state);
  const last = useRef({ timer: null, sessions: null });

  useEffect(() => {
    dispatch({ type: 'HYDRATE', payload: loadState() });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    stateRef.current = state;
    const flush = () => {
      const { ui, ...persist } = stateRef.current;
      const ok = writeRaw(STORAGE_KEY, JSON.stringify(persist));
      setSaveError((prev) => (prev === !ok ? prev : !ok));
    };
    const immediate = last.current.timer !== state.timer || last.current.sessions !== state.sessions;
    last.current = { timer: state.timer, sessions: state.sessions };
    if (immediate) { flush(); return undefined; }
    const id = setTimeout(flush, 250);
    return () => clearTimeout(id);
  }, [state, ready]);

  useEffect(() => {
    const flush = () => {
      if (!ready) return;
      const { ui, ...persist } = stateRef.current;
      writeRaw(STORAGE_KEY, JSON.stringify(persist));
    };
    const onHide = () => { if (document.visibilityState === 'hidden') flush(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flush);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flush);
    };
  }, [ready]);

  const settings = state.settings;
  useEffect(() => {
    applyAppearance(settings);
    if (settings.theme !== 'auto' && settings.motion !== 'full') return undefined;
    const mqs = [window.matchMedia('(prefers-color-scheme: dark)'), window.matchMedia('(prefers-reduced-motion: reduce)')];
    const on = () => applyAppearance(stateRef.current.settings);
    mqs.forEach((m) => m.addEventListener && m.addEventListener('change', on));
    return () => mqs.forEach((m) => m.removeEventListener && m.removeEventListener('change', on));
  }, [settings]);

  useEffect(() => {
    setAudioConfig({ enabled: settings.sound, volume: settings.volume });
    setHapticsEnabled(settings.haptics);
  }, [settings.sound, settings.volume, settings.haptics]);

  useEffect(() => {
    if (!ready) return;
    dispatch({ type: 'DAY_CHECK', today });
    const { ui, ...persist } = stateRef.current;
    if (readRaw('studystreak.backupday') !== today) {
      if (writeRaw(BACKUP_KEY, JSON.stringify(persist))) writeRaw('studystreak.backupday', today);
    }
  }, [ready, today]);

  const value = useMemo(() => ({ state, dispatch, ready, today, saveError }), [state, ready, today, saveError]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}
