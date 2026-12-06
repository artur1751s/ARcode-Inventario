import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    coverage: {
      provider: "v8",
      include: ["src/services/**", "src/utils/**", "src/context/**", "src/hooks/**"],
      reporter: ["text", "html", "lcov"],
    },
  },
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Solo la API va al backend; el resto de rutas las resuelve React Router
      "/api": { target: "http://localhost:8080", changeOrigin: true }
    }
  }
});