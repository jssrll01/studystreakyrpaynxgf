export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty fade-in">
      {Icon && <div className="empty-icon"><Icon size={32} /></div>}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
