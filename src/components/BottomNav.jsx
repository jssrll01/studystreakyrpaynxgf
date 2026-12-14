import { Link, useLocation } from 'react-router-dom';
import { Home, Timer, History, BarChart3, User } from 'lucide-react';
import { vibrate } from '../utils/haptics';

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
  { to: '/timer', label: 'Timer', icon: Timer, match: (p) => p.startsWith('/timer') },
  { to: '/history', label: 'History', icon: History, match: (p) => p.startsWith('/history') },
  { to: '/stats', label: 'Stats', icon: BarChart3, match: (p) => p.startsWith('/stats') },
  { to: '/settings', label: 'Profile', icon: User, match: (p) => ['/settings', '/achievements', '/challenges', '/about'].some((x) => p.startsWith(x)) },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const index = NAV_ITEMS.findIndex((i) => i.match(pathname));
  return (
    <nav className="bnav" aria-label="Main">
      <div className="bnav-inner">
        <span className={`bnav-ind${index < 0 ? ' is-hidden' : ''}`} style={{ '--i': Math.max(0, index) }} aria-hidden="true" />
        {NAV_ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className={`bnav-item${i === index ? ' is-active' : ''}`} aria-current={i === index ? 'page' : undefined} onClick={() => vibrate(8)}>
              <Icon size={22} strokeWidth={i === index ? 2.4 : 2} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
