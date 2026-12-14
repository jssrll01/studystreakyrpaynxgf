import { useEffect, useState } from 'react';

export function useMountTransition(open, ms = 220) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let raf1, raf2, to;
    if (open) {
      setMounted(true);
      raf1 = requestAnimationFrame(() => { raf2 = requestAnimationFrame(() => setVisible(true)); });
    } else {
      setVisible(false);
      to = setTimeout(() => setMounted(false), ms);
    }
    return () => { cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); clearTimeout(to); };
  }, [open, ms]);
  return { mounted, visible };
}
