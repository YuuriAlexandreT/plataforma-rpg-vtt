import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";
import tabelaDoProjeto from "../fronteiras.json" with { type: "json" };
import { lerPacotes, violacoes } from "./pacotes.ts";
import { regrasDeFronteira } from "./regras.ts";
import { ciclos, type Tabela } from "./tabela.ts";

const RAIZ = join(import.meta.dirname, "../../..");
const tabela: Tabela = tabelaDoProjeto;

function pastasDoMonorepo(): string[] {
  return ["apps", "packages", "tools"].flatMap((grupo) =>
    readdirSync(join(RAIZ, grupo), { withFileTypes: true })
      .filter((item) => item.isDirectory())
      .map((item) => `${grupo}/${item.name}`),
  );
}

describe("tabela de fronteiras do projeto", () => {
  it("todo package.json do monorepo segue a tabela", () => {
    expect(violacoes(lerPacotes(RAIZ, pastasDoMonorepo()), tabela)).toEqual([]);
  });

  it("não tem ciclos entre pacotes nem entre funcionalidades do web", () => {
    const pacotes = Object.fromEntries(
      Object.entries(tabela.pacotes).map(([nome, { pode }]) => [nome, pode]),
    );
    expect(ciclos(pacotes)).toEqual([]);
    expect(ciclos(tabela.funcionalidadesDoWeb.pode)).toEqual([]);
  });

  it("toda pasta de funcionalidade do web está na tabela", () => {
    const pastas = readdirSync(join(RAIZ, tabela.funcionalidadesDoWeb.pasta)).sort();
    expect(pastas).toEqual(Object.keys(tabela.funcionalidadesDoWeb.pode).sort());
  });
});

describe("ciclos", () => {
  it("acha cada ciclo uma vez", () => {
    expect(ciclos({ a: ["b"], b: ["c"], c: ["a"], d: ["d"] })).toEqual([
      ["a", "b", "c", "a"],
      ["d", "d"],
    ]);
    expect(ciclos({ a: ["b"], b: [] })).toEqual([]);
  });
});

describe("violacoes", () => {
  const pequena: Tabela = {
    pacotes: { "@vtt/a": { pasta: "packages/a", pode: [] } },
    ferramentas: ["@vtt/f"],
    funcionalidadesDoWeb: { pasta: "x", pode: {} },
  };

  it("acusa dependência proibida, pasta errada, pacote fora da tabela e ferramenta com dependência", () => {
    expect(
      violacoes(
        [
          { nome: "@vtt/a", pasta: "apps/a", dependencias: ["@vtt/b"] },
          { nome: "@vtt/novo", pasta: "packages/novo", dependencias: [] },
          { nome: "@vtt/f", pasta: "tools/f", dependencias: ["@vtt/a"] },
        ],
        pequena,
      ),
    ).toEqual([
      "@vtt/a mora em apps/a",
      "@vtt/a → @vtt/b",
      "@vtt/novo não está na tabela",
      "@vtt/f → @vtt/a (ferramenta)",
    ]);
  });
});

describe("regras de lint geradas", () => {
  const eslint = new ESLint({
    cwd: RAIZ,
    overrideConfigFile: true,
    overrideConfig: [{ languageOptions: { sourceType: "module" } }, ...regrasDeFronteira(tabela)],
  });

  async function erros(codigo: string, arquivo: string): Promise<string[]> {
    const [resultado] = await eslint.lintText(codigo, { filePath: join(RAIZ, arquivo) });
    return (resultado?.messages ?? []).map((mensagem) => mensagem.message);
  }

  it("recusa um import proibido de propósito entre pacotes", async () => {
    expect(await erros('import "@vtt/db";', "packages/ui/src/x.ts")).toHaveLength(1);
    expect(await erros('import "@vtt/renderer/pixi";', "packages/rules-5e/src/x.ts")).toHaveLength(
      1,
    );
    expect(await erros('import "@vtt/protocol";', "packages/rules-5e/src/x.ts")).toEqual([]);
  });

  it("no web, uma funcionalidade usa outra só pelo index.ts e só se a tabela deixar", async () => {
    const pasta = tabela.funcionalidadesDoWeb.pasta;
    const naMesa = `${pasta}/mesa/paginas/X.ts`;
    expect(await erros('import "../../personagem/index.ts";', naMesa)).toEqual([]);
    expect(await erros('import "../../personagem/estado/ficha.ts";', naMesa)).toHaveLength(1);
    expect(await erros('import "../../conta/index.ts";', naMesa)).toHaveLength(1);
    expect(await erros('import "../../nucleo/demo/sessao.ts";', naMesa)).toEqual([]);
    expect(await erros('import "@vtt/db";', naMesa)).toHaveLength(1);
    expect(await erros('import "../../mesa/index.ts";', `${pasta}/nucleo/X.ts`)).toHaveLength(1);
    expect(await erros('import "../estado/mesa.ts";', naMesa)).toEqual([]);
  });
});
