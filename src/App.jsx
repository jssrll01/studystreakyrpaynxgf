import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell';
import PageSkeleton from './components/Skeleton';
import UpdateBanner from './components/UpdateBanner';
import { useLockdown } from './hooks/useLockdown';
import { useApp } from './hooks/useApp';

const HomePage = lazy(() => import('./pages/HomePage'));
const TimerPage = lazy(() => import('./pages/TimerPage'));
const FocusPage = lazy(() => import('./pages/FocusPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const StatsPage = lazy(() => import('./pages/StatsPage'));
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'));
const ChallengesPage = lazy(() => import('./pages/ChallengesPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const wrap = (Comp, variant) => (
  <Suspense fallback={<PageSkeleton variant={variant} />}><Comp /></Suspense>
);

export default function App() {
  useLockdown();
  const { ready } = useApp();
  if (!ready) return <PageSkeleton variant="home" />;
  return (
    <>
      <Routes>
        <Route path="/welcome" element={wrap(OnboardingPage, 'form')} />
        <Route element={<AppShell />}>
          <Route index element={wrap(HomePage, 'home')} />
          <Route path="timer" element={wrap(TimerPage, 'timer')} />
          <Route path="focus" element={wrap(FocusPage, 'timer')} />
          <Route path="history" element={wrap(HistoryPage, 'list')} />
          <Route path="stats" element={wrap(StatsPage, 'stats')} />
          <Route path="achievements" element={wrap(AchievementsPage, 'grid')} />
          <Route path="challenges" element={wrap(ChallengesPage, 'list')} />
          <Route path="settings" element={wrap(SettingsPage, 'form')} />
          <Route path="about" element={wrap(AboutPage, 'form')} />
          <Route path="*" element={wrap(NotFoundPage, 'form')} />
        </Route>
      </Routes>
      <UpdateBanner />
    </>
  );
}
