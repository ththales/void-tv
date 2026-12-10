import test from "node:test";
import assert from "node:assert/strict";
import { validarFilme, paraPayload, mapearErrosDaApi } from "./validarFilme.js";

const valido = { titulo: "Scream", ano: "1996", duracao: "111", genero_id: "4" };

test("formulário válido não gera erros", () => {
  assert.deepEqual(validarFilme(valido), {});
});

test("paraPayload converte strings em números e aplica trim", () => {
  assert.deepEqual(paraPayload({ ...valido, titulo: "  Scream  " }), {
    titulo: "Scream", ano: 1996, duracao: 111, genero_id: 4,
    diretor: null, classificacao: null, imagem_url: null, sinopse: null
  });
});

test("campos vazios geram erro em todos os campos", () => {
  const erros = validarFilme({ titulo: "", ano: "", duracao: "", genero_id: "" });
  assert.deepEqual(Object.keys(erros).sort(), ["ano", "duracao", "genero_id", "titulo"]);
});

test("título com mais de 150 caracteres é recusado", () => {
  assert.ok(validarFilme({ ...valido, titulo: "x".repeat(151) }).titulo);
  assert.equal(validarFilme({ ...valido, titulo: "x".repeat(150) }).titulo, undefined);
});

test("ano abaixo de 1888 ou decimal é recusado; 1888 é aceito", () => {
  assert.ok(validarFilme({ ...valido, ano: "1887" }).ano);
  assert.ok(validarFilme({ ...valido, ano: "2000.5" }).ano);
  assert.equal(validarFilme({ ...valido, ano: "1888" }).ano, undefined);
});

test("duração zero, negativa ou decimal é recusada", () => {
  assert.ok(validarFilme({ ...valido, duracao: "0" }).duracao);
  assert.ok(validarFilme({ ...valido, duracao: "-5" }).duracao);
  assert.ok(validarFilme({ ...valido, duracao: "90.5" }).duracao);
});

test("mapearErrosDaApi liga cada mensagem ao seu campo", () => {
  const erros = mapearErrosDaApi([
    "titulo é obrigatório e deve ser um texto.",
    "ano é obrigatório e deve ser um número inteiro válido."
  ]);
  assert.ok(erros.titulo && erros.ano);
  assert.equal(erros.duracao, undefined);
});

test("campos opcionais vazios são aceitos", () => {
  assert.deepEqual(validarFilme({ ...valido, diretor: "", classificacao: "", imagem_url: "", sinopse: "" }), {});
});

test("classificação fora da lista é recusada", () => {
  assert.ok(validarFilme({ ...valido, classificacao: "20" }).classificacao);
  assert.equal(validarFilme({ ...valido, classificacao: "L" }).classificacao, undefined);
});

test("imagem aceita caminho local ou http(s); recusa outros formatos", () => {
  assert.equal(validarFilme({ ...valido, imagem_url: "/img/filmes/x.jpg" }).imagem_url, undefined);
  assert.equal(validarFilme({ ...valido, imagem_url: "https://exemplo.com/x.jpg" }).imagem_url, undefined);
  assert.ok(validarFilme({ ...valido, imagem_url: "x.jpg" }).imagem_url);
  assert.ok(validarFilme({ ...valido, imagem_url: "javascript:alert(1)" }).imagem_url);
  assert.ok(validarFilme({ ...valido, imagem_url: "//outro.site/x.jpg" }).imagem_url);
});

test("sinopse e diretor respeitam o tamanho máximo", () => {
  assert.ok(validarFilme({ ...valido, sinopse: "x".repeat(2001) }).sinopse);
  assert.ok(validarFilme({ ...valido, diretor: "x".repeat(101) }).diretor);
});

test("mapearErrosDaApi reconhece os campos novos", () => {
  const erros = mapearErrosDaApi(["classificacao deve ser uma destas: L.", "imagem_url deve ser um caminho."]);
  assert.ok(erros.classificacao && erros.imagem_url);
});
