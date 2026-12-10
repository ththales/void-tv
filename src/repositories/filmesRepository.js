import pool from "../db.js";

// Todo o SQL de filmes fica aqui. As rotas não conhecem o banco.
const SELECT_FILME = `
    SELECT f.id, f.titulo, f.ano, f.duracao, f.genero_id, g.nome AS genero,
           f.sinopse, f.diretor, f.classificacao, f.imagem_url
    FROM filmes f
    JOIN generos g ON g.id = f.genero_id
`;

// Ordenações permitidas (lista fechada: o nome vem da URL, nunca vai direto ao SQL).
export const ORDENACOES = {
    id: "f.id ASC",
    recentes: "f.id DESC",
    titulo: "LOWER(f.titulo) ASC, f.id ASC",
    ano: "f.ano DESC, f.id DESC",
    duracao: "f.duracao DESC, f.id DESC"
};

// Escapa % _ \ para que a busca trate o texto digitado como texto literal.
function escaparLike(texto) {
    return texto.replace(/[\\%_]/g, "\\$&");
}

// filtros: { busca?: string, generoId?: number, ordem?: chave de ORDENACOES }
export async function listar({ busca, generoId, ordem = "id" } = {}) {
    const condicoes = [];
    const valores = [];

    if (busca) {
        valores.push(`%${escaparLike(busca)}%`);
        condicoes.push(`f.titulo ILIKE $${valores.length}`);
    }
    if (generoId) {
        valores.push(generoId);
        condicoes.push(`f.genero_id = $${valores.length}`);
    }

    const where = condicoes.length > 0 ? `WHERE ${condicoes.join(" AND ")}` : "";
    const orderBy = ORDENACOES[ordem] ?? ORDENACOES.id;
    const result = await pool.query(`${SELECT_FILME} ${where} ORDER BY ${orderBy}`, valores);
    return result.rows;
}

export async function buscarPorId(id) {
    const result = await pool.query(`${SELECT_FILME} WHERE f.id = $1`, [id]);
    return result.rows[0]; // undefined se não existir
}

const COLUNAS = ["titulo", "ano", "duracao", "genero_id", "sinopse", "diretor", "classificacao", "imagem_url"];

export async function criar(dados) {
    const valores = COLUNAS.map((c) => dados[c] ?? null);
    const marcadores = COLUNAS.map((_, i) => `$${i + 1}`).join(", ");
    const result = await pool.query(
        `INSERT INTO filmes (${COLUNAS.join(", ")}) VALUES (${marcadores}) RETURNING id`,
        valores
    );
    return buscarPorId(result.rows[0].id);
}

export async function atualizar(id, dados) {
    const atribuicoes = COLUNAS.map((c, i) => `${c} = $${i + 1}`).join(", ");
    const valores = COLUNAS.map((c) => dados[c] ?? null);
    const result = await pool.query(
        `UPDATE filmes SET ${atribuicoes} WHERE id = $${COLUNAS.length + 1}`,
        [...valores, id]
    );
    if (result.rowCount === 0) {
        return undefined;
    }
    return buscarPorId(id);
}

export async function excluir(id) {
    const result = await pool.query("DELETE FROM filmes WHERE id = $1", [id]);
    return result.rowCount > 0;
}
