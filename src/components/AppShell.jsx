import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import { useToast } from '../context/ToastContext';
import BottomNav from './BottomNav';
import MiniTimer from './MiniTimer';
import TimerEffects from './TimerEffects';
import CelebrationHost from './Celebration';

export default function AppShell() {
  const loc = useLocation();
  const { ready, state, saveError } = useApp();
  const toast = useToast();

  useEffect(() => {
    if (saveError) toast.error('Storage is full or blocked. Export a backup from Settings.', { duration: 6000 });
  }, [saveError, toast]);

  if (ready && !state.profile.onboarded) return <Navigate to="/welcome" replace />;

  const immersive = loc.pathname === '/focus';
  return (
    <div className="shell">
      <TimerEffects />
      <a className="skip-link" href="#main">Skip to content</a>
      <main id="main" className="shell-main">
        <div key={loc.pathname} className="page-transition"><Outlet /></div>
      </main>
      {!immersive && (
        <>
          <MiniTimer />
          <BottomNav />
        </>
      )}
      <CelebrationHost />
    </div>
  );
}
