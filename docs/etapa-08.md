# Log de Desenvolvimento — ETAPA 08
## Aplicação com Framework Front-end

---

## 1. Objetivo

Implementar a interface final do VoidTV com uma biblioteca moderna de front-end, consumindo **exclusivamente a API REST própria**, que lê e grava no **banco PostgreSQL do projeto**. Nenhuma API externa de filmes é usada.

- Biblioteca escolhida: **React 18** (com **Vite** como ferramenta de build e **React Router** para as rotas).
- O código fica em `frontend/`. O backend (`src/`) mantém a mesma estrutura, com evoluções descritas na seção 9.
- Jornada completa: **consultar → visualizar → criar → editar → excluir**.

---

## 2. Por que React

- Interface montada com **componentes** pequenos e reutilizáveis, que combinam bem com a estrutura do projeto (cartão de filme, formulário, diálogo, aviso).
- A tela é função do **estado**: quando a lista muda, o React redesenha só o que mudou. Isso resolve o requisito de atualizar a interface após o CRUD sem recarregar a página.
- Grande uso no mercado e documentação abundante.
- O Vite dá servidor de desenvolvimento rápido e um proxy simples para a API.

---

## 3. Como o React organiza componentes e estado

### Componentes

Um componente é uma função que recebe **props** (entrada) e devolve JSX (o que aparece na tela). A interface é uma árvore de componentes:

```text
App
├── ToastProvider            ← estado global dos avisos
└── FilmesProvider           ← estado global do catálogo (filmes, gêneros, status)
    └── BrowserRouter
        └── Layout           ← Header + <Outlet/> + Footer + ToastContainer
            ├── FilmesListPage     → FilmeCard (vários), ConfirmDialog
            ├── FilmeDetalhePage   → ConfirmDialog
            ├── FilmeFormPage      → FilmeForm (criar e editar)
            └── NotFoundPage
```

### Comunicação entre componentes

| Direção | Mecanismo | Exemplo no projeto |
|---|---|---|
| Pai → filho | **props** | `FilmesListPage` passa `filme` ao `FilmeCard`; `FilmeFormPage` passa `generos` e `valoresIniciais` ao `FilmeForm` |
| Filho → pai | **callbacks** em props | `FilmeCard` chama `onExcluir(filme)`; `FilmeForm` chama `onSubmit(payload)` e `onCancel()` |
| Entre telas distantes | **Context** | Qualquer página lê `useFilmes()` e `useToast()` sem repassar props pela árvore |
| Entre rotas | **parâmetros de URL** | `/filmes/:id` lido com `useParams()`; filtros da lista em `?busca=&genero_id=&ordem=` (`useSearchParams()`) |

### Estado

- **Estado local** (`useState`): o que só pertence a um componente — campos do formulário, erros de validação, texto de busca, filtro de gênero.
- **Estado global** (`Context` + `useReducer`): o que várias telas usam — a lista de filmes, os gêneros e o status de cada carregamento. Está em `src/context/FilmesContext.jsx`.
- O `useReducer` concentra as mudanças em ações nomeadas (`FILMES_CARREGANDO`, `FILMES_CARREGADOS`, `FILMES_FALHOU`, `GENEROS_*`, `FILME_ATUALIZADO`, `FILME_EXCLUIDO`). Assim fica visível o que acontece com a lista depois de cada operação. Ao cadastrar, a lista não é alterada localmente: ela é consultada de novo na API quando a tela é aberta, respeitando busca, filtro e ordem.
- **Estado na URL**: busca, gênero e ordenação ficam na query string; o link é compartilhável e a lista reaparece igual ao voltar do detalhe.
- **Hooks próprios** isolam lógica reutilizável: `useFilme(id)` (busca um filme na API) e `useExcluirFilme()` (confirmação + exclusão + aviso, usada na lista e no detalhe).
- **Efeitos** (`useEffect`): disparam a busca inicial e cancelam a requisição (`AbortController`) quando o componente sai da tela.

### Fluxo de dados (exemplo: excluir)

```text
clique em "Excluir" (FilmeCard)
  → onExcluir(filme)                    (callback para a página)
  → useExcluirFilme.pedir(filme)        (abre o ConfirmDialog)
  → confirmar → excluirFilme(id)        (FilmesContext → DELETE /api/filmes/:id)
  → dispatch FILME_EXCLUIDO             (filme sai do estado global; a linha foi apagada no PostgreSQL)
  → React redesenha a lista + toast "foi excluído"
```

---

## 4. Estrutura do front-end

