import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Catálogo de componentes");
  await page.evaluate(() => document.fonts.ready);
});

test("não tem violações de acessibilidade WCAG 2 AA, incluindo contraste", async ({ page }) => {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const resumo = resultado.violations.map((violacao) => ({
    regra: violacao.id,
    elementos: violacao.nodes.map((no) => no.target.join(" ")),
  }));
  expect(resumo).toEqual([]);
});

test("as fontes do tema são carregadas do próprio projeto", async ({ page }) => {
  const carregadas = await page.evaluate(() =>
    [...document.fonts].filter((fonte) => fonte.status === "loaded").map((fonte) => fonte.family),
  );
  for (const familia of ["Cinzel Variable", "EB Garamond Variable", "Inter Variable"]) {
    expect(carregadas.map((nome) => nome.replaceAll('"', ""))).toContain(familia);
  }
});

test("o foco do teclado fica visível nos botões", async ({ page }) => {
  await page.keyboard.press("Tab");
  const focado = page.locator(":focus");
  await expect(focado).toHaveText("Normal");
  const contorno = await focado.evaluate((elemento) => getComputedStyle(elemento).outlineStyle);
  expect(contorno).toBe("solid");
  await expect(page.getByRole("region", { name: "Botões" })).toHaveScreenshot("botao-em-foco.png");
});

test("o foco continua visível sobre o pergaminho", async ({ page }) => {
  const botao = page.getByRole("button", { name: "Ler o diário" });
  await botao.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(botao).toBeFocused();
  const cor = await botao.evaluate((elemento) => getComputedStyle(elemento).outlineColor);
  // Pedra (#14110f) sobre pergaminho tem contraste de 14,8:1.
  expect(cor).toBe("rgb(20, 17, 15)");
});

test("regressão visual da página inteira", async ({ page }) => {
  await expect(page).toHaveScreenshot("catalogo.png", { fullPage: true });
});
