// Imports
import "./env.js";
import express from "express";
import path from "node:path";
import filmesRouter from "./routes/filmes.js";
import generosRouter from "./routes/generos.js";
import authRouter from "./routes/auth.js";
import paginasRouter from "./routes/paginas.js";
import * as generosRepository from "./repositories/generosRepository.js";

// Constantes
const port = Number(process.env.PORT) || 3000;
const app = express();
const __dirname = import.meta.dirname;
const FRONTEND_DIST = path.join(__dirname, "..", "frontend", "dist");

// Middlewares
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

app.use((req, res, next) => {
    res.locals.year = new Date().getFullYear();
    next();
});

// CORS opcional: só é necessário se o React for servido de outra origem
// e usar VITE_API_URL absoluta. Ex.: CORS_ORIGIN=http://localhost:5173
if (process.env.CORS_ORIGIN) {
    app.use("/api", (req, res, next) => {
        res.set({
            "Access-Control-Allow-Origin": process.env.CORS_ORIGIN,
            "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization"
        });
        if (req.method === "OPTIONS") return res.status(204).end();
        next();
    });
}

// API REST (React → API → repositories → PostgreSQL)
app.get("/api/health", async (req, res) => {
    await generosRepository.testarConexao();
    res.status(200).json({ status: "ok", banco: "conectado" });
});
app.use("/api/auth", authRouter);
app.use("/api/filmes", filmesRouter);
app.use("/api/generos", generosRouter);

app.use("/api", (req, res) => {
    res.status(404).json({ erro: "Rota não encontrada." });
});

// Erros da API (ex: JSON malformado no corpo da requisição, falhas do banco)
app.use("/api", (err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ erro: "JSON inválido." });
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ erro: "Corpo da requisição grande demais." });
    }
    // Erros do PostgreSQL
    if (err.code === "23503") { // chave estrangeira
        return res.status(400).json({ erro: "genero_id não corresponde a um gênero existente." });
    }
    if (err.code === "23505") { // valor duplicado (UNIQUE)
        return res.status(409).json({ erro: "Registro já existe." });
    }
    if (err.code === "22001" || err.code === "23514" || err.code === "23502") { // texto longo / CHECK / NOT NULL
        return res.status(400).json({ erro: "Dados inválidos." });
    }
    if (isErroDeConexao(err)) {
        console.error("Falha de conexão com o banco:", err.message);
        return res.status(503).json({ erro: "Banco de dados indisponível." });
    }

    console.error(err);
    res.status(500).json({ erro: "Erro interno do servidor." });
});

// Páginas EJS (vitrine), alimentadas pelo banco
app.use(paginasRouter);

// Frontend React (Etapa 08): build do Vite servido em /app
app.use("/app", express.static(FRONTEND_DIST));
app.get("/app/*splat", (req, res) => {
    res.sendFile(path.join(FRONTEND_DIST, "index.html"), (err) => {
        if (err) {
            res.status(404).render("error.ejs", {
                error: "Frontend não compilado. Rode: npm run build (na raiz do projeto)."
            });
        }
    });
});

// Erros das páginas EJS (ex.: banco fora do ar)
app.use((err, req, res, next) => {
    console.error(err);
    const indisponivel = isErroDeConexao(err);
    res.status(indisponivel ? 503 : 500).render("error.ejs", {
        error: indisponivel ? "Banco de dados indisponível. Verifique se o PostgreSQL está rodando." : "Erro interno do servidor."
    });
});

// Erros de conexão com o PostgreSQL (servidor fora, senha errada, banco inexistente...)
function isErroDeConexao(err) {
    return ["ECONNREFUSED", "ENOTFOUND", "ETIMEDOUT", "ECONNRESET", "28P01", "28000", "3D000", "57P01", "53300"].includes(err.code)
        || /Connection terminated|timeout expired/i.test(err.message ?? "")
        || err.errors?.some?.((e) => e.code === "ECONNREFUSED"); // AggregateError (localhost IPv4+IPv6)
}

app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});
