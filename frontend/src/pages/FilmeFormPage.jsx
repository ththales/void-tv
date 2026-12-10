import { Link, useNavigate, useParams } from "react-router-dom";
import { useFilmes } from "../context/FilmesContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useFilme } from "../hooks/useFilme.js";
import FilmeForm from "../components/FilmeForm.jsx";
import Spinner from "../components/Spinner.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

// CRIAR (/filmes/novo) e EDITAR (/filmes/:id/editar) com o mesmo formulário.
// Sem :id na URL → modo criação; com :id → modo edição.
export default function FilmeFormPage() {
  const { id } = useParams();
  const editando = Boolean(id);
  return editando ? <Edicao id={id} /> : <Criacao />;
}

function Criacao() {
  const navigate = useNavigate();
  const { notify } = useToast();
  const { generos, generosStatus: status, generosErro: erro, carregarGeneros, criarFilme } = useFilmes();

  async function salvar(dados) {
    const novo = await criarFilme(dados);
    notify(`"${novo.titulo}" foi cadastrado.`);
    navigate(`/filmes/${novo.id}`);
  }

  return (
    <Moldura titulo="Novo filme">
      {status === "loading" && <Spinner texto="Carregando gêneros..." />}
      {status === "error" && <ErrorMessage erro={erro} onRetry={() => carregarGeneros()} />}
      {status === "success" && (
        <FilmeForm generos={generos} rotuloEnviar="Cadastrar" onSubmit={salvar} onCancel={() => navigate("/")} />
      )}
    </Moldura>
  );
}

function Edicao({ id }) {
  const navigate = useNavigate();
  const { notify } = useToast();
  const { generos, generosStatus: statusGeneros, generosErro: erroGeneros, carregarGeneros, atualizarFilme } = useFilmes();
  const { filme, status, erro, recarregar } = useFilme(id);

  async function salvar(dados) {
    const atualizado = await atualizarFilme(filme.id, dados);
    notify(`"${atualizado.titulo}" foi atualizado.`);
    navigate(`/filmes/${atualizado.id}`);
  }

  let conteudo;
  if (status === "loading" || statusGeneros === "loading") {
    conteudo = <Spinner texto="Carregando filme..." />;
  } else if (status === "error") {
    conteudo = (
      <ErrorMessage erro={erro} onRetry={erro.offline ? recarregar : undefined}>
        <Link to="/" className="btn">Voltar ao catálogo</Link>
      </ErrorMessage>
    );
  } else if (statusGeneros === "error") {
    conteudo = <ErrorMessage erro={erroGeneros} onRetry={() => carregarGeneros()} />;
  } else {
    conteudo = (
      <FilmeForm
        valoresIniciais={filme}
        generos={generos}
        rotuloEnviar="Salvar alterações"
        onSubmit={salvar}
        onCancel={() => navigate(`/filmes/${filme.id}`)}
      />
    );
  }

  return <Moldura titulo="Editar filme">{conteudo}</Moldura>;
}

function Moldura({ titulo, children }) {
  return (
    <>
      <nav className="breadcrumb" aria-label="Você está em">
        <Link to="/">Catálogo</Link> <span aria-hidden="true">/</span> <span>{titulo}</span>
      </nav>
      <h1>{titulo}</h1>
      <div className="panel">{children}</div>
    </>
  );
}
