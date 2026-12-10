import { Navigate, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function RegistroPage() {
  const { usuario, registrar } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  if (usuario) return <Navigate to="/" replace />;

  async function criarConta({ nome, email, senha }) {
    const u = await registrar(nome, email, senha);
    notify(`Conta criada. Bem-vindo(a), ${u.nome}!`);
    navigate("/", { replace: true });
  }

  return (
    <div className="auth-box">
      <h1>Criar conta</h1>
      <div className="panel"><AuthForm modo="registro" onSubmit={criarConta} /></div>
    </div>
  );
}
