import { z } from "zod";

/*
 * Personagem e campanha: os tipos que a criação, a ficha, o inventário, as
 * magias e a mesa compartilham. Só formato de dados e os esquemas
 * que o validam, sem regra nenhuma.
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
export const PAPEIS = ["mestre", "jogador"] as const;
export type Papel = (typeof PAPEIS)[number];

/** Cores de significado do tema que um cartão de campanha pode usar. */
export const CORES_DE_CAMPANHA = ["vida", "magia", "cura", "ouro"] as const;
export type CorDaCampanha = (typeof CORES_DE_CAMPANHA)[number];

const nivel = z.number().int().min(1).max(20);
const valorDeAtributo = z.number().int().min(1).max(30);

export const esquemaDePersonagem = z.object({
  id: z.string().min(1),
  nome: z.string().min(1),
  /** Nome da raça para exibir. */
  raca: z.string(),
  /** Nome da classe para exibir. */
  classe: z.string(),
  nivel,
  vidaAtual: z.number().int().min(0),
  vidaMaxima: z.number().int().min(1),
  icone: z.string().min(1),
  idDaRaca: z.enum(RACAS),
  idDaClasse: z.enum(CLASSES),
  idDoAntecedente: z.enum(ANTECEDENTES),
  atributos: z.record(z.enum(ATRIBUTOS), valorDeAtributo),
  /** Perícias escolhidas na classe; as do antecedente vêm dele. */
  pericias: z.array(z.string()).readonly(),
  equipamento: z.enum(["pacote", "ouro"]),
});

export type Personagem<Icone extends string = string> = Omit<
  z.output<typeof esquemaDePersonagem>,
  "icone"
> & { icone: Icone };

export const esquemaDeCampanha = z.object({
  id: z.string().min(1),
  nome: z.string().min(1),
  papel: z.enum(PAPEIS),
  jogadores: z.number().int().min(0),
  /** Data e hora da próxima sessão, ou null se não houver uma marcada. No JSON, texto ISO. */
  proximaSessao: z.coerce.date().nullable(),
  icone: z.string().min(1),
  cor: z.enum(CORES_DE_CAMPANHA),
  personagens: z.array(esquemaDePersonagem),
});

export type Campanha<Icone extends string = string> = Omit<
  z.output<typeof esquemaDeCampanha>,
  "icone" | "personagens"
> & { icone: Icone; personagens: Personagem<Icone>[] };
