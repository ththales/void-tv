import { request } from "./http.js";

export const authApi = {
  login: (email, senha) => request("/auth/login", { method: "POST", body: { email, senha } }),
  registrar: (nome, email, senha) => request("/auth/registrar", { method: "POST", body: { nome, email, senha } }),
  eu: (signal) => request("/auth/me", { signal })
};
