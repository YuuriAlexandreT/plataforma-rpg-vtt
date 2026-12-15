/*
 * Personagem e campanha: os tipos que a criação, a ficha, o inventário, as
 * magias e a mesa compartilham. Só formato de dados, sem regra nenhuma.
 *
 * Os tipos que carregam um ícone recebem o tipo do ícone como parâmetro: o
 * contrato não conhece o conjunto de ícones do pacote de interface.
 */

/** Os seis atributos, na ordem da ficha. */
export const ATRIBUTOS = [
  "forca",
  "destreza",
  "constituicao",
  "inteligencia",
  "sabedoria",
  "carisma",
] as const;
export type Atributo = (typeof ATRIBUTOS)[number];

/** Raças do SRD 5.2.1 no escopo do MVP. */
export const RACAS = [
  "anao",
  "elfo",
  "humano",
  "halfling",
  "draconato",
  "gnomo",
  "orc",
  "tiefling",
  "golias",
] as const;
export type IdDaRaca = (typeof RACAS)[number];

/** Classes do MVP. */
export const CLASSES = ["guerreiro", "ladino", "clerigo", "mago"] as const;
export type IdDaClasse = (typeof CLASSES)[number];

/** Antecedentes do SRD 5.2.1. */
export const ANTECEDENTES = ["acolito", "criminoso", "sabio", "soldado"] as const;
export type IdDoAntecedente = (typeof ANTECEDENTES)[number];

/** Equipamento inicial: o pacote da classe ou o ouro para comprar. */
export type EscolhaDeEquipamento = "pacote" | "ouro";

/** Papel de uma pessoa numa campanha. */
export type Papel = "mestre" | "jogador";

export interface Personagem<Icone extends string = string> {
  id: string;
  nome: string;
  /** Nome da raça para exibir. */
  raca: string;
  /** Nome da classe para exibir. */
  classe: string;
  nivel: number;
  vidaAtual: number;
  vidaMaxima: number;
  icone: Icone;
  idDaRaca: IdDaRaca;
  idDaClasse: IdDaClasse;
  idDoAntecedente: IdDoAntecedente;
  atributos: Record<Atributo, number>;
  /** Perícias escolhidas na classe; as do antecedente vêm dele. */
  pericias: readonly string[];
  equipamento: EscolhaDeEquipamento;
}

export interface Campanha<Icone extends string = string> {
  id: string;
  nome: string;
  papel: Papel;
  jogadores: number;
  /** Data e hora da próxima sessão, ou null se não houver uma marcada. */
  proximaSessao: Date | null;
  icone: Icone;
  personagens: Personagem<Icone>[];
}
