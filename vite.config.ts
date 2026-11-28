import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // relativní cesty → funguje i v Capacitoru (file://) a na podadresáři
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      includeAssets: ["icons/icon.svg", "icons/apple-touch-icon.png"],
      manifest: {
        name: "Readigo",
        short_name: "Readigo",
        description: "Dobrodružství se čtením pro děti 5–8 let",
        lang: "cs",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "any",
        background_color: "#FFF7E8",
        theme_color: "#2FA58F",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,json,mp3}"],
        navigateFallback: "index.html",
      },
    }),
  ],
  server: { host: true },
  build: { chunkSizeWarningLimit: 900 },
});
