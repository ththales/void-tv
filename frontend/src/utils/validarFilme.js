// Mesmas regras da API (src/routes/filmes.js) para dar feedback imediato no
// formulário. A API continua sendo a fonte da verdade: se algo passar daqui e
// ela recusar, o erro é exibido do mesmo jeito (ver mapearErrosDaApi).

export const MAX_INT = 2147483647;
export const ANO_MINIMO = 1888;
export const CLASSIFICACOES = ["L", "10", "12", "14", "16", "18"];
export const LIMITES = { titulo: 150, diretor: 100, sinopse: 2000, imagem_url: 500 };

const CAMPOS = ["titulo", "ano", "duracao", "genero_id", "diretor", "classificacao", "imagem_url", "sinopse"];

// Texto opcional: vazio vira null (a API grava NULL no banco).
const opcional = (v) => {
  const texto = String(v ?? "").trim();
  return texto === "" ? null : texto;
};

// Converte o estado do formulário (tudo string) no objeto que a API espera.
export function paraPayload(form) {
  const num = (v) => (String(v ?? "").trim() === "" ? NaN : Number(v));
  return {
    titulo: String(form.titulo ?? "").trim(),
    ano: num(form.ano),
    duracao: num(form.duracao),
    genero_id: num(form.genero_id),
    diretor: opcional(form.diretor),
    classificacao: opcional(form.classificacao),
    imagem_url: opcional(form.imagem_url),
    sinopse: opcional(form.sinopse)
  };
}

// Retorna { campo: "mensagem" }. Objeto vazio = formulário válido.
export function validarFilme(form) {
  const dados = paraPayload(form);
  const erros = {};

  if (dados.titulo === "") erros.titulo = "Informe o título.";
  else if (dados.titulo.length > LIMITES.titulo) erros.titulo = `O título deve ter no máximo ${LIMITES.titulo} caracteres.`;

  if (!Number.isInteger(dados.ano) || dados.ano < ANO_MINIMO || dados.ano > MAX_INT) {
    erros.ano = `Informe um ano inteiro a partir de ${ANO_MINIMO}.`;
  }
  if (!Number.isInteger(dados.duracao) || dados.duracao <= 0 || dados.duracao > MAX_INT) {
    erros.duracao = "Informe a duração em minutos (inteiro maior que 0).";
  }
  if (!Number.isInteger(dados.genero_id) || dados.genero_id <= 0) {
    erros.genero_id = "Selecione um gênero.";
  }
  if (dados.diretor && dados.diretor.length > LIMITES.diretor) {
    erros.diretor = `O diretor deve ter no máximo ${LIMITES.diretor} caracteres.`;
  }
  if (dados.classificacao && !CLASSIFICACOES.includes(dados.classificacao)) {
    erros.classificacao = "Escolha uma classificação válida.";
  }
  if (dados.sinopse && dados.sinopse.length > LIMITES.sinopse) {
    erros.sinopse = `A sinopse deve ter no máximo ${LIMITES.sinopse} caracteres.`;
  }
  if (dados.imagem_url) {
    if (dados.imagem_url.length > LIMITES.imagem_url) {
      erros.imagem_url = `O endereço deve ter no máximo ${LIMITES.imagem_url} caracteres.`;
    } else if (!/^(\/(?!\/)|https?:\/\/)\S+$/i.test(dados.imagem_url)) {
      erros.imagem_url = "Use um caminho iniciado por / (ex.: /img/filmes/x.jpg) ou uma URL http(s).";
    }
  }
  return erros;
}

// A API devolve mensagens como "titulo é obrigatório...".
// O primeiro termo é o nome do campo, então dá para ligar cada mensagem ao input.
export function mapearErrosDaApi(detalhes = []) {
  const erros = {};
  for (const msg of detalhes) {
    const campo = CAMPOS.find((c) => msg.startsWith(c));
    if (campo) erros[campo] = msg;
  }
  return erros;
}
