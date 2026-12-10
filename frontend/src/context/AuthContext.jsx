import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/authApi.js";
import { useToast } from "./ToastContext.jsx";
import {
  CHAVE_SESSAO, EVENTO_SESSAO_EXPIRADA, lerSessao, limparSessao, salvarSessao
} from "../utils/sessao.js";

const AuthContext = createContext(null);

// Estado global do usuário logado. A sessão (token + dados) fica no localStorage,
// então continua após recarregar a página.
export function AuthProvider({ children }) {
  const { notify } = useToast();
  const [usuario, setUsuario] = useState(() => lerSessao()?.usuario ?? null);

  // Sessão expirada (a API respondeu 401 a uma requisição autenticada)
  useEffect(() => {
    const aoExpirar = () => {
      setUsuario(null);
      notify("Sua sessão expirou. Faça login novamente.", "error");
    };
    // Login/logout feito em outra aba ou na página EJS de login
    const aoMudarStorage = (e) => {
      if (e.key === CHAVE_SESSAO || e.key === null) setUsuario(lerSessao()?.usuario ?? null);
    };
    window.addEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
    window.addEventListener("storage", aoMudarStorage);
    return () => {
      window.removeEventListener(EVENTO_SESSAO_EXPIRADA, aoExpirar);
      window.removeEventListener("storage", aoMudarStorage);
    };
  }, [notify]);

  // Ao abrir o app com uma sessão guardada, confirma na API que o token ainda vale.
  useEffect(() => {
    if (!lerSessao()) return;
    const controller = new AbortController();
    authApi.eu(controller.signal).catch(() => {
      // 401 já encerra a sessão em http.js; outros erros (API offline) mantêm a sessão
    });
    return () => controller.abort();
  }, []);

  const entrar = useCallback((resposta) => {
    salvarSessao({ token: resposta.token, usuario: resposta.usuario });
    setUsuario(resposta.usuario);
    return resposta.usuario;
  }, []);

  const login = useCallback(async (email, senha) => entrar(await authApi.login(email.trim(), senha)), [entrar]);
  const registrar = useCallback(
    async (nome, email, senha) => entrar(await authApi.registrar(nome.trim(), email.trim(), senha)),
    [entrar]
  );

  const sair = useCallback(() => {
    limparSessao();
    setUsuario(null);
  }, []);

  const value = useMemo(() => ({ usuario, login, registrar, sair }), [usuario, login, registrar, sair]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return ctx;
}
