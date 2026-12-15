import { beforeEach, describe, expect, it } from "vitest";
import { CARTAO_INICIAL, useConducao } from "./conducao.ts";

const estado = () => useConducao.getState();

describe("condução da sessão", () => {
  beforeEach(() => {
    estado().reiniciar();
  });

  it("começa nos portões, com a mesa no Palco e o registro vazio", () => {
    expect(estado().atual).toBe(CARTAO_INICIAL);
    expect(estado().palco).toBe("mesa");
    expect(estado().registro).toEqual([]);
  });

  it("seguir guarda o caminho e voltar desfaz o último passo", () => {
    estado().irPara("aldric", "Irmão Aldric");
    estado().irPara("guardioes", "Guardiões esqueletos");
    expect(estado().anteriores).toEqual(["portoes", "aldric"]);

    estado().voltar("Irmão Aldric");
    expect(estado().atual).toBe("aldric");
    expect(estado().anteriores).toEqual(["portoes"]);
    expect(estado().registro.map((item) => item.tipo)).toEqual(["seguiu", "seguiu", "voltou"]);
  });

  it("seguir para o cartão atual e voltar sem caminho não mudam nada", () => {
    estado().irPara(CARTAO_INICIAL, "Os portões selados");
    estado().voltar("nada");
    expect(estado().anteriores).toEqual([]);
    expect(estado().registro).toEqual([]);
  });

  it("revelar anota uma vez só; ler e mudar o Palco também vão ao registro", () => {
    estado().revelar("inscricao", "Inscrição na porta");
    estado().revelar("inscricao", "Inscrição na porta");
    estado().anotarLeitura("Os portões selados");
    estado().mudarPalco("pausa");
    estado().mudarPalco("pausa");
    expect(estado().revelados).toEqual(["inscricao"]);
    expect(estado().palco).toBe("pausa");
    expect(estado().registro).toEqual([
      { id: 1, tipo: "revelou", titulo: "Inscrição na porta" },
      { id: 2, tipo: "leu", titulo: "Os portões selados" },
      { id: 3, tipo: "palco", palco: "pausa" },
    ]);
  });
});
