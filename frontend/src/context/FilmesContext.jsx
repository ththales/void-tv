import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { filmesApi } from "../api/filmesApi.js";
import { generosApi } from "../api/generosApi.js";

const FilmesContext = createContext(null);

// status (lista de filmes):   "idle" | "loading" | "success" | "error"
// generosStatus (gêneros):    "loading" | "success" | "error"
// atualizando: true quando já há filmes na tela e uma nova busca está em andamento
const estadoInicial = {
  filmes: [], status: "idle", erro: null, atualizando: false,
  generos: [], generosStatus: "loading", generosErro: null
};

// Todas as mudanças de estado passam por este reducer, o que deixa claro
// o que acontece com a lista depois de cada operação de CRUD.
function reducer(state, action) {
  switch (action.type) {
    case "FILMES_CARREGANDO":
      return state.status === "success"
        ? { ...state, atualizando: true }
        : { ...state, status: "loading", erro: null };
    case "FILMES_CARREGADOS":
      return { ...state, filmes: action.filmes, status: "success", erro: null, atualizando: false };
    case "FILMES_FALHOU":
      return { ...state, status: "error", erro: action.erro, atualizando: false };
    case "GENEROS_CARREGANDO":
      return { ...state, generosStatus: "loading", generosErro: null };
    case "GENEROS_CARREGADOS":
      return { ...state, generos: action.generos, generosStatus: "success", generosErro: null };
    case "GENEROS_FALHOU":
      return { ...state, generosStatus: "error", generosErro: action.erro };
    case "FILME_ATUALIZADO":
      return { ...state, filmes: state.filmes.map((f) => (f.id === action.filme.id ? action.filme : f)) };
    case "FILME_EXCLUIDO":
      return { ...state, filmes: state.filmes.filter((f) => f.id !== action.id) };
    default:
      return state;
  }
}

export function FilmesProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, estadoInicial);

  // Consulta a API (que consulta o banco) com os filtros atuais da tela.
  const carregarFilmes = useCallback(async (filtros, signal) => {
    dispatch({ type: "FILMES_CARREGANDO" });
    try {
      const filmes = await filmesApi.listar(filtros, signal);
      dispatch({ type: "FILMES_CARREGADOS", filmes: Array.isArray(filmes) ? filmes : [] });
    } catch (erro) {
      if (erro.name === "AbortError") return;
      dispatch({ type: "FILMES_FALHOU", erro });
    }
  }, []);

  const carregarGeneros = useCallback(async (signal) => {
    dispatch({ type: "GENEROS_CARREGANDO" });
    try {
      const generos = await generosApi.listar(signal);
      dispatch({ type: "GENEROS_CARREGADOS", generos: Array.isArray(generos) ? generos : [] });
    } catch (erro) {
      if (erro.name === "AbortError") return;
      dispatch({ type: "GENEROS_FALHOU", erro });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    carregarGeneros(controller.signal);
    return () => controller.abort();
  }, [carregarGeneros]);

  // As ações chamam a API e, só se der certo, atualizam o estado global.
  // Erros sobem para quem chamou (o formulário/a página decide como mostrar).
  // Ao criar, não se mexe na lista: a tela de listagem consulta a API de novo
  // quando é aberta, então respeita os filtros e a ordem escolhidos.
  const criarFilme = useCallback((dados) => filmesApi.criar(dados), []);

  const atualizarFilme = useCallback(async (id, dados) => {
    const filme = await filmesApi.atualizar(id, dados);
    dispatch({ type: "FILME_ATUALIZADO", filme });
    return filme;
  }, []);

  const excluirFilme = useCallback(async (id) => {
    await filmesApi.excluir(id);
    dispatch({ type: "FILME_EXCLUIDO", id });
  }, []);

  const value = useMemo(
    () => ({ ...state, carregarFilmes, carregarGeneros, criarFilme, atualizarFilme, excluirFilme }),
    [state, carregarFilmes, carregarGeneros, criarFilme, atualizarFilme, excluirFilme]
  );

  return <FilmesContext.Provider value={value}>{children}</FilmesContext.Provider>;
}

export function useFilmes() {
  const ctx = useContext(FilmesContext);
  if (!ctx) throw new Error("useFilmes deve ser usado dentro de <FilmesProvider>.");
  return ctx;
}
