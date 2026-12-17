import { defineConfig } from "vitest/config";

// Cobertura mínima definida em docs/processo.md.
const coberturaMinima = 70;

export default defineConfig({
  // Os pacotes do monorepo entram pelo código-fonte (condição "fonte"), sem esperar o build.
  ssr: { resolve: { conditions: ["fonte", "module", "node", "development|production"] } },
  test: {
    include: ["src/**/*.test.ts"],
    // Cada arquivo de teste cria o próprio esquema no PostgreSQL.
    testTimeout: 30_000,
    hookTimeout: 60_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/principal.ts", "src/semear.ts", "src/teste/**"],
      thresholds: {
        lines: coberturaMinima,
        functions: coberturaMinima,
        branches: coberturaMinima,
        statements: coberturaMinima,
      },
    },
  },
});
