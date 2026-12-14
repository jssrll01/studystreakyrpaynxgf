import { Star } from 'lucide-react';

export default function RatingRow({ label, value, onChange, icon: Icon = Star }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="rating" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5`}
            className={`rating-btn${n <= value ? ' is-on' : ''}`} onClick={() => onChange(value === n ? 0 : n)}>
            <Icon size={28} />
          </button>
        ))}
      </div>
    </div>
  );
}
