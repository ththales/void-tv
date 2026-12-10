import express from "express";
import * as filmesRepository from "../repositories/filmesRepository.js";
import * as generosRepository from "../repositories/generosRepository.js";

// Páginas EJS (vitrine). Todos os dados vêm do banco do VoidTV,
// pelos mesmos repositories usados pela API REST.
const router = express.Router();

router.get("/", (req, res) => {
    res.render("index.ejs");
});

router.get("/home", async (req, res) => {
    const filmes = await filmesRepository.listar({ ordem: "recentes" });
    res.render("home.ejs", { filmes });
});

router.get("/recentes", async (req, res) => {
    const filmes = await filmesRepository.listar({ ordem: "ano" });
    res.render("recentes.ejs", { filmes });
});

router.get("/genres", async (req, res) => {
    const generos = await generosRepository.listar();
    const generoId = Number(req.query.genero);
    const generoAtual = Number.isInteger(generoId) && generoId > 0 ? generoId : null;
    const filmes = await filmesRepository.listar({ generoId: generoAtual ?? undefined, ordem: "titulo" });
    res.render("genres.ejs", { generos, filmes, generoAtual });
});

router.get("/watch/:id", async (req, res) => {
    const id = Number(req.params.id);
    const filme = Number.isInteger(id) && id > 0 ? await filmesRepository.buscarPorId(id) : undefined;

    if (!filme) {
        return res.status(404).render("error.ejs", { error: "Filme não encontrado." });
    }
    res.render("player.ejs", { filme });
});

export default router;
