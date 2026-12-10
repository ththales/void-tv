import { useEffect, useRef } from "react";

// Diálogo de confirmação (usado na exclusão). Fecha com Esc ou clique fora.
export default function ConfirmDialog({
  aberto,
  titulo,
  mensagem,
  confirmarTexto = "Confirmar",
  carregando = false,
  onConfirm,
  onCancel
}) {
  const cancelarRef = useRef(null);

  useEffect(() => {
    if (!aberto) return;
    cancelarRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && !carregando && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto, carregando, onCancel]);

  if (!aberto) return null;

  return (
    <div className="modal-backdrop" onClick={() => !carregando && onCancel()}>
      <div
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-titulo"
        aria-describedby="confirm-msg"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-titulo">{titulo}</h2>
        <p id="confirm-msg">{mensagem}</p>
        <div className="actions">
          <button ref={cancelarRef} type="button" className="btn" onClick={onCancel} disabled={carregando}>
            Cancelar
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={carregando}>
            {carregando ? "Excluindo..." : confirmarTexto}
          </button>
        </div>
      </div>
    </div>
  );
}
