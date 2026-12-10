import { useState } from "react";
import { validarFilme, paraPayload, mapearErrosDaApi, CLASSIFICACOES, LIMITES } from "../utils/validarFilme.js";

const VAZIO = { titulo: "", ano: "", duracao: "", genero_id: "", diretor: "", classificacao: "", imagem_url: "", sinopse: "" };
const TODOS_OS_CAMPOS = Object.keys(VAZIO);
const ROTULO_CLASSIFICACAO = (c) => (c === "L" ? "Livre" : `${c} anos`);

// Formulário reutilizado em "Novo filme" e "Editar filme".
//  - valoresIniciais: preenche o formulário na edição
//  - onSubmit(payload): devolve uma Promise; se rejeitar, o erro é mostrado aqui
//  - onCancel: callback do botão cancelar
export default function FilmeForm({ valoresIniciais, generos, onSubmit, onCancel, rotuloEnviar }) {
  const [form, setForm] = useState(() =>
    valoresIniciais
      ? {
          titulo: valoresIniciais.titulo,
          ano: String(valoresIniciais.ano),
          duracao: String(valoresIniciais.duracao),
          genero_id: String(valoresIniciais.genero_id),
          diretor: valoresIniciais.diretor ?? "",
          classificacao: valoresIniciais.classificacao ?? "",
          imagem_url: valoresIniciais.imagem_url ?? "",
          sinopse: valoresIniciais.sinopse ?? ""
        }
      : VAZIO
  );
  const [erros, setErros] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState(null);

  function alterar(e) {
    const { name, value } = e.target;
    const novo = { ...form, [name]: value };
    setForm(novo);
    if (tocados[name]) setErros(validarFilme(novo)); // revalida enquanto digita, após o 1º blur
  }

  function aoSairDoCampo(e) {
    const { name } = e.target;
    setTocados((t) => ({ ...t, [name]: true }));
    setErros(validarFilme(form));
  }

  async function enviar(e) {
    e.preventDefault();
    setErroGeral(null);

    const errosLocais = validarFilme(form);
    setErros(errosLocais);
    setTocados(Object.fromEntries(TODOS_OS_CAMPOS.map((c) => [c, true])));
    if (Object.keys(errosLocais).length > 0) return;

    setEnviando(true);
    try {
      await onSubmit(paraPayload(form));
    } catch (erro) {
      // Erros de validação da API aparecem junto de cada campo
      const doServidor = mapearErrosDaApi(erro.detalhes);
      setErros((atual) => ({ ...atual, ...doServidor }));
      setErroGeral(erro);
      setEnviando(false);
    }
    // Em caso de sucesso a página navega para outra rota, então não é preciso reativar o botão.
  }

  const mostrar = (campo) => (tocados[campo] ? erros[campo] : undefined);
  const classe = (campo) => (mostrar(campo) ? "input input-invalid" : "input");

  return (
    <form className="form" onSubmit={enviar} noValidate>
      {erroGeral && (
        <div className="error-box" role="alert">
          <p>{erroGeral.message}</p>
        </div>
      )}

      <div className="field">
        <label htmlFor="titulo">Título</label>
        <input
          id="titulo" name="titulo" type="text" className={classe("titulo")}
          value={form.titulo} onChange={alterar} onBlur={aoSairDoCampo}
          maxLength={150} autoComplete="off"
          aria-invalid={Boolean(mostrar("titulo"))} aria-describedby="titulo-erro"
        />
        <span id="titulo-erro" className="field-error">{mostrar("titulo")}</span>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="ano">Ano</label>
          <input
            id="ano" name="ano" type="number" inputMode="numeric" className={classe("ano")}
            value={form.ano} onChange={alterar} onBlur={aoSairDoCampo} min="1888" step="1"
            aria-invalid={Boolean(mostrar("ano"))} aria-describedby="ano-erro"
          />
          <span id="ano-erro" className="field-error">{mostrar("ano")}</span>
        </div>

        <div className="field">
          <label htmlFor="duracao">Duração (min)</label>
          <input
            id="duracao" name="duracao" type="number" inputMode="numeric" className={classe("duracao")}
            value={form.duracao} onChange={alterar} onBlur={aoSairDoCampo} min="1" step="1"
            aria-invalid={Boolean(mostrar("duracao"))} aria-describedby="duracao-erro"
          />
          <span id="duracao-erro" className="field-error">{mostrar("duracao")}</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="genero_id">Gênero</label>
        <select
          id="genero_id" name="genero_id" className={classe("genero_id")}
          value={form.genero_id} onChange={alterar} onBlur={aoSairDoCampo}
          aria-invalid={Boolean(mostrar("genero_id"))} aria-describedby="genero-erro"
        >
          <option value="">Selecione...</option>
          {generos.map((g) => (
            <option key={g.id} value={g.id}>{g.nome}</option>
          ))}
        </select>
        <span id="genero-erro" className="field-error">{mostrar("genero_id")}</span>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="diretor">Diretor <span className="opcional">(opcional)</span></label>
          <input
            id="diretor" name="diretor" type="text" className={classe("diretor")}
            value={form.diretor} onChange={alterar} onBlur={aoSairDoCampo}
            maxLength={LIMITES.diretor} autoComplete="off"
            aria-invalid={Boolean(mostrar("diretor"))} aria-describedby="diretor-erro"
          />
          <span id="diretor-erro" className="field-error">{mostrar("diretor")}</span>
        </div>

        <div className="field">
          <label htmlFor="classificacao">Classificação <span className="opcional">(opcional)</span></label>
          <select
            id="classificacao" name="classificacao" className={classe("classificacao")}
            value={form.classificacao} onChange={alterar} onBlur={aoSairDoCampo}
            aria-invalid={Boolean(mostrar("classificacao"))} aria-describedby="classificacao-erro"
          >
            <option value="">Não informada</option>
            {CLASSIFICACOES.map((c) => <option key={c} value={c}>{ROTULO_CLASSIFICACAO(c)}</option>)}
          </select>
          <span id="classificacao-erro" className="field-error">{mostrar("classificacao")}</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="imagem_url">Imagem <span className="opcional">(opcional)</span></label>
        <input
          id="imagem_url" name="imagem_url" type="text" className={classe("imagem_url")}
          value={form.imagem_url} onChange={alterar} onBlur={aoSairDoCampo}
          maxLength={LIMITES.imagem_url} autoComplete="off" placeholder="/img/filmes/meu-filme.jpg"
          aria-invalid={Boolean(mostrar("imagem_url"))} aria-describedby="imagem-erro imagem-dica"
        />
        <span id="imagem-dica" className="field-hint">
          Caminho de um arquivo em <code>src/public/img/filmes/</code> ou uma URL http(s).
        </span>
        <span id="imagem-erro" className="field-error">{mostrar("imagem_url")}</span>
      </div>

      <div className="field">
        <label htmlFor="sinopse">Sinopse <span className="opcional">(opcional)</span></label>
        <textarea
          id="sinopse" name="sinopse" rows={5} className={classe("sinopse")}
          value={form.sinopse} onChange={alterar} onBlur={aoSairDoCampo}
          maxLength={LIMITES.sinopse}
          aria-invalid={Boolean(mostrar("sinopse"))} aria-describedby="sinopse-erro"
        />
        <span id="sinopse-erro" className="field-error">{mostrar("sinopse")}</span>
      </div>

      <div className="actions">
        <button type="button" className="btn" onClick={onCancel} disabled={enviando}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Salvando..." : rotuloEnviar}
        </button>
      </div>
    </form>
  );
}
