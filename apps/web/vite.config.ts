import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Os pacotes do monorepo publicam o código-fonte na condição "fonte":
  // o app compila direto do TypeScript deles, sem esperar o build.
  resolve: { conditions: ["fonte", ...defaultClientConditions] },
});
