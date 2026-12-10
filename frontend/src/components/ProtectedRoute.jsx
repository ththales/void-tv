import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Rotas que exigem login. Quem não está logado vai para /login e, depois de
// entrar, volta para a página que tentou abrir (state.de).
export default function ProtectedRoute() {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    return <Navigate to="/login" replace state={{ de: location.pathname + location.search }} />;
  }
  return <Outlet />;
}
