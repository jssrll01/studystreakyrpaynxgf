export default function Avatar({ name = '', color = '#F59E0B', size = 44 }) {
  const initial = (name.trim()[0] || 'S').toUpperCase();
  return <span className="avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.44 }} aria-hidden="true">{initial}</span>;
}
