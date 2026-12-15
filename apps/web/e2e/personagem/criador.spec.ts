import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Criador de personagem (issue #6, partes 1 e 2). */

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
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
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
  await expect(page).toHaveScreenshot("criador-raca.png");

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

test("cria um personagem do começo ao fim e ele aparece na seleção", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await abrirCriador(page);
  const proximo = page.getByRole("button", { name: "Próximo" });

  await page.getByRole("radio", { name: "Halfling" }).click();
  await proximo.click();
  await page.getByRole("radio", { name: "Ladino" }).click();
  await proximo.click();
  await page.getByRole("radio", { name: "Criminoso" }).click();
  await proximo.click();

  await page.getByRole("button", { name: "Usar a sugestão para Ladino" }).click();
  await expect(page.getByRole("combobox", { name: "Destreza" })).toHaveValue("15");
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("criador-atributos.png");
  await proximo.click();

  await expect(page.getByRole("checkbox", { name: "Furtividade" })).toBeDisabled();
  for (const pericia of ["Acrobacia", "Enganação", "Investigação", "Percepção"]) {
    await page.getByRole("checkbox", { name: pericia }).click();
  }
  await expect(page.getByRole("status").filter({ hasText: "escolhidas" })).toHaveText(
    "4 de 4 escolhidas",
  );
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("criador-pericias.png");
  await proximo.click();

  await page.getByRole("radio", { name: "Pacote da classe" }).click();
  await semViolacoes(page);
  await proximo.click();

  await page.getByLabel("Nome do personagem").fill("Pip Dedos-Leves");
  await page
    .getByRole("textbox", { name: "História", exact: true })
    .fill("Cresceu nas docas de Brumaclara.");
  await semViolacoes(page);
  await expect(page).toHaveScreenshot("criador-historia.png");
  await page.getByRole("button", { name: "Criar personagem" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Escolha seu personagem");
  await expect(page.getByRole("heading", { name: "Pip Dedos-Leves" })).toBeVisible();

  // A ficha usa as escolhas: couro + DES, e o talento Alerta do Criminoso na iniciativa.
  await page.getByRole("link", { name: "Ver ficha de Pip Dedos-Leves" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pip Dedos-Leves");
  await expect(page.getByRole("button", { name: "13 Classe de Armadura" })).toBeVisible();
  await expect(page.getByRole("button", { name: "+4 Iniciativa" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Furtividade DES +4, proficiente" })).toBeVisible();
});
