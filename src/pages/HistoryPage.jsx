import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Star, History as HistoryIcon, SearchX } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import PageHeader from '../components/PageHeader';
import Dropdown from '../components/Dropdown';
import DatePicker from '../components/DatePicker';
import Chip from '../components/Chip';
import Button from '../components/Button';
import IconButton from '../components/IconButton';
import EmptyState from '../components/EmptyState';
import SessionRow from '../components/SessionRow';
import SessionEditor from '../components/SessionEditor';
import { subjectOf } from '../utils/stats';
import { weekStartKey, monthStartKey, relativeDayLabel, formatHMS, formatDuration } from '../utils/time';

const PERIODS = [
  { value: 'all', label: 'All time' }, { value: 'today', label: 'Today' }, { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' }, { value: 'custom', label: 'Custom range' },
];
const SORTS = [
  { value: 'new', label: 'Newest first' }, { value: 'old', label: 'Oldest first' },
  { value: 'long', label: 'Longest first' }, { value: 'short', label: 'Shortest first' },
];
const COMPARE = {
  new: (a, b) => b.start - a.start, old: (a, b) => a.start - b.start,
  long: (a, b) => b.duration - a.duration, short: (a, b) => a.duration - b.duration,
};
const PAGE = 50;

export default function HistoryPage() {
  const { state, today } = useApp();
  const nav = useNavigate();
  const s = state.settings;
  const [q, setQ] = useState('');
  const [subject, setSubject] = useState('all');
  const [period, setPeriod] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [fav, setFav] = useState(false);
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(PAGE);
  const [editor, setEditor] = useState({ open: false, session: null });

  const subjectOptions = useMemo(() => [{ value: 'all', label: 'All subjects' }, ...state.subjects.map((x) => ({ value: x.id, label: x.name, color: x.color }))], [state.subjects]);

  const list = useMemo(() => {
    const ws = weekStartKey(today, s.weekStart);
    const ms = monthStartKey(today);
    const needle = q.trim().toLowerCase();
    const out = state.sessions.filter((x) => {
      if (subject !== 'all' && x.subjectId !== subject) return false;
      if (fav && !x.favorite) return false;
      if (period === 'today' && x.dateKey !== today) return false;
      if (period === 'week' && (x.dateKey < ws || x.dateKey > today)) return false;
      if (period === 'month' && (x.dateKey < ms || x.dateKey > today)) return false;
      if (period === 'custom' && ((from && x.dateKey < from) || (to && x.dateKey > to))) return false;
      if (needle) {
        const name = subjectOf(state.subjects, x.subjectId).name.toLowerCase();
        if (!(x.note || '').toLowerCase().includes(needle) && !name.includes(needle)) return false;
      }
      return true;
    });
    return out.sort(COMPARE[sort]);
  }, [state.sessions, state.subjects, q, subject, period, from, to, fav, sort, today, s.weekStart]);

  const total = useMemo(() => list.reduce((a, x) => a + x.duration, 0), [list]);
  const grouped = sort === 'new' || sort === 'old';
  const visible = list.slice(0, limit);
  const dayTotals = useMemo(() => {
    const m = new Map();
    list.forEach((x) => m.set(x.dateKey, (m.get(x.dateKey) || 0) + x.duration));
    return m;
  }, [list]);

  const clear = () => { setQ(''); setSubject('all'); setPeriod('all'); setFrom(''); setTo(''); setFav(false); };
  const open = (session) => setEditor({ open: true, session });
  const rows = [];
  let lastKey = '';
  visible.forEach((x, i) => {
    if (grouped && x.dateKey !== lastKey) {
      lastKey = x.dateKey;
      rows.push(
        <div key={`h${x.dateKey}`} className="day-head">
          <span className="eyebrow">{relativeDayLabel(x.dateKey, today)}</span>
          <span className="text-sm muted num">{formatHMS(dayTotals.get(x.dateKey) * 1000)}</span>
        </div>,
      );
    }
    rows.push(<SessionRow key={x.id} s={x} i={i} subject={subjectOf(state.subjects, x.subjectId)} timeFormat={s.timeFormat} onOpen={open} />);
  });

  return (
    <div className="page">
      <PageHeader title="History" subtitle={`${list.length} session${list.length === 1 ? '' : 's'} - ${formatDuration(total)}`}
        right={<IconButton icon={Plus} label="Add session" variant="is-accent" onClick={() => open(null)} />} />

      {state.sessions.length === 0 ? (
        <EmptyState icon={HistoryIcon} title="No sessions yet" text="Your study sessions will appear here. You can also add one manually." action={<div className="row gap-3"><Button onClick={() => nav('/timer')}>Open timer</Button><Button variant="secondary" onClick={() => open(null)}>Add session</Button></div>} />
      ) : (
        <>
          <div className="input-wrap reveal">
            <Search size={18} />
            <input className="input" type="text" inputMode="search" placeholder="Search notes or subjects" aria-label="Search sessions" value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} />
          </div>
          <div className="grid-2 reveal" style={{ '--i': 1 }}>
            <Dropdown label="Period" value={period} options={PERIODS} onChange={(v) => { setPeriod(v); setLimit(PAGE); }} />
            <Dropdown label="Subject" value={subject} options={subjectOptions} onChange={(v) => { setSubject(v); setLimit(PAGE); }} />
          </div>
          {period === 'custom' && (
            <div className="grid-2">
              <DatePicker value={from} max={to || today} weekStart={s.weekStart} label="From date" placeholder="From" onChange={setFrom} />
              <DatePicker value={to} min={from || undefined} max={today} weekStart={s.weekStart} label="To date" placeholder="To" onChange={setTo} />
            </div>
          )}
          <div className="row gap-3 wrap reveal" style={{ '--i': 2 }}>
            <div className="grow" style={{ minWidth: 150 }}><Dropdown label="Sort" value={sort} options={SORTS} onChange={setSort} /></div>
            <Chip icon={Star} active={fav} onClick={() => setFav((v) => !v)}>Favorites</Chip>
          </div>

          {list.length === 0 ? (
            <EmptyState icon={SearchX} title="No matching sessions" text="Try different filters or clear them." action={<Button variant="secondary" onClick={clear}>Clear filters</Button>} />
          ) : (
            <div className="list">{rows}</div>
          )}
          {list.length > limit && <Button variant="secondary" block onClick={() => setLimit((n) => n + PAGE)}>Show more</Button>}
        </>
      )}
      <SessionEditor open={editor.open} session={editor.session} onClose={() => setEditor((e) => ({ ...e, open: false }))} />
    </div>
  );
}
