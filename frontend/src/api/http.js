// Único ponto do front que usa fetch. Todas as chamadas à API passam por aqui,
// então erros, JSON e status HTTP são tratados em um lugar só.

// URL-base da API própria do VoidTV. Configurável por variável de ambiente
// (frontend/.env → VITE_API_URL); por padrão usa o caminho relativo "/api".
import { EVENTO_SESSAO_EXPIRADA, lerSessao, limparSessao } from "../utils/sessao.js";

const BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

// Imagens dos filmes vêm do banco como caminho local ("/img/filmes/x.jpg") ou
// URL completa. Caminhos locais pertencem ao servidor da API, então, se a API
// estiver em outra origem, o endereço dele é acrescentado.
export function urlImagem(url) {
  if (!url || !url.startsWith("/") || !/^https?:\/\//.test(BASE)) return url || null;
  return new URL(url, BASE).href;
}

export class ApiError extends Error {
  constructor(message, { status = 0, detalhes = [], offline = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;     // código HTTP (0 = sem resposta)
    this.detalhes = detalhes; // lista de erros de validação vinda da API
    this.offline = offline;   // true quando a API/banco não respondem
  }
}

async function lerCorpo(resp) {
  if (resp.status === 204) return null;
  const texto = await resp.text();
  if (!texto) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null; // resposta que não é JSON (ex.: proxy com API fora do ar)
  }
}

export async function request(caminho, { method = "GET", body, signal } = {}) {
  // Se houver usuário logado, o token JWT vai em todas as requisições.
  const token = lerSessao()?.token;
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let resp;
  try {
    resp = await fetch(`${BASE}${caminho}`, {
      method,
      signal,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new ApiError("Não foi possível conectar à API. Verifique se o servidor está rodando.", {
      offline: true
    });
  }

  const dados = await lerCorpo(resp);

  if (resp.ok) return dados;

  // 401 com token enviado = sessão expirada/inválida: encerra a sessão e avisa a interface.
  // (Login com senha errada também é 401, mas não envia token, então não cai aqui.)
  if (resp.status === 401 && token) {
    limparSessao();
    window.dispatchEvent(new Event(EVENTO_SESSAO_EXPIRADA));
  }

  // 503 da API (banco fora) ou 5xx sem JSON (proxy/servidor caído) = indisponível
  const indisponivel = resp.status === 503 || (resp.status >= 500 && dados === null);
  throw new ApiError(
    indisponivel
      ? "Serviço indisponível no momento. Tente novamente em instantes."
      : dados?.erro || `Erro inesperado (HTTP ${resp.status}).`,
    { status: resp.status, detalhes: dados?.detalhes ?? [], offline: indisponivel }
  );
}
