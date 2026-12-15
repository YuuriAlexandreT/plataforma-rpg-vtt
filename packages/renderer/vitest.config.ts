import { defineConfig } from "vitest/config";

// Cobertura mínima definida em docs/processo.md.
const coberturaMinima = 70;

export default defineConfig({
  // Os pacotes do monorepo entram pelo código-fonte (condição "fonte"), sem esperar o build.
  ssr: { resolve: { conditions: ["fonte", "module", "node", "development|production"] } },
  test: {
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      // Os motores PixiJS precisam de WebGL: quem os testa são os testes de
      // navegador do app web (projetos Playwright "mesa" e "desempenho").
      exclude: ["src/**/*.test.ts", "src/pixi/**"],
      thresholds: {
        lines: coberturaMinima,
        functions: coberturaMinima,
        branches: coberturaMinima,
        statements: coberturaMinima,
      },
    },
  },
});
