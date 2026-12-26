import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: resolve(import.meta.dirname),
  plugins: [react()],
  resolve: {
    alias: {
      "@practa11y/accessible-components": resolve(import.meta.dirname, "../src/index.ts"),
    },
  },
  server: {
    port: 4173,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    outDir: resolve(import.meta.dirname, "../demo-dist"),
    emptyOutDir: true,
  },
});
