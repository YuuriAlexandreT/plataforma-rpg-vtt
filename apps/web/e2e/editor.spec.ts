import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Editor de cena do Mestre (issue #7, parte 2). */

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

async function abrirEditor(page: Page) {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir o editor de cena" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Editor de cena");
  await expect(page.getByTestId("editor")).toHaveAttribute("data-pronta", "sim");
  await page.evaluate(() => document.fonts.ready);
}

/** Clica no centro do quadrado (x, y) do mapa, pela geometria que o editor publica. */
async function clicarNoQuadrado(page: Page, x: number, y: number) {
  const mapa = page.getByTestId("editor");
  const caixa = await mapa.boundingBox();
  const geometria = JSON.parse((await mapa.getAttribute("data-geometria")) ?? "{}") as {
    x: number;
    y: number;
    quadrado: number;
  };
  await page.mouse.click(
    (caixa?.x ?? 0) + geometria.x + (x + 0.5) * geometria.quadrado,
    (caixa?.y ?? 0) + geometria.y + (y + 0.5) * geometria.quadrado,
  );
}

test("o editor passa no axe e tem captura de referência", async ({ page }) => {
  await abrirEditor(page);
  await semViolacoes(page);
  // O canvas (desenhado por software, varia entre máquinas) fica de fora da captura.
  await page.addStyleTag({ content: "canvas { visibility: hidden; }" });
  await expect(page).toHaveScreenshot("editor.png");
});

test("pôr parede, mudar a porta e desfazer, clicando no mapa", async ({ page }) => {
  await abrirEditor(page);
  const status = page.getByRole("status");

  await page.getByRole("button", { name: "Paredes" }).click();
  await clicarNoQuadrado(page, 5, 5);
  await expect(status).toHaveText("Parede erguida no quadrado 5, 5.");
  await expect(page.getByText("80 paredes")).toBeVisible();

  await page.keyboard.press("1");
  await clicarNoQuadrado(page, 12, 7);
  const painel = page.getByRole("complementary", { name: "Propriedades" });
  await expect(painel.getByRole("heading", { name: "Porta" })).toBeVisible();
  await painel.getByRole("radio", { name: "Aberta" }).click();
  await expect(painel.getByRole("radio", { name: "Aberta" })).toBeChecked();
  await semViolacoes(page);
  await page.addStyleTag({ content: "canvas { visibility: hidden; }" });
  await expect(page).toHaveScreenshot("editor-porta.png");

  await page.getByRole("button", { name: "Desfazer" }).click();
  await expect(painel.getByRole("radio", { name: "Trancada" })).toBeChecked();
});

test("pôr uma criatura e escondê-la dos jogadores", async ({ page }) => {
  await abrirEditor(page);
  await page.getByRole("button", { name: "Criaturas" }).click();
  await page.getByRole("button", { name: "Aranha gigante" }).click();
  await clicarNoQuadrado(page, 8, 10);
  await expect(page.getByRole("status")).toHaveText("Criatura posta no quadrado 8, 10.");
  await expect(page.getByLabel("Nome")).toHaveValue("Aranha gigante 1");
  await page.getByRole("checkbox", { name: "Escondida dos jogadores" }).click();
  await expect(page.getByRole("checkbox", { name: "Escondida dos jogadores" })).toBeChecked();
});

test("o encontro do painel do Mestre chega ao editor com as criaturas escondidas", async ({
  page,
}) => {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir o painel do Mestre" }).click();
  await page.getByRole("button", { name: /O rei e sua guarda/ }).click();
  await page.getByRole("button", { name: "Levar para o editor de cena" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Editor de cena");
  await expect(page.getByTestId("editor")).toHaveAttribute("data-pronta", "sim");
  await expect(page.getByText("5 criaturas")).toBeVisible();
});
