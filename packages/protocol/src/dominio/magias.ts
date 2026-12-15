import type { IdDaClasse } from "./personagem.js";

/* Magias e livro de magias. Só formato de dados. */

export type Escola =
  | "abjuracao"
  | "adivinhacao"
  | "conjuracao"
  | "encantamento"
  | "evocacao"
  | "ilusao"
  | "necromancia"
  | "transmutacao";

/** Classes do MVP que conjuram magias. */
export type ClasseConjuradora = Extract<IdDaClasse, "clerigo" | "mago">;

export interface Magia {
  id: string;
  nome: string;
  /** 0 é truque. */
  circulo: number;
  escola: Escola;
  tempo: string;
  alcance: string;
  duracao: string;
  concentracao?: true;
  ritual?: true;
  descricao: string;
  classes: readonly ClasseConjuradora[];
}

export interface LivroDeMagias {
  /** Truques que o personagem conhece. */
  truques: readonly string[];
  /** Magias que pode preparar: o grimório do mago, ou a lista toda do clérigo. */
  disponiveis: readonly string[];
  preparadas: readonly string[];
  /** Espaços gastos por círculo (índice 0 é o 1º círculo). */
  gastos: readonly number[];
}
