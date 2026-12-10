// Utilitário de banco de dados (não precisa do `psql` instalado).
//   node database/db-cli.mjs create   → cria o banco, se ainda não existir
//   node database/db-cli.mjs schema   → aplica database/schema.sql
//   node database/db-cli.mjs seed     → aplica database/seed.sql
//   node database/db-cli.mjs setup    → create + schema + seed
//   node database/db-cli.mjs reset    → APAGA as tabelas e refaz schema + seed
// Usa as mesmas variáveis de ambiente do servidor (.env na raiz).
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import path from "node:path";

const raiz = path.join(import.meta.dirname, "..");
try {
    process.loadEnvFile(path.join(raiz, ".env"));
} catch {
    // sem .env: valem as variáveis do sistema ou os padrões
}

// `pg` está instalado em src/node_modules
const pg = createRequire(path.join(raiz, "src", "package.json"))("pg");

const conexao = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres"
};
const nomeBanco = process.env.DB_NAME || "voidtv";

async function comCliente(database, fn) {
    const client = new pg.Client({ ...conexao, database });
    await client.connect();
    try {
        return await fn(client);
    } finally {
        await client.end();
    }
}

async function criarBanco() {
    await comCliente("postgres", async (c) => {
        const existe = await c.query("SELECT 1 FROM pg_database WHERE datname = $1", [nomeBanco]);
        if (existe.rowCount > 0) {
            console.log(`Banco "${nomeBanco}" já existe.`);
            return;
        }
        // Nome vem do .env (não de entrada de usuário); aspas duplas protegem o identificador.
        await c.query(`CREATE DATABASE "${nomeBanco.replaceAll('"', '""')}"`);
        console.log(`Banco "${nomeBanco}" criado.`);
    });
}

async function executarArquivo(arquivo) {
    const sql = await readFile(path.join(import.meta.dirname, arquivo), "utf8");
    await comCliente(nomeBanco, (c) => c.query(sql));
    console.log(`${arquivo} aplicado.`);
}

async function apagarTabelas() {
    await comCliente(nomeBanco, (c) => c.query("DROP TABLE IF EXISTS filmes; DROP TABLE IF EXISTS generos; DROP TABLE IF EXISTS usuarios;"));
    console.log("Tabelas removidas.");
}

const comandos = {
    create: criarBanco,
    schema: () => executarArquivo("schema.sql"),
    seed: () => executarArquivo("seed.sql"),
    setup: async () => { await criarBanco(); await executarArquivo("schema.sql"); await executarArquivo("seed.sql"); },
    reset: async () => { await criarBanco(); await apagarTabelas(); await executarArquivo("schema.sql"); await executarArquivo("seed.sql"); }
};

const comando = process.argv[2];
if (!comandos[comando]) {
    console.error(`Uso: node database/db-cli.mjs <${Object.keys(comandos).join("|")}>`);
    process.exit(1);
}

try {
    await comandos[comando]();
} catch (erro) {
    console.error(`Falha ao acessar o PostgreSQL em ${conexao.host}:${conexao.port} (${erro.code || erro.message}).`);
    console.error("O PostgreSQL está rodando e as credenciais do .env estão corretas?");
    process.exit(1);
}
