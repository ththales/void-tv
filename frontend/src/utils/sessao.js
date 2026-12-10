// Sessão do usuário (token + dados) guardada no localStorage.
// A mesma chave é usada pela tela de login das páginas EJS (public/scripts/auth.js),
// então entrar em uma delas vale para a outra (mesma origem).
export const CHAVE_SESSAO = "voidtv.auth";
export const EVENTO_SESSAO_EXPIRADA = "voidtv:sessao-expirada";

export function lerSessao() {
  try {
    const sessao = JSON.parse(localStorage.getItem(CHAVE_SESSAO));
    return sessao?.token && sessao?.usuario ? sessao : null;
  } catch {
    return null; // localStorage indisponível ou conteúdo inválido
  }
}

export function salvarSessao(sessao) {
  try {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } catch {
    // sem localStorage: a sessão vale só até recarregar a página
  }
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // ignora
  }
}
