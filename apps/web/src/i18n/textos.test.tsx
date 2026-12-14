import { describe, expect, it } from "vitest";
import { App } from "../App.tsx";
import { Catalogo } from "../paginas/Catalogo.tsx";
import { Creditos } from "../paginas/Creditos.tsx";
import { renderizar } from "../teste/renderizar.tsx";
import { removerMarcados, textosSemTraducao } from "../teste/textos.ts";
import ptBR from "./pt-BR.json";

/*
 * Garante que nenhum texto visível está fixo no código: com marcarTextos,
 * todo texto que passa pelo i18n aparece entre ⟦ ⟧. O que sobrar sem marca
 * foi escrito direto no JSX.
 */
describe("todos os textos visíveis vêm do arquivo de tradução", () => {
  it.each([
    ["Catálogo", <Catalogo key="catalogo" />],
    ["Créditos", <Creditos key="creditos" />],
    ["Navegação", <App key="app" />],
  ])("%s", async (_nome, pagina) => {
    const { container } = await renderizar(pagina, { marcarTextos: true });
    expect(textosSemTraducao(container)).toEqual([]);
  });

  it("o título da aba do navegador também", async () => {
    await renderizar(<App />, { marcarTextos: true });
    expect(removerMarcados(document.title)).toBe("");
  });
});

describe("o próprio verificador", () => {
  it("acusa texto fixo, inclusive em atributos lidos por leitores de tela", async () => {
    const { container } = await renderizar(
      <div>
        <p>Texto fixo</p>
        <button aria-label="Fechar">x</button>
        <span data-sem-traducao>Lorc</span>
      </div>,
      { marcarTextos: true },
    );
    const problemas = textosSemTraducao(container);
    expect(problemas).toEqual([
      'texto "Textofixo" em <p>',
      'texto "x" em <button>',
      'aria-label="Fechar" em <button>',
    ]);
  });

  it("aceita marcas aninhadas e pontuação solta", () => {
    expect(removerMarcados("⟦12 de 20, ⟦saudável⟧⟧ · (⟦PV⟧)")).toBe("");
    expect(removerMarcados("⟦ok⟧ sobrou")).toBe("sobrou");
  });
});

describe("arquivo de tradução", () => {
  it("não tem textos vazios", () => {
    const vazios: string[] = [];
    const visitar = (valor: unknown, caminho: string) => {
      if (typeof valor === "string") {
        if (valor.trim() === "") vazios.push(caminho);
      } else if (typeof valor === "object" && valor !== null) {
        for (const [chave, filho] of Object.entries(valor)) visitar(filho, `${caminho}.${chave}`);
      }
    };
    visitar(ptBR, "web");
    expect(vazios).toEqual([]);
  });
});
