import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Mesa de jogo: mapa em PixiJS e HUD (issue #7, parte 1). */

async function semViolacoes(page: Page, regrasDeFora: string[] = []) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules(regrasDeFora)
    .analyze();
  expect(
    resultado.violations.map(
      (violacao) => `${violacao.id}: ${violacao.nodes.map((no) => no.html).join(" | ")}`,
    ),
  ).toEqual([]);
}

async function entrar(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("ana@exemplo.com");
  await page.getByLabel("Senha").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.getByRole("link", { name: /Sombras sobre Valdoria/ }).click();
}

/** Espera o mapa desenhar e devolve a posição de cada token na tela. */
async function posicoesDosTokens(page: Page): Promise<Record<string, [number, number]>> {
  const mesa = page.getByTestId("mesa");
  await expect(mesa).toHaveAttribute("data-pronta", "sim");
  const caixa = await mesa.boundingBox();
  const texto = (await mesa.getAttribute("data-posicoes")) ?? "{}";
  const posicoes = JSON.parse(texto) as Record<string, [number, number]>;
  return Object.fromEntries(
    Object.entries(posicoes).map(([id, [x, y]]) => [
      id,
      [x + (caixa?.x ?? 0), y + (caixa?.y ?? 0)] as [number, number],
    ]),
  );
}

