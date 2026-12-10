import { Link } from "react-router-dom";
import FilmeImagem from "./FilmeImagem.jsx";

// Componente de apresentação: recebe dados e callbacks por props e não conhece
// a API nem o contexto (comunicação filho → pai via onExcluir).
// podeEditar: só usuários logados veem Editar/Excluir (a API também exige login).
export default function FilmeCard({ filme, onExcluir, podeEditar = false }) {
  return (
    <article className="card">
      <Link to={`/filmes/${filme.id}`} className="card-poster" aria-label={`Ver detalhes de ${filme.titulo}`}>
        <FilmeImagem filme={filme} />
        <small className="badge">{filme.genero}</small>
      </Link>
      <div className="card-body">
        <h3 className="card-title">
          <Link to={`/filmes/${filme.id}`}>{filme.titulo}</Link>
        </h3>
        <p className="card-meta">
          {filme.ano} · {filme.duracao} min
          {filme.classificacao && <span className="classif" title="Classificação indicativa">{filme.classificacao}</span>}
        </p>
        <div className="actions">
          <Link to={`/filmes/${filme.id}`} className="btn btn-sm">Ver</Link>
          {podeEditar && (
            <>
              <Link to={`/filmes/${filme.id}/editar`} className="btn btn-sm">Editar</Link>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => onExcluir(filme)}>
                Excluir
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
