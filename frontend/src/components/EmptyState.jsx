export default function EmptyState({ titulo, children }) {
  return (
    <div className="empty-state">
      <h2>{titulo}</h2>
      {children}
    </div>
  );
}
