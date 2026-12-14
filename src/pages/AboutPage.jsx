import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Flame, RotateCcw } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Button from '../components/Button';

const FAQ = [
  ['How does the timer stay accurate?', 'The timer saves its start time and always calculates elapsed time from the clock. It keeps counting when the tab is in the background, the screen is off, or you close and reopen the app.'],
  ['How do streaks work?', 'Study at least your minimum minutes on a day to count it. Consecutive days build your streak. You can change the minimum in Settings, Goals.'],
  ['What are freeze tokens?', 'A freeze token automatically protects one missed day so your streak survives. Earn them through XP in the Streak shop on the Challenges page.'],
  ['How is XP earned?', 'You earn XP for study time, reaching your daily goal, unlocking badges and claiming challenge rewards. XP raises your level and rank.'],
  ['Where is my data stored?', 'Only in this browser, on your device. Nothing is uploaded. Use Settings, Data to export a JSON backup.'],
  ['How do I install the app?', 'Use the Install app button in Settings or on Home. On iPhone, open the Share menu in Safari and choose Add to Home Screen.'],
];
const KEYS = [['Alt + 1 to 5', 'Jump between main tabs'], ['Space', 'Start, pause or resume on the Timer page'], ['Escape', 'Close dialogs or leave Focus mode']];

function Item({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="acc-item">
      <button type="button" className="acc-btn" aria-expanded={open} onClick={() => setOpen(!open)}><span>{q}</span><ChevronDown size={18} className={`acc-chev${open ? ' is-open' : ''}`} /></button>
      <div className={`acc-body${open ? ' is-open' : ''}`}><div><p className="muted text-sm" style={{ paddingBottom: 'var(--s-4)' }}>{a}</p></div></div>
    </div>
  );
}

export default function AboutPage() {
  const { dispatch } = useApp();
  const nav = useNavigate();
  const replay = () => { dispatch({ type: 'SET_PROFILE', payload: { onboarded: false } }); nav('/welcome'); };
  return (
    <div className="page">
      <PageHeader back="/settings" title="About and help" subtitle="Study Streak version 1.0.0" />
      <Card className="reveal">
        <div className="row gap-4"><span className="empty-icon" style={{ width: 56, height: 56 }}><Flame size={28} /></span><p className="muted grow">Study Streak is a study timer and streak tracker. Record study time, reach daily goals, build streaks and earn achievements.</p></div>
      </Card>
      <Card className="reveal" style={{ '--i': 1 }}>
        <h2 className="h3">Frequently asked questions</h2>
        <div>{FAQ.map(([q, a]) => <Item key={q} q={q} a={a} />)}</div>
      </Card>
      <Card className="reveal" style={{ '--i': 2 }}>
        <h2 className="h3" style={{ marginBottom: 'var(--s-3)' }}>Keyboard shortcuts</h2>
        <div className="stack gap-3">{KEYS.map(([k, v]) => <div key={k} className="row between text-sm"><span className="pill">{k}</span><span className="muted">{v}</span></div>)}</div>
      </Card>
      <Button variant="secondary" icon={RotateCcw} onClick={replay}>Replay walkthrough</Button>
    </div>
  );
}
