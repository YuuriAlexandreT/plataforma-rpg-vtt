import { describe, expect, it } from "vitest";
import { agruparIconesPorAutor, creditosDeFontes } from "./creditos.ts";
import { icones } from "./icones/gerados.ts";
import type { DadosDoIcone } from "./icones/tipos.ts";

describe("agruparIconesPorAutor", () => {
  it("credita todos os ícones, uma vez cada", () => {
    const creditos = agruparIconesPorAutor();
    const creditados = creditos.flatMap((credito) => credito.icones.map((icone) => icone.nome));
    expect(creditados.sort()).toEqual(Object.keys(icones).sort());
  });

  it("agrupa por autor e licença, em ordem alfabética", () => {
    const base = { caminhos: ["M0 0"], origem: "https://game-icons.net/1x1/a/b.html" };
    const lista: DadosDoIcone[] = [
      { ...base, nome: "a", autor: "Lorc", site: "http://lorc", licenca: "CC-BY-3.0" },
      { ...base, nome: "b", autor: "Delapouite", licenca: "CC-BY-3.0" },
      { ...base, nome: "c", autor: "Lorc", site: "http://lorc", licenca: "CC-BY-3.0" },
    ];
    const creditos = agruparIconesPorAutor(lista);
    expect(creditos.map((credito) => credito.autor)).toEqual(["Delapouite", "Lorc"]);
    expect(creditos[1]?.icones.map((icone) => icone.nome)).toEqual(["a", "c"]);
    expect(creditos[1]?.site).toBe("http://lorc");
    expect(creditos[0]).not.toHaveProperty("site");
  });
});

describe("creditosDeFontes", () => {
  it("traz o texto completo da OFL de cada fonte", () => {
    expect(creditosDeFontes.map((fonte) => fonte.nome)).toEqual(["Cinzel", "EB Garamond", "Inter"]);
    for (const fonte of creditosDeFontes) {
      expect(fonte.textoDaLicenca).toContain("SIL OPEN FONT LICENSE Version 1.1");
    }
  });
});
