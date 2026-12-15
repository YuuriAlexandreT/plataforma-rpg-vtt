import type { Quadrado, Sala, Token } from "@vtt/protocol";

/* Regras da mesa: chão, distância, acerto e iniciativa. */

/** Cada quadrado da grade tem 1,5 m (5 pés). */
export const METROS_POR_QUADRADO = 1.5;

/** O quadrado está dentro de alguma sala (chão andável)? */
export function ehChao(quadrado: Quadrado, salas: readonly Sala[]): boolean {
  return salas.some(
    (sala) =>
      quadrado.x >= sala.x &&
      quadrado.x < sala.x + sala.largura &&
      quadrado.y >= sala.y &&
      quadrado.y < sala.y + sala.altura,
  );
}

/** Distância em quadrados: diagonal conta como um quadrado (regra padrão do SRD). */
export function distancia(a: Quadrado, b: Quadrado): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

/** Chance de acertar, de 5% a 95%: precisa de d20 + bônus ≥ CA. */
export function chanceDeAcerto(bonus: number, ca: number): number {
  const minimoNoDado = Math.min(Math.max(ca - bonus, 2), 20);
  return Math.round(((21 - minimoNoDado) / 20) * 100);
}

/**
 * Ordem de iniciativa, do maior para o menor; no empate, o grupo vem antes.
 * Tokens com id "extra-" (os do teste de desempenho) ficam de fora.
 */
export function ordemDeIniciativa(tokens: readonly Token[]): string[] {
  return tokens
    .filter((token) => !token.id.startsWith("extra-"))
    .sort((a, b) => b.iniciativa - a.iniciativa || (a.lado === "grupo" ? -1 : 1))
    .map((token) => token.id);
}
