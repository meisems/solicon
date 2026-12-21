import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function soliconPrecacheManifest(): Plugin {
  return {
    name: "solicon-precache-manifest",
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, "dist");
      if (!fs.existsSync(distDir)) return;

      const fixed = [
        "/",
        "/index.html",
        "/theme-init.js",
        "/favicon.svg",
        "/manifest.webmanifest",
        "/bg-light.webp",
        "/bg-dark.webp",
      ].filter((p) => {
        if (p === "/") return true;
        return fs.existsSync(path.join(distDir, p.replace(/^\//, "")));
      });

      const assetsDir = path.join(distDir, "assets");
      const hashedAssets: string[] = [];
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir)) {
          // Precache JS, CSS, and modern WOFF2 fonts (skip legacy .woff duplicates).
          if (/\.(js|css|woff2)$/.test(entry)) {
            hashedAssets.push(`/assets/${entry}`);
          }
        }
      }
      hashedAssets.sort();

      const assets = [...fixed, ...hashedAssets];
      const version = crypto
        .createHash("sha256")
        .update(assets.join("|"))
        .digest("hex")
        .slice(0, 12);

      fs.writeFileSync(
        path.join(distDir, "precache-manifest.json"),
        JSON.stringify({ version, assets }, null, 2) + "\n",
        "utf8",
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), soliconPrecacheManifest()],
  build: {
    outDir: "dist",
    assetsDir: "assets",
    assetsInlineLimit: 0,
    sourcemap: false,
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8788",
        changeOrigin: true,
      },
    },
  },
});
