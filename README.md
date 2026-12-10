# VoidTV — Plataforma de Streaming de Filmes

Aplicação web de catálogo/streaming de filmes. O projeto evoluiu por etapas: HTML → CSS/Bootstrap → JavaScript → Node/Express (EJS) → API REST → PostgreSQL → **frontend React (Etapa 08)**.

**Fonte única de dados: o banco PostgreSQL do próprio VoidTV.** Nenhuma API externa de filmes (TMDB, OMDb, IMDb…) é usada. Há **cadastro e login de usuários** (senha com hash + token JWT): qualquer pessoa consulta o catálogo, mas só usuários logados cadastram, editam e excluem filmes. Toda informação exibida — título, sinopse, ano, duração, gênero, diretor, classificação e imagem — vem do banco, por meio da API própria.

## Arquitetura

```text
React (Vite)  ──HTTP/JSON──▶  API REST (Express)  ──▶  repositories  ──SQL──▶  PostgreSQL
 frontend/                    src/routes/             src/repositories/        database/schema.sql
                                                                               database/seed.sql

Páginas EJS (/home, /recentes, /genres, /watch/:id) ──▶ os mesmos repositories ──▶ PostgreSQL
```

| Parte | Tecnologia | Endereço |
|---|---|---|
| Catálogo com CRUD completo | React 18 + Vite + React Router | `/app/` |
| Páginas de vitrine (Início, Mais Recentes, Gêneros, Player) | Express + EJS + Bootstrap | `/`, `/home`, `/recentes`, `/genres`, `/watch/:id` |
| API REST | Express 5 + `pg` | `/api/...` |
| Banco de dados | PostgreSQL | porta 5432 |

O React nunca acessa o banco: só conversa com a API. As rotas não contêm SQL: ele fica nos *repositories*.

## Pré-requisitos

- Node.js **20.12 ou superior**
- PostgreSQL em execução (padrão: usuário `postgres`, senha `postgres`, porta `5432`)

## Executar do zero

```bash
# 1. Dependências (backend + frontend)
npm run setup

# 2. Banco: cria o banco "voidtv", as tabelas e os filmes de exemplo
npm run db:setup

# 3a. Desenvolvimento — dois terminais
npm run dev:api     # API em http://localhost:3000
npm run dev:web     # React em http://localhost:5173/app/

# 3b. Ou um servidor só (build do React + Express)
npm run build
npm start           # tudo em http://localhost:3000  (React em /app/)
```

Não é preciso ter o `psql` instalado: os comandos de banco usam o driver `pg` do projeto.

### Comandos de banco

| Comando | O que faz |
|---|---|
| `npm run db:create` | Cria o banco `voidtv`, se não existir |
| `npm run db:init` | Aplica `database/schema.sql` (não apaga dados; também atualiza bancos das etapas anteriores) |
| `npm run db:seed` | Insere os gêneros e filmes de exemplo (`database/seed.sql`), sem duplicar |
| `npm run db:setup` | `create` + `init` + `seed` |
| `npm run db:reset` | **Apaga as tabelas** e recria tudo com os dados de exemplo |

Para um banco **vazio** (sem filmes), rode apenas `npm run db:create` e `npm run db:init`: a aplicação mostra um estado vazio amigável.

### Configuração (opcional)

Copie `.env.example` para `.env` na raiz. Variáveis: `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET` (segredo do token) e `JWT_EXPIRES_IN` (padrão `8h`); `CORS_ORIGIN` só se o React usar outra origem. Sem `.env` valem os padrões acima.

No frontend, `frontend/.env.example` documenta `VITE_API_URL` (padrão `/api`, via proxy do Vite em desenvolvimento e mesmo servidor em produção). Defina-a só se a API estiver em outro endereço, por exemplo `VITE_API_URL=http://localhost:3000/api`.

## Modelo de dados

```text
generos (id, nome)  1 ──── N  filmes (id, titulo, ano, duracao, genero_id,
                                       sinopse*, diretor*, classificacao*, imagem_url*)      * opcionais

usuarios (id, nome, email único, senha_hash, criado_em)
```

- Senhas **nunca** são guardadas em texto: somente o hash (`scrypt` nativo do Node, com salt aleatório). O e-mail é salvo em minúsculas.

- `classificacao`: `L`, `10`, `12`, `14`, `16` ou `18`.
- `imagem_url`: caminho local servido pelo Express (ex.: `/img/filmes/kill-bill.jpg`, arquivo em `src/public/img/filmes/`) **ou** uma URL `http(s)`. Sem imagem, o React e as páginas EJS exibem a inicial do título. Para usar uma imagem sua, copie o arquivo para `src/public/img/filmes/` e informe o caminho no formulário.
- O modelo não tem tabela de elenco nem data de lançamento completa: o lançamento é o campo `ano`.

## Endpoints da API

