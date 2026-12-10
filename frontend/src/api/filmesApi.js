import { request } from "./http.js";

// filtros: { busca, genero_id, ordem } — a busca/filtragem é feita no banco, pela API.
function montarQuery(filtros = {}) {
  const params = new URLSearchParams();
  for (const [chave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== null && String(valor).trim() !== "") {
      params.set(chave, String(valor).trim());
    }
  }
  const texto = params.toString();
  return texto ? `?${texto}` : "";
}

export const filmesApi = {
  listar: (filtros, signal) => request(`/filmes${montarQuery(filtros)}`, { signal }),
  buscar: (id, signal) => request(`/filmes/${id}`, { signal }),
  criar: (dados) => request("/filmes", { method: "POST", body: dados }),
  atualizar: (id, dados) => request(`/filmes/${id}`, { method: "PUT", body: dados }),
  excluir: (id) => request(`/filmes/${id}`, { method: "DELETE" })
};
