import { useMemo, useState } from 'react';
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useDerived } from '../hooks/useDerived';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Reveal from '../components/Reveal';
import Tabs from '../components/Tabs';
import ProgressRing from '../components/ProgressRing';
import ProgressBar from '../components/ProgressBar';
import EmptyState from '../components/EmptyState';
import { BarChart, Heatmap, Donut } from '../components/charts';
import { hourDistribution, lastDays, productivityScore, subjectOf, subjectTotals } from '../utils/stats';
import { addDays, fromKey, pad2, weekStartKey, monthStartKey, formatDuration, formatHMS, formatDateLabel, formatHourLabel, formatMonthLabel } from '../utils/time';

const RANGES = [{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }, { value: 'monthly', label: 'Monthly' }];

const Stat = ({ label, value, sub }) => (
  <div className="stat"><span className="stat-label">{label}</span><span className="stat-value">{value}</span>{sub && <span className="text-xs faint">{sub}</span>}</div>
);

function Delta({ now, prev, unit }) {
  if (prev <= 0) return <span className="text-sm muted">{now > 0 ? `First ${unit} with data` : 'No data yet'}</span>;
  const pct = Math.round(((now - prev) / prev) * 100);
  const up = pct >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return <span className={`delta ${up ? 'is-up' : 'is-down'}`}><Icon size={16} />{up ? '+' : ''}{pct}% vs last {unit}</span>;
}

