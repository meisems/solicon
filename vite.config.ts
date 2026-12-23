import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { soliconPages } from "./scripts/prerender";

export default defineConfig({
  plugins: [react(), soliconPages()],
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Separate files, so a code change does not make visitors re-download the text.
          if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return "react";
          if (/src[\\/]data[\\/]/.test(id)) return "content";
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: { "/api": { target: "http://127.0.0.1:8788", changeOrigin: true } },
  },
});
