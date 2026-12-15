import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Inventário com arrastar (issue #6, parte 4). */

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

async function abrirInventarioDoThorin(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.getByRole("link", { name: /Sombras sobre Valdoria/ }).click();
  await page.getByRole("link", { name: "Ver ficha de Thorin Martelo-Rubro" }).click();
  await page.getByRole("link", { name: "Inventário" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Inventário");
  await page.evaluate(() => document.fonts.ready);
}

test("o inventário passa no axe e tem captura de referência", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await abrirInventarioDoThorin(page);
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("inventario.png", { fullPage: true });
});

test("passar o mouse num item compara com o equipado", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await abrirInventarioDoThorin(page);
  await page.getByRole("button", { name: "Manto de proteção, Incomum" }).hover();
  const dica = page.getByRole("tooltip");
  await expect(dica).toContainText("CA 16 → 17");
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("inventario-dica.png");
});

test("arrastar com o mouse equipa, troca e passa para o baú", async ({ page }) => {
  await abrirInventarioDoThorin(page);
  const status = page.getByRole("status");

  await page
    .getByRole("button", { name: "Manto de proteção, Incomum" })
    .dragTo(page.getByRole("button", { name: "Capa, vazio" }));
  await expect(status).toHaveText("Manto de proteção foi para Capa.");

  await page
    .getByRole("button", { name: "Espada longa, Comum" })
    .dragTo(page.getByRole("button", { name: "Espada grande, Comum, Mão principal" }));
  await expect(status).toHaveText(
    "Espada longa foi para Mão principal. Espada grande ficou no lugar dele.",
  );

  await page
    .getByRole("button", { name: "Vingadora sagrada, Lendário" })
    .dragTo(
      page
        .getByRole("list", { name: "Mochila" })
        .getByRole("button", { name: "Mochila 24, vazio" }),
    );
  await expect(status).toHaveText("Vingadora sagrada foi para Mochila.");

  // Item no lugar errado: nada muda.
  await page
    .getByRole("button", { name: "Botas élficas, Incomum" })
    .dragTo(page.getByRole("button", { name: "Cabeça, vazio" }));
  await expect(page.getByRole("button", { name: "Cabeça, vazio" })).toBeVisible();

  // A ficha usa o que está equipado.
  await page.getByRole("link", { name: "Ficha" }).click();
  await expect(page.getByRole("button", { name: "17 Classe de Armadura" })).toBeVisible();
});

test("o inventário funciona só com o teclado", async ({ page }) => {
  await abrirInventarioDoThorin(page);
  const mochila = page.getByRole("list", { name: "Mochila" });
  await mochila.getByRole("button").first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(mochila.getByRole("button", { name: "Escudo, Comum" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Escudo selecionado");
  await page.getByRole("button", { name: "Mão secundária, vazio" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Escudo foi para Mão secundária.");
  await semViolacoes(page);
});

test("em 1280 px o inventário cabe sem rolagem lateral", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await abrirInventarioDoThorin(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
