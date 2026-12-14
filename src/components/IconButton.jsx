export default function IconButton({ icon: Icon, label, size = 20, className = '', variant = '', ...rest }) {
  return (
    <button type="button" className={`icon-btn ${variant} ${className}`} aria-label={label} {...rest}>
      <Icon size={size} />
    </button>
  );
}
