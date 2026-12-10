export default function Spinner({ texto = "Carregando..." }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}
