import { memo } from 'react';
import { Star } from 'lucide-react';
import { formatClock, formatDuration } from '../utils/time';

function SessionRow({ s, subject, timeFormat, onOpen, i = 0 }) {
  return (
    <button type="button" className="srow reveal" style={{ '--i': Math.min(i, 8) }} onClick={() => onOpen && onOpen(s)}
      aria-label={`${subject.name}, ${formatDuration(s.duration)}`}>
      <span className="srow-dot" style={{ background: subject.color }} />
      <span className="srow-main">
        <span className="srow-title"><span className="ellipsis">{subject.name}</span>{s.favorite && <Star size={14} className="srow-fav" />}</span>
        <span className="srow-sub ellipsis">{formatClock(s.start, timeFormat)} - {formatClock(s.end, timeFormat)}{s.note ? ` - ${s.note}` : ''}</span>
      </span>
      <span className="srow-dur num">{formatDuration(s.duration)}</span>
    </button>
  );
}
export default memo(SessionRow);
