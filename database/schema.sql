-- Banco: voidtv (PostgreSQL)
-- Estrutura das tabelas. Este arquivo é NÃO destrutivo e pode ser executado
-- várias vezes: cria o que não existe e acrescenta colunas novas em bancos
-- criados nas etapas anteriores, sem apagar dados.
-- (Para recomeçar do zero use:  npm run db:reset)

CREATE TABLE IF NOT EXISTS generos (
    id   SERIAL PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS filmes (
    id        SERIAL PRIMARY KEY,
    titulo    VARCHAR(150) NOT NULL,
    ano       INTEGER NOT NULL CHECK (ano >= 1888),
    duracao   INTEGER NOT NULL CHECK (duracao > 0),
    genero_id INTEGER NOT NULL REFERENCES generos(id)
);

-- Etapa 08: informações completas do filme (todas opcionais).
ALTER TABLE filmes ADD COLUMN IF NOT EXISTS sinopse       TEXT;
ALTER TABLE filmes ADD COLUMN IF NOT EXISTS diretor       VARCHAR(100);
ALTER TABLE filmes ADD COLUMN IF NOT EXISTS classificacao VARCHAR(2)
    CHECK (classificacao IN ('L', '10', '12', '14', '16', '18'));
-- Endereço da imagem: caminho local (/img/filmes/x.jpg, servido pelo próprio
-- Express) ou uma URL http(s) informada pelo usuário.
ALTER TABLE filmes ADD COLUMN IF NOT EXISTS imagem_url    VARCHAR(500);

CREATE INDEX IF NOT EXISTS idx_filmes_genero ON filmes (genero_id);

-- Autenticação: usuários do sistema. A senha nunca é guardada em texto puro,
-- somente o hash (scrypt + salt aleatório). E-mail é sempre salvo em minúsculas.
CREATE TABLE IF NOT EXISTS usuarios (
    id         SERIAL PRIMARY KEY,
    nome       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    criado_em  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
