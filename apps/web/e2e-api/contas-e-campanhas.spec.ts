import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Conta e campanhas de ponta a ponta, com a API e o banco de verdade
 * (critério do M9 v1, issue #54).
 */

async function semViolacoes(page: Page) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(resultado.violations.map((violacao) => violacao.id)).toEqual([]);
}

test("a conta de exemplo entra e vê as campanhas guardadas no banco", async ({ page }) => {
  await page.goto("/entrar");
  await expect(page.getByText(/Em desenvolvimento: contas e campanhas são reais/)).toBeVisible();
  await page.getByLabel("E-mail").fill("mestre@exemplo.com");
  await page.getByLabel("Senha").fill("senha-errada");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("E-mail ou senha incorretos.");

  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  const lista = page.getByRole("list", { name: "Suas campanhas" });
  await expect(lista.getByRole("heading")).toHaveText([
    "Sombras sobre Valdoria",
    "A Cripta do Rei Esquecido",
    "O Farol de Brumaclara",
  ]);
  await semViolacoes(page);

  // A sessão fica no cookie: recarregar a página continua dentro.
  await page.reload();
  await expect(lista.getByRole("heading")).toHaveCount(3);

  await page.getByRole("link", { name: "Sair" }).click();
  await page.goto("/campanhas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Entrar");
});

test("uma conta nova entra numa campanha pelo convite", async ({ page }) => {
  const email = `jogadora-${String(Date.now())}@exemplo.com`;
  await page.goto("/cadastro");
  await page.getByLabel("Nome de exibição").fill("Lira");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill("lira12345");
  await page.getByLabel("Confirmar senha").fill("lira12345");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByText(/Lira/)).toBeVisible();

  await page.getByRole("button", { name: "Entrar com código de convite" }).click();
  await page.getByRole("textbox", { name: "Código de convite" }).fill("dragao-00");
  await page.getByRole("button", { name: "Entrar na campanha" }).click();
  await expect(page.getByText("Código não encontrado. Confira com o Mestre.")).toBeVisible();

  await page.getByRole("textbox", { name: "Código de convite" }).fill("dragao-42");
  await page.getByRole("button", { name: "Entrar na campanha" }).click();
  await expect(page.getByRole("list", { name: "Suas campanhas" }).getByRole("heading")).toHaveText([
    "A Torre do Arquimago",
  ]);

  // Outra pessoa com a mesma conta, noutro navegador, vê o mesmo.
  await page.context().clearCookies();
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha").fill("lira12345");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("list", { name: "Suas campanhas" }).getByRole("heading")).toHaveText([
    "A Torre do Arquimago",
  ]);
});

test("o mesmo e-mail não cria duas contas", async ({ page }) => {
  await page.goto("/cadastro");
  await page.getByLabel("Nome de exibição").fill("Outra");
  await page.getByLabel("E-mail").fill("mestre@exemplo.com");
  await page.getByLabel("Senha", { exact: true }).fill("outra1234");
  await page.getByLabel("Confirmar senha").fill("outra1234");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.getByRole("alert")).toHaveText("Já existe uma conta com este e-mail.");
});