export default function StatsPage() {
  const { state, today } = useApp();
  const d = useDerived();
  const s = state.settings;
  const [range, setRange] = useState('daily');
  const wsToday = weekStartKey(today, s.weekStart);

  const chart = useMemo(() => {
    if (range === 'daily') {
      const bars = lastDays(d.map, today, 14).map((x) => ({ label: String(Number(x.key.slice(8))), value: x.sec, highlight: x.key === today }));
      return { bars, from: addDays(today, -13), goal: d.goalSec, every: 1, title: 'Last 14 days' };
    }
    if (range === 'weekly') {
      const buckets = new Map();
      d.map.forEach((sec, k) => { const w = weekStartKey(k, s.weekStart); buckets.set(w, (buckets.get(w) || 0) + sec); });
      const bars = Array.from({ length: 12 }, (_, i) => {
        const key = addDays(wsToday, -7 * (11 - i));
        const dt = fromKey(key);
        return { label: `${dt.getMonth() + 1}/${dt.getDate()}`, value: buckets.get(key) || 0, highlight: i === 11 };
      });
      return { bars, from: addDays(wsToday, -77), goal: s.weeklyGoalMin * 60, every: 2, title: 'Last 12 weeks' };
    }
    const [y, m] = today.slice(0, 7).split('-').map(Number);
    const bars = [];
    for (let i = 11; i >= 0; i--) {
      const dt = new Date(y, m - 1 - i, 1);
      bars.push({ key: `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}`, label: dt.toLocaleDateString(undefined, { month: 'short' }), value: 0, highlight: i === 0 });
    }
    const idx = new Map(bars.map((b, i) => [b.key, i]));
    d.map.forEach((sec, k) => { const i = idx.get(k.slice(0, 7)); if (i !== undefined) bars[i].value += sec; });
    return { bars, from: `${bars[0].key}-01`, goal: 0, every: 1, title: 'Last 12 months' };
  }, [range, d.map, d.goalSec, today, s.weekStart, s.weeklyGoalMin, wsToday]);

  const info = useMemo(() => {
    let best = { key: '', sec: 0 };
    let studied = 0;
    d.map.forEach((sec, k) => { if (sec > 0) studied++; if (sec > best.sec) best = { key: k, sec }; });
    const hours = hourDistribution(state.sessions);
    const hMax = Math.max(...hours);
    const bestHour = hMax > 0 ? hours.indexOf(hMax) : -1;
    const last7 = lastDays(d.map, today, 7).reduce((a, x) => a + x.sec, 0);
    const prevStart = addDays(wsToday, -7);
    const prevEnd = addDays(wsToday, -1);
    const ms = monthStartKey(today);
    const pmEnd = addDays(ms, -1);
    const pmStart = monthStartKey(pmEnd);
    let prevWeek = 0; let weekDays = 0; let prevMonth = 0; let monthDays = 0; let monthBest = { key: '', sec: 0 };
    d.map.forEach((sec, k) => {
      if (k >= prevStart && k <= prevEnd) prevWeek += sec;
      if (k >= wsToday && k <= today && sec > 0) weekDays++;
      if (k >= pmStart && k <= pmEnd) prevMonth += sec;
      if (k >= ms && k <= today && sec > 0) { monthDays++; if (sec > monthBest.sec) monthBest = { key: k, sec }; }
    });
    let weekSessions = 0;
    state.sessions.forEach((x) => { if (x.dateKey >= wsToday && x.dateKey <= today) weekSessions++; });
    const top = Object.entries(subjectTotals(state.sessions, ms, today)).sort((a, b) => b[1] - a[1])[0];
    return { best, studied, hours, bestHour, last7, prevWeek, weekDays, weekSessions, prevMonth, monthDays, monthBest, top, ms };
  }, [state.sessions, d.map, today, wsToday]);

  const subj = useMemo(() => {
    const t = subjectTotals(state.sessions, chart.from, today);
    const items = Object.entries(t).map(([id, value]) => {
      const sub = subjectOf(state.subjects, id);
      return { id, label: sub.name, color: sub.color, value };
    }).sort((a, b) => b.value - a.value);
    return { items, total: items.reduce((a, b) => a + b.value, 0) };
  }, [state.sessions, state.subjects, chart.from, today]);

  const todayBy = useMemo(() => subjectTotals(state.sessions, today, today), [state.sessions, today]);
  const goalSubjects = state.subjects.filter((x) => !x.archived && x.goalMin > 0);
  const score = productivityScore(state, d.map, today);
  const count = state.sessions.length;
  const hourBars = info.hours.map((v, h) => ({ label: s.timeFormat === '12' ? `${h % 12 || 12}${h >= 12 ? 'p' : 'a'}` : String(h), value: v, highlight: h === info.bestHour }));
  const goalHistory = [...state.goalLog].reverse();

  if (count === 0) {
    return (
      <div className="page">
        <PageHeader title="Statistics" subtitle="Charts and insights" />
        <EmptyState icon={BarChart3} title="No data yet" text="Record a study session and your charts, averages and insights will appear here." />
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title="Statistics" subtitle="Charts and insights" />
      <Reveal i={1}><Tabs ariaLabel="Chart range" options={RANGES} value={range} onChange={setRange} /></Reveal>

      <Reveal i={2}>
        <Card>
          <div className="section-title" style={{ marginBottom: 'var(--s-3)' }}><h2>{chart.title}</h2>{chart.goal > 0 && <span className="text-xs faint">Dashed line: goal</span>}</div>
          <BarChart key={range} data={chart.bars} goal={chart.goal} labelEvery={chart.every} ariaLabel={chart.title} />
        </Card>
      </Reveal>

      <Reveal i={3}>
        <Card>
          <div className="kv-grid">
            <Stat label="Average per study day" value={formatDuration(info.studied ? d.allSec / info.studied : 0)} />
            <Stat label="Average, last 7 days" value={formatDuration(info.last7 / 7)} />
            <Stat label="Best day" value={info.best.sec ? formatDuration(info.best.sec) : '-'} sub={info.best.key ? formatDateLabel(info.best.key) : ''} />
            <Stat label="Best hour" value={info.bestHour >= 0 ? formatHourLabel(info.bestHour, s.timeFormat) : '-'} />
            <Stat label="Sessions" value={count.toLocaleString()} sub={`${formatDuration(d.allSec / count)} average`} />
            <Stat label="All time" value={formatHMS(d.allSec * 1000)} />
          </div>
        </Card>
      </Reveal>

      <Reveal i={4}>
        <Card>
          <div className="row gap-4">
            <ProgressRing value={score / 100} size={92} stroke={10} label="Productivity score"><span className="num h2">{score}</span></ProgressRing>
            <div className="grow"><h2 className="h3">Productivity score</h2><p className="text-sm muted">Based on consistency, goal completion and focus ratings from the last 7 to 14 days.</p></div>
          </div>
        </Card>
      </Reveal>

      <Reveal i={5}>
        <Card>
          <h2 className="h3" style={{ marginBottom: 'var(--s-3)' }}>Weekly summary</h2>
          <div className="kv-grid">
            <Stat label="This week" value={formatDuration(d.weekSec)} />
            <Stat label="Last week" value={formatDuration(info.prevWeek)} />
            <Stat label="Active days" value={`${info.weekDays} of 7`} />
            <Stat label="Sessions" value={info.weekSessions} />
          </div>
          <div style={{ marginTop: 'var(--s-3)' }}><Delta now={d.weekSec} prev={info.prevWeek} unit="week" /></div>
        </Card>
      </Reveal>

      <Reveal i={6}>
        <Card>
          <h2 className="h3" style={{ marginBottom: 'var(--s-3)' }}>Monthly report - {formatMonthLabel(info.ms)}</h2>
          <div className="kv-grid">
            <Stat label="Total" value={formatDuration(d.monthSec)} />
            <Stat label="Days studied" value={info.monthDays} />
            <Stat label="Daily average" value={formatDuration(info.monthDays ? d.monthSec / info.monthDays : 0)} />
            <Stat label="Best day" value={info.monthBest.sec ? formatDuration(info.monthBest.sec) : '-'} sub={info.monthBest.key ? formatDateLabel(info.monthBest.key) : ''} />
            <Stat label="Top subject" value={info.top ? subjectOf(state.subjects, info.top[0]).name : '-'} sub={info.top ? formatDuration(info.top[1]) : ''} />
            <Stat label="Last month" value={formatDuration(info.prevMonth)} />
          </div>
          <div style={{ marginTop: 'var(--s-3)' }}><Delta now={d.monthSec} prev={info.prevMonth} unit="month" /></div>
        </Card>
      </Reveal>

      <Reveal i={7}>
        <Card>
          <h2 className="h3" style={{ marginBottom: 'var(--s-4)' }}>Subjects - {chart.title.toLowerCase()}</h2>
          {subj.items.length === 0 ? <p className="muted text-sm">No sessions in this range.</p> : (
            <div className="row gap-5 wrap" style={{ alignItems: 'center' }}>
              <Donut items={subj.items} size={140}><span className="num h3">{formatDuration(subj.total)}</span></Donut>
              <div className="stack gap-1 grow" style={{ minWidth: 150 }}>
                {subj.items.slice(0, 6).map((it) => (
                  <div key={it.id} className="legend-row">
                    <span className="dot" style={{ background: it.color }} /><span className="grow ellipsis">{it.label}</span>
                    <span className="text-sm muted num">{Math.round((it.value / subj.total) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </Reveal>

      {goalSubjects.length > 0 && (
        <Card>
          <h2 className="h3" style={{ marginBottom: 'var(--s-4)' }}>Subject goals today</h2>
          <div className="stack gap-4">
            {goalSubjects.map((x) => {
              const sec = todayBy[x.id] || 0;
              return (
                <div key={x.id} className="stack gap-2">
                  <div className="row between text-sm"><span className="row gap-2"><span className="dot" style={{ background: x.color }} />{x.name}</span><span className="muted">{formatDuration(sec)} / {formatDuration(x.goalMin * 60)}</span></div>
                  <ProgressBar value={sec / (x.goalMin * 60)} label={`${x.name} goal`} />
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="h3" style={{ marginBottom: 'var(--s-4)' }}>Study calendar</h2>
        <Heatmap map={d.map} today={today} weekStart={s.weekStart} goalSec={d.goalSec || 3600} minSec={d.minSec} />
      </Card>

      <Card>
        <h2 className="h3" style={{ marginBottom: 'var(--s-3)' }}>Time of day</h2>
        <BarChart data={hourBars} labelEvery={3} showValues={false} height={160} ariaLabel="Study time by hour of day" />
      </Card>

      <Card>
        <h2 className="h3" style={{ marginBottom: 'var(--s-3)' }}>Goal history</h2>
        {goalHistory.length === 0 ? <p className="muted text-sm">Your goal has not changed yet. Current goal: {formatDuration(s.dailyGoalMin * 60)} per day.</p> : (
          <div className="stack gap-2">
            {goalHistory.map((g) => (
              <div key={g.key} className="row between text-sm"><span className="muted">{g.key === '0000-00-00' ? 'Initial goal' : `From ${formatDateLabel(g.key)}`}</span><span className="num">{formatDuration(g.min * 60)} per day</span></div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
