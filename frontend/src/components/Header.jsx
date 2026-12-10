import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function Header() {
  const { usuario, sair } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  function aoSair() {
    sair();
    notify("Você saiu da conta.");
    navigate("/");
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <NavLink to="/" className="logo" aria-label="VoidTV — início do catálogo">
          <span className="void">Void</span>TV
        </NavLink>
        <nav className="nav" aria-label="Principal">
          <NavLink to="/" end>Catálogo</NavLink>
          {usuario && <NavLink to="/filmes/novo">Novo filme</NavLink>}
          {/* Páginas EJS das etapas anteriores (fora do React): <a> comum, não <Link> */}
          <a href="/home">Início (EJS)</a>
          {usuario ? (
            <>
              <span className="nav-usuario" title={usuario.email}>Olá, {usuario.nome.split(" ")[0]}</span>
              <button type="button" className="nav-sair" onClick={aoSair}>Sair</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Entrar</NavLink>
              <NavLink to="/registro">Criar conta</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
