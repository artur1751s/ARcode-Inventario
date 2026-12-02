import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Solo la API va al backend; el resto de rutas las resuelve React Router
      "/api": { target: "http://localhost:8080", changeOrigin: true }
    }
  }
});