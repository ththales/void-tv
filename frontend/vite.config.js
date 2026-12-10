import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Em desenvolvimento o Vite (porta 5173) repassa /api para o Express (porta 3000),
// então o front usa sempre caminhos relativos ("/api/filmes") e não precisa de CORS.
// Em produção o Express serve o build em /app (por isso o base).
export default defineConfig({
  base: "/app/",
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: process.env.VITE_API_TARGET || "http://localhost:3000",
        changeOrigin: true
      },
      // Imagens dos filmes (src/public/img/...) servidas pelo Express
      "/img": {
        target: process.env.VITE_API_TARGET || "http://localhost:3000",
        changeOrigin: true
      }
    }
  }
});
