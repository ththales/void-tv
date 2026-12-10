// Mensagem de erro reutilizável. Diferencia API offline, 404 e erros genéricos.
export default function ErrorMessage({ erro, onRetry, children }) {
  let titulo = "Algo deu errado";
  if (erro?.offline) titulo = "API indisponível";
  else if (erro?.status === 404) titulo = "Não encontrado";

  return (
    <div className="error-box" role="alert">
      <h2>{titulo}</h2>
      <p>{erro?.message ?? "Ocorreu um erro inesperado."}</p>
      {erro?.offline && (
        <p className="hint">
          Confira se o servidor está rodando (<code>npm run dev:api</code>) e se o PostgreSQL está ativo.
        </p>
      )}
      <div className="actions">
        {onRetry && (
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Tentar novamente
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
