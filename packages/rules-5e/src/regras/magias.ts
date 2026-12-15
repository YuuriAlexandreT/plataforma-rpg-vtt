import type { Atributo, ClasseConjuradora, IdDaClasse } from "@vtt/protocol";
import { nivelNaFaixa } from "./basicas.js";

export function ehConjurador(classe: IdDaClasse): classe is ClasseConjuradora {
  return classe === "clerigo" || classe === "mago";
}

/** Atributo de conjuração de cada classe. */
export const ATRIBUTO_DE_CONJURACAO: Record<ClasseConjuradora, Atributo> = {
  clerigo: "sabedoria",
  mago: "inteligencia",
};

/** Espaços de magia por círculo de um conjurador completo, do nível 1 ao 20 (SRD). */
const espacosPorNivel: readonly (readonly number[])[] = [
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Espaços de cada círculo: o índice 0 é o 1º círculo. */
export function espacosDeMagia(nivel: number): readonly number[] {
  return espacosPorNivel[nivelNaFaixa(nivel) - 1] ?? [];
}

/** Maior círculo de magia que o nível alcança. */
export function maiorCirculo(nivel: number): number {
  return espacosDeMagia(nivel).length;
}

/** Quantas magias preparadas cada classe pode ter, do nível 1 ao 20 (SRD 5.2.1). */
const preparadasPorNivel: Record<ClasseConjuradora, readonly number[]> = {
  clerigo: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  mago: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
};

export function limiteDePreparadas(classe: ClasseConjuradora, nivel: number): number {
  return preparadasPorNivel[classe][nivelNaFaixa(nivel) - 1] ?? 0;
}

/** Truques conhecidos: 3 até o nível 3, 4 até o 9, depois 5. */
export function quantosTruques(nivel: number): number {
  if (nivel >= 10) return 5;
  if (nivel >= 4) return 4;
  return 3;
}
