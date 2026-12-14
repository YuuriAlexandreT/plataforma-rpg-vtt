import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Livro de magias (issue #6, parte 5). */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    resultado.violations.map(
      (violacao) => `${violacao.id}: ${violacao.nodes.map((no) => no.html).join(" | ")}`,
    ),
  ).toEqual([]);
}

async function abrirLivroDaSeren(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.getByRole("link", { name: /Sombras sobre Valdoria/ }).click();
  await page.getByRole("link", { name: "Ver ficha de Irmã Seren Alvorada" }).click();
  await page.getByRole("link", { name: "Magias" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Livro de magias");
  await page.evaluate(() => document.fonts.ready);
}

test("o livro de magias passa no axe e tem captura de referência", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await abrirLivroDaSeren(page);
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("magias.png", { fullPage: true });
});

test("preparar com um clique, gastar gemas e descansar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await abrirLivroDaSeren(page);
  const revivificar = page.getByRole("button", { name: "Preparar Revivificar" });
  await revivificar.click();
  await expect(revivificar).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("9 / 9")).toBeVisible();
  await expect(page.getByRole("button", { name: "Preparar Comando" })).toBeDisabled();

  await page.getByRole("button", { name: "1º círculo, espaço 1 de 4: disponível" }).click();
  await page.getByRole("button", { name: "2º círculo, espaço 1 de 3: disponível" }).click();
  await expect(page.getByText("3 de 4 espaços de 1º círculo disponíveis")).toBeAttached();
  await semViolacoes(page);
  await page.getByRole("button", { name: "CD de magia" }).first().hover();
  await expect(page.getByRole("tooltip")).toContainText("Sabedoria");
  await expect(page).toHaveScreenshot("magias-preparadas.png");

  await page.getByRole("button", { name: "Descanso longo" }).click();
  await expect(page.getByText("4 de 4 espaços de 1º círculo disponíveis")).toBeAttached();
});

test("pelo teclado, Espaço prepara e despreparada", async ({ page }) => {
  await abrirLivroDaSeren(page);
  const sono = page.getByRole("button", { name: "Preparar Comando" });
  await sono.focus();
  await page.keyboard.press("Space");
  await expect(sono).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(sono).toHaveAttribute("aria-pressed", "false");
});

test("em 1280 px o livro cabe sem rolagem lateral", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrirLivroDaSeren(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