| Método | Rota | Descrição | Respostas |
|---|---|---|---|
| GET | `/api/health` | Verifica a conexão com o banco | 200, 503 |
| POST | `/api/auth/registrar` | Cria conta (`nome`, `email`, `senha` de 6 a 100 caracteres) e devolve `{ usuario, token }` | 201, 400, 409 |
| POST | `/api/auth/login` | Autentica (`email`, `senha`) e devolve `{ usuario, token }` | 200, 400, 401 |
| GET | `/api/auth/me` | Dados do usuário logado 🔒 | 200, 401 |
| GET | `/api/filmes` | Lista filmes. Query opcional: `busca` (título), `genero_id`, `ordem` (`id`, `recentes`, `titulo`, `ano`, `duracao`) | 200, 400 |
| GET | `/api/filmes/:id` | Detalhe de um filme | 200, 400, 404 |
| POST | `/api/filmes` | Cadastra filme 🔒 | 201, 400, 401 |
| PUT | `/api/filmes/:id` | Altera filme (substitui os campos editáveis) 🔒 | 200, 400, 401, 404 |
| DELETE | `/api/filmes/:id` | Exclui filme 🔒 | 204, 400, 401, 404 |
| GET | `/api/generos` | Lista gêneros | 200 |
| POST | `/api/generos` | Cadastra gênero 🔒 | 201, 400, 401 |

Corpo de `POST`/`PUT /api/filmes` — obrigatórios: `titulo` (≤150), `ano` (inteiro ≥ 1888), `duracao` (inteiro > 0, minutos), `genero_id` (id existente). Opcionais: `sinopse` (≤2000), `diretor` (≤100), `classificacao`, `imagem_url` (≤500).

🔒 = exige o cabeçalho `Authorization: Bearer <token>`; sem ele a API responde `401`. As consultas (`GET`) são públicas.

Erros seguem o formato `{ "erro": "mensagem", "detalhes": ["..."] }`. Banco fora do ar retorna `503`.

A coleção do Postman está em `docs/VoidTV.postman_collection.json`: rode **Login** (ou **Registrar**) primeiro; o token é salvo na variável `token` e enviado automaticamente.

## Testes

```bash
npm test          # testes automatizados da validação do formulário (React)
npm run smoke     # percorre a API real: cadastro/login, CRUD, busca, filtros, validações e erros (servidor ligado)
```

Verificação manual sugerida:

1. **Banco vazio:** `npm run db:reset`, depois remova os filmes pela interface (ou use um banco sem seed) e confira o estado vazio.
2. **Persistência:** cadastre um filme, reinicie o backend (`Ctrl+C` e `npm run dev:api`) e recarregue a página: o filme continua lá.
3. **Banco/API fora do ar:** pare o PostgreSQL ou o backend e recarregue `/app/`: aparece "API indisponível" com botão "Tentar novamente".
4. **Rotas inexistentes:** `/app/qualquer-coisa` (página 404 do React), `/app/filmes/9999` (filme não encontrado) e `/api/qualquer` (404 em JSON).
5. **Login e cadastro:** em `/app/` o visitante vê o catálogo sem botões de edição; clique em *Criar conta*, cadastre-se e os botões *Novo filme*, *Editar* e *Excluir* aparecem. *Sair* encerra a sessão. Tentar abrir `/app/filmes/novo` sem login leva a `/app/login`.
6. **Formulário inválido:** envie o formulário vazio ou com imagem `x.jpg` e veja as mensagens por campo.
7. **Responsividade:** DevTools → modo dispositivo (desktop, tablet ≈ 820 px, smartphone ≈ 390 px).

## Estrutura do projeto

```text
.
├── database/
│   ├── schema.sql               # tabelas (não destrutivo, reexecutável)
│   ├── seed.sql                 # dados de exemplo (idempotente)
│   └── db-cli.mjs               # create / schema / seed / setup / reset
├── docs/                        # etapa-02.md … etapa-08.md, evidências, coleção Postman
├── frontend/                    # React + Vite (consome somente a API própria)
│   └── src/
│       ├── api/                 # http.js (único fetch, envia o token), filmesApi.js, generosApi.js, authApi.js
│       ├── components/          # FilmeCard, FilmeForm, FilmeImagem, Spinner, ErrorMessage,
│       │                        # EmptyState, ConfirmDialog, ToastContainer, Layout, Header, Footer,
│       │                        # AuthForm, ProtectedRoute
│       ├── context/             # FilmesContext (useReducer), AuthContext, ToastContext
│       ├── hooks/               # useFilme, useExcluirFilme
│       ├── pages/               # FilmesListPage, FilmeDetalhePage, FilmeFormPage, LoginPage, RegistroPage, NotFoundPage
│       ├── styles/ · utils/     # tema + responsivo · validação do formulário (com testes)
│       └── App.jsx · main.jsx
├── scripts/smoke-api.mjs        # teste de fumaça da API
└── src/                         # backend
    ├── index.js · env.js · db.js · auth.js   # auth.js: hash de senha, JWT e middleware de login
    ├── routes/                  # filmes.js, generos.js, auth.js (HTTP + validação), paginas.js (EJS)
    ├── repositories/            # filmes, generos e usuarios (todo o SQL)
    ├── views/ · public/         # páginas EJS e arquivos estáticos (inclui public/img/filmes/)
    └── package.json
```

## Documentação por etapa

`docs/etapa-02.md` … `docs/etapa-08.md`. A Etapa 08 explica a organização de componentes e estado do React, o mapa dos requisitos e as rotas.

## Observações

- O player de `/watch/:id` usa um vídeo de demonstração (o projeto não hospeda os filmes); título, sinopse e demais dados vêm do banco.
- O carrossel da página `/home` usa banners locais de `src/public/img/`.

## Tecnologias

HTML5, CSS3, Bootstrap 5 (EJS), JavaScript, Node.js, Express 5, PostgreSQL, React 18, Vite, React Router, Git/GitHub.
