import { ANTECEDENTES, ATRIBUTOS, CLASSES, RACAS } from "@vtt/protocol";
import { describe, expect, it } from "vitest";
import { antecedentes, atributos, classes, racas } from "./criacao.ts";

describe("opções da criação", () => {
  it("cobrem exatamente as listas do contrato, na mesma ordem", () => {
    expect(racas.map((raca) => raca.id)).toEqual(RACAS);
    expect(classes.map((classe) => classe.id)).toEqual(CLASSES);
    expect(antecedentes.map((antecedente) => antecedente.id)).toEqual(ANTECEDENTES);
    expect(atributos.map((atributo) => atributo.id)).toEqual(ATRIBUTOS);
  });
});