```text
frontend/src/
├── main.jsx · App.jsx                 # entrada, providers e rotas
├── api/
│   ├── http.js                        # único fetch do projeto; URL-base (VITE_API_URL); ApiError; trata offline/204/JSON
│   ├── filmesApi.js · generosApi.js   # funções por recurso
├── context/
│   ├── FilmesContext.jsx              # estado global + ações de CRUD
│   └── ToastContext.jsx               # avisos
├── hooks/
│   ├── useFilme.js · useExcluirFilme.js
├── utils/
│   ├── validarFilme.js                # regras do formulário (espelham a API)
│   └── validarFilme.test.js           # testes automatizados (node:test)
├── components/                        # Layout, Header, Footer, FilmeCard, FilmeForm, FilmeImagem,
│                                      # Spinner, ErrorMessage, EmptyState,
│                                      # ConfirmDialog, ToastContainer
├── pages/                             # FilmesListPage, FilmeDetalhePage, FilmeFormPage, NotFoundPage
└── styles/global.css                  # tema escuro + responsivo
```

---

## 5. Requisitos da etapa × onde estão

| # | Requisito | Onde |
|---|---|---|
| 1 | Componentização | `components/` e `pages/` |
| 2 | Reutilização | `FilmeForm` (criar e editar), `ConfirmDialog` e `useExcluirFilme` (lista e detalhe), `Spinner`, `ErrorMessage`, `EmptyState` |
| 3 | Comunicação entre componentes | props, callbacks, Context e parâmetros de rota (seção 3) |
| 4 | Gerenciamento de estado | `FilmesContext` (`useReducer`), `ToastContext`, `useState` local |
| 5 | Consumo da API própria | `api/` → `/api/filmes` e `/api/generos` |
| 6 | Estados de carregamento | `Spinner` na lista, detalhe, formulários; botão "Salvando..."/"Excluindo..." |
| 7 | Tratamento de erros | `ErrorMessage` (API offline, 404, genérico) com "Tentar novamente"; erros de validação da API ligados a cada campo; toasts de erro |
| 8 | Formulários | `FilmeForm`: campos controlados, validação no blur/submit, mensagens por campo, acessibilidade (`aria-invalid`) |
| 9 | Atualização após CRUD | o reducer atualiza a lista; navegação + toast após criar/editar/excluir |

---

## 6. Jornada completa

| Passo | Rota | Chamada à API |
|---|---|---|
| Consultar | `/app/` | `GET /api/filmes?busca=&genero_id=&ordem=` + `GET /api/generos` (busca, filtro e ordenação feitos **no banco**) |
| Visualizar | `/app/filmes/:id` | `GET /api/filmes/:id` |
| Criar | `/app/filmes/novo` | `POST /api/filmes` (título, ano, duração, gênero + diretor, classificação, imagem e sinopse opcionais) |
| Editar | `/app/filmes/:id/editar` | `GET /api/filmes/:id` + `PUT /api/filmes/:id` |
| Excluir | botão na lista ou no detalhe | `DELETE /api/filmes/:id` (após confirmação) |

---

## 7. Tratamento de erros e estados

| Situação | Comportamento na tela |
|---|---|
| Carregando | `Spinner` com texto |
| API/servidor fora do ar, banco indisponível (`503`) | `ErrorMessage` "API indisponível" + botão "Tentar novamente" |
| Filme inexistente (`404`) | `ErrorMessage` "Não encontrado" + link para o catálogo |
| Validação (`400`) | mensagem junto de cada campo (local, e também a que vier da API) |
| Falha ao excluir | toast de erro; se for `404`, a lista é recarregada |
| Banco vazio | `EmptyState` "Nenhum filme cadastrado" com botão para cadastrar |
| Filtro sem resultado | `EmptyState` "Nenhum resultado" com "Limpar filtros" |
| Imagem ausente ou quebrada | inicial do título sobre o fundo da identidade (`FilmeImagem`) |
| Rota inexistente do front | `NotFoundPage` |

---

## 8. Responsividade

Três faixas de largura, alinhadas aos dispositivos das evidências da etapa 03:

- **Desktop** (> 900 px): grade de cards, detalhe em duas colunas.
- **Tablet** (≤ 900 px): filtros em duas colunas, pôster menor.
- **Smartphone** (≤ 600 px): cards em 2 colunas (1 coluna em ≤ 380 px), botões de largura total, formulário em coluna única, toasts ocupando a largura.

---

## 9. Mudanças no backend e no banco (compatíveis)

A API continua em `routes/` + `repositories/` + `database/`. O que mudou na finalização:

