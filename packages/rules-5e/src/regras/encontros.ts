import type { Dificuldade, Encontro, Orcamento } from "@vtt/protocol";
import { nivelNaFaixa } from "./basicas.js";

/** Orçamento de XP por personagem, por nível: baixa, moderada e alta (SRD 5.2.1). */
const orcamentoPorNivel: readonly (readonly [number, number, number])[] = [
  [50, 75, 100],
  [100, 150, 200],
  [150, 225, 400],
  [250, 375, 500],
  [500, 750, 1100],
  [600, 1000, 1400],
  [750, 1300, 1700],
  [1000, 1700, 2100],
  [1300, 2000, 2600],
  [1600, 2300, 3100],
  [1900, 2900, 4100],
  [2200, 3700, 4700],
  [2600, 4200, 5400],
  [2900, 4900, 6200],
  [3300, 5400, 7800],
  [3800, 6100, 9800],
  [4500, 7200, 11700],
  [5000, 8700, 14200],
  [5500, 10700, 17200],
  [6400, 13200, 22000],
];

/** Soma o orçamento de cada personagem do grupo. */
export function orcamentoDoGrupo(niveis: readonly number[]): Orcamento {
  return niveis.reduce<Orcamento>(
    (total, nivel) => {
      const linha = orcamentoPorNivel[nivelNaFaixa(nivel) - 1] ?? [0, 0, 0];
      return {
        baixa: total.baixa + linha[0],
        moderada: total.moderada + linha[1],
        alta: total.alta + linha[2],
      };
    },
    { baixa: 0, moderada: 0, alta: 0 },
  );
}

/**
 * O encontro cabe na menor faixa cujo orçamento comporta o XP dele, como no
 * SRD: o Mestre escolhe a dificuldade e gasta o orçamento com criaturas.
 */
export function dificuldade(xp: number, orcamento: Orcamento): Dificuldade {
  if (xp <= 0) return "vazio";
  if (xp <= orcamento.baixa) return "baixa";
  if (xp <= orcamento.moderada) return "moderada";
  if (xp <= orcamento.alta) return "alta";
  return "acimaDoOrcamento";
}

/** XP total do encontro; `xpDe` diz o XP de cada criatura pelo id (desconhecida vale 0). */
export function xpDoEncontro(encontro: Encontro, xpDe: (id: string) => number | undefined): number {
  return Object.entries(encontro.criaturas).reduce(
    (total, [id, quantidade]) => total + (xpDe(id) ?? 0) * quantidade,
    0,
  );
}
