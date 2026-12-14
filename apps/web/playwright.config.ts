import { defineConfig, devices } from "@playwright/test";

/*
 * Testes de interface no navegador: acessibilidade (axe), teclado e
 * regressão visual. As capturas de referência são geradas na imagem Docker
 * oficial do Playwright, a mesma do CI, para que as fontes sejam idênticas.
 * Veja "Testes de interface" no README.
 */
const porta = 4173;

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
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        // WebGL por software (SwiftShader) para a mesa PixiJS no navegador sem GPU.
        launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
      },
    },
  ],
  webServer: {
    command: "pnpm build && pnpm preview",
    port: porta,
    reuseExistingServer: !process.env["CI"],
  },
});
