import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxy /api to the local serverless dev (vercel dev or fullstack mock) during dev.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    fs: {
      // permitir leer data/processed fuera de frontend/
      allow: [".."],
    },
    proxy: {
      "/api": {
        target: process.env.API_TARGET || "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
