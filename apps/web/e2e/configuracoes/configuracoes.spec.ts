import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Tela de configurações (issue #5, parte 3). */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
}

async function abrirConfiguracoes(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.getByRole("link", { name: "Configurações" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Configurações");
  await page.evaluate(() => document.fonts.ready);
}

test("a tela de configurações passa no axe e tem captura de referência", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await abrirConfiguracoes(page);
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("configuracoes.png");
});

test("o alto contraste passa no axe e tem captura de referência", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await abrirConfiguracoes(page);
  await page.getByRole("switch", { name: "Alto contraste" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-alto-contraste", "");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
    "rgb(0, 0, 0)",
  );
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("configuracoes-alto-contraste.png");

  await page.getByRole("link", { name: "Voltar ao salão" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Salão das campanhas");
  await semViolacoes(page);
});

test("as setas trocam o tamanho do texto e a página cresce", async ({ page }) => {
  await abrirConfiguracoes(page);
  const tamanhoDaFonte = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).fontSize);
  expect(await tamanhoDaFonte()).toBe("16px");
  await page.getByRole("radio", { name: "Normal" }).focus();
  // O Radix marca a opção quando o foco chega com a tecla ainda pressionada, como numa pessoa real.
  const seta = () => page.keyboard.press("ArrowRight", { delay: 50 });
  await seta();
  await expect(page.getByRole("radio", { name: "Grande", exact: true })).toBeChecked();
  expect(await tamanhoDaFonte()).toBe("18px");
  await seta();
  await expect(page.getByRole("radio", { name: "Muito grande" })).toBeChecked();
  expect(await tamanhoDaFonte()).toBe("20px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await semViolacoes(page);
});

test("as preferências continuam depois de recarregar a página", async ({ page }) => {
  await abrirConfiguracoes(page);
  await page.getByRole("switch", { name: "Reduzir animações" }).click();
  await page.getByRole("radio", { name: "Grande", exact: true }).click();
  await page.reload();
  // A sessão do protótipo fica só na memória: recarregar volta à tela inicial.
  await expect(page.locator("html")).toHaveAttribute("data-tamanho-do-texto", "grande");
  await expect(page.locator("html")).toHaveAttribute("data-reduzir-animacoes", "");
});
