import pool from "../db.js";

export async function listar() {
    const result = await pool.query("SELECT id, nome FROM generos ORDER BY nome");
    return result.rows;
}

export async function buscarPorId(id) {
    const result = await pool.query("SELECT id, nome FROM generos WHERE id = $1", [id]);
    return result.rows[0];
}

export async function criar(nome) {
    const result = await pool.query(
        "INSERT INTO generos (nome) VALUES ($1) RETURNING id, nome",
        [nome]
    );
    return result.rows[0];
}

// Usado pelo /api/health para confirmar que o banco responde.
export async function testarConexao() {
    await pool.query("SELECT 1");
}
