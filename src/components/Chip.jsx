export default function Chip({ active = false, icon: Icon, children, className = '', ...rest }) {
  return (
    <button type="button" className={`chip${active ? ' is-active' : ''} ${className}`} aria-pressed={active} {...rest}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}
