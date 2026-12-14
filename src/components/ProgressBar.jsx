export default function ProgressBar({ value = 0, className = '', label, color }) {
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className={`bar ${className}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={label}>
      <div className="bar-fill" style={{ transform: `scaleX(${v})`, ...(color ? { background: color } : null) }} />
    </div>
  );
}
