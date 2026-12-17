import { defineConfig, devices } from "@playwright/test";

/*
 * Fluxos de ponta a ponta contra a API de verdade (M9 v1): o web no modo
 * VITE_FONTE_DE_DADOS=api, a API local e um PostgreSQL com os dados de
 * exemplo. Precisa de DATABASE_URL apontando para um banco descartável:
 * a preparação aplica as migrações e regrava os exemplos.
 *
 *   pnpm turbo run build --filter @vtt/api...
 *   DATABASE_URL=postgresql://vtt:vtt_local@localhost:5432/vtt pnpm --filter @vtt/web e2e:api
 */
const portaDoWeb = 4174;
const portaDaApi = 3100;

export default defineConfig({
  testDir: "e2e-api",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env["CI"],
  retries: 0,
  reporter: process.env["CI"] ? [["list"], ["html", { open: "never" }]] : "list",
  globalSetup: "./e2e-api/preparar.ts",
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    baseURL: `http://localhost:${String(portaDoWeb)}`,
    trace: "off",
  },
  webServer: [
    {
      command: "pnpm --filter @vtt/api iniciar",
      port: portaDaApi,
      reuseExistingServer: false,
      env: {
        PORTA: String(portaDaApi),
        URL_DA_API: `http://localhost:${String(portaDaApi)}`,
        URL_DO_WEB: `http://localhost:${String(portaDoWeb)}`,
        SEGREDO_DA_SESSAO: "segredo-dos-testes-de-ponta-a-ponta-1234567890",
      },
    },
    {
      command: `pnpm build && pnpm preview --port ${String(portaDoWeb)}`,
      port: portaDoWeb,
      reuseExistingServer: false,
      env: {
        VITE_FONTE_DE_DADOS: "api",
        VITE_CONTA_DE_TESTE: "sim",
        API_LOCAL: `http://localhost:${String(portaDaApi)}`,
      },
    },
  ],
});
