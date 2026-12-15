import react from "@vitejs/plugin-react";
import { defaultClientConditions } from "vite";
import { defineConfig } from "vitest/config";

// Cobertura mínima definida em docs/processo.md.
const coberturaMinima = 70;

export default defineConfig({
  plugins: [react()],
  // Mesma condição do vite.config.ts: os pacotes do monorepo entram pelo código-fonte.
  resolve: { conditions: ["fonte", ...defaultClientConditions] },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/preparar-testes.ts"],
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/preparar-testes.ts", "src/main.tsx"],
      thresholds: {
        lines: coberturaMinima,
        functions: coberturaMinima,
        branches: coberturaMinima,
        statements: coberturaMinima,
      },
    },
  },
});
