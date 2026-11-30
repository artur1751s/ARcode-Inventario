import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  root: __dirname,
  plugins: [react()],
  base: "/app/",
  publicDir: false,
  build: {
    outDir: resolve(__dirname, "../src/main/resources/static/app"),
    emptyOutDir: true,
    manifest: true
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8080",
      "/clientes": "http://localhost:8080",
      "/main": "http://localhost:8080",
      "/CSS": "http://localhost:8080",
      "/JS": "http://localhost:8080",
      "/img": "http://localhost:8080"
    }
  }
});