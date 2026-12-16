import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Os pacotes do monorepo publicam o código-fonte na condição "fonte":
  // o app compila direto do TypeScript deles, sem esperar o build.
  resolve: { conditions: ["fonte", ...defaultClientConditions] },
  // Com VITE_FONTE_DE_DADOS=api, o web chama /api na mesma origem e o Vite
  // repassa para a API local (pnpm --filter @vtt/api iniciar), sem CORS.
  server: {
    proxy: {
      "/api": {
        target: process.env["API_LOCAL"] ?? "http://localhost:3000",
        rewrite: (caminho) => caminho.replace(/^\/api/, ""),
      },
    },
  },
});
