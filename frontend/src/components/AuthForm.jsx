import { useState } from "react";
import { Link } from "react-router-dom";
import { mapearErrosAuthDaApi, validarLogin, validarRegistro } from "../utils/validarAuth.js";

// Formulário único para "Entrar" (modo="login") e "Criar conta" (modo="registro").
// onSubmit recebe os valores e devolve uma Promise; se rejeitar, o erro é mostrado aqui.
export default function AuthForm({ modo, onSubmit }) {
  const registro = modo === "registro";
  const [form, setForm] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [erros, setErros] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState(null);

  const validar = (valores) => (registro ? validarRegistro(valores) : validarLogin(valores));

  function alterar(e) {
    const { name, value } = e.target;
    const novo = { ...form, [name]: value };
    setForm(novo);
    if (tocados[name]) setErros(validar(novo));
  }

  function aoSairDoCampo(e) {
    setTocados((t) => ({ ...t, [e.target.name]: true }));
    setErros(validar(form));
  }

  async function enviar(e) {
    e.preventDefault();
    setErroGeral(null);
    const errosLocais = validar(form);
    setErros(errosLocais);
    setTocados({ nome: true, email: true, senha: true, confirmar: true });
    if (Object.keys(errosLocais).length > 0) return;

    setEnviando(true);
    try {
      await onSubmit(form);
    } catch (erro) {
      setErros((atual) => ({ ...atual, ...mapearErrosAuthDaApi(erro.detalhes) }));
      setErroGeral(erro);
      setEnviando(false);
    }
  }

  const mostrar = (campo) => (tocados[campo] ? erros[campo] : undefined);
  const campo = (name, rotulo, props = {}) => (
    <div className="field">
      <label htmlFor={name}>{rotulo}</label>
      <input
        id={name} name={name} className={mostrar(name) ? "input input-invalid" : "input"}
        value={form[name]} onChange={alterar} onBlur={aoSairDoCampo}
        aria-invalid={Boolean(mostrar(name))} aria-describedby={`${name}-erro`} {...props}
      />
      <span id={`${name}-erro`} className="field-error">{mostrar(name)}</span>
    </div>
  );

  return (
    <form className="form" onSubmit={enviar} noValidate>
      {erroGeral && (
        <div className="error-box" role="alert">
          <p>{erroGeral.message}</p>
        </div>
      )}

      {registro && campo("nome", "Nome", { type: "text", autoComplete: "name", maxLength: 100 })}
      {campo("email", "E-mail", { type: "email", autoComplete: "email", maxLength: 150 })}
      {campo("senha", "Senha", { type: "password", autoComplete: registro ? "new-password" : "current-password" })}
      {registro && campo("confirmar", "Confirmar senha", { type: "password", autoComplete: "new-password" })}

      <div className="actions">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Aguarde..." : registro ? "Criar conta" : "Entrar"}
        </button>
      </div>

      <p className="muted auth-troca">
        {registro
          ? <>Já tem conta? <Link to="/login">Entrar</Link></>
          : <>Não possui uma conta? <Link to="/registro">Registre-se</Link></>}
      </p>
    </form>
  );
}
