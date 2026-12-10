import test from "node:test";
import assert from "node:assert/strict";
import { validarLogin, validarRegistro, mapearErrosAuthDaApi } from "./validarAuth.js";

test("login válido não gera erros", () => {
  assert.deepEqual(validarLogin({ email: "ana@teste.com", senha: "segredo1" }), {});
});

test("login vazio pede e-mail e senha", () => {
  assert.deepEqual(Object.keys(validarLogin({})).sort(), ["email", "senha"]);
});

test("e-mail inválido e senha curta são recusados", () => {
  const erros = validarLogin({ email: "ana@", senha: "12345" });
  assert.ok(erros.email && erros.senha);
  assert.equal(validarLogin({ email: "a@b.co", senha: "123456" }).senha, undefined);
});

test("registro exige nome e confirmação igual à senha", () => {
  const base = { nome: "Ana", email: "ana@teste.com", senha: "segredo1", confirmar: "segredo1" };
  assert.deepEqual(validarRegistro(base), {});
  assert.ok(validarRegistro({ ...base, nome: "  " }).nome);
  assert.ok(validarRegistro({ ...base, confirmar: "outra123" }).confirmar);
});

test("mapearErrosAuthDaApi liga mensagens aos campos", () => {
  const erros = mapearErrosAuthDaApi(["nome é obrigatório.", "senha é obrigatória."]);
  assert.ok(erros.nome && erros.senha);
  assert.equal(erros.email, undefined);
});
