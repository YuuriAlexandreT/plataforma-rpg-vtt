import { defineConfig, devices } from "@playwright/test";

/*
 * Testes de interface no navegador: acessibilidade (axe), teclado e
 * regressão visual. As capturas de referência são geradas na imagem Docker
 * oficial do Playwright, a mesma do CI, para que as fontes sejam idênticas.
 * Veja "Testes de interface" no README.
 */
const porta = 4173;

const navegador = { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } };

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: 0,
  reporter: process.env["CI"] ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${String(porta)}`,
    trace: "off",
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" },
  },
  snapshotPathTemplate: "{testDir}/capturas/{testFilePath}/{arg}{ext}",
  projects: [
    {
      name: "chromium",
      testIgnore: /(mesa|editor|desempenho|padroes)\.spec\.ts/,
      use: { ...navegador },
    },
    {
      // A mesa desenha WebGL por software e ocupa a CPU: roda depois das outras,
      // um teste por vez, para não atrasar capturas nem distorcer a medida de quadros.
      name: "mesa",
      testMatch: /(mesa|editor)\.spec\.ts/,
      dependencies: ["chromium"],
      // Um worker só: duas telas com WebGL por software ao mesmo tempo esgotam a CPU do CI.
      workers: 1,
      use: {
        ...navegador,
        // WebGL por software (SwiftShader) para a mesa PixiJS no navegador sem GPU.
        // Só aqui: nas outras telas, deixa as capturas de página inteira lentas.
        launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
      },
    },
    {
      // A medida de quadros por segundo roda sozinha, no fim.
      name: "desempenho",
      testMatch: /desempenho\.spec\.ts/,
      dependencies: ["mesa"],
      use: {
        ...navegador,
        launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
      },
    },
    {
      // Detector de padrões visuais de IA (docs/regras-de-interface.md). Lê a página
      // aberta pela porta de depuração, por isso roda sozinho, no fim.
      name: "padroes",
      testMatch: /padroes\.spec\.ts/,
      dependencies: ["desempenho"],
      use: {
        ...navegador,
        launchOptions: {
          args: [
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--remote-debugging-port=9333",
          ],
        },
      },
    },
  ],
  webServer: {
    command: "pnpm build && pnpm preview",
    port: porta,
    reuseExistingServer: !process.env["CI"],
  },
});
