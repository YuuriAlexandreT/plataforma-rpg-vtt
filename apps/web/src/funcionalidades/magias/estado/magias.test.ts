import { describe, expect, it } from "vitest";
import { useCampanhasDemo, type PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import {
  ataqueDeMagia,
  cdDeMagia,
  espacosDeMagia,
  limiteDePreparadas,
  livroInicial,
  magias,
  quantosTruques,
  useMagias,
} from "./magias.ts";

function personagem(id: string): PersonagemDemo {
  const encontrado = useCampanhasDemo
    .getState()
    .campanhas.flatMap((campanha) => campanha.personagens)
    .find((item) => item.id === id);
  if (encontrado === undefined) throw new Error(`sem o personagem ${id}`);
  return encontrado;
}

const lira = personagem("lira");
const seren = personagem("seren");
const thorin = personagem("thorin");

describe("tabelas do SRD", () => {
  it("espaços de magia de um conjurador completo", () => {
    expect(espacosDeMagia(1)).toEqual([2]);
    expect(espacosDeMagia(3)).toEqual([4, 2]);
    expect(espacosDeMagia(5)).toEqual([4, 3, 2]);
    expect(espacosDeMagia(20)).toEqual([4, 3, 3, 3, 3, 2, 2, 1, 1]);
  });

  it("magias preparadas e truques por nível", () => {
    expect(limiteDePreparadas("mago", 1)).toBe(4);
    expect(limiteDePreparadas("clerigo", 5)).toBe(9);
    expect(limiteDePreparadas("mago", 20)).toBe(25);
    expect(limiteDePreparadas("clerigo", 20)).toBe(22);
    expect([1, 4, 10].map(quantosTruques)).toEqual([3, 4, 5]);
  });

  it("toda magia de exemplo tem id único e círculo de 0 a 3", () => {
    const ids = magias.map((magia) => magia.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(magias.every((magia) => magia.circulo >= 0 && magia.circulo <= 3)).toBe(true);
  });
});

describe("CD e ataque com magia", () => {
  it("Seren: 8 + proficiência 3 + Sabedoria 3 = 14, ataque +6", () => {
    expect(cdDeMagia(seren, "clerigo").total).toBe(14);
    expect(ataqueDeMagia(seren, "clerigo").total).toBe(6);
  });

  it("Lira: 8 + 2 + Inteligência 2 = 12, ataque +4", () => {
    expect(cdDeMagia(lira, "mago").total).toBe(12);
    expect(ataqueDeMagia(lira, "mago").partes.map((parte) => parte.valor)).toEqual([2, 2]);
  });
});

describe("livro inicial", () => {
  it("o guerreiro não tem livro", () => {
    expect(livroInicial(thorin)).toBeNull();
  });

  it("o mago prepara do grimório e só até o círculo que alcança", () => {
    const livro = livroInicial(lira);
    expect(livro?.truques).toHaveLength(3);
    expect(livro?.disponiveis).toHaveLength(6);
    expect(livro?.gastos).toEqual([0]);
  });

  it("a clériga prepara de toda a lista da classe até o 3º círculo", () => {
    const livro = livroInicial(seren);
    expect(livro?.truques).toHaveLength(4);
    expect(livro?.disponiveis).toContain("revivificar");
    expect(livro?.disponiveis).not.toContain("bola-de-fogo");
    expect(livro?.gastos).toEqual([0, 0, 0]);
  });
});

describe("preparar e gastar espaços", () => {
  it("prepara até o limite e depois recusa", () => {
    const { alternarPreparada } = useMagias.getState();
    expect(alternarPreparada(seren, "revivificar")).toBe(true);
    expect(alternarPreparada(seren, "comando")).toBe(false);
    expect(alternarPreparada(seren, "bencao")).toBe(true);
    expect(alternarPreparada(seren, "comando")).toBe(true);
    expect(useMagias.getState().porPersonagem["seren"]?.preparadas).toHaveLength(9);
  });

  it("o mago não prepara o que não está no grimório", () => {
    expect(useMagias.getState().alternarPreparada(lira, "bola-de-fogo")).toBe(false);
  });

  it("gasta e devolve espaços, sem passar dos limites, e o descanso longo restaura", () => {
    const { definirGastos, descansoLongo } = useMagias.getState();
    definirGastos(seren, 3, 5);
    expect(useMagias.getState().porPersonagem["seren"]?.gastos).toEqual([0, 0, 2]);
    definirGastos(seren, 1, -1);
    expect(useMagias.getState().porPersonagem["seren"]?.gastos).toEqual([0, 0, 2]);
    descansoLongo(seren);
    expect(useMagias.getState().porPersonagem["seren"]?.gastos).toEqual([0, 0, 0]);
  });
});
