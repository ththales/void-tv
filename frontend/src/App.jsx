import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { FilmesProvider } from "./context/FilmesContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegistroPage from "./pages/RegistroPage.jsx";
import Layout from "./components/Layout.jsx";
import FilmesListPage from "./pages/FilmesListPage.jsx";
import FilmeDetalhePage from "./pages/FilmeDetalhePage.jsx";
import FilmeFormPage from "./pages/FilmeFormPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

// Árvore: Providers (estado global: avisos, usuário, filmes) → Router → Layout → Página.
// import.meta.env.BASE_URL = "/app/" (definido no vite.config.js)
export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <FilmesProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              <Route element={<Layout />}>
                {/* Públicas: consultar e visualizar */}
                <Route index element={<FilmesListPage />} />
                <Route path="filmes/:id" element={<FilmeDetalhePage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="registro" element={<RegistroPage />} />
                {/* Exigem login: criar e editar */}
                <Route element={<ProtectedRoute />}>
                  <Route path="filmes/novo" element={<FilmeFormPage />} />
                  <Route path="filmes/:id/editar" element={<FilmeFormPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </FilmesProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
