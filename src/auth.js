import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";

const scryptAsync = promisify(scrypt);

// Segredo do token. Em produção defina JWT_SECRET no .env; o valor padrão serve
// apenas para desenvolvimento/demonstração local.
const SEGREDO_PADRAO = "voidtv-segredo-de-desenvolvimento";
const SEGREDO = process.env.JWT_SECRET || SEGREDO_PADRAO;
const EXPIRA_EM = process.env.JWT_EXPIRES_IN || "8h";

if (!process.env.JWT_SECRET) {
    console.warn("Aviso: JWT_SECRET não definido; usando segredo de desenvolvimento (defina no .env).");
}

// ---- Senhas: scrypt (nativo do Node) com salt aleatório. Formato: salt:hash (hex)
export async function gerarHash(senha) {
    const salt = randomBytes(16);
    const hash = await scryptAsync(senha, salt, 64);
    return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function conferirSenha(senha, armazenado) {
    const [saltHex, hashHex] = String(armazenado).split(":");
    if (!saltHex || !hashHex) return false;
    const esperado = Buffer.from(hashHex, "hex");
    const calculado = await scryptAsync(senha, Buffer.from(saltHex, "hex"), esperado.length);
    return timingSafeEqual(esperado, calculado);
}

// ---- Token JWT
export function gerarToken(usuario) {
    return jwt.sign({ sub: String(usuario.id), nome: usuario.nome }, SEGREDO, { expiresIn: EXPIRA_EM });
}

// Middleware: exige "Authorization: Bearer <token>" válido. Coloca o usuário em req.usuario.
export function exigirAuth(req, res, next) {
    const cabecalho = req.get("Authorization") || "";
    const [tipo, token] = cabecalho.split(" ");

    if (tipo !== "Bearer" || !token) {
        return res.status(401).json({ erro: "Autenticação necessária. Faça login." });
    }
    try {
        const dados = jwt.verify(token, SEGREDO);
        req.usuario = { id: Number(dados.sub), nome: dados.nome };
        next();
    } catch (erro) {
        const expirado = erro.name === "TokenExpiredError";
        res.status(401).json({ erro: expirado ? "Sessão expirada. Faça login novamente." : "Token inválido." });
    }
}
