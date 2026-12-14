import { useContext } from 'react';
import { AppCtx } from '../context/AppContext';

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
export const useSettings = () => useApp().state.settings;
