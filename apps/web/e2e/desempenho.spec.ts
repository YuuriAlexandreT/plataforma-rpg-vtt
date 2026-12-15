import { expect, test, type Page } from "@playwright/test";

/*
 * Desempenho da mesa (issue #7): roda sozinho, depois de todos os outros
 * testes, para a medida de quadros por segundo não sofrer com a CPU ocupada.
 */

async function esperarMesaPronta(page: Page) {
  const mesa = page.getByTestId("mesa");
  await expect(mesa).toHaveAttribute("data-pronta", "sim");
}

async function abrirMesaDoThorin(page: Page) {
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await page.getByRole("link", { name: /Sombras sobre Valdoria/ }).click();
  await page.getByRole("link", { name: "Jogar com Thorin Martelo-Rubro" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mesa: Salão do Rei Goblin");
}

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

/** A melhor de duas medidas: tira o ruído de uma pausa qualquer da máquina de teste. */
async function melhorDeDuas(page: Page): Promise<number> {
  const primeira = await quadrosPorSegundoArrastando(page);
  const segunda = await quadrosPorSegundoArrastando(page);
  return Math.max(primeira, segunda);
}

test("200 tokens no mapa quase não pesam a mais que 6", async ({ page }) => {
  await abrirMesaDoThorin(page);
  await esperarMesaPronta(page);
  const base = await melhorDeDuas(page);

  // A sessão de demonstração vive na memória: troca a URL sem recarregar a página.
  await page.evaluate(() => {
    window.history.pushState({}, "", "?tokens=200");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByTestId("mesa")).toHaveAttribute("data-posicoes", /extra-199/);
  const comDuzentos = await melhorDeDuas(page);

  test.info().annotations.push({
    type: "quadros por segundo",
    description: `6 tokens: ${base.toFixed(1)}; 206 tokens: ${comDuzentos.toFixed(1)}`,
  });
  // O navegador de teste desenha por software (sem GPU), então a meta de 60 fps
  // vira uma comparação entre 206 e 6 tokens. Nas máquinas do GitHub essa razão
  // oscila entre 0,59 e 0,8 sem mudança de código; quando cada token era um
  // Graphics próprio, ela caía para 0,25. O limite de 0,5 separa os dois casos.
  expect(comDuzentos).toBeGreaterThanOrEqual(base * 0.5);
});
