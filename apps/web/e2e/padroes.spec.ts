import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { expect, test, type Page } from "@playwright/test";

/*
 * Detector de padrões visuais de IA (Impeccable), passando por todas as telas.
 * Regras em docs/regras-de-interface.md. O detector lê a página aberta neste
 * Chromium pela porta de depuração, sem recarregar nem navegar.
 */

const executar = promisify(execFile);
/** A mesma porta que o projeto "padroes" abre em playwright.config.ts. */
const PORTA_DE_DEPURACAO = 9333;
const detector = resolve("node_modules/.bin/impeccable");

interface Achado {
  antipattern: string;
  name: string;
  snippet?: string;
  selector?: string;
}

const telas: [nome: string, rota: string][] = [
  ["início", "/"],
  ["campanhas", "/campanhas"],
  ["campanha", "/campanhas/sombras-de-valdoria"],
  ["campanha do Mestre", "/campanhas/cripta-do-rei"],
  ["criador de personagem", "/campanhas/sombras-de-valdoria/novo-personagem"],
  ["ficha", "/campanhas/sombras-de-valdoria/personagens/thorin"],
  ["inventário", "/campanhas/sombras-de-valdoria/personagens/thorin/inventario"],
  ["magias", "/campanhas/sombras-de-valdoria/personagens/seren/magias"],
  ["mesa", "/campanhas/sombras-de-valdoria/mesa/thorin"],
  ["mesa do Mestre", "/campanhas/cripta-do-rei/mesa"],
  ["editor de cena", "/campanhas/cripta-do-rei/editor"],
  ["painel do Mestre", "/campanhas/cripta-do-rei/painel"],
  ["espaço do Mestre", "/campanhas/cripta-do-rei/mestre"],
  ["espaço do Mestre em sessão", "/campanhas/cripta-do-rei/mestre?modo=sessao"],
  ["configurações", "/configuracoes"],
  ["catálogo", "/catalogo"],
  ["créditos", "/creditos"],
];

/** Troca de rota dentro do app, para a sessão de demonstração (em memória) continuar. */
async function irPara(page: Page, rota: string) {
  await page.evaluate((destino) => {
    window.history.pushState({}, "", destino);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, rota);
  await expect(page).toHaveURL(new RegExp(`${rota.replace(/[/?.]/g, "\\$&")}$`));
  await page.evaluate(() => document.fonts.ready);
  // A mesa e o editor carregam o PixiJS sob demanda.
  const mesa = page.getByTestId("mesa");
  if (await mesa.count()) await expect(mesa).toHaveAttribute("data-pronta", "sim");
}

async function detectar(): Promise<Achado[]> {
  const argumentos = ["detect", "--json", "--no-advisory", "--cdp", String(PORTA_DE_DEPURACAO)];
  try {
    const { stdout } = await executar(detector, argumentos);
    return JSON.parse(stdout) as Achado[];
  } catch (erro) {
    // Código 2 quer dizer que houve achados; a lista sai do mesmo jeito.
    const { code, stdout } = erro as { code?: number; stdout?: string };
    if (code === 2 && stdout !== undefined) return JSON.parse(stdout) as Achado[];
    throw erro;
  }
}

test("nenhuma tela tem padrões visuais de IA", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("/entrar");
  await page.getByRole("button", { name: "Entrar com a conta de teste" }).click();
  await expect(page).toHaveURL(/\/campanhas$/);

  const encontrados: string[] = [];
  for (const [nome, rota] of telas) {
    await irPara(page, rota);
    for (const achado of await detectar()) {
      encontrados.push(
        `${nome}: ${achado.antipattern} (${achado.snippet ?? achado.name}) em ${achado.selector ?? "?"}`,
      );
    }
  }
  expect(encontrados).toEqual([]);
});
