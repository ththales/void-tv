import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useFilmes } from "../context/FilmesContext.jsx";
import { useExcluirFilme } from "../hooks/useExcluirFilme.js";
import FilmeCard from "../components/FilmeCard.jsx";
import Spinner from "../components/Spinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

// As ordenações são feitas pelo banco (parâmetro ?ordem= da API).
const ORDENACOES = {
  recentes: "Mais recentes adicionados",
  titulo: "Título (A–Z)",
  ano: "Ano (mais novo)",
  duracao: "Duração (maior)"
};

// CONSULTAR: lista filmes da API com busca por título, filtro por gênero e ordenação.
// Os filtros ficam na URL (?busca=&genero_id=&ordem=): o link pode ser compartilhado
// e, ao voltar do detalhe, a lista reaparece como estava.
export default function FilmesListPage() {
  const { filmes, generos, generosStatus, status, erro, atualizando, carregarFilmes } = useFilmes();
  const { usuario } = useAuth();
  const [params, setParams] = useSearchParams();
  const busca = params.get("busca") ?? "";
  const genero = params.get("genero_id") ?? "";
  const ordem = params.get("ordem") in ORDENACOES ? params.get("ordem") : "recentes";

  // O campo de texto tem estado próprio para digitar sem esperar a API;
  // a consulta só é feita 300 ms depois da última tecla.
  const [texto, setTexto] = useState(busca);
  useEffect(() => setTexto(busca), [busca]);
  useEffect(() => {
    if (texto === busca) return;
    const t = setTimeout(() => atualizarParam("busca", texto.trim()), 300);
    return () => clearTimeout(t);
  }, [texto]); // eslint-disable-line react-hooks/exhaustive-deps

  function atualizarParam(chave, valor) {
    setParams((atual) => {
      const novo = new URLSearchParams(atual);
      if (valor) novo.set(chave, valor); else novo.delete(chave);
      return novo;
    }, { replace: true });
  }

  // Consulta a API sempre que os filtros mudam (e ao abrir a tela).
  useEffect(() => {
    const controller = new AbortController();
    carregarFilmes({ busca, genero_id: genero, ordem }, controller.signal);
    return () => controller.abort();
  }, [busca, genero, ordem, carregarFilmes]);

  const exclusao = useExcluirFilme({
    aoFalhar404: () => carregarFilmes({ busca, genero_id: genero, ordem })
  });
  const filtrando = busca !== "" || genero !== "";

  function limparFiltros() {
    setTexto("");
    setParams({}, { replace: true });
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Catálogo</h1>
          {status === "success" && (
            <p className="muted" aria-live="polite">
              {filmes.length} {filmes.length === 1 ? "filme" : "filmes"}{filtrando ? " encontrados" : ""}
            </p>
          )}
        </div>
        {usuario
          ? <Link to="/filmes/novo" className="btn btn-primary">+ Novo filme</Link>
          : <Link to="/login" state={{ de: "/filmes/novo" }} className="btn">Entrar para cadastrar</Link>}
      </div>

      <div className="toolbar" role="search">
        <input
          type="search" className="input" placeholder="Buscar por título..."
          aria-label="Buscar por título" value={texto} onChange={(e) => setTexto(e.target.value)}
        />
        <select
          className="input" aria-label="Filtrar por gênero" value={genero}
          onChange={(e) => atualizarParam("genero_id", e.target.value)}
          disabled={generosStatus !== "success"}
        >
          <option value="">Todos os gêneros</option>
          {generos.map((g) => <option key={g.id} value={g.id}>{g.nome}</option>)}
        </select>
        <select className="input" aria-label="Ordenar por" value={ordem} onChange={(e) => atualizarParam("ordem", e.target.value === "recentes" ? "" : e.target.value)}>
          {Object.entries(ORDENACOES).map(([chave, rotulo]) => <option key={chave} value={chave}>{rotulo}</option>)}
        </select>
      </div>

      {(status === "loading" || status === "idle") && <Spinner texto="Carregando filmes..." />}

      {status === "error" && (
        <ErrorMessage erro={erro} onRetry={() => carregarFilmes({ busca, genero_id: genero, ordem })} />
      )}

      {status === "success" && (
        filmes.length === 0 ? (
          filtrando ? (
            <EmptyState titulo="Nenhum resultado">
              <p>Nenhum filme corresponde aos filtros atuais.</p>
              <button type="button" className="btn" onClick={limparFiltros}>Limpar filtros</button>
            </EmptyState>
          ) : (
            <EmptyState titulo="Nenhum filme cadastrado">
              <p>O banco ainda está vazio. {usuario ? "Comece adicionando o primeiro filme ao catálogo." : "Entre na sua conta para cadastrar o primeiro filme."}</p>
              {usuario
                ? <Link to="/filmes/novo" className="btn btn-primary">Cadastrar filme</Link>
                : <Link to="/login" state={{ de: "/filmes/novo" }} className="btn btn-primary">Entrar</Link>}
            </EmptyState>
          )
        ) : (
          <section className={`grid${atualizando ? " grid-atualizando" : ""}`} aria-label="Lista de filmes" aria-busy={atualizando}>
            {filmes.map((f) => (
              <FilmeCard key={f.id} filme={f} onExcluir={exclusao.pedir} podeEditar={Boolean(usuario)} />
            ))}
          </section>
        )
      )}

      <ConfirmDialog
        aberto={Boolean(exclusao.alvo)}
        titulo="Excluir filme?"
        mensagem={exclusao.alvo ? `"${exclusao.alvo.titulo}" será removido do catálogo. Esta ação não pode ser desfeita.` : ""}
        confirmarTexto="Excluir"
        carregando={exclusao.excluindo}
        onConfirm={exclusao.confirmar}
        onCancel={exclusao.cancelar}
      />
    </>
  );
}
