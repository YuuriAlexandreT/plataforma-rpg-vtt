import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Ficha do personagem (issue #6, parte 3). */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  // Mostra também onde está cada violação, para facilitar a correção.
  expect(
    resultado.violations.map(
      (violacao) => `${violacao.id}: ${violacao.nodes.map((no) => no.html).join(" | ")}`,
    ),
  ).toEqual([]);
}

async function abrirFichaDoThorin(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.getByRole("link", { name: /Sombras sobre Valdoria/ }).click();
  await page.getByRole("link", { name: "Ver ficha de Thorin Martelo-Rubro" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thorin Martelo-Rubro");
  await page.evaluate(() => document.fonts.ready);
}

test("a ficha passa no axe e tem captura de referência", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  await abrirFichaDoThorin(page);
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("ficha.png", { fullPage: true });
});

test("passar o mouse num número mostra de onde ele vem", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  await abrirFichaDoThorin(page);
  await page.getByRole("button", { name: "Atletismo FOR +4, proficiente" }).hover();
  const dica = page.getByRole("tooltip");
  await expect(dica).toContainText("Força");
  await expect(dica).toContainText("Proficiência (Soldado)");
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("ficha-dica.png");
});

test("pelo teclado, o foco mostra a conta e Esc a esconde", async ({ page }) => {
  await abrirFichaDoThorin(page);
  const ca = page.getByRole("button", { name: "16 Classe de Armadura" });
  await ca.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(ca).toBeFocused();
  await expect(page.getByRole("tooltip")).toContainText("Cota de malha");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
});

test("em 1280 px a ficha cabe sem rolagem lateral", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrirFichaDoThorin(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
