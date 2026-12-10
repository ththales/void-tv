import { request } from "./http.js";

export const generosApi = {
  listar: (signal) => request("/generos", { signal }),
  criar: (nome) => request("/generos", { method: "POST", body: { nome } })
};
