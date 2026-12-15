import { describe, expect, it } from "vitest";
import {
  ANTECEDENTES,
  ATRIBUTOS,
  CLASSES,
  CRIATURAS_DO_EDITOR,
  ESPACOS,
  RACAS,
  RARIDADES,
  modulo,
  versaoDoProtocolo,
} from "./index.js";

describe("@vtt/protocol", () => {
  it("se identifica", () => {
    expect(modulo.nome).toBe("@vtt/protocol");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("demonstrativo");
  });

  it("tem uma versão no formato maior.menor.correção", () => {
    expect(versaoDoProtocolo).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("lista o escopo do MVP", () => {
    expect(ATRIBUTOS).toHaveLength(6);
    expect(CLASSES).toEqual(["guerreiro", "ladino", "clerigo", "mago"]);
    expect(RACAS).toHaveLength(9);
    expect(ANTECEDENTES).toHaveLength(4);
  });

  it("não repete nenhum identificador", () => {
    for (const lista of [
      ATRIBUTOS,
      RACAS,
      CLASSES,
      ANTECEDENTES,
      RARIDADES,
      ESPACOS,
      CRIATURAS_DO_EDITOR,
    ]) {
      expect(new Set(lista).size).toBe(lista.length);
    }
  });
});
