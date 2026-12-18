import { describe, expect, it } from "vitest";
import {
  criarGerador,
  danoMedio,
  lerExpressao,
  rolarD20,
  rolarDano,
  rolarExpressao,
  sorteioDeAleatorio,
  type Sorteio,
} from "./dados.js";

/** Sorteio que devolve a sequência dada, em ciclo. */
function sequencia(...valores: number[]): Sorteio {
  let i = 0;
  return () => valores[i++ % valores.length] ?? 1;
}

/** Qui-quadrado das contagens contra a distribuição esperada. */
function quiQuadrado(contagens: number[], esperadas: number[]): number {
  return contagens.reduce((soma, observado, i) => {
    const esperado = esperadas[i] ?? 0;
    return soma + (observado - esperado) ** 2 / esperado;
  }, 0);
}

/*
 * Valores críticos do qui-quadrado com significância de 0,1% (graus de
 * liberdade = lados - 1). Com a semente fixa o teste não oscila; trocar a
 * semente continua passando em 999 de cada 1000 sementes.
 */
const CRITICO: Record<number, number> = {
  3: 16.27,
  5: 20.52,
  7: 24.32,
  9: 27.88,
  11: 31.26,
  19: 43.82,
  99: 148.23,
};

const ROLAGENS = 100_000;

describe("expressões de dados", () => {
  it("lê quantidade, lados e modificador, com sinal", () => {
    expect(lerExpressao("2d6 + 3 cortante")).toEqual({ quantidade: 2, lados: 6, modificador: 3 });
    expect(lerExpressao("1d4-1")).toEqual({ quantidade: 1, lados: 4, modificador: -1 });
    expect(lerExpressao("1D20")).toEqual({ quantidade: 1, lados: 20, modificador: 0 });
    expect(lerExpressao("1")).toEqual({ quantidade: 0, lados: 0, modificador: 1 });
    expect(lerExpressao("veneno")).toBeUndefined();
  });

  it("calcula a média e rola com o sorteio injetado", () => {
    expect(danoMedio("1d8 + 3 cortante")).toBe(7.5);
    expect(danoMedio("2d6-1")).toBe(6);
    expect(danoMedio("nada")).toBeUndefined();
    expect(rolarExpressao("3d6 + 2", sequencia(1, 4, 6))).toEqual({
      total: 13,
      dados: [1, 4, 6],
      modificador: 2,
    });
    expect(rolarDano("1d4-1", sequencia(1))).toBe(0);
    expect(rolarDano("texto", sequencia(6))).toBe(0);
    expect(rolarExpressao("x", sequencia(1))).toBeUndefined();
  });

  it("d20 com vantagem e desvantagem", () => {
    expect(rolarD20(sequencia(7))).toEqual({ resultado: 7, dados: [7] });
    expect(rolarD20(sequencia(7, 15), "vantagem")).toEqual({ resultado: 15, dados: [7, 15] });
    expect(rolarD20(sequencia(7, 15), "desvantagem")).toEqual({ resultado: 7, dados: [7, 15] });
  });

  it("a mesma semente repete a sequência", () => {
    const a = criarGerador(42);
    const b = criarGerador(42);
    const c = criarGerador(43);
    const sequenciaA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(sequenciaA);
    expect(c()).not.toBe(sequenciaA[0]);
    expect(sequenciaA.every((x) => x >= 0 && x < 1)).toBe(true);
  });
});

describe("estatística de 100 mil rolagens", () => {
  it.each([4, 6, 8, 10, 12, 20, 100])("o d%i é uniforme", (lados) => {
    const sortear = sorteioDeAleatorio(criarGerador(20261216 + lados));
    const contagens = new Array<number>(lados).fill(0);
    // Um expect por rolagem deixava o teste lento demais com cobertura no CI: conta e confere no fim.
    let foraDaFaixa = 0;
    for (let i = 0; i < ROLAGENS; i++) {
      const valor = sortear(lados);
      if (!Number.isInteger(valor) || valor < 1 || valor > lados) foraDaFaixa++;
      else contagens[valor - 1] = (contagens[valor - 1] ?? 0) + 1;
    }
    expect(foraDaFaixa).toBe(0);
    const esperadas = new Array<number>(lados).fill(ROLAGENS / lados);
    expect(quiQuadrado(contagens, esperadas)).toBeLessThan(CRITICO[lados - 1] ?? 0);
  });

  it("a vantagem segue a distribuição do maior de dois d20", () => {
    const sortear = sorteioDeAleatorio(criarGerador(7));
    const contagens = new Array<number>(20).fill(0);
    for (let i = 0; i < ROLAGENS; i++) {
      const { resultado } = rolarD20(sortear, "vantagem");
      contagens[resultado - 1] = (contagens[resultado - 1] ?? 0) + 1;
    }
    // P(maior = k) = (2k - 1) / 400.
    const esperadas = contagens.map((_, i) => (ROLAGENS * (2 * (i + 1) - 1)) / 400);
    expect(quiQuadrado(contagens, esperadas)).toBeLessThan(CRITICO[19] ?? 0);
  });

  it("a soma de 2d6 tem média 7 e forma de triângulo", () => {
    const sortear = sorteioDeAleatorio(criarGerador(2));
    const contagens = new Array<number>(11).fill(0);
    let soma = 0;
    for (let i = 0; i < ROLAGENS; i++) {
      const total = rolarDano("2d6", sortear);
      soma += total;
      contagens[total - 2] = (contagens[total - 2] ?? 0) + 1;
    }
    expect(soma / ROLAGENS).toBeCloseTo(7, 1);
    const esperadas = contagens.map((_, i) => (ROLAGENS * (6 - Math.abs(i - 5))) / 36);
    // 10 graus de liberdade, 0,1%: 29,59.
    expect(quiQuadrado(contagens, esperadas)).toBeLessThan(29.59);
  });
});
