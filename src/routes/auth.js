import express from "express";
import * as usuariosRepository from "../repositories/usuariosRepository.js";
import { conferirSenha, exigirAuth, gerarHash, gerarToken } from "../auth.js";

const router = express.Router();

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarEmailESenha(body, erros) {
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (email === "" || email.length > 150 || !REGEX_EMAIL.test(email)) {
        erros.push("email é obrigatório e deve ser um endereço válido (até 150 caracteres).");
    }
    if (typeof body.senha !== "string" || body.senha.length < 6 || body.senha.length > 100) {
        erros.push("senha é obrigatória e deve ter de 6 a 100 caracteres.");
    }
    return email;
}

// POST /api/auth/registrar - cria a conta e já devolve o token (usuário logado)
router.post("/registrar", async (req, res) => {
    const body = req.body ?? {};
    const erros = [];

    const nome = typeof body.nome === "string" ? body.nome.trim() : "";
    if (nome === "" || nome.length > 100) {
        erros.push("nome é obrigatório e deve ter até 100 caracteres.");
    }
    const email = validarEmailESenha(body, erros);

    if (erros.length > 0) {
        return res.status(400).json({ erro: "Dados inválidos.", detalhes: erros });
    }

    if (await usuariosRepository.buscarPorEmail(email)) {
        return res.status(409).json({ erro: "Este e-mail já está cadastrado." });
    }

    let usuario;
    try {
        usuario = await usuariosRepository.criar({ nome, email, senhaHash: await gerarHash(body.senha) });
    } catch (erro) {
        // dois cadastros simultâneos com o mesmo e-mail: a restrição UNIQUE do banco decide
        if (erro.code === "23505") {
            return res.status(409).json({ erro: "Este e-mail já está cadastrado." });
        }
        throw erro;
    }
    res.status(201).json({ usuario, token: gerarToken(usuario) });
});

// POST /api/auth/login - confere e-mail e senha
router.post("/login", async (req, res) => {
    const erros = [];
    const email = validarEmailESenha(req.body ?? {}, erros);

    if (erros.length > 0) {
        return res.status(400).json({ erro: "Dados inválidos.", detalhes: erros });
    }

    const registro = await usuariosRepository.buscarPorEmail(email);
    // Mesma mensagem para e-mail inexistente e senha errada (não revela quais e-mails existem)
    if (!registro || !(await conferirSenha(req.body.senha, registro.senha_hash))) {
        return res.status(401).json({ erro: "E-mail ou senha inválidos." });
    }

    const usuario = { id: registro.id, nome: registro.nome, email: registro.email };
    res.status(200).json({ usuario, token: gerarToken(usuario) });
});

// GET /api/auth/me - dados do usuário logado (útil para validar o token)
router.get("/me", exigirAuth, async (req, res) => {
    const usuario = await usuariosRepository.buscarPorId(req.usuario.id);
    if (!usuario) {
        return res.status(401).json({ erro: "Usuário não existe mais. Faça login novamente." });
    }
    res.status(200).json(usuario);
});

export default router;
