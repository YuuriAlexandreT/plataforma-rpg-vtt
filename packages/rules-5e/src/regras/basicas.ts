/** Modificador de um valor de atributo, como +2 para 15. */
export function modificador(valor: number): number {
  return Math.floor((valor - 10) / 2);
}

/** Bônus de proficiência pelo nível do personagem: +2 no 1º, +6 no 17º. */
export function bonusDeProficiencia(nivel: number): number {
  return 2 + Math.floor((nivel - 1) / 4);
}

/** Média fixa de vida por nível depois do 1º: metade do dado + 1. */
export function mediaDoDado(dado: number): number {
  return dado / 2 + 1;
}

/** Nível limitado à faixa do MVP, de 1 a 20. */
export function nivelNaFaixa(nivel: number): number {
  return Math.min(Math.max(nivel, 1), 20);
}
