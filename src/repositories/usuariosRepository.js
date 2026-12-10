import pool from "../db.js";

// Nunca devolve senha_hash para fora daqui, exceto em buscarPorEmail (usado só no login).
export async function buscarPorEmail(email) {
    const result = await pool.query(
        "SELECT id, nome, email, senha_hash FROM usuarios WHERE email = $1",
        [email]
    );
    return result.rows[0];
}

export async function buscarPorId(id) {
    const result = await pool.query("SELECT id, nome, email FROM usuarios WHERE id = $1", [id]);
    return result.rows[0];
}

export async function criar({ nome, email, senhaHash }) {
    const result = await pool.query(
        "INSERT INTO usuarios (nome, email, senha_hash) VALUES ($1, $2, $3) RETURNING id, nome, email",
        [nome, email, senhaHash]
    );
    return result.rows[0];
}
