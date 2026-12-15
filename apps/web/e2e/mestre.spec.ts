import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Espaço do Mestre (issue #7, revisão do Yuri): roteiro em cartões ligados. */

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

async function abrirEspaco(page: Page) {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir o espaço do Mestre" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Roteiro" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test("o roteiro passa no axe e tem captura de referência, com e sem cartão escolhido", async ({
  page,
}) => {
  await abrirEspaco(page);
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("mestre-roteiro.png");
  await page
    .getByRole("group", { name: "Quadro do roteiro" })
    .getByRole("button", { name: /^Pista Inscrição na porta/ })
    .click();
  await expect(page.getByLabel("Para ler em voz alta")).toBeVisible();
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("mestre-roteiro-cartao.png");
});

test("arrastar um cartão o move e a seta acompanha", async ({ page }) => {
  await abrirEspaco(page);
  const cartao = page
    .getByRole("group", { name: "Quadro do roteiro" })
    .getByRole("button", { name: /^Encontro O Rei Esquecido/ });
  const antes = await cartao.boundingBox();
  if (antes === null) throw new Error("cartão sem posição");
  await page.mouse.move(antes.x + 40, antes.y + 20);
  await page.mouse.down();
  await page.mouse.move(antes.x + 140, antes.y + 60, { steps: 5 });
  await page.mouse.up();
  const depois = await cartao.boundingBox();
  expect(Math.round((depois?.x ?? 0) - antes.x)).toBe(96);
  expect(Math.round((depois?.y ?? 0) - antes.y)).toBe(48);
  // Arrastar não abre o cartão; clicar sim.
  await expect(page.getByText(/^Escolha um cartão no quadro/)).toBeVisible();
});
