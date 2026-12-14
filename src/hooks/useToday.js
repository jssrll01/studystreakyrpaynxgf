import { useEffect, useState } from 'react';
import { toKey } from '../utils/time';

export function useToday() {
  const [key, setKey] = useState(() => toKey(Date.now()));
  useEffect(() => {
    const check = () => setKey((prev) => { const n = toKey(Date.now()); return n === prev ? prev : n; });
    const id = setInterval(check, 15000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, []);
  return key;
}
