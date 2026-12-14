import { defineConfig } from "vitest/config";

// Cobertura mínima definida em docs/processo.md.
const coberturaMinima = 90;

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts", "src/cli.ts"],
      thresholds: {
        lines: coberturaMinima,
        functions: coberturaMinima,
        branches: coberturaMinima,
        statements: coberturaMinima,
      },
    },
  },
});
