import { defineConfig } from "vitest/config";

// Cobertura mínima definida em docs/processo.md.
const coberturaMinima = 70;

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/gerado/**"],
      thresholds: {
        lines: coberturaMinima,
        functions: coberturaMinima,
        branches: coberturaMinima,
        statements: coberturaMinima,
      },
    },
  },
});
