import { Link } from 'react-router-dom';
import { Sun, Moon, Monitor, Check, ChevronRight, Trophy, Target, Info, Palette, Timer as TimerIcon, Volume2, Bell, LayoutGrid, Database, Download, User, Layers, BookOpen, Flag } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useDerived } from '../hooks/useDerived';
import { useToast } from '../context/ToastContext';
import Card from '../components/Card';
import Avatar from '../components/Avatar';
import Tabs from '../components/Tabs';
import Toggle, { SettingRow } from '../components/Toggle';
import Slider from '../components/Slider';
import Stepper from '../components/Stepper';
import Dropdown from '../components/Dropdown';
import TimePicker from '../components/TimePicker';
import Button from '../components/Button';
import InstallCard from '../components/InstallCard';
import SubjectsManager from '../components/settings/SubjectsManager';
import LibraryManager from '../components/settings/LibraryManager';
import DataManager from '../components/settings/DataManager';
import WidgetOrder from '../components/settings/WidgetOrder';
import { ACCENTS, SURFACES, AVATAR_COLORS } from '../data/themes';
import { requestNotifyPermission } from '../utils/notify';
import { play, unlockAudio } from '../utils/sound';
import { formatDuration } from '../utils/time';

function Section({ icon: Icon, title, children }) {
  return (
    <Card className="section reveal">
      <div className="section-head"><span className="section-icon"><Icon size={18} /></span><h2 className="h3">{title}</h2></div>
      <div className="stack gap-2">{children}</div>
    </Card>
  );
}
const SliderRow = ({ title, desc, ...rest }) => (
  <div className="slider-row"><div className="setting-title">{title}</div>{desc && <div className="setting-desc">{desc}</div>}<Slider {...rest} label={title} /></div>
);
const ChoiceRow = ({ title, options, value, onChange }) => (
  <div className="slider-row"><div className="setting-title" style={{ marginBottom: 'var(--s-2)' }}>{title}</div><Tabs ariaLabel={title} options={options} value={value} onChange={onChange} /></div>
);
const LinkRow = ({ to, icon: Icon, label }) => (
  <Link to={to} className="link-row"><Icon size={20} /><span className="grow">{label}</span><ChevronRight size={18} className="faint" /></Link>
);

