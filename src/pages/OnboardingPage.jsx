import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Timer, Flame, Trophy, Check } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import Chip from '../components/Chip';
import Slider from '../components/Slider';
import { AnimatedHeading } from '../components/TextFx';
import { ACCENTS, AVATAR_COLORS } from '../data/themes';
import { formatDuration } from '../utils/time';

const FEATURES = [
  { icon: Timer, title: 'Accurate timer', text: 'Stopwatch, Pomodoro and countdown that keep counting with the screen off.' },
  { icon: Flame, title: 'Daily streaks', text: 'Hit your minimum each day to grow your streak. Freeze tokens protect you.' },
  { icon: Trophy, title: 'Rewards', text: 'Earn XP, level up, unlock badges and finish daily quests.' },
];
const TITLES = ['Welcome to Study Streak', 'Set your daily goal', 'How it works'];

export default function OnboardingPage() {
  const { state, dispatch } = useApp();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.name || '');
  const [color, setColor] = useState(state.profile.avatarColor);
  const [goal, setGoal] = useState(state.settings.dailyGoalMin);
  const [accent, setAccent] = useState(state.settings.accent);

  const pickAccent = (id) => { setAccent(id); dispatch({ type: 'SET_SETTINGS', payload: { accent: id } }); };
  const done = () => {
    dispatch({ type: 'ONBOARD', payload: { name, avatarColor: color, dailyGoalMin: goal, accent } });
    nav('/', { replace: true });
  };

  return (
    <div className="onb">
      <div className="onb-dots" aria-label={`Step ${step + 1} of 3`}>{[0, 1, 2].map((i) => <span key={i} className={`onb-dot${i === step ? ' is-on' : ''}`} />)}</div>
      <div className="onb-body">
        <AnimatedHeading key={step} className="page-title" text={TITLES[step]} />
        {step === 0 && (
          <div className="stack gap-6 reveal">
            <p className="muted">Track your study time, build streaks and earn achievements. Let us personalize your space.</p>
            <div className="row gap-4"><Avatar name={name} color={color} size={64} />
              <label className="field grow"><span className="field-label">Your name</span><input className="input" maxLength={24} value={name} placeholder="Optional" onChange={(e) => setName(e.target.value)} /></label>
            </div>
            <div className="swatches" role="radiogroup" aria-label="Avatar color">
              {AVATAR_COLORS.map((c) => <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Color ${c}`} className="swatch" style={{ background: c }} onClick={() => setColor(c)}>{color === c && <Check size={18} color="#1C1205" />}</button>)}
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="stack gap-6 reveal">
            <div className="stack gap-3 center"><span className="num" style={{ fontSize: 'var(--fs-3xl)', fontWeight: 700 }}>{formatDuration(goal * 60)}</span><span className="muted">per day</span></div>
            <Slider value={goal} min={10} max={480} step={5} label="Daily goal" onChange={setGoal} />
            <div className="quick-row hide-scroll">{[30, 60, 90, 120, 180, 240].map((m) => <Chip key={m} active={goal === m} onClick={() => setGoal(m)}>{formatDuration(m * 60)}</Chip>)}</div>
            <div className="stack gap-3"><span className="field-label">Accent color</span>
              <div className="swatches" role="radiogroup" aria-label="Accent color">
                {ACCENTS.map((a) => <button key={a.id} type="button" role="radio" aria-checked={accent === a.id} aria-label={a.label} className="swatch" style={{ background: a.light.base }} onClick={() => pickAccent(a.id)}>{accent === a.id && <Check size={18} color={a.ink} />}</button>)}
              </div>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="stack gap-4">
            {FEATURES.map((f, i) => { const Icon = f.icon; return (
              <div key={f.title} className="row gap-4 reveal" style={{ '--i': i }}><span className="empty-icon" style={{ width: 52, height: 52, flex: 'none' }}><Icon size={24} /></span><div><div className="setting-title">{f.title}</div><div className="text-sm muted">{f.text}</div></div></div>
            ); })}
          </div>
        )}
      </div>
      <div className="row gap-3">
        {step > 0 && <Button variant="secondary" onClick={() => setStep(step - 1)}>Back</Button>}
        <Button className="grow" block onClick={() => (step < 2 ? setStep(step + 1) : done())}>{step < 2 ? 'Continue' : 'Get started'}</Button>
      </div>
    </div>
  );
}
