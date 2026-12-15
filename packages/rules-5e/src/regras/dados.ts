/* Expressões de dados, como "2d6 + 2" ou "1d8 cortante". */

const expressao = /^(\d+)d(\d+)(?:\s*\+\s*(\d+))?/;

/** Média de uma expressão de dano como "2d6 cortante" ou "1d8 + 3 cortante". */
export function danoMedio(dano: string): number | undefined {
  const partes = expressao.exec(dano);
  if (partes === null) return undefined;
  const [, quantos, lados, bonus] = partes;
  return (Number(quantos) * (Number(lados) + 1)) / 2 + Number(bonus ?? 0);
}

/**
 * Rola uma expressão como "2d6 + 2". O sorteio é sempre injetado: no servidor
 * vem do gerador auditável, nos testes de uma sequência fixa.
 */
export function rolarDano(dano: string, sortear: (lados: number) => number): number {
  const partes = expressao.exec(dano);
  if (partes === null) return 0;
  const [, quantos, lados, bonus] = partes;
  let total = Number(bonus ?? 0);
  for (let i = 0; i < Number(quantos); i++) total += sortear(Number(lados));
  return total;
}
