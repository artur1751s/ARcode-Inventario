import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const projectDir = dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ command }) => ({
  root: projectDir,
  plugins: [react()],
  base: command === "serve" ? "/" : "/app/",
  publicDir: false,
  build: {
    outDir: resolve(projectDir, "../src/main/resources/static/app"),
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
}));