/* Mesa de jogo: grade, salas, tokens e recursos do turno. Só formato de dados. */

/** Um quadrado da grade (1,5 m), contado a partir de 0. */
export interface Quadrado {
  x: number;
  y: number;
}

/** Retângulo de chão andável, em quadrados. */
export interface Sala {
  x: number;
  y: number;
  largura: number;
  altura: number;
}

export type Lado = "grupo" | "inimigo";

export interface Token<Icone extends string = string> {
  id: string;
  nome: string;
  icone: Icone;
  lado: Lado;
  posicao: Quadrado;
  vida: number;
  vidaMaxima: number;
  ca: number;
  /** Bônus de ataque e dano da arma principal. */
  ataque: { arma: string; bonus: number; dano: string; alcance: number };
  /** Deslocamento em quadrados por turno. */
  deslocamento: number;
  iniciativa: number;
  personagemId?: string;
  /** Escondido dos jogadores; só o Mestre vê (meio transparente). */
  oculto?: boolean;
}

export interface Cena<Icone extends string = string> {
  nome: string;
  largura: number;
  altura: number;
  salas: Sala[];
  tokens: Token<Icone>[];
}

/** O que resta ao personagem no turno. */
export interface Recursos {
  acao: boolean;
  bonus: boolean;
  reacao: boolean;
  /** Quadrados de movimento que ainda restam. */
  movimento: number;
}
