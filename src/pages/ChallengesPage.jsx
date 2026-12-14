import { useMemo } from 'react';
import { Zap, Trophy, Snowflake, RotateCcw } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useDerived } from '../hooks/useDerived';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';
import Reveal from '../components/Reveal';
import { getChallenges } from '../data/challenges';
import { FREEZE_COST, RECOVER_COST, MAX_FREEZE } from '../utils/progress';
import { addDays, fromKey, weekStartKey } from '../utils/time';
import { play, unlockAudio } from '../utils/sound';

const until = (ms) => {
  const m = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(m / 1440);
  const hours = Math.floor((m % 1440) / 60);
  return days > 0 ? `${days}d ${hours}h` : `${hours}h ${m % 60}m`;
};

function ChallengeCard({ c, onClaim, i }) {
  const Icon = c.type === 'daily' ? Zap : Trophy;
  return (
    <Reveal i={i}>
      <Card className={`chal${c.done ? ' is-done' : ''}`}>
        <div className="row gap-3">
          <span className="empty-icon" style={{ width: 44, height: 44 }}><Icon size={22} /></span>
          <div className="grow"><div className="setting-title">{c.title}</div><div className="text-sm muted">{c.description}</div></div>
          <span className="pill pill-accent">+{c.xp} XP</span>
        </div>
        <ProgressBar value={c.pct} label={c.title} />
        <div className="row between">
          <span className="text-sm muted">{c.value} / {c.target}</span>
          {c.claimed ? <span className="pill">Claimed</span> : <Button size="sm" disabled={!c.done} onClick={() => onClaim(c)}>{c.done ? 'Claim reward' : 'In progress'}</Button>}
        </div>
      </Card>
    </Reveal>
  );
}

export default function ChallengesPage() {
  const { state, dispatch, today } = useApp();
  const d = useDerived();
  const toast = useToast();
  const ch = useMemo(() => getChallenges(state, today),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.sessions, state.settings.dailyGoalMin, state.settings.weekStart, state.goalLog, state.progress.claimed, today]);

  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const nextWeek = fromKey(addDays(weekStartKey(today, state.settings.weekStart), 7));
  nextWeek.setHours(0, 0, 0, 0);
  const tokens = state.progress.freezeTokens;

  const claim = (c) => {
    unlockAudio();
    dispatch({ type: 'CLAIM_CHALLENGE', key: c.key, today });
    play('success');
    toast.success(`+${c.xp} XP claimed`);
  };

  return (
    <div className="page">
      <PageHeader back="/settings" title="Challenges" subtitle="Daily and weekly quests" right={<span className="pill pill-accent"><Zap size={14} />{d.balance.toLocaleString()} XP</span>} />

      <div className="section-title"><h2>Daily</h2><span className="text-sm muted">Resets in {until(midnight - now.getTime())}</span></div>
      {ch.daily.map((c, i) => <ChallengeCard key={c.key} c={c} i={i} onClaim={claim} />)}

      <div className="section-title" style={{ marginTop: 'var(--s-4)' }}><h2>Weekly</h2><span className="text-sm muted">Resets in {until(nextWeek.getTime() - now.getTime())}</span></div>
      {ch.weekly.map((c, i) => <ChallengeCard key={c.key} c={c} i={i} onClaim={claim} />)}

      <div className="section-title" style={{ marginTop: 'var(--s-4)' }}><h2>Streak shop</h2></div>
      <Card>
        <div className="stack gap-4">
          <div className="row gap-3">
            <span className="empty-icon" style={{ width: 44, height: 44 }}><Snowflake size={22} /></span>
            <div className="grow"><div className="setting-title">Streak freeze</div><div className="text-sm muted">{tokens} of {MAX_FREEZE} tokens. Protects one missed day automatically.</div></div>
          </div>
          <Button variant="secondary" block disabled={d.balance < FREEZE_COST || tokens >= MAX_FREEZE}
            onClick={() => { dispatch({ type: 'BUY_FREEZE' }); toast.success('Freeze token added'); }}>
            {tokens >= MAX_FREEZE ? 'Token limit reached' : `Buy for ${FREEZE_COST} XP`}
          </Button>
          <div className="row gap-3">
            <span className="empty-icon" style={{ width: 44, height: 44 }}><RotateCcw size={22} /></span>
            <div className="grow"><div className="setting-title">Recover yesterday</div><div className="text-sm muted">{d.recoverable ? 'You missed yesterday. Save your streak now.' : 'No missed day to recover.'}</div></div>
          </div>
          <Button variant="secondary" block disabled={!d.recoverable || d.balance < RECOVER_COST}
            onClick={() => { dispatch({ type: 'RECOVER_STREAK', today }); toast.success('Streak recovered'); }}>
            Recover for {RECOVER_COST} XP
          </Button>
        </div>
      </Card>
    </div>
  );
}
