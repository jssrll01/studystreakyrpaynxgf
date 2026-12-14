import { memo } from 'react';
import { useCountUp } from '../hooks/useCountUp';

function CountUp({ value = 0, duration = 800, format, className = '' }) {
  const v = useCountUp(value, duration);
  return <span className={`num ${className}`}>{format ? format(v) : Math.round(v).toLocaleString()}</span>;
}
export default memo(CountUp);
