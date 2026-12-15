import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Salão das campanhas, convite por código e seleção de personagem (issue #5).
 * A sessão do protótipo fica só na memória, então cada teste entra pela tela de login.
 */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
}

async function entrar(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Salão das campanhas");
  await page.evaluate(() => document.fonts.ready);
}

test("sem sessão, o salão manda para Entrar", async ({ page }) => {
  await page.goto("/campanhas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Entrar");
});

for (const largura of [1280, 1920]) {
  test(`o salão das campanhas cabe em ${String(largura)} px`, async ({ page }) => {
    await page.setViewportSize({ width: largura, height: largura === 1920 ? 1080 : 800 });
    await entrar(page);
    await expect(
      page.getByRole("list", { name: "Suas campanhas" }).getByRole("listitem"),
    ).toHaveCount(3);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await semViolacoes(page);
    await expect(page).toHaveScreenshot(`campanhas-${String(largura)}.png`);
  });
}

test("o convite por código acusa erro e depois adiciona a campanha", async ({ page }) => {
  await entrar(page);
  await page.getByRole("button", { name: "Entrar com código de convite" }).click();
  const janela = page.getByRole("dialog", { name: "Entrar com código de convite" });
  await expect(janela.getByLabel("Código de convite")).toBeFocused();
  await janela.getByLabel("Código de convite").fill("ERRADO");
  await janela.getByRole("button", { name: "Entrar na campanha" }).click();
  await expect(janela.getByText("Código não encontrado. Confira com o Mestre.")).toBeVisible();
  await semViolacoes(page);
  await expect(janela).toHaveScreenshot("convite-com-erro.png");

  await janela.getByLabel("Código de convite").fill("DRAGAO-42");
  await janela.getByRole("button", { name: "Entrar na campanha" }).click();
  await expect(janela).toBeHidden();
  await expect(page.getByRole("heading", { name: "A Torre do Arquimago" })).toBeVisible();
});

test("o jogador escolhe o personagem e chega à mesa", async ({ page }) => {
  await entrar(page);
  await page.getByRole("link", { name: "Abrir Sombras sobre Valdoria" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Escolha seu personagem");
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("selecao-de-personagem.png");

  await page.getByRole("link", { name: "Jogar com Thorin Martelo-Rubro" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mesa: Salão do Rei Goblin");
  await page.getByRole("link", { name: "Sair da mesa" }).click();
  await page
    .getByRole("link", { name: /Voltar/ })
    .first()
    .click();

  await page.getByRole("link", { name: "Abrir A Cripta do Rei Esquecido" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Você é o Mestre desta campanha.",
  );
  await semViolacoes(page);
});
