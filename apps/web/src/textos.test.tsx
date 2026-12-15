import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useSessao } from "./funcionalidades/nucleo/demo/sessao.ts";
import { renderizar, renderizarRota } from "./teste/renderizar.tsx";
import { removerMarcados, textosSemTraducao } from "./teste/textos.ts";
import { textosDoWeb, textosPorFuncionalidade } from "./textos.ts";

/*
 * Garante que nenhum texto visível está fixo no código: com marcarTextos,
 * todo texto que passa pelo i18n aparece entre ⟦ ⟧. O que sobrar sem marca
 * foi escrito direto no JSX.
 */
describe("todos os textos visíveis vêm do arquivo de tradução", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it.each([
    "/",
    "/entrar",
    "/cadastro",
    "/recuperar-senha",
    "/campanhas",
    "/campanhas/sombras-de-valdoria",
    "/campanhas/cripta-do-rei",
    "/campanhas/farol-de-brumaclara",
    "/campanhas/campanha-que-nao-existe",
    "/campanhas/cripta-do-rei/painel",
    "/configuracoes",
    "/campanhas/farol-de-brumaclara/novo-personagem",
    "/campanhas/farol-de-brumaclara/novo-personagem?passo=atributos",
    "/campanhas/sombras-de-valdoria/personagens/thorin",
    "/campanhas/sombras-de-valdoria/personagens/lira",
    "/campanhas/sombras-de-valdoria/personagens/thorin/inventario",
    "/campanhas/sombras-de-valdoria/personagens/lira/inventario",
    "/campanhas/sombras-de-valdoria/personagens/seren/magias",
    "/campanhas/sombras-de-valdoria/personagens/lira/magias",
    "/campanhas/sombras-de-valdoria/personagens/thorin/magias",
    "/campanhas/sombras-de-valdoria/mesa/thorin",
    "/campanhas/cripta-do-rei/editor",
    "/campanhas/cripta-do-rei/mesa",
    "/catalogo",
    "/creditos",
    "/pagina-que-nao-existe",
  ])("%s", async (caminho) => {
    const { container } = await renderizarRota(caminho, { marcarTextos: true });
    await screen.findByRole("heading", { level: 1 });
    expect(textosSemTraducao(container)).toEqual([]);
  });

  it("o título da aba do navegador também", async () => {
    await renderizarRota("/", { marcarTextos: true });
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
    expect(textosSemTraducao(container)).toEqual([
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

describe("arquivos de tradução", () => {
  it("não tem textos vazios", () => {
    const vazios: string[] = [];
    const visitar = (valor: unknown, caminho: string) => {
      if (typeof valor === "string") {
        if (valor.trim() === "") vazios.push(caminho);
      } else if (typeof valor === "object" && valor !== null) {
        for (const [chave, filho] of Object.entries(valor)) visitar(filho, `${caminho}.${chave}`);
      }
    };
    visitar(textosDoWeb, "web");
    expect(vazios).toEqual([]);
  });

  it("cada chave de primeiro nível pertence a uma só funcionalidade", () => {
    const donos = new Map<string, string[]>();
    for (const [funcionalidade, textos] of Object.entries(textosPorFuncionalidade)) {
      for (const chave of Object.keys(textos)) {
        donos.set(chave, [...(donos.get(chave) ?? []), funcionalidade]);
      }
    }
    const repetidas = [...donos].filter(([, quem]) => quem.length > 1);
    expect(repetidas).toEqual([]);
  });
});
