import { useEffect, useState } from "react";
import { urlImagem } from "../api/http.js";

// Imagem do filme vinda do banco (imagem_url). Sem imagem, ou se ela falhar ao
// carregar, mostra a inicial do título no fundo da identidade VoidTV.
export default function FilmeImagem({ filme, className = "" }) {
  const src = urlImagem(filme.imagem_url);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => setFalhou(false), [src]);

  if (!src || falhou) {
    return (
      <div className={`midia midia-vazia ${className}`} role="img" aria-label={`Sem imagem de ${filme.titulo}`}>
        <span aria-hidden="true">{filme.titulo.trim().charAt(0).toUpperCase()}</span>
      </div>
    );
  }
  return (
    <div className={`midia ${className}`}>
      <img src={src} alt={`Imagem de ${filme.titulo}`} loading="lazy" onError={() => setFalhou(true)} />
    </div>
  );
}
