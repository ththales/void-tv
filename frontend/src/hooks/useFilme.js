import { useCallback, useEffect, useState } from "react";
import { filmesApi } from "../api/filmesApi.js";

// Busca UM filme na API (GET /api/filmes/:id). Usado pelas páginas de detalhe e
// de edição, assim um link direto/F5 funciona e o 404 vem da própria API.
export function useFilme(id) {
  const [filme, setFilme] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    setErro(null);

    filmesApi
      .buscar(id, controller.signal)
      .then((dados) => {
        setFilme(dados);
        setStatus("success");
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setErro(e);
        setStatus("error");
      });

    return () => controller.abort();
  }, [id, tentativa]);

  const recarregar = useCallback(() => setTentativa((n) => n + 1), []);

  return { filme, status, erro, recarregar };
}
