import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import ToastContainer from "./ToastContainer.jsx";

// Moldura comum a todas as páginas; <Outlet /> é onde a rota atual aparece.
export default function Layout() {
  return (
    <>
      <Header />
      <main className="container page">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer />
    </>
  );
}
