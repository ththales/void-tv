// Teste de fumaça da API: percorre a jornada consultar → criar → editar → excluir.
// Uso (com o servidor rodando):  npm run smoke
// Outra URL:  API_URL=http://localhost:3000 npm run smoke
const BASE = process.env.API_URL || "http://localhost:3000";
let falhas = 0;

let token = null;

async function chamar(metodo, caminho, corpo, comToken = true) {
    const headers = {};
    if (corpo) headers["Content-Type"] = "application/json";
    if (token && comToken) headers.Authorization = `Bearer ${token}`;
    const resp = await fetch(`${BASE}${caminho}`, {
        method: metodo,
        headers,
        body: corpo ? JSON.stringify(corpo) : undefined
    });
    const texto = await resp.text();
    return { status: resp.status, json: texto ? JSON.parse(texto) : null };
}

function conferir(descricao, condicao) {
    console.log(`${condicao ? "  OK " : " FALHA"}  ${descricao}`);
    if (!condicao) falhas++;
}

try {
    // ---- Autenticação
    const email = `smoke${Date.now()}@teste.com`;
    const semToken = await chamar("POST", "/api/filmes", { titulo: "X", ano: 2000, duracao: 90, genero_id: 1 }, false);
    conferir("POST /api/filmes sem login → 401", semToken.status === 401);
    const regInvalido = await chamar("POST", "/api/auth/registrar", { nome: "", email: "x", senha: "1" });
    conferir("POST /api/auth/registrar inválido → 400", regInvalido.status === 400 && regInvalido.json.detalhes.length === 3);
    const reg = await chamar("POST", "/api/auth/registrar", { nome: "Smoke", email, senha: "segredo1" });
    conferir("POST /api/auth/registrar → 201 com token (sem senha na resposta)", reg.status === 201 && reg.json.token && !JSON.stringify(reg.json).includes("senha"));
    const dup = await chamar("POST", "/api/auth/registrar", { nome: "Smoke", email: email.toUpperCase(), senha: "segredo1" });
    conferir("Cadastro com e-mail repetido → 409", dup.status === 409);
    const loginRuim = await chamar("POST", "/api/auth/login", { email, senha: "errada123" });
    conferir("Login com senha errada → 401", loginRuim.status === 401);
    const login = await chamar("POST", "/api/auth/login", { email, senha: "segredo1" });
    conferir("Login correto → 200 com token", login.status === 200 && login.json.token);
    token = login.json.token;
    const eu = await chamar("GET", "/api/auth/me");
    conferir("GET /api/auth/me → 200 com o usuário", eu.status === 200 && eu.json.email === email);
    const falso = await fetch(`${BASE}/api/auth/me`, { headers: { Authorization: "Bearer abc.def.ghi" } });
    conferir("Token inválido → 401", falso.status === 401);
    const leituraPublica = await chamar("GET", "/api/filmes", undefined, false);
    conferir("GET /api/filmes sem login continua público → 200", leituraPublica.status === 200);

    // ---- Filmes e gêneros
    const generos = await chamar("GET", "/api/generos");
    conferir("GET /api/generos → 200 com lista", generos.status === 200 && generos.json.length > 0);
    const generoId = generos.json[0].id;

    const saude = await chamar("GET", "/api/health");
    conferir("GET /api/health → 200 (banco conectado)", saude.status === 200 && saude.json.banco === "conectado");

    const lista = await chamar("GET", "/api/filmes");
    conferir("GET /api/filmes → 200", lista.status === 200 && Array.isArray(lista.json));

    const invalido = await chamar("POST", "/api/filmes", { titulo: "" });
    conferir("POST inválido → 400 com detalhes", invalido.status === 400 && invalido.json.detalhes?.length > 0);

    const classifInvalida = await chamar("POST", "/api/filmes", { titulo: "X", ano: 2000, duracao: 90, genero_id: generoId, classificacao: "99", imagem_url: "x.jpg" });
    conferir("POST com classificacao/imagem_url inválidas → 400", classifInvalida.status === 400 && classifInvalida.json.detalhes.length === 2);

    const criado = await chamar("POST", "/api/filmes", {
        titulo: "Filme Smoke", ano: 2020, duracao: 100, genero_id: generoId,
        diretor: "Diretora Teste", classificacao: "14", sinopse: "Sinopse de teste.", imagem_url: "/img/filmes/x.jpg"
    });
    conferir("POST válido → 201 com id, genero e campos extras", criado.status === 201 && criado.json.id && criado.json.genero
        && criado.json.diretor === "Diretora Teste" && criado.json.classificacao === "14" && criado.json.imagem_url === "/img/filmes/x.jpg");
    const id = criado.json?.id;

    const busca = await chamar("GET", "/api/filmes?busca=smoke");
    conferir("GET ?busca= encontra o filme pelo título", busca.status === 200 && busca.json.some((f) => f.id === id));
    const buscaVazia = await chamar("GET", "/api/filmes?busca=%25_inexistente_%25");
    conferir("GET ?busca= trata % e _ como texto (0 resultados)", buscaVazia.status === 200 && buscaVazia.json.length === 0);
    const porGenero = await chamar("GET", `/api/filmes?genero_id=${generoId}&ordem=titulo`);
    conferir("GET ?genero_id=&ordem= filtra e ordena", porGenero.status === 200 && porGenero.json.every((f) => f.genero_id === generoId));
    const ordemRuim = await chamar("GET", "/api/filmes?ordem=nada");
    conferir("GET ?ordem= inválida → 400", ordemRuim.status === 400);

    const um = await chamar("GET", `/api/filmes/${id}`);
    conferir("GET /api/filmes/:id → 200", um.status === 200 && um.json.titulo === "Filme Smoke");

    const edit = await chamar("PUT", `/api/filmes/${id}`, { titulo: "Filme Smoke 2", ano: 2021, duracao: 101, genero_id: generoId });
    conferir("PUT → 200 com dados alterados (campos extras limpos viram null)", edit.status === 200 && edit.json.titulo === "Filme Smoke 2" && edit.json.ano === 2021 && edit.json.diretor === null);

    const edit404 = await chamar("PUT", "/api/filmes/2147483000", { titulo: "X", ano: 2000, duracao: 90, genero_id: generoId });
    conferir("PUT em filme inexistente → 404", edit404.status === 404);
    const idRuim = await chamar("GET", "/api/filmes/abc");
    conferir("GET com id inválido → 400", idRuim.status === 400);

    const del = await chamar("DELETE", `/api/filmes/${id}`);
    conferir("DELETE → 204", del.status === 204);

    const depois = await chamar("GET", `/api/filmes/${id}`);
    conferir("GET após DELETE → 404", depois.status === 404);

    const fk = await chamar("POST", "/api/filmes", { titulo: "X", ano: 2000, duracao: 90, genero_id: 99999 });
    conferir("POST com genero_id inexistente → 400", fk.status === 400);
} catch (erro) {
    console.error(`\nNão foi possível falar com a API em ${BASE}: ${erro.message}`);
    console.error("O servidor está rodando? (npm run dev:api)");
    process.exit(2);
}

console.log(falhas === 0 ? "\nTudo certo." : `\n${falhas} verificação(ões) falharam.`);
process.exit(falhas === 0 ? 0 : 1);
