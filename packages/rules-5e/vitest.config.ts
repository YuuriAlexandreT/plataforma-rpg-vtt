import { defineConfig } from "vitest/config";

// Cobertura mínima definida em docs/processo.md.
const coberturaMinima = 90;

export default defineConfig({
  // Os pacotes do monorepo entram pelo código-fonte (condição "fonte"), sem esperar o build.
  ssr: { resolve: { conditions: ["fonte", "module", "node", "development|production"] } },
  test: {
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/**/teste-*.ts"],
      thresholds: {
        lines: coberturaMinima,
        functions: coberturaMinima,
        branches: coberturaMinima,
        statements: coberturaMinima,
      },
    },
  },
});
