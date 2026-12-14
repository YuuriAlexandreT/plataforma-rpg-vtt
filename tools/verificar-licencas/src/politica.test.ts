import { describe, expect, it } from "vitest";
import {
  ehPacoteDoProjeto,
  lerSaidaDoPnpm,
  licencaPermitida,
  motivoDaRecusa,
  verificar,
  type Politica,
} from "./politica.ts";

const politica: Politica = {
  permitidas: ["MIT", "ISC", "Apache-2.0", "BSD-3-Clause"],
  excecoes: { "pacote-analisado": "Registrado em docs/dependencias.md" },
};

describe("licencaPermitida", () => {
  it("aceita licenças da lista", () => {
    expect(licencaPermitida("MIT", politica.permitidas)).toBe(true);
  });

  it("aceita OR quando uma das opções é permitida", () => {
    expect(licencaPermitida("(GPL-3.0-only OR MIT)", politica.permitidas)).toBe(true);
  });

  it("exige todas as partes de um AND", () => {
    expect(licencaPermitida("MIT AND ISC", politica.permitidas)).toBe(true);
    expect(licencaPermitida("MIT AND GPL-2.0-only", politica.permitidas)).toBe(false);
  });

  it("recusa expressão vazia", () => {
    expect(licencaPermitida("  ", politica.permitidas)).toBe(false);
  });
});

describe("verificar", () => {
  it("falha quando uma dependência GPL entra no produto", () => {
    const violacoes = verificar(
      [
        { nome: "react", versoes: ["19.3.1"], licenca: "MIT" },
        { nome: "biblioteca-gpl", versoes: ["1.0.0"], licenca: "GPL-3.0-or-later" },
      ],
      politica,
    );
    expect(violacoes).toHaveLength(1);
    expect(violacoes[0]?.pacote.nome).toBe("biblioteca-gpl");
    expect(violacoes[0]?.motivo).toMatch(/copyleft/);
  });

  it("falha quando uma dependência AGPL de terceiros entra no produto", () => {
    const violacoes = verificar(
      [{ nome: "outro-vtt", versoes: ["2.0.0"], licenca: "AGPL-3.0-only" }],
      politica,
    );
    expect(violacoes.map((v) => v.pacote.nome)).toEqual(["outro-vtt"]);
  });

  it("falha quando a licença não é declarada", () => {
    const [violacao] = verificar(
      [{ nome: "sem-licenca", versoes: ["0.1.0"], licenca: "Unknown" }],
      politica,
    );
    expect(violacao?.motivo).toBe("licença não declarada");
  });

  it("ignora os pacotes do próprio projeto, que são AGPL por decisão", () => {
    expect(
      verificar([{ nome: "@vtt/ui", versoes: ["0.0.0"], licenca: "AGPL-3.0-or-later" }], politica),
    ).toEqual([]);
  });

  it("respeita exceções registradas", () => {
    expect(
      verificar(
        [{ nome: "pacote-analisado", versoes: ["1.0.0"], licenca: "LGPL-3.0-only" }],
        politica,
      ),
    ).toEqual([]);
  });
});

describe("motivoDaRecusa", () => {
  it("explica licenças que só não estão na lista", () => {
    expect(motivoDaRecusa("WTFPL")).toBe("licença WTFPL não está na lista permitida");
  });

  it("trata vazio e UNLICENSED como não declaradas", () => {
    expect(motivoDaRecusa("")).toBe("licença não declarada");
    expect(motivoDaRecusa("UNLICENSED")).toBe("licença não declarada");
  });
});

describe("ehPacoteDoProjeto", () => {
  it("reconhece o escopo @vtt e a raiz", () => {
    expect(ehPacoteDoProjeto("@vtt/rules-5e")).toBe(true);
    expect(ehPacoteDoProjeto("plataforma-rpg-vtt")).toBe(true);
    expect(ehPacoteDoProjeto("@vttx/outro")).toBe(false);
  });
});

describe("lerSaidaDoPnpm", () => {
  it("converte o JSON agrupado por licença", () => {
    const saida = JSON.stringify({
      MIT: [{ name: "zod", versions: ["4.6.7"], license: "MIT" }],
      "GPL-3.0": [{ name: "x", versions: ["1.0.0", "1.1.0"] }],
    });
    expect(lerSaidaDoPnpm(saida)).toEqual([
      { nome: "zod", versoes: ["4.6.7"], licenca: "MIT" },
      { nome: "x", versoes: ["1.0.0", "1.1.0"], licenca: "GPL-3.0" },
    ]);
  });

  it("devolve lista vazia quando o pnpm diz que não há pacotes", () => {
    expect(lerSaidaDoPnpm("No licenses in packages found")).toEqual([]);
  });
});
