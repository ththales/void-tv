import express from "express";
import * as filmesRepository from "../repositories/filmesRepository.js";
import { exigirAuth } from "../auth.js";

const router = express.Router();

const MAX_INT = 2147483647; // limite do INTEGER do PostgreSQL
export const CLASSIFICACOES = ["L", "10", "12", "14", "16", "18"];

// Campo de texto opcional: ausente, null ou "" viram null; senão deve ser texto até `max`.
function textoOpcional(valor, nome, max, erros) {
    if (valor === undefined || valor === null || valor === "") return null;
    if (typeof valor !== "string") {
        erros.push(`${nome} deve ser um texto.`);
        return null;
    }
    const texto = valor.trim();
    if (max && texto.length > max) {
        erros.push(`${nome} deve ter no máximo ${max} caracteres.`);
    }
    return texto === "" ? null : texto;
}

// Valida o corpo da requisição. Retorna { dados, erros }:
// `dados` já vem limpo (trim, vazios → null) e pronto para o repository.
function validar(body) {
    const erros = [];

    if (typeof body.titulo !== "string" || body.titulo.trim() === "") {
        erros.push("titulo é obrigatório e deve ser um texto.");
    } else if (body.titulo.trim().length > 150) {
        erros.push("titulo deve ter no máximo 150 caracteres.");
    }
    if (!Number.isInteger(body.ano) || body.ano < 1888 || body.ano > MAX_INT) {
        erros.push("ano é obrigatório e deve ser um número inteiro válido.");
    }
    if (!Number.isInteger(body.duracao) || body.duracao <= 0 || body.duracao > MAX_INT) {
        erros.push("duracao é obrigatória e deve ser um número inteiro maior que 0 (minutos).");
    }
    if (!Number.isInteger(body.genero_id) || body.genero_id <= 0 || body.genero_id > MAX_INT) {
        erros.push("genero_id é obrigatório e deve ser o id de um gênero existente.");
    }

    const sinopse = textoOpcional(body.sinopse, "sinopse", 2000, erros);
    const diretor = textoOpcional(body.diretor, "diretor", 100, erros);
    const classificacao = textoOpcional(body.classificacao, "classificacao", 0, erros);
    const imagemUrl = textoOpcional(body.imagem_url, "imagem_url", 500, erros);

    if (classificacao !== null && !CLASSIFICACOES.includes(classificacao)) {
        erros.push(`classificacao deve ser uma destas: ${CLASSIFICACOES.join(", ")}.`);
    }
    if (imagemUrl !== null && !/^(\/(?!\/)|https?:\/\/)\S+$/i.test(imagemUrl)) {
        erros.push("imagem_url deve ser um caminho iniciado por / (ex.: /img/filmes/x.jpg) ou uma URL http(s).");
    }

    const dados = {
        titulo: typeof body.titulo === "string" ? body.titulo.trim() : "",
        ano: body.ano,
        duracao: body.duracao,
        genero_id: body.genero_id,
        sinopse,
        diretor,
        classificacao,
        imagem_url: imagemUrl
    };
    return { dados, erros };
}

// Converte um id numérico recebido por URL. Retorna null se for inválido.
function lerInteiroPositivo(valor) {
    if (typeof valor !== "string" || !/^\d+$/.test(valor)) return null;
    const n = Number(valor);
    return n > 0 && n <= MAX_INT ? n : null;
}

// Obs.: no Express 5 erros em funções async vão automaticamente para o
// middleware de erros do index.js (que trata os erros do banco).

// GET /api/filmes - lista (com filtros opcionais)
//   ?busca=texto        título contém o texto (sem diferenciar maiúsculas)
//   ?genero_id=3        apenas um gênero
//   ?ordem=recentes|titulo|ano|duracao|id   (padrão: id)
router.get("/", async (req, res) => {
    const { busca, genero_id: generoParam, ordem } = req.query;
    const erros = [];
    const filtros = {};

    if (busca !== undefined) {
        if (typeof busca !== "string") erros.push("busca deve ser um texto.");
        else if (busca.trim().length > 150) erros.push("busca deve ter no máximo 150 caracteres.");
        else if (busca.trim() !== "") filtros.busca = busca.trim();
    }
    if (generoParam !== undefined && generoParam !== "") {
        const generoId = lerInteiroPositivo(generoParam);
        if (!generoId) erros.push("genero_id deve ser um número inteiro positivo.");
        else filtros.generoId = generoId;
    }
    if (ordem !== undefined && ordem !== "") {
        if (typeof ordem !== "string" || !(ordem in filmesRepository.ORDENACOES)) {
            erros.push(`ordem deve ser uma destas: ${Object.keys(filmesRepository.ORDENACOES).join(", ")}.`);
        } else {
            filtros.ordem = ordem;
        }
    }

    if (erros.length > 0) {
        return res.status(400).json({ erro: "Parâmetros inválidos.", detalhes: erros });
    }

    const filmes = await filmesRepository.listar(filtros);
    res.status(200).json(filmes);
});

// GET /api/filmes/:id - consulta individual
router.get("/:id", async (req, res) => {
    const id = lerInteiroPositivo(req.params.id);
    if (!id) {
        return res.status(400).json({ erro: "ID inválido." });
    }

    const filme = await filmesRepository.buscarPorId(id);
    if (!filme) {
        return res.status(404).json({ erro: "Filme não encontrado." });
    }

    res.status(200).json(filme);
});

// POST /api/filmes - cria (exige login)
router.post("/", exigirAuth, async (req, res) => {
    const { dados, erros } = validar(req.body ?? {});

    if (erros.length > 0) {
        return res.status(400).json({ erro: "Dados inválidos.", detalhes: erros });
    }

    const novo = await filmesRepository.criar(dados);
    res.status(201).json(novo);
});

// PUT /api/filmes/:id - altera, exige login (substitui todos os campos editáveis)
router.put("/:id", exigirAuth, async (req, res) => {
    const id = lerInteiroPositivo(req.params.id);
    if (!id) {
        return res.status(400).json({ erro: "ID inválido." });
    }

    const { dados, erros } = validar(req.body ?? {});

    if (erros.length > 0) {
        return res.status(400).json({ erro: "Dados inválidos.", detalhes: erros });
    }

    const filme = await filmesRepository.atualizar(id, dados);

    if (!filme) {
        return res.status(404).json({ erro: "Filme não encontrado." });
    }

    res.status(200).json(filme);
});

// DELETE /api/filmes/:id - exclui (exige login)
router.delete("/:id", exigirAuth, async (req, res) => {
    const id = lerInteiroPositivo(req.params.id);
    if (!id) {
        return res.status(400).json({ erro: "ID inválido." });
    }

    const excluiu = await filmesRepository.excluir(id);
    if (!excluiu) {
        return res.status(404).json({ erro: "Filme não encontrado." });
    }

    res.status(204).send();
});

export default router;
