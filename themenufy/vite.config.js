import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: [
      'eee5-165-50-188-176.ngrok-free.app',
      'localhost', 
    ],
  },
  css: {
    postcss: './postcss.config.js',  // Ajoutez cette ligne si elle manque
  },
});
