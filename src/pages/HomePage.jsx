import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, ChevronRight, Snowflake, RotateCcw, Zap, Plus } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useDerived } from '../hooks/useDerived';
import { useToast } from '../context/ToastContext';
import Card from '../components/Card';
import Reveal from '../components/Reveal';
import Button from '../components/Button';
import Avatar from '../components/Avatar';
import ProgressRing from '../components/ProgressRing';
import ProgressBar from '../components/ProgressBar';
import CountUp from '../components/CountUp';
import StreakFlame from '../components/StreakFlame';
import Tooltip from '../components/Tooltip';
import EmptyState from '../components/EmptyState';
import SessionRow from '../components/SessionRow';
import InstallCard from '../components/InstallCard';
import { AnimatedHeading } from '../components/TextFx';
import { BarChart } from '../components/charts';
import { getChallenges } from '../data/challenges';
import { RECOVER_COST } from '../utils/progress';
import { lastDays, hourDistribution, productivityScore, subjectOf } from '../utils/stats';
import { formatHMS, formatDuration, formatLongDate, formatHourLabel, greeting, fromKey } from '../utils/time';

function GoalWidget({ d, status, nav }) {
  const label = status === 'idle' ? 'Start studying' : status === 'running' ? 'Back to timer' : 'Resume timer';
  return (
    <Card className="goal-card">
      <ProgressRing value={d.goalPct} size={200} stroke={14} label="Daily goal progress">
        <span className="eyebrow">Today</span>
        <CountUp className="ring-time" value={d.todaySec} duration={900} format={(v) => formatHMS(v * 1000)} />
        <span className="text-sm muted">{d.goalSec > 0 ? `${Math.round(d.goalPct * 100)}% of ${formatDuration(d.goalSec)}` : 'No daily goal'}</span>
      </ProgressRing>
      <p className="muted center">{d.goalSec <= 0 ? 'Set a daily goal in Settings.' : d.goalPct >= 1 ? 'Daily goal reached. Great work.' : `${formatDuration(d.remainingSec)} left to reach your goal`}</p>
      <Button block size="lg" icon={Play} onClick={() => nav('/timer')}>{label}</Button>
    </Card>
  );
}

function StreakWidget({ d, state, today, dispatch, toast }) {
  const st = d.streak;
  const week = lastDays(d.map, today, 7);
  const min = state.settings.streakMinMin;
  const msg = st.todayDone ? 'Streak extended today. Nice work.' : st.current > 0 ? `Study ${min} minutes today to extend your streak.` : `Study ${min} minutes to start a streak.`;
  const recover = () => { dispatch({ type: 'RECOVER_STREAK', today }); toast.success('Streak recovered'); };
  return (
    <Card>
      <div className="row between">
        <div className="row gap-3">
          <StreakFlame size={44} lit={st.current > 0} />
          <div>
            <div className="row gap-2" style={{ alignItems: 'baseline' }}>
              <CountUp className="streak-num" value={st.current} />
              <span className="muted">day streak</span>
            </div>
            <p className="text-sm faint">Longest {st.longest} days</p>
          </div>
        </div>
        <Tooltip text="Freeze tokens protect a missed day">
          <span className="pill pill-accent"><Snowflake size={14} />{state.progress.freezeTokens}</span>
        </Tooltip>
      </div>
      <div className="week-dots" aria-label="Last 7 days">
        {week.map((w) => (
          <div key={w.key} className={`wd${w.sec >= d.minSec ? ' is-on' : ''}${d.freeze.has(w.key) ? ' is-freeze' : ''}${w.key === today ? ' is-today' : ''}`}>
            <span>{fromKey(w.key).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
          </div>
        ))}
      </div>
      <p className="text-sm muted" style={{ marginTop: 'var(--s-4)' }}>{msg}</p>
      <div className="row between wrap" style={{ marginTop: 'var(--s-3)' }}>
        {d.recoverable ? (
          <Button size="sm" variant="secondary" icon={RotateCcw} disabled={d.balance < RECOVER_COST} onClick={recover}>Recover streak ({RECOVER_COST} XP)</Button>
        ) : <span />}
        <Link to="/challenges" className="link-inline">Streak shop <ChevronRight size={16} /></Link>
      </div>
    </Card>
  );
}

function TotalsWidget({ d }) {
  const items = [['Today', d.todaySec], ['This week', d.weekSec], ['This month', d.monthSec], ['All time', d.allSec]];
  return (
    <div className="grid-2">
      {items.map(([l, v]) => (
        <Card key={l}><div className="stat"><span className="stat-label">{l}</span><span className="stat-value">{formatHMS(v * 1000)}</span></div></Card>
      ))}
    </div>
  );
}

function QuestsWidget({ state, today }) {
  const { daily } = useMemo(() => getChallenges(state, today),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.sessions, state.settings.dailyGoalMin, state.settings.weekStart, state.goalLog, state.progress.claimed, today]);
  return (
    <Card>
      <div className="section-title" style={{ marginBottom: 'var(--s-4)' }}>
        <h2>Daily quests</h2>
        <Link to="/challenges" className="link-inline">All <ChevronRight size={16} /></Link>
      </div>
      <div className="stack gap-4">
        {daily.map((c) => (
          <div key={c.key} className="quest-item">
            <div className="row between"><span className="setting-title">{c.title}</span><span className="text-sm muted">{c.claimed ? 'Claimed' : c.done ? 'Ready to claim' : `${c.value}/${c.target}`}</span></div>
            <ProgressBar value={c.pct} label={c.title} />
          </div>
        ))}
      </div>
    </Card>
  );
}

