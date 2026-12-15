import type { TipoDeCriatura } from "./editor.js";

/* Ferramentas do Mestre: biblioteca de criaturas, encontros e roteiro.
 * Só formato de dados. */

export interface CriaturaDaBiblioteca<Icone extends string = string> {
  id: string;
  nome: string;
  icone: Icone;
  /** Nível de desafio como no SRD: "1/4", "1", "2"... */
  nd: string;
  xp: number;
  tipo: string;
  /** Criatura que o editor de cena sabe pôr no mapa. */
  noEditor: TipoDeCriatura;
}

/** Orçamento de XP de um encontro, por dificuldade. */
export interface Orcamento {
  baixa: number;
  moderada: number;
  alta: number;
}

export type Dificuldade = "vazio" | "baixa" | "moderada" | "alta" | "acimaDoOrcamento";

export interface Encontro {
  id: string;
  nome: string;
  /** Criaturas do encontro: id da biblioteca e quantidade. */
  criaturas: Record<string, number>;
}

export const TIPOS_DE_CARTAO = ["local", "cena", "npc", "pista", "encontro"] as const;
export type TipoDeCartao = (typeof TIPOS_DE_CARTAO)[number];

/** Um cartão do roteiro do Mestre. */
export interface Cartao {
  id: string;
  tipo: TipoDeCartao;
  titulo: string;
  /** Uma linha que aparece no próprio cartão. */
  resumo: string;
  /** Texto para o Mestre ler em voz alta. */
  lerEmVozAlta: string;
  /** Notas que só o Mestre vê. */
  notas: string;
  /** Posição no quadro, em pixels, do canto de cima à esquerda. */
  x: number;
  y: number;
}

/** Seta do roteiro, de um cartão a outro. */
export interface Ligacao {
  de: string;
  para: string;
}
