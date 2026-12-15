import { expect, test, type Page } from "@playwright/test";

/* Cursor de mão em tudo que é clicável (issue #25). */

/** Elementos clicáveis visíveis e ativos cujo cursor não é a mão (nem um cursor de propósito). */
async function semMao(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const permitidos = new Set(["pointer", "grab", "help", "progress"]);
    const seletor =
      'a[href], button:not(:disabled), [role="tab"], [role="menuitem"], [role="checkbox"]:not([data-disabled]), [draggable="true"]';
    return [...document.querySelectorAll<HTMLElement>(seletor)]
      .filter((el) => el.getClientRects().length > 0 && el.getAttribute("aria-disabled") !== "true")
      .filter((el) => !permitidos.has(getComputedStyle(el).cursor))
      .map(
        (el) =>
          `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}": ${getComputedStyle(el).cursor}`,
      );
  });
}

test("botões, abas, links e arrastáveis mostram a mão nas telas principais", async ({ page }) => {
  await page.goto("/entrar");
  expect(await semMao(page)).toEqual([]);
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await expect(page.getByRole("link", { name: /A Cripta do Rei Esquecido/ })).toBeVisible();
  expect(await semMao(page)).toEqual([]);

  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir o painel do Mestre" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Painel do Mestre" })).toBeVisible();
  expect(await semMao(page)).toEqual([]);

  await page.goto("/configuracoes");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await semMao(page)).toEqual([]);
});

test("botão desativado mostra que não dá para clicar", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir o painel do Mestre" }).click();
  await page.getByRole("button", { name: "Novo encontro" }).click();
  const levar = page.getByRole("button", { name: "Levar para o editor de cena" });
  await expect(levar).toBeDisabled();
  expect(await levar.evaluate((el) => getComputedStyle(el).cursor)).toBe("not-allowed");
});