function WeekWidget({ d, today, state }) {
  const days = lastDays(d.map, today, 7).map((x) => ({ label: fromKey(x.key).toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3), value: x.sec, highlight: x.key === today }));
  const goal = state.settings.weeklyGoalMin * 60;
  return (
    <Card>
      <div className="section-title"><h2>This week</h2><span className="text-sm muted">{formatDuration(d.weekSec)} of {formatDuration(goal)}</span></div>
      <div style={{ margin: 'var(--s-3) 0 var(--s-4)' }}><ProgressBar value={goal > 0 ? d.weekSec / goal : 0} label="Weekly goal" /></div>
      <BarChart data={days} goal={d.goalSec} height={170} ariaLabel="Study time for the last 7 days" />
    </Card>
  );
}

function RecentWidget({ state, nav }) {
  const recent = useMemo(() => [...state.sessions].sort((a, b) => b.start - a.start).slice(0, 4), [state.sessions]);
  return (
    <div className="stack gap-3">
      <div className="section-title"><h2>Recent sessions</h2><Link to="/history" className="link-inline">History <ChevronRight size={16} /></Link></div>
      {recent.length === 0 ? (
        <Card><EmptyState icon={Plus} title="No sessions yet" text="Start the timer to record your first study session." action={<Button size="sm" onClick={() => nav('/timer')}>Open timer</Button>} /></Card>
      ) : (
        <div className="list">
          {recent.map((s, i) => <SessionRow key={s.id} s={s} i={i} subject={subjectOf(state.subjects, s.subjectId)} timeFormat={state.settings.timeFormat} onOpen={() => nav('/history')} />)}
        </div>
      )}
    </div>
  );
}

function InsightWidget({ state, d, today }) {
  const score = productivityScore(state, d.map, today);
  const hours = useMemo(() => hourDistribution(state.sessions), [state.sessions]);
  const max = Math.max(...hours);
  const best = max > 0 ? hours.indexOf(max) : -1;
  return (
    <Card>
      <div className="row gap-4">
        <ProgressRing value={score / 100} size={88} stroke={9} label="Productivity score"><span className="num h3">{score}</span></ProgressRing>
        <div className="grow">
          <h3 className="h3">Productivity score</h3>
          <p className="text-sm muted">{best >= 0 ? `You study best around ${formatHourLabel(best, state.settings.timeFormat)}.` : 'Record a few sessions to see your best study time.'}</p>
        </div>
      </div>
      <div className="stack gap-2" style={{ marginTop: 'var(--s-5)' }}>
        <div className="row between text-sm">
          <span className="row gap-2"><Zap size={16} />Level {d.level.level} - {d.rank.title}</span>
          <span className="muted">{d.level.into} / {d.level.needed} XP</span>
        </div>
        <ProgressBar value={d.level.progress} label="Level progress" />
      </div>
    </Card>
  );
}

const WIDGETS = { goal: GoalWidget, streak: StreakWidget, totals: TotalsWidget, quests: QuestsWidget, week: WeekWidget, recent: RecentWidget, insight: InsightWidget };

export default function HomePage() {
  const { state, dispatch, today } = useApp();
  const d = useDerived();
  const toast = useToast();
  const nav = useNavigate();
  const ctx = { state, d, today, dispatch, toast, nav, status: state.timer.status };
  const name = state.profile.name;
  const visible = state.settings.widgets.filter((w) => w.visible && WIDGETS[w.id]);
  return (
    <div className="page">
      <header className="page-head reveal">
        <div className="page-head-text">
          <p className="eyebrow">{formatLongDate(today)}</p>
          <AnimatedHeading className="page-title" text={`${greeting()}${name ? `, ${name}` : ''}`} />
        </div>
        <button type="button" className="icon-btn" aria-label="Open profile" onClick={() => nav('/settings')}><Avatar name={name} color={state.profile.avatarColor} size={44} /></button>
      </header>
      <InstallCard />
      {visible.map((w, i) => { const W = WIDGETS[w.id]; return <Reveal key={w.id} i={i + 1}><W {...ctx} /></Reveal>; })}
      {visible.length === 0 && <EmptyState title="All widgets hidden" text="Turn widgets back on from Settings, Home widgets." action={<Button size="sm" onClick={() => nav('/settings')}>Open settings</Button>} />}
    </div>
  );
}