const THEMES = [{ value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'auto', label: 'Auto', icon: Monitor }];
const DENSITY = [{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }];
const FONT = [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }];
const CORNERS = [{ value: 'sharp', label: 'Sharp' }, { value: 'rounded', label: 'Rounded' }, { value: 'pill', label: 'Soft' }];
const MOTION = [{ value: 'full', label: 'Full' }, { value: 'reduced', label: 'Reduced' }, { value: 'off', label: 'Off' }];
const HOURS = [{ value: '24', label: '24 hour' }, { value: '12', label: '12 hour' }];
const BVIEW = [{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }];
const MODES = [{ value: 'stopwatch', label: 'Stopwatch' }, { value: 'pomodoro', label: 'Pomodoro' }, { value: 'countdown', label: 'Countdown' }];
const WEEK = [{ value: 1, label: 'Monday' }, { value: 0, label: 'Sunday' }, { value: 6, label: 'Saturday' }];

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const d = useDerived();
  const toast = useToast();
  const s = state.settings;
  const p = s.pomodoro;
  const set = (payload) => dispatch({ type: 'SET_SETTINGS', payload });
  const setPomo = (pomodoro) => set({ pomodoro });
  const wake = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const mins = (v) => `${v} min`;

  const toggleReminders = async (on) => {
    if (on) {
      const r = await requestNotifyPermission();
      if (r === 'denied') toast.info('Notifications are blocked. In-app reminders still work.');
    }
    set({ reminders: { enabled: on } });
  };
  const setDefaultMode = (mode) => { set({ defaultMode: mode }); dispatch({ type: 'TIMER_CONFIG', payload: { mode } }); };

  return (
    <div className="page">
      <header className="page-head reveal">
        <Avatar name={state.profile.name} color={state.profile.avatarColor} size={56} />
        <div className="page-head-text"><p className="eyebrow">Level {d.level.level} - {d.rank.title}</p><h1 className="page-title">{state.profile.name || 'Profile'}</h1></div>
      </header>

      <Card className="reveal">
        <LinkRow to="/achievements" icon={Trophy} label="Achievements" />
        <LinkRow to="/challenges" icon={Target} label="Challenges and streak shop" />
        <LinkRow to="/about" icon={Info} label="About and help" />
      </Card>

      <InstallCard dismissible={false} />

      <Section icon={User} title="Profile">
        <label className="field"><span className="field-label">Display name</span><input className="input" maxLength={24} value={state.profile.name} placeholder="Your name" onChange={(e) => dispatch({ type: 'SET_PROFILE', payload: { name: e.target.value } })} /></label>
        <div className="field"><span className="field-label">Avatar color</span>
          <div className="swatches" role="radiogroup" aria-label="Avatar color">
            {AVATAR_COLORS.map((c) => <button key={c} type="button" role="radio" aria-checked={state.profile.avatarColor === c} aria-label={`Color ${c}`} className="swatch" style={{ background: c }} onClick={() => dispatch({ type: 'SET_PROFILE', payload: { avatarColor: c } })}>{state.profile.avatarColor === c && <Check size={18} color="#1C1205" />}</button>)}
          </div>
        </div>
      </Section>

      <Section icon={Palette} title="Appearance">
        <ChoiceRow title="Theme" options={THEMES} value={s.theme} onChange={(v) => set({ theme: v })} />
        <div className="slider-row"><div className="setting-title" style={{ marginBottom: 'var(--s-3)' }}>Accent color</div>
          <div className="swatches" role="radiogroup" aria-label="Accent color">
            {ACCENTS.map((a) => <button key={a.id} type="button" role="radio" aria-checked={s.accent === a.id} aria-label={a.label} className="swatch" style={{ background: a.light.base }} onClick={() => set({ accent: a.id })}>{s.accent === a.id && <Check size={18} color={a.ink} />}</button>)}
          </div>
        </div>
        <div className="slider-row"><div className="setting-title" style={{ marginBottom: 'var(--s-2)' }}>Surface palette</div><Dropdown label="Surface palette" value={s.surface} options={SURFACES} onChange={(v) => set({ surface: v })} /></div>
        <ChoiceRow title="Density" options={DENSITY} value={s.density} onChange={(v) => set({ density: v })} />
        <ChoiceRow title="Font size" options={FONT} value={s.fontSize} onChange={(v) => set({ fontSize: v })} />
        <ChoiceRow title="Corner style" options={CORNERS} value={s.corners} onChange={(v) => set({ corners: v })} />
        <ChoiceRow title="Animation intensity" options={MOTION} value={s.motion} onChange={(v) => set({ motion: v })} />
      </Section>

      <Section icon={TimerIcon} title="Timer">
        <div className="slider-row"><div className="setting-title" style={{ marginBottom: 'var(--s-2)' }}>Default timer mode</div><Dropdown label="Default timer mode" value={s.defaultMode} options={MODES} onChange={setDefaultMode} /></div>
        <SliderRow title="Pomodoro focus length" value={p.work} min={5} max={120} step={1} format={mins} onChange={(v) => setPomo({ work: v })} />
        <SliderRow title="Short break" value={p.short} min={1} max={30} step={1} format={mins} onChange={(v) => setPomo({ short: v })} />
        <SliderRow title="Long break" value={p.long} min={5} max={60} step={1} format={mins} onChange={(v) => setPomo({ long: v })} />
        <SettingRow title="Cycles before long break"><Stepper value={p.cycles} min={2} max={8} label="cycles" onChange={(v) => setPomo({ cycles: v })} /></SettingRow>
        <SettingRow title="Auto-start breaks" desc="Begin the break when focus ends"><Toggle checked={p.autoBreak} label="Auto-start breaks" onChange={(v) => setPomo({ autoBreak: v })} /></SettingRow>
        <SettingRow title="Auto-start next focus" desc="Begin focus when a break ends"><Toggle checked={p.autoStartNext} label="Auto-start next focus" onChange={(v) => setPomo({ autoStartNext: v })} /></SettingRow>
        <SliderRow title="Minimum saved session" desc="Shorter sessions are not saved" value={s.minSessionSec} min={5} max={120} step={5} format={(v) => `${v}s`} onChange={(v) => set({ minSessionSec: v })} />
        <SettingRow title="Keep screen awake" desc={wake ? 'While the timer is running' : 'Not supported on this device'}><Toggle checked={s.keepAwake} disabled={!wake} label="Keep screen awake" onChange={(v) => set({ keepAwake: v })} /></SettingRow>
        <SettingRow title="Idle warning" desc="Remind me when paused for too long"><Toggle checked={s.idleWarning} label="Idle warning" onChange={(v) => set({ idleWarning: v })} /></SettingRow>
        {s.idleWarning && <SettingRow title="Warn after"><Stepper value={s.idleMinutes} min={1} max={60} unit="min" label="idle minutes" onChange={(v) => set({ idleMinutes: v })} /></SettingRow>}
      </Section>

      <Section icon={Flag} title="Goals and time">
        <SliderRow title="Daily goal" value={s.dailyGoalMin} min={10} max={480} step={5} format={(v) => formatDuration(v * 60)} onChange={(v) => set({ dailyGoalMin: v })} />
        <SliderRow title="Weekly goal" value={s.weeklyGoalMin} min={60} max={3000} step={30} format={(v) => formatDuration(v * 60)} onChange={(v) => set({ weeklyGoalMin: v })} />
        <SliderRow title="Streak minimum per day" desc="Minutes needed for a day to count" value={s.streakMinMin} min={1} max={120} step={1} format={mins} onChange={(v) => set({ streakMinMin: v })} />
        <div className="slider-row"><div className="setting-title" style={{ marginBottom: 'var(--s-2)' }}>Week starts on</div><Dropdown label="Week starts on" value={s.weekStart} options={WEEK} onChange={(v) => set({ weekStart: v })} /></div>
        <ChoiceRow title="Time format" options={HOURS} value={s.timeFormat} onChange={(v) => set({ timeFormat: v })} />
      </Section>

      <Section icon={Volume2} title="Sound and haptics">
        <SettingRow title="Sound effects"><Toggle checked={s.sound} label="Sound effects" onChange={(v) => set({ sound: v })} /></SettingRow>
        <SliderRow title="Volume" value={Math.round(s.volume * 100)} min={0} max={100} step={5} format={(v) => `${v}%`} disabled={!s.sound} onChange={(v) => set({ volume: v / 100 })} />
        <Button variant="secondary" size="sm" disabled={!s.sound} onClick={() => { unlockAudio(); play('success'); }}>Play test sound</Button>
        <SettingRow title="Haptic feedback" desc="Vibrate on actions where supported"><Toggle checked={s.haptics} label="Haptic feedback" onChange={(v) => set({ haptics: v })} /></SettingRow>
      </Section>

      <Section icon={Bell} title="Daily reminder">
        <SettingRow title="Remind me to study" desc="Shown in the app, and as a notification if allowed"><Toggle checked={s.reminders.enabled} label="Daily reminder" onChange={toggleReminders} /></SettingRow>
        {s.reminders.enabled && <div className="field"><span className="field-label">Reminder time</span><TimePicker value={s.reminders.time} format={s.timeFormat} label="Reminder time" onChange={(v) => set({ reminders: { time: v } })} /></div>}
      </Section>

      <Section icon={LayoutGrid} title="Home widgets"><WidgetOrder /></Section>

      <Section icon={Trophy} title="Badges">
        <SettingRow title="Show locked badges"><Toggle checked={s.badgeShowLocked} label="Show locked badges" onChange={(v) => set({ badgeShowLocked: v })} /></SettingRow>
        <ChoiceRow title="Badge layout" options={BVIEW} value={s.badgeView} onChange={(v) => set({ badgeView: v })} />
      </Section>

      <Section icon={Layers} title="Subjects"><SubjectsManager /></Section>
      <Section icon={BookOpen} title="Presets and templates"><LibraryManager /></Section>
      <Section icon={Database} title="Data"><DataManager /></Section>
    </div>
  );
}
