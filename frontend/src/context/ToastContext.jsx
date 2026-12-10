import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ToastContext = createContext(null);
let proximoId = 1;

// Estado global dos avisos (toasts). Qualquer componente chama notify(...)
// sem precisar receber props; o ToastContainer só lê a lista.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dispensar = useCallback((id) => {
    setToasts((atual) => atual.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((mensagem, tipo = "success") => {
    const id = proximoId++;
    setToasts((atual) => [...atual, { id, mensagem, tipo }]);
    setTimeout(() => dispensar(id), 4500);
  }, [dispensar]);

  const value = useMemo(() => ({ toasts, notify, dispensar }), [toasts, notify, dispensar]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast deve ser usado dentro de <ToastProvider>.");
  return ctx;
}