async function abrirMesaDoThorin(page: Page) {
  await entrar(page);
  await page.getByRole("link", { name: "Jogar com Thorin Martelo-Rubro" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mesa: Salão do Rei Goblin");
  await page.evaluate(() => document.fonts.ready);
}

test("o HUD da mesa passa no axe e tem captura de referência", async ({ page }) => {
  await abrirMesaDoThorin(page);
  await posicoesDosTokens(page);
  await semViolacoes(page);
  // O canvas (desenhado por software, varia entre máquinas) fica de fora: a captura compara só o HUD.
  await page.addStyleTag({ content: "canvas { visibility: hidden; }" });
  await expect(page).toHaveScreenshot("mesa-hud.png");
});

test("clicar num token inimigo abre o menu com a previsão do ataque", async ({ page }) => {
  await abrirMesaDoThorin(page);
  const posicoes = await posicoesDosTokens(page);
  const [x, y] = posicoes["goblin-2"] ?? [0, 0];
  await page.mouse.click(x, y);
  const menu = page.getByRole("menu", { name: "Ações sobre Goblin 2" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Atacar" })).toBeFocused();
  await expect(menu.getByRole("menuitem")).toHaveText(["Atacar", "Examinar", "Conversar"]);
  await semViolacoes(page);

  // Examinar escreve no registro; Esc fecha o menu.
  await page.keyboard.press("ArrowDown");
  await expect(menu.getByRole("menuitem", { name: "Examinar" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("log")).toContainText("Goblin 2: CA 15, vida 7/7.");
  await expect(menu).toBeHidden();
});

test("andar até o goblin e atacar gasta a ação e o movimento", async ({ page }) => {
  await abrirMesaDoThorin(page);
  const posicoes = await posicoesDosTokens(page);
  const [tx] = posicoes["thorin"] ?? [0, 0];
  const [gx, gy] = posicoes["goblin-2"] ?? [0, 0];
  // Thorin em (4, 9), goblin em (11, 6): um quadrado à esquerda e abaixo do goblin é (10, 7).
  const passo = (gx - tx) / 7;
  await page.mouse.click(gx - passo, gy + passo);
  await expect(page.getByRole("log")).toContainText("Thorin Martelo-Rubro anda 9 m.");
  await expect(page.getByText("Mov. 0/9 m")).toBeVisible();

  const depois = await posicoesDosTokens(page);
  const [x, y] = depois["goblin-2"] ?? [0, 0];
  await page.mouse.click(x, y);
  const menu = page.getByRole("menu", { name: "Ações sobre Goblin 2" });
  await expect(menu).toContainText(/Espada grande \d+% 2d6 \+ 2/);
  await menu.getByRole("menuitem", { name: "Atacar" }).click();
  await expect(page.getByRole("log")).toContainText(/Thorin Martelo-Rubro ataca Goblin 2/);
  await expect(page.getByText("Ação usada", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Fim do turno" }).click();
  await expect(page.getByText("Rodada 2", { exact: true })).toBeVisible();
  await expect(page.getByText("Ação disponível", { exact: true })).toBeVisible();
});

async function abrirMesaDoMestre(page: Page) {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /A Cripta do Rei Esquecido/ }).click();
  await page.getByRole("link", { name: "Abrir a mesa como Mestre" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mesa do Mestre: Cripta: salão dos guardas",
  );
  await expect(page.getByTestId("mesa")).toHaveAttribute("data-pronta", "sim");
  await page.evaluate(() => document.fonts.ready);
}

test("as ferramentas do Mestre passam no axe e tem captura de referência", async ({ page }) => {
  await abrirMesaDoMestre(page);
  const faixa = page.getByRole("region", { name: "Ferramentas do Mestre" });
  await expect(faixa.getByText("Na vez: Bram Pedra-Funda")).toBeVisible();
  await semViolacoes(page);
  await page.addStyleTag({ content: "canvas { visibility: hidden; }" });
  await expect(page).toHaveScreenshot("mesa-do-mestre.png");
  await faixa.getByRole("tab", { name: "Névoa" }).click();
  await semViolacoes(page);
  await faixa.getByRole("tab", { name: "Notas" }).click();
  await semViolacoes(page);
});

test("o Mestre passa a vez, revela uma sala, esconde um token e desfaz", async ({ page }) => {
  await abrirMesaDoMestre(page);
  const faixa = page.getByRole("region", { name: "Ferramentas do Mestre" });
  const mesa = page.getByTestId("mesa");
  await expect(mesa).toHaveAttribute("data-nevoa", "2");

  await page.getByRole("button", { name: "Fim do turno" }).click();
  await expect(faixa.getByText("Na vez: Nyx")).toBeVisible();

  await faixa.getByRole("tab", { name: "Névoa" }).click();
  await faixa.getByRole("checkbox", { name: "Corredor revelada" }).click();
  await expect(mesa).toHaveAttribute("data-nevoa", "1");

  await faixa.getByRole("tab", { name: "Cena" }).click();
  await faixa.getByRole("button", { name: "Esconder Esqueleto 1 dos jogadores" }).click();
  await expect(
    faixa.getByRole("button", { name: "Mostrar Esqueleto 1 aos jogadores" }),
  ).toBeVisible();

  // Três passos para trás: o token volta, a névoa volta e a vez volta para o Bram.
  await faixa.getByRole("button", { name: "Desfazer" }).click();
  await expect(
    faixa.getByRole("button", { name: "Esconder Esqueleto 1 dos jogadores" }),
  ).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(mesa).toHaveAttribute("data-nevoa", "2");
  await page.keyboard.press("Control+z");
  await expect(faixa.getByText("Na vez: Bram Pedra-Funda")).toBeVisible();
  await expect(faixa.getByRole("button", { name: "Desfazer" })).toBeDisabled();
});

test("as fichas abrem em abas no painel, pelo grupo e pelo aliado no mapa", async ({ page }) => {
  await abrirMesaDoThorin(page);
  const posicoes = await posicoesDosTokens(page);
  const [x, y] = posicoes["seren"] ?? [0, 0];
  await page.mouse.click(x, y);
  const painel = page.getByRole("region", { name: "Fichas abertas" });
  await expect(painel.getByRole("tabpanel", { name: "Irmã Seren Alvorada" })).toBeVisible();

  await page
    .getByRole("region", { name: "Grupo" })
    .getByRole("button", { name: "Ver ficha de Lira Folha-de-Prata" })
    .click();
  await expect(painel.getByRole("tab", { name: "Lira Folha-de-Prata" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  // O painel rola por dentro, e o axe lê pela metade o texto da linha cortada na borda
  // (falso "label-content-name-mismatch"). Essa regra já passa na ficha inteira em ficha.spec.ts.
  await semViolacoes(page, ["label-content-name-mismatch"]);
  await page.addStyleTag({ content: "canvas { visibility: hidden; }" });
  await expect(page).toHaveScreenshot("mesa-fichas.png");

  // Inventário e magias da Lira abrem ali mesmo, em abas dentro da ficha.
  const partes = painel.getByRole("tablist", { name: "Partes da ficha de Lira Folha-de-Prata" });
  await partes.getByRole("tab", { name: "Inventário" }).click();
  await expect(painel.getByRole("list", { name: "Mochila" })).toBeVisible();
  await semViolacoes(page, ["label-content-name-mismatch"]);
  await expect(page).toHaveScreenshot("mesa-fichas-inventario.png");
  await partes.getByRole("tab", { name: "Magias" }).click();
  await expect(painel.getByRole("heading", { name: "Truques" })).toBeVisible();
  await semViolacoes(page, ["label-content-name-mismatch"]);
  await expect(page).toHaveScreenshot("mesa-fichas-magias.png");

  // Recolher o painel devolve o espaço ao mapa; as fichas continuam abertas.
  await page.addStyleTag({ content: "canvas { visibility: visible; }" });
  const mesa = page.getByTestId("mesa");
  const antes = (await mesa.boundingBox())?.width ?? 0;
  await page.getByRole("button", { name: "Recolher" }).click();
  await expect(painel).toBeHidden();
  await expect
    .poll(async () => (await mesa.boundingBox())?.width ?? 0)
    .toBeGreaterThan(antes + 300);
  await expect
    .poll(() => page.evaluate(() => document.querySelector("canvas")?.clientWidth ?? 0))
    .toBeGreaterThan(antes + 300);
  await page
    .getByRole("complementary", { name: "Painel da mesa" })
    .getByRole("button", { name: "Fichas" })
    .click();
  await expect(painel.getByRole("tablist", { name: "Fichas" }).getByRole("tab")).toHaveCount(2);
  await painel.getByRole("button", { name: "Fechar todas" }).click();
  await expect(painel).toBeHidden();
  await expect(page.getByText(/^Nenhuma ficha aberta\./)).toBeVisible();
});

test("o Mestre abre a ficha resumida de uma criatura pelo menu", async ({ page }) => {
  await abrirMesaDoMestre(page);
  const posicoes = await posicoesDosTokens(page);
  const [x, y] = posicoes["esqueleto-1"] ?? [0, 0];
  await page.mouse.click(x, y);
  const menu = page.getByRole("menu", { name: "Ações sobre Esqueleto 1" });
  await menu.getByRole("menuitem", { name: "Ficha" }).click();
  const ficha = page
    .getByRole("region", { name: "Fichas abertas" })
    .getByRole("tabpanel", { name: "Esqueleto 1" });
  await expect(ficha.getByText("Espada curta: +4 para acertar, 1d6 + 2 de dano")).toBeVisible();
  await semViolacoes(page);
});
