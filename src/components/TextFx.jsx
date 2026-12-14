import { useEffect, useState } from 'react';

export function AnimatedHeading({ text, as: Tag = 'h1', className = '' }) {
  const words = String(text).split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="word" style={{ '--w': i }} aria-hidden="true">
          {w}{i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}

export function TypedText({ text, speed = 28, className = '' }) {
  const instant = () => document.documentElement.dataset.motion === 'off';
  const [n, setN] = useState(() => (instant() ? text.length : 0));
  useEffect(() => { setN(instant() ? text.length : 0); }, [text]);
  useEffect(() => {
    if (n >= text.length) return undefined;
    const id = setTimeout(() => setN((x) => x + 1), speed);
    return () => clearTimeout(id);
  }, [n, text, speed]);
  return (
    <span className={className} aria-label={text}>
      {text.slice(0, n)}
      {n < text.length && <span className="cursor" aria-hidden="true" />}
    </span>
  );
}
