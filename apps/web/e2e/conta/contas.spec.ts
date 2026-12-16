import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Telas de entrada do protótipo (issue #5): navegação entre todas as telas,
 * estados de carregamento e erro, acessibilidade e larguras de tela.
 */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
}

test("o jogador percorre todas as telas de entrada só com cliques", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plataforma de RPG digital");
  await semViolacoes(page);

  await page.getByRole("link", { name: "Criar conta" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Criar conta");
  await semViolacoes(page);

  await page.getByRole("link", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Entrar");
  await semViolacoes(page);

  await page.getByRole("link", { name: "Esqueci minha senha" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Recuperar senha");
  await semViolacoes(page);

  await page.getByRole("link", { name: "Voltar" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plataforma de RPG digital");
});

test("a tela de senha nova, aberta pelo link do e-mail, é acessível", async ({ page }) => {
  await page.goto("/nova-senha?token=codigo-de-exemplo");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Criar senha nova");
  await semViolacoes(page);
  await page.getByLabel("Senha nova").fill("nova12345");
  await page.getByLabel("Confirmar senha").fill("nova12345");
  await page.getByRole("button", { name: "Salvar senha" }).click();
  await expect(page.getByRole("status")).toHaveText("Senha nova salva. Entre com ela.");
  await semViolacoes(page);
});

test("Entrar mostra o carregamento, o erro e depois entra", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("errada");
  const botao = page.getByRole("button", { name: "Entrar", exact: true });
  await botao.click();
  await expect(botao).toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("alert")).toHaveText("E-mail ou senha incorretos.");
  await semViolacoes(page);
  await expect(page.locator("main")).toHaveScreenshot("entrar-com-erro.png");

  await page.getByLabel("Senha").fill("demo1234");
  await botao.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Salão das campanhas");
  await expect(page.getByText("Boas-vindas, Ana!")).toBeVisible();
});

test("os erros de validação ficam ao lado de cada campo", async ({ page }) => {
  await page.goto("/cadastro");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByLabel("Nome de exibição")).toHaveAttribute("aria-invalid", "true");
  await semViolacoes(page);
  await expect(page.locator("main")).toHaveScreenshot("cadastro-com-erros.png");
});

for (const largura of [1280, 1440, 1920]) {
  test(`a tela inicial e o login cabem em ${String(largura)} px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: largura === 1920 ? 1080 : 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const semRolagemLateral = () =>
      page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(await semRolagemLateral()).toBe(true);
    await expect(page).toHaveScreenshot(`inicial-${String(largura)}.png`);

    await page.goto("/entrar");
    expect(await semRolagemLateral()).toBe(true);
    await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeInViewport();
  });
}
