import { ChevronUp, ChevronDown } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import IconButton from '../IconButton';
import Toggle from '../Toggle';

const NAMES = { goal: 'Daily goal', streak: 'Streak', totals: 'Totals', quests: 'Daily quests', week: 'This week', recent: 'Recent sessions', insight: 'Insights' };

export default function WidgetOrder() {
  const { state, dispatch } = useApp();
  const widgets = state.settings.widgets;
  const save = (arr) => dispatch({ type: 'SET_SETTINGS', payload: { widgets: arr } });
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= widgets.length) return;
    const arr = [...widgets];
    [arr[i], arr[j]] = [arr[j], arr[i]];
    save(arr);
  };
  return (
    <div className="stack gap-1">
      {widgets.map((w, i) => (
        <div key={w.id} className="row gap-2" style={{ minHeight: 52 }}>
          <span className="grow setting-title">{NAMES[w.id] || w.id}</span>
          <IconButton icon={ChevronUp} label={`Move ${NAMES[w.id]} up`} size={18} disabled={i === 0} onClick={() => move(i, -1)} />
          <IconButton icon={ChevronDown} label={`Move ${NAMES[w.id]} down`} size={18} disabled={i === widgets.length - 1} onClick={() => move(i, 1)} />
          <Toggle checked={w.visible} label={`Show ${NAMES[w.id]}`} onChange={(v) => save(widgets.map((x) => (x.id === w.id ? { ...x, visible: v } : x)))} />
        </div>
      ))}
    </div>
  );
}
