import path from "node:path";

// Carrega o arquivo .env da raiz do projeto, se existir (sem instalar dotenv).
// Precisa ser o PRIMEIRO import do index.js, pois db.js lê process.env ao ser carregado.
try {
    process.loadEnvFile(path.join(import.meta.dirname, "..", ".env"));
} catch {
    // sem .env: valem as variáveis do sistema ou os padrões do código
}
