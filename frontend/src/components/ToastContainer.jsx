import { useToast } from "../context/ToastContext.jsx";

export default function ToastContainer() {
  const { toasts, dispensar } = useToast();

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tipo}`} role={t.tipo === "error" ? "alert" : "status"}>
          <span>{t.mensagem}</span>
          <button type="button" className="toast-close" aria-label="Fechar aviso" onClick={() => dispensar(t.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
