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
  // Avança com Tab, como um jogador faria, até o primeiro botão do catálogo.
  const focado = page.locator(":focus");
  for (let passo = 0; passo < 60; passo++) {
    await page.keyboard.press("Tab");
    if ((await focado.textContent()) === "Normal") break;
  }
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

test("a dica aparece com o mouse e passa no axe", async ({ page }) => {
  await page.getByRole("button", { name: "Passe o mouse ou use Tab" }).hover();
  const dica = page.getByRole("tooltip");
  await expect(dica).toContainText("Ataque corpo a corpo");
  const resultado = await new AxeBuilder({ page })
    .include("[data-radix-popper-content-wrapper]")
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
});

test("o menu de ações abre com clique, passa no axe e executa a ação", async ({ page }) => {
  await page.getByRole("button", { name: "Goblin (clique)" }).click();
  const menu = page.getByRole("menu", { name: "Ações para Goblin" });
  await expect(menu).toBeVisible();
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .include("[role='menu']")
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
  await expect(menu).toHaveScreenshot("menu-de-acoes.png");

  await menu.getByRole("menuitem", { name: /Atacar com espada longa/ }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Ação escolhida: Atacar com espada longa");
});

test("o menu contextual abre com o botão direito e com o teclado", async ({ page }) => {
  const bau = page.getByText("Baú (botão direito)");
  await bau.click({ button: "right" });
  await expect(page.getByRole("menu", { name: "Ações para Baú" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();

  await bau.focus();
  await page.keyboard.press("Shift+F10");
  await expect(page.getByRole("menu", { name: "Ações para Baú" })).toBeVisible();
});

test("a página de créditos passa no axe e tem captura de referência", async ({ page }) => {
  await page.getByRole("link", { name: "Créditos e licenças" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Créditos e licenças");
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
  await expect(page).toHaveScreenshot("creditos.png", { fullPage: true });
});

test("regressão visual da página inteira", async ({ page }) => {
  await expect(page).toHaveScreenshot("catalogo.png", { fullPage: true });
});
