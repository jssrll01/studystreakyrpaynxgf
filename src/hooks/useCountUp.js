import { useEffect, useRef, useState } from 'react';

const motionOff = () => document.documentElement.dataset.motion === 'off';

export function useCountUp(target, duration = 800) {
  const [val, setVal] = useState(() => (motionOff() ? target : 0));
  const from = useRef(val);
  useEffect(() => {
    const a = from.current;
    const b = target;
    if (a === b || motionOff()) { setVal(b); from.current = b; return undefined; }
    const t0 = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      const v = a + (b - a) * e;
      setVal(v);
      from.current = p < 1 ? v : b;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}
