import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Painel do Mestre (issue #7, parte 3). A ida ao editor fica em editor.spec.ts (precisa de WebGL). */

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

async function abrirPainel(page: Page) {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir o painel do Mestre" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Painel do Mestre" })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test("o painel passa no axe em todas as abas e tem captura de referência", async ({ page }) => {
  await abrirPainel(page);
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("painel.png", { fullPage: true });
  await page.getByRole("tab", { name: "Grupo" }).click();
  await semViolacoes(page);
  await page.getByRole("tab", { name: "Notas secretas" }).click();
  await semViolacoes(page);
});

test("arrastar da biblioteca muda a dificuldade do encontro", async ({ page }) => {
  await abrirPainel(page);
  const detalhe = page.getByRole("region", { name: "Encontro escolhido" });
  await expect(detalhe.getByText("Baixa", { exact: true })).toBeVisible();
  const biblioteca = page.getByRole("region", { name: "Biblioteca de criaturas" });
  await biblioteca.getByRole("listitem").filter({ hasText: "Lobo atroz" }).dragTo(detalhe);
  await expect(detalhe.getByText("1 × Lobo atroz")).toBeVisible();
  await biblioteca.getByRole("listitem").filter({ hasText: "Lobo atroz" }).dragTo(detalhe);
  await biblioteca.getByRole("listitem").filter({ hasText: "Lobo atroz" }).dragTo(detalhe);
  await expect(detalhe.getByText("3 × Lobo atroz")).toBeVisible();
  // 100 + 600 XP passa do moderado (675) para o grupo de três personagens de nível 3.
  await expect(detalhe.getByText("Alta", { exact: true })).toBeVisible();
});
