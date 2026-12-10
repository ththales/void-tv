// Mesmas regras da API (src/routes/auth.js) para feedback imediato nos formulários.
export const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SENHA_MINIMA = 6;

export function validarLogin({ email = "", senha = "" }) {
  const erros = {};
  if (email.trim() === "") erros.email = "Informe o e-mail.";
  else if (!REGEX_EMAIL.test(email.trim())) erros.email = "Digite um endereço de e-mail válido.";

  if (senha === "") erros.senha = "Informe a senha.";
  else if (senha.length < SENHA_MINIMA) erros.senha = `A senha deve ter pelo menos ${SENHA_MINIMA} caracteres.`;
  return erros;
}

export function validarRegistro({ nome = "", email = "", senha = "", confirmar = "" }) {
  const erros = validarLogin({ email, senha });

  if (nome.trim() === "") erros.nome = "Informe o nome.";
  else if (nome.trim().length > 100) erros.nome = "O nome deve ter no máximo 100 caracteres.";

  if (!erros.senha && senha.length > 100) erros.senha = "A senha deve ter no máximo 100 caracteres.";
  if (confirmar !== senha) erros.confirmar = "As senhas não conferem.";
  return erros;
}

// A API devolve mensagens iniciadas pelo nome do campo ("email é obrigatório...").
export function mapearErrosAuthDaApi(detalhes = []) {
  const erros = {};
  for (const msg of detalhes) {
    const campo = ["nome", "email", "senha"].find((c) => msg.startsWith(c));
    if (campo) erros[campo] = msg;
  }
  return erros;
}
