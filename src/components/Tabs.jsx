export default function Tabs({ options, value, onChange, className = '', ariaLabel }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const onKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const d = e.key === 'ArrowRight' ? 1 : -1;
    onChange(options[(idx + d + options.length) % options.length].value);
  };
  return (
    <div role="tablist" aria-label={ariaLabel} className={`tabs ${className}`} style={{ '--n': options.length, '--i': idx }} onKeyDown={onKey}>
      <span className="tabs-ind" aria-hidden="true" />
      {options.map((o) => {
        const Icon = o.icon;
        return (
          <button key={o.value} type="button" role="tab" className="tab" aria-selected={o.value === value} tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>
            {Icon && <Icon size={16} />}{o.label}
          </button>
        );
      })}
    </div>
  );
}
