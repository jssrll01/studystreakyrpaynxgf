import { useMemo, useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { useDerived } from '../hooks/useDerived';
import PageHeader from '../components/PageHeader';
import IconButton from '../components/IconButton';
import Card from '../components/Card';
import Chip from '../components/Chip';
import ProgressBar from '../components/ProgressBar';
import BottomSheet from '../components/BottomSheet';
import BadgeIcon from '../components/BadgeIcon';
import { BADGES, BADGE_CATEGORIES, RARITY, badgeContext, badgeProgress } from '../data/badges';
import { nextRank } from '../data/ranks';
import { formatDuration, formatLongDate, toKey } from '../utils/time';

const fmtVal = (b, v) => (b.metric.endsWith('Sec') ? formatDuration(v) : String(Math.floor(v)));

export default function AchievementsPage() {
  const { state, dispatch } = useApp();
  const d = useDerived();
  const s = state.settings;
  const [cat, setCat] = useState('all');
  const [sel, setSel] = useState(null);
  const [open, setOpen] = useState(false);

  const ctx = useMemo(() => badgeContext(state, d), [state, d]);
  const unlocked = state.progress.badges;
  const count = BADGES.filter((b) => unlocked[b.id]).length;
  const list = BADGES.filter((b) => (cat === 'all' || b.category === cat) && (s.badgeShowLocked || unlocked[b.id]));
  const nr = nextRank(d.level.level);
  const show = (b) => { setSel(b); setOpen(true); };
  const toggleView = () => dispatch({ type: 'SET_SETTINGS', payload: { badgeView: s.badgeView === 'grid' ? 'list' : 'grid' } });

  return (
    <div className="page">
      <PageHeader back="/settings" title="Achievements" subtitle={`${count} of ${BADGES.length} unlocked`}
        right={<IconButton icon={s.badgeView === 'grid' ? List : LayoutGrid} label={s.badgeView === 'grid' ? 'Show as list' : 'Show as grid'} onClick={toggleView} />} />

      <Card className="reveal">
        <div className="row between"><div><p className="eyebrow">Level {d.level.level}</p><h2 className="h2">{d.rank.title}</h2></div><span className="pill pill-accent">{d.level.xp.toLocaleString()} XP</span></div>
        <div style={{ margin: 'var(--s-4) 0 var(--s-2)' }}><ProgressBar value={d.level.progress} label="Level progress" /></div>
        <p className="text-sm muted">{d.level.into} / {d.level.needed} XP to level {d.level.level + 1}{nr ? `. Next rank: ${nr.title} at level ${nr.level}.` : '.'}</p>
      </Card>

      <div className="chips hide-scroll">
        <Chip active={cat === 'all'} onClick={() => setCat('all')}>All</Chip>
        {BADGE_CATEGORIES.map((c) => <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</Chip>)}
      </div>

      {s.badgeView === 'grid' ? (
        <div className="badge-grid">
          {list.map((b, i) => {
            const on = !!unlocked[b.id];
            return (
              <button key={b.id} type="button" className={`badge-tile reveal${on ? '' : ' is-locked'}`} style={{ '--i': Math.min(i, 10) }} onClick={() => show(b)} aria-label={`${b.name}, ${on ? 'unlocked' : 'locked'}`}>
                <BadgeIcon badge={b} unlocked={on} size={56} />
                <span className="badge-name">{b.name}</span>
                {!on && <ProgressBar value={badgeProgress(b, ctx).pct} label={`${b.name} progress`} />}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="list">
          {list.map((b, i) => {
            const on = !!unlocked[b.id];
            return (
              <button key={b.id} type="button" className={`badge-row reveal${on ? '' : ' is-locked'}`} style={{ '--i': Math.min(i, 10) }} onClick={() => show(b)}>
                <BadgeIcon badge={b} unlocked={on} size={48} />
                <span className="grow stack gap-1" style={{ textAlign: 'left' }}>
                  <span className="setting-title">{b.name}</span>
                  <span className="text-sm muted">{b.description}</span>
                  {!on && <ProgressBar value={badgeProgress(b, ctx).pct} label={`${b.name} progress`} />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <BottomSheet open={open} onClose={() => setOpen(false)} title={sel ? sel.name : ''}>
        {sel && (() => {
          const on = unlocked[sel.id];
          const p = badgeProgress(sel, ctx);
          return (
            <div className="stack gap-4 center" style={{ alignItems: 'center' }}>
              <BadgeIcon badge={sel} unlocked={!!on} size={96} />
              <span className="pill pill-accent">{RARITY[sel.rarity].label} - +{RARITY[sel.rarity].xp} XP</span>
              <p className="muted">{sel.description}</p>
              <div style={{ width: '100%' }} className="stack gap-2">
                <ProgressBar value={p.pct} label="Badge progress" />
                <span className="text-sm muted">{fmtVal(sel, p.value)} / {fmtVal(sel, sel.target)}</span>
              </div>
              <p className="text-sm">{on ? `Unlocked on ${formatLongDate(toKey(on))}` : `${Math.round(p.pct * 100)}% complete`}</p>
            </div>
          );
        })()}
      </BottomSheet>
    </div>
  );
}
