import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* Mesa de jogo: mapa em PixiJS e HUD (issue #7, parte 1). */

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

/** Conta os quadros do navegador por 2 s enquanto arrasta a câmera com o botão direito. */
async function quadrosPorSegundoArrastando(page: Page): Promise<number> {
  const mesa = await page.getByTestId("mesa").boundingBox();
  const cx = (mesa?.x ?? 0) + (mesa?.width ?? 0) / 2;
  const cy = (mesa?.y ?? 0) + (mesa?.height ?? 0) / 2;
  const contagem = page.evaluate(
    () =>
      new Promise<number>((resolver) => {
        let quadros = 0;
        const inicio = performance.now();
        const contar = (agora: number) => {
          quadros += 1;
          if (agora - inicio < 2000) requestAnimationFrame(contar);
          else resolver((quadros * 1000) / (agora - inicio));
        };
        requestAnimationFrame(contar);
      }),
  );
  await page.mouse.move(cx, cy);
  await page.mouse.down({ button: "right" });
  for (let i = 0; i < 40; i++) {
    await page.mouse.move(cx + Math.sin(i / 4) * 200, cy + Math.cos(i / 4) * 100);
  }
  await page.mouse.up({ button: "right" });
  return contagem;
}

test("200 tokens no mapa quase não pesam a mais que 6", async ({ page }) => {
  await abrirMesaDoThorin(page);
  await posicoesDosTokens(page);
  const base = await quadrosPorSegundoArrastando(page);

  // A sessão de demonstração vive na memória: troca a URL sem recarregar a página.
  await page.evaluate(() => {
    window.history.pushState({}, "", "?tokens=200");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByTestId("mesa")).toHaveAttribute("data-posicoes", /extra-199/);
  const comDuzentos = await quadrosPorSegundoArrastando(page);

  test.info().annotations.push({
    type: "quadros por segundo",
    description: `6 tokens: ${base.toFixed(1)}; 206 tokens: ${comDuzentos.toFixed(1)}`,
  });
  // O navegador de teste desenha por software (sem GPU), então a meta de 60 fps
  // vira uma comparação: 206 tokens custam no máximo um quarto a mais que 6.
  expect(comDuzentos).toBeGreaterThanOrEqual(base * 0.75);
  expect(comDuzentos).toBeGreaterThanOrEqual(25);
});
