import { useId, useState } from 'react';

export default function Tooltip({ text, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const flash = () => { setOpen(true); setTimeout(() => setOpen(false), 1800); };
  return (
    <span
      className={`tip${open ? ' is-open' : ''}`} aria-describedby={id}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onTouchStart={flash}
    >
      {children}
      <span id={id} role="tooltip" className="tip-bubble">{text}</span>
    </span>
  );
}
