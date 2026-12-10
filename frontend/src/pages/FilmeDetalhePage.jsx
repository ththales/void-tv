import { Link, useNavigate, useParams } from "react-router-dom";
import { useFilme } from "../hooks/useFilme.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useExcluirFilme } from "../hooks/useExcluirFilme.js";
import Spinner from "../components/Spinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import FilmeImagem from "../components/FilmeImagem.jsx";

const rotuloClassificacao = (c) => (c === "L" ? "Livre" : `${c} anos`);

// VISUALIZAR: GET /api/filmes/:id (404 e API offline tratados).
export default function FilmeDetalhePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { filme, status, erro, recarregar } = useFilme(id);
  const exclusao = useExcluirFilme({ aoExcluir: () => navigate("/") });

  if (status === "loading") return <Spinner texto="Carregando filme..." />;

  if (status === "error") {
    return (
      <ErrorMessage erro={erro} onRetry={erro.offline ? recarregar : undefined}>
        <Link to="/" className="btn">Voltar ao catálogo</Link>
      </ErrorMessage>
    );
  }

  return (
    <>
      <nav className="breadcrumb" aria-label="Você está em">
        <Link to="/">Catálogo</Link> <span aria-hidden="true">/</span> <span>{filme.titulo}</span>
      </nav>

      <article className="detail">
        <FilmeImagem filme={filme} className="detail-poster" />

        <div className="detail-info">
          <span className="badge">{filme.genero}</span>
          <h1>{filme.titulo}</h1>

          <p className="sinopse">{filme.sinopse || <span className="muted">Sinopse não cadastrada.</span>}</p>

          <dl className="facts">
            <div><dt>Ano</dt><dd>{filme.ano}</dd></div>
            <div><dt>Duração</dt><dd>{filme.duracao} min</dd></div>
            <div><dt>Gênero</dt><dd>{filme.genero}</dd></div>
            <div><dt>Diretor</dt><dd>{filme.diretor || "—"}</dd></div>
            <div><dt>Classificação</dt><dd>{filme.classificacao ? rotuloClassificacao(filme.classificacao) : "—"}</dd></div>
            <div><dt>ID</dt><dd>#{filme.id}</dd></div>
          </dl>

          <div className="actions">
            <Link to="/" className="btn">Voltar</Link>
            {usuario ? (
              <>
                <Link to={`/filmes/${filme.id}/editar`} className="btn btn-primary">Editar</Link>
                <button type="button" className="btn btn-danger" onClick={() => exclusao.pedir(filme)}>Excluir</button>
              </>
            ) : (
              <Link to="/login" state={{ de: `/filmes/${filme.id}/editar` }} className="btn btn-primary">Entrar para editar</Link>
            )}
          </div>
        </div>
      </article>

      <ConfirmDialog
        aberto={Boolean(exclusao.alvo)}
        titulo="Excluir filme?"
        mensagem={`"${filme.titulo}" será removido do catálogo. Esta ação não pode ser desfeita.`}
        confirmarTexto="Excluir"
        carregando={exclusao.excluindo}
        onConfirm={exclusao.confirmar}
        onCancel={exclusao.cancelar}
      />
    </>
  );
}
