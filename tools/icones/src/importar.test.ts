import { describe, expect, it } from "vitest";
import {
  extrairCaminhos,
  gerarModulo,
  importarIcone,
  lerAutores,
  pastaDoNome,
  type IconeImportado,
} from "./importar.ts";

const licenseTxt = `Icons provided under the Creative Commons 3.0 BY or CC0 if mentioned below.

- Lorc, http://lorcblog.blogspot.com
- Viscious Speed, http://viscious-speed.deviantart.com - CC0
- PriorBlue
- Zeromancer - CC0

Please, include a mention "Icons made by {author}" in your derivative work.`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path d="M0 0h512v512H0z"/><path fill="#fff" d="M10 10h50v50z"/><path fill="#fff" d="M100 100h5v5z"/></svg>`;

describe("pastaDoNome", () => {
  it("converte o nome do autor no nome da pasta", () => {
    expect(pastaDoNome("Viscious Speed")).toBe("viscious-speed");
    expect(pastaDoNome(" PriorBlue ")).toBe("priorblue");
  });
});

describe("lerAutores", () => {
  const autores = lerAutores(licenseTxt);

  it("lê nome, site e licença de cada autor", () => {
    expect(autores.get("lorc")).toEqual({
      pasta: "lorc",
      nome: "Lorc",
      site: "http://lorcblog.blogspot.com",
      licenca: "CC-BY-3.0",
    });
  });

  it("reconhece os autores CC0, com e sem site", () => {
    expect(autores.get("viscious-speed")?.licenca).toBe("CC0-1.0");
    expect(autores.get("viscious-speed")?.site).toBe("http://viscious-speed.deviantart.com");
    expect(autores.get("zeromancer")).toEqual({
      pasta: "zeromancer",
      nome: "Zeromancer",
      licenca: "CC0-1.0",
    });
  });

  it("aceita autor sem site e ignora as outras linhas", () => {
    expect(autores.get("priorblue")).toEqual({
      pasta: "priorblue",
      nome: "PriorBlue",
      licenca: "CC-BY-3.0",
    });
    expect(autores.size).toBe(4);
  });
});

describe("extrairCaminhos", () => {
  it("tira o quadrado de fundo e mantém os desenhos", () => {
    expect(extrairCaminhos(svg)).toEqual(["M10 10h50v50z", "M100 100h5v5z"]);
  });

  it("recusa viewBox diferente", () => {
    expect(() => extrairCaminhos(svg.replace("0 0 512 512", "0 0 24 24"))).toThrow(/viewBox/);
    expect(() => extrairCaminhos("<svg><path d='x'/></svg>")).toThrow(/ausente/);
  });

  it("recusa elementos que o componente não desenha", () => {
    const comGradiente = svg.replace("</svg>", "<defs><linearGradient id='a'/></defs></svg>");
    expect(() => extrairCaminhos(comGradiente)).toThrow(/defs, linearGradient/);
  });

  it("recusa SVG só com o fundo", () => {
    expect(() =>
      extrairCaminhos('<svg viewBox="0 0 512 512"><path d="M0 0h512v512H0z"/></svg>'),
    ).toThrow(/nenhum caminho/);
  });
});

describe("importarIcone", () => {
  const autores = lerAutores(licenseTxt);

  it("junta caminhos, autor, licença e a página de origem", () => {
    expect(
      importarIcone({ nome: "atacar", autor: "lorc", arquivo: "crossed-swords" }, svg, autores),
    ).toEqual({
      nome: "atacar",
      caminhos: ["M10 10h50v50z", "M100 100h5v5z"],
      autor: "Lorc",
      site: "http://lorcblog.blogspot.com",
      licenca: "CC-BY-3.0",
      origem: "https://game-icons.net/1x1/lorc/crossed-swords.html",
    });
  });

  it("sem site, não inventa um", () => {
    const icone = importarIcone({ nome: "x", autor: "priorblue", arquivo: "y" }, svg, autores);
    expect(icone).not.toHaveProperty("site");
  });

  it("falha se o autor não estiver no license.txt", () => {
    expect(() => importarIcone({ nome: "x", autor: "badges", arquivo: "y" }, svg, autores)).toThrow(
      /badges/,
    );
  });
});

describe("gerarModulo", () => {
  const icone: IconeImportado = {
    nome: "b",
    caminhos: ["M1 1"],
    autor: "Lorc",
    licenca: "CC-BY-3.0",
    origem: "https://game-icons.net/1x1/lorc/b.html",
  };

  it("gera um módulo ordenado com a versão de origem", () => {
    const modulo = gerarModulo([icone, { ...icone, nome: "a" }], "abc123");
    expect(modulo).toContain("commit abc123");
    expect(modulo.indexOf('"a":')).toBeLessThan(modulo.indexOf('"b":'));
    expect(modulo).toContain("satisfies Record<string, DadosDoIcone>");
  });

  it("recusa nomes repetidos", () => {
    expect(() => gerarModulo([icone, icone], "abc")).toThrow(/repetidos: b/);
  });
});
