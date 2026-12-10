import { useCallback, useState } from "react";
import { useFilmes } from "../context/FilmesContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Fluxo de exclusão compartilhado pela lista e pela página de detalhe:
// pedir confirmação → chamar a API → atualizar o estado → avisar o usuário.
// Evita repetir essa lógica nas duas telas.
export function useExcluirFilme({ aoExcluir, aoFalhar404 } = {}) {
  const { excluirFilme } = useFilmes();
  const { notify } = useToast();
  const [alvo, setAlvo] = useState(null); // filme aguardando confirmação
  const [excluindo, setExcluindo] = useState(false);

  const pedir = useCallback((filme) => setAlvo(filme), []);
  const cancelar = useCallback(() => setAlvo(null), []);

  const confirmar = useCallback(async () => {
    if (!alvo) return;
    setExcluindo(true);
    try {
      await excluirFilme(alvo.id);
      notify(`"${alvo.titulo}" foi excluído.`);
      setAlvo(null);
      aoExcluir?.(alvo);
    } catch (erro) {
      notify(erro.message, "error");
      setAlvo(null);
      // 404 = já foi removido por outra pessoa/aba: a página decide se recarrega
      if (erro.status === 404) aoFalhar404?.();
    } finally {
      setExcluindo(false);
    }
  }, [alvo, excluirFilme, notify, aoExcluir, aoFalhar404]);

  return { alvo, excluindo, pedir, cancelar, confirmar };
}
