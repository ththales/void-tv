import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function LoginPage() {
  const { usuario, login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const destino = useLocation().state?.de || "/";

  if (usuario) return <Navigate to="/" replace />;

  async function entrar({ email, senha }) {
    const u = await login(email, senha);
    notify(`Bem-vindo(a), ${u.nome}!`);
    navigate(destino, { replace: true });
  }

  return (
    <div className="auth-box">
      <h1>Entrar</h1>
      <div className="panel"><AuthForm modo="login" onSubmit={entrar} /></div>
    </div>
  );
}
