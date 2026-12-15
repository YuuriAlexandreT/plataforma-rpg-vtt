import { ANTECEDENTES, ATRIBUTOS, CLASSES, CRIATURAS_DO_EDITOR, RACAS } from "@vtt/protocol";
import { describe, expect, it } from "vitest";
import {
  BIBLIOTECA_DE_CRIATURAS,
  CATALOGO_DE_ITENS,
  EQUIPAMENTO_DA_CLASSE,
  FICHAS_DO_EDITOR,
  MAGIAS_DA_AMOSTRA,
  modulo,
  NOMES_DOS_ATRIBUTOS,
  OPCOES_DE_ANTECEDENTE,
  OPCOES_DE_CLASSE,
  OPCOES_DE_RACA,
  PERICIAS_DA_CLASSE,
  SUGESTAO_DE_ATRIBUTOS,
} from "./index.js";

const ids = (lista: readonly { id: string }[]) => lista.map((opcao) => opcao.id);

describe("@vtt/content-srd", () => {
  it("se identifica e serve uma amostra de demonstração", () => {
    expect(modulo.nome).toBe("@vtt/content-srd");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("demonstrativo");
  });
});

describe("amostra da criação de personagem", () => {
  it("cobre as mesmas raças, classes, antecedentes e atributos do contrato", () => {
    expect(ids(OPCOES_DE_RACA)).toEqual([...RACAS]);
    expect(ids(OPCOES_DE_CLASSE)).toEqual([...CLASSES]);
    expect(ids(OPCOES_DE_ANTECEDENTE)).toEqual([...ANTECEDENTES]);
    expect(ids(NOMES_DOS_ATRIBUTOS)).toEqual([...ATRIBUTOS]);
  });

  it("dá a toda classe sugestão de atributos, perícias e equipamento", () => {
    for (const classe of CLASSES) {
      expect(Object.keys(SUGESTAO_DE_ATRIBUTOS[classe]).sort()).toEqual([...ATRIBUTOS].sort());
      const pericias = PERICIAS_DA_CLASSE[classe];
      expect(pericias.opcoes.length).toBeGreaterThanOrEqual(pericias.quantidade);
      expect(Object.keys(EQUIPAMENTO_DA_CLASSE[classe]).length).toBeGreaterThan(0);
    }
  });

  it("descreve cada opção com resumo e traços", () => {
    for (const opcao of [...OPCOES_DE_RACA, ...OPCOES_DE_CLASSE, ...OPCOES_DE_ANTECEDENTE]) {
      expect(opcao.resumo.length).toBeGreaterThan(0);
      expect(opcao.tracos.length).toBeGreaterThan(0);
    }
  });
});

describe("amostra de magias, itens e criaturas", () => {
  it("não repete ids de magia e só usa círculos de 0 a 9", () => {
    expect(new Set(ids(MAGIAS_DA_AMOSTRA)).size).toBe(MAGIAS_DA_AMOSTRA.length);
    for (const magia of MAGIAS_DA_AMOSTRA) {
      expect(magia.circulo).toBeGreaterThanOrEqual(0);
      expect(magia.circulo).toBeLessThanOrEqual(9);
      expect(magia.classes.length).toBeGreaterThan(0);
    }
  });

  it("dá nome e peso a todo item do catálogo", () => {
    for (const item of Object.values(CATALOGO_DE_ITENS)) {
      expect(item.nome.length).toBeGreaterThan(0);
      expect(item.peso).toBeGreaterThanOrEqual(0);
    }
  });

  it("liga cada criatura da biblioteca a uma ficha do editor", () => {
    expect(Object.keys(FICHAS_DO_EDITOR).sort()).toEqual([...CRIATURAS_DO_EDITOR].sort());
    for (const criatura of BIBLIOTECA_DE_CRIATURAS) {
      expect(FICHAS_DO_EDITOR[criatura.noEditor].nome.length).toBeGreaterThan(0);
    }
  });
});
