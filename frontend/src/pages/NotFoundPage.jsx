import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";

export default function NotFoundPage() {
  return (
    <EmptyState titulo="404 — Página não encontrada">
      <p>O endereço acessado não existe no VoidTV.</p>
      <Link to="/" className="btn btn-primary">Ir para o catálogo</Link>
    </EmptyState>
  );
}
