import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Criador de personagem, passos 1 a 3 (issue #6, parte 1). */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
}

async function abrirCriador(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByRole("link", { name: "Abrir O Farol de Brumaclara" }).click();
  await page.getByRole("link", { name: "Criar personagem" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Criar personagem");
  await page.evaluate(() => document.fonts.ready);
}

test("percorre os três primeiros passos com o mouse, com captura de cada um", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await abrirCriador(page);
  await semViolacoes(page);

  await page.getByRole("radio", { name: "Anão" }).click();
  await expect(page.getByRole("heading", { name: "O que muda com Anão" })).toBeVisible();
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("criador-especie.png");

  await page.getByRole("button", { name: "Próximo" }).click();
  await page.getByRole("radio", { name: "Guerreiro" }).click();
  await page.getByRole("button", { name: "Próximo" }).click();
  await page.getByRole("radio", { name: "Soldado" }).click();
  const previa = page.getByRole("complementary", { name: "Prévia do personagem" });
  await expect(previa.getByText("Soldado")).toBeVisible();
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("criador-antecedente.png");
});

test("o assistente funciona só com o teclado", async ({ page }) => {
  await abrirCriador(page);
  await page.getByRole("radio", { name: "Anão" }).focus();
  // As setas escolhem dentro do grupo; o Radix marca quando o foco chega com a tecla pressionada.
  await page.keyboard.press("ArrowRight", { delay: 50 });
  await expect(page.getByRole("radio", { name: "Elfo" })).toBeChecked();
  await page.getByRole("button", { name: "Próximo" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 2, name: "Escolha a classe" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Guerreiro" })).toBeFocused();
});

test("cabe em 1280 px sem rolagem lateral", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrirCriador(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