**Banco**
- `schema.sql` ficou **não destrutivo** (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`): pode ser reexecutado e atualiza bancos criados na Etapa 07 sem perder dados.
- Novas colunas opcionais em `filmes`: `sinopse`, `diretor`, `classificacao` (`L,10,12,14,16,18`, com `CHECK`) e `imagem_url`.
- `database/seed.sql` (idempotente): 11 gêneros e 6 filmes de exemplo; completa os 3 filmes antigos sem sobrescrever edições.
- `database/db-cli.mjs`: `create | schema | seed | setup | reset` via driver `pg` (não exige `psql`).

**API**
- `GET /api/filmes` aceita `busca` (título, `ILIKE` com `%`/`_` escapados), `genero_id` e `ordem` (lista fechada, nunca interpolada no SQL); parâmetros inválidos retornam `400`.
- `POST`/`PUT` validam e normalizam os campos novos (vazio → `NULL`).
- `GET /api/health` confirma a conexão com o banco (`200`/`503`).
- Tratamento ampliado de erros do PostgreSQL (conexão → `503`, texto longo/CHECK → `400`, FK → `400`).

**Páginas EJS**
- Todas passaram a ler do banco pelos mesmos repositories (`routes/paginas.js`): `/home`, `/recentes` (substitui `/popular`), `/genres` (filtro por gênero no servidor) e `/watch/:id`.
- Removidos: chamadas ao TMDB, `TMDB_TOKEN`, a dependência `axios` e scripts sem uso.

**Servidor**
- Express serve o build do React em `/app`, a porta é configurável (`PORT`) e o CORS é opcional (`CORS_ORIGIN`).

---

## 9.1. Autenticação (cadastro e login)

- **Banco:** tabela `usuarios` (`nome`, `email` único, `senha_hash`, `criado_em`).
- **Senha:** hash `scrypt` (módulo `crypto` do Node) com salt aleatório e comparação em tempo constante. A senha nunca é gravada nem devolvida.
- **Token:** JWT assinado (`jsonwebtoken`, segredo em `JWT_SECRET`, validade `JWT_EXPIRES_IN`, padrão 8 h), enviado no cabeçalho `Authorization: Bearer`.
- **API:** `POST /api/auth/registrar` (201/400/409), `POST /api/auth/login` (200/400/401 — mesma mensagem para e-mail inexistente e senha errada) e `GET /api/auth/me`.
- **Proteção:** `POST`, `PUT` e `DELETE` de filmes e `POST` de gêneros exigem login (`401` sem token); as consultas continuam públicas.
- **React:** `AuthContext` guarda o usuário e a sessão (localStorage); `http.js` envia o token; `ProtectedRoute` protege `/filmes/novo` e `/filmes/:id/editar` e devolve o usuário à página pedida após o login; botões de edição só aparecem para quem está logado; um `401` com token encerra a sessão e avisa o usuário. Telas: `LoginPage` e `RegistroPage`, com o `AuthForm` reutilizado nas duas.
- **Páginas EJS:** a tela de login inicial autentica na mesma API e compartilha a sessão com o React (mesma chave no localStorage).

---

## 10. Como executar

Pré-requisitos: Node.js 20.12+ e PostgreSQL em execução.

```bash
npm run setup        # instala src/ e frontend/
npm run db:setup     # cria o banco, as tabelas e os filmes de exemplo

# Modo desenvolvimento (2 terminais)
npm run dev:api      # http://localhost:3000
npm run dev:web      # http://localhost:5173/app/

# Modo "produção" (um servidor só)
npm run build
npm start            # http://localhost:3000/app/
```

Testes: `npm test` (validação do formulário) e `npm run smoke` (CRUD, busca e erros da API, com o servidor ligado).

---

## 11. Verificação final (checklist)

| Item | Como foi verificado |
|---|---|
| CRUD completo com persistência | `npm run smoke` e teste no navegador; após reiniciar o backend os dados permanecem |
| React ↔ API ↔ banco | Interface criou, editou e excluiu registros e a API/banco refletiram cada mudança |
| Busca e filtro no banco | `?busca=`, `?genero_id=`, `?ordem=` na API e na interface |
| Validações | Backend (400 com `detalhes`) e frontend (mensagens por campo, 17 testes automatizados) |
| Banco vazio | Banco sem filmes → estado vazio amigável |
| API/banco indisponível | Mensagem "API indisponível" + "Tentar novamente" |
| Registro/rota inexistente | `404` na API, "Não encontrado" e `NotFoundPage` no React |
| Responsividade | Desktop (1280 px), tablet (820 px) e smartphone (390 px), sem rolagem horizontal |
| Cadastro e login | Smoke da API (401 sem token, 409 e-mail repetido, 401 senha errada) e teste no navegador: cadastro, login, logout, rota protegida, sessão expirada |
| Sem APIs externas de filmes | Nenhuma referência a TMDB/OMDb/IMDb no código; backend sem `axios` |
