import { z } from "zod";
import { RARIDADES } from "./dominio/itens.js";
import { ANTECEDENTES, ATRIBUTOS, CLASSES, RACAS } from "./dominio/personagem.js";

/*
 * Conteúdo do SRD 5.2.1 importado (M3): raças, classes, subclasses,
 * características, antecedentes, magias, equipamento, itens mágicos e
 * criaturas. Os textos já vêm em português; distâncias em metros e pesos em
 * quilos. Raças, classes e antecedentes usam os identificadores do MVP; o
 * resto usa o identificador do SRD (como "acid-arrow"), guardado também em
 * `idDoSrd` em todos.
 */

const id = z.string().min(1);
const texto = z.string().min(1);
const atributo = z.enum(ATRIBUTOS);
/** Notação de dados, como 1d8 ou 2d6 + 3, ou um valor fixo, como o 1 da zarabatana. */
const dados = z.string().regex(/^(\d+d\d+( ?[+-] ?\d+)?|\d+)$/);
/** Distância em metros (múltiplos de 1,5 no SRD). */
const metros = z.number().min(0);

export const TIPOS_DE_CONTEUDO = [
  "racas",
  "classes",
  "subclasses",
  "caracteristicas",
  "antecedentes",
  "magias",
  "equipamentos",
  "itensMagicos",
  "criaturas",
] as const;
export type TipoDeConteudo = (typeof TIPOS_DE_CONTEUDO)[number];

export const ESCOLAS_DE_MAGIA = [
  "abjuracao",
  "adivinhacao",
  "conjuracao",
  "encantamento",
  "evocacao",
  "ilusao",
  "necromancia",
  "transmutacao",
] as const;

export const TAMANHOS = ["miudo", "pequeno", "medio", "grande", "enorme", "imenso"] as const;

export const MOEDAS = ["pc", "pp", "pe", "po", "pl"] as const;

const base = { id, idDoSrd: id, nome: texto };

export const esquemaDeTraco = z.object({ nome: texto, descricao: texto });

export const esquemaDeRacaDoSrd = z.object({
  ...base,
  id: z.enum(RACAS),
  tipo: texto,
  tamanhos: z.array(z.enum(TAMANHOS)).min(1),
  deslocamento: metros,
  tracos: z.array(esquemaDeTraco),
  /** Linhagens, como os ancestrais dracônicos. */
  linhagens: z.array(z.object({ idDoSrd: id, nome: texto })),
});

export const esquemaDeClasseDoSrd = z.object({
  ...base,
  id: z.enum(CLASSES),
  dadoDeVida: z.union([z.literal(6), z.literal(8), z.literal(10), z.literal(12)]),
  atributoPrincipal: z.array(atributo).min(1),
  salvaguardas: z.tuple([atributo, atributo]),
  proficiencias: z.array(texto),
  pericias: z.object({ escolha: z.number().int().min(1), opcoes: z.array(texto).min(1) }),
  /** Atributo de conjuração, para quem conjura. */
  conjuracao: atributo.nullable(),
  subclasses: z.array(id),
  /** Características por nível (identificadores), do 1 ao 20. */
  niveis: z
    .array(z.object({ nivel: z.number().int().min(1).max(20), caracteristicas: z.array(id) }))
    .length(20),
});

export const esquemaDeSubclasseDoSrd = z.object({
  ...base,
  classe: z.enum(CLASSES),
  resumo: z.string(),
  descricao: z.string(),
  caracteristicas: z.array(id),
});

export const esquemaDeCaracteristicaDoSrd = z.object({
  ...base,
  classe: z.enum(CLASSES),
  subclasse: id.nullable(),
  nivel: z.number().int().min(1).max(20),
  descricao: texto,
});

export const esquemaDeAntecedenteDoSrd = z.object({
  ...base,
  id: z.enum(ANTECEDENTES),
  atributos: z.tuple([atributo, atributo, atributo]),
  talento: texto,
  pericias: z.array(texto).length(2),
  ferramenta: z.string().nullable(),
  /** Texto do equipamento inicial, como no livro. */
  equipamento: z.string(),
});

export const esquemaDeMagiaDoSrd = z.object({
  ...base,
  /** 0 é truque. */
  circulo: z.number().int().min(0).max(9),
  escola: z.enum(ESCOLAS_DE_MAGIA),
  tempo: texto,
  alcance: texto,
  componentes: z.array(z.enum(["V", "S", "M"])).min(1),
  material: z.string().nullable(),
  duracao: texto,
  concentracao: z.boolean(),
  ritual: z.boolean(),
  classes: z.array(z.enum(CLASSES)).min(1),
  descricao: texto,
  emCirculosMaiores: z.string().nullable(),
});

export const esquemaDeCusto = z.object({
  quantidade: z.number().min(0),
  moeda: z.enum(MOEDAS),
});

export const esquemaDeEquipamentoDoSrd = z.object({
  ...base,
  categorias: z.array(texto).min(1),
  custo: esquemaDeCusto.nullable(),
  /** Quilos por unidade. */
  peso: z.number().min(0).nullable(),
  descricao: z.string(),
  arma: z
    .object({
      dano: dados.nullable(),
      tipoDeDano: z.string().nullable(),
      danoComDuasMaos: dados.nullable(),
      propriedades: z.array(texto),
      maestria: z.string().nullable(),
      /** Alcance normal e máximo em metros, para armas de distância ou arremesso. */
      alcance: z.tuple([metros, metros]).nullable(),
    })
    .nullable(),
  armadura: z
    .object({
      ca: z.number().int().min(0),
      somaDestreza: z.boolean(),
      /** Limite da Destreza na CA; null é sem limite. */
      destrezaMaxima: z.number().int().min(0).nullable(),
      forcaMinima: z.number().int().min(0),
      desvantagemEmFurtividade: z.boolean(),
    })
    .nullable(),
});

export const esquemaDeItemMagicoDoSrd = z.object({
  ...base,
  categoria: texto,
  raridade: z.enum(RARIDADES).nullable(),
  /** Raridade em texto quando varia, como "Raridade varia". */
  raridadeEmTexto: texto,
  sintonizacao: z.boolean(),
  descricao: texto,
});

export const esquemaDeAcaoDeCriatura = z.object({ nome: texto, descricao: z.string() });

export const esquemaDeCriaturaDoSrd = z.object({
  ...base,
  tamanho: texto,
  tipo: texto,
  alinhamento: z.string(),
  ca: z.number().int().min(0),
  pv: z.number().int().min(1),
  dadosDeVida: z.string(),
  deslocamento: z.record(z.string(), texto),
  atributos: z.record(atributo, z.number().int().min(1).max(30)),
  /** Nível de desafio: 0, 1/8, 1/4, 1/2 ou inteiro. */
  nd: z.number().min(0),
  xp: z.number().int().min(0),
  sentidos: z.string(),
  idiomas: z.string(),
  habilidades: z.array(esquemaDeAcaoDeCriatura),
  acoes: z.array(esquemaDeAcaoDeCriatura),
  acoesBonus: z.array(esquemaDeAcaoDeCriatura),
  reacoes: z.array(esquemaDeAcaoDeCriatura),
  acoesLendarias: z.array(esquemaDeAcaoDeCriatura),
});

/** O esquema de cada tipo de conteúdo. */
export const ESQUEMAS_DE_CONTEUDO = {
  racas: esquemaDeRacaDoSrd,
  classes: esquemaDeClasseDoSrd,
  subclasses: esquemaDeSubclasseDoSrd,
  caracteristicas: esquemaDeCaracteristicaDoSrd,
  antecedentes: esquemaDeAntecedenteDoSrd,
  magias: esquemaDeMagiaDoSrd,
  equipamentos: esquemaDeEquipamentoDoSrd,
  itensMagicos: esquemaDeItemMagicoDoSrd,
  criaturas: esquemaDeCriaturaDoSrd,
} as const satisfies Record<TipoDeConteudo, z.ZodType>;

/** Um registro do tipo de conteúdo dado. */
export type RegistroDe<T extends TipoDeConteudo> = z.output<(typeof ESQUEMAS_DE_CONTEUDO)[T]>;

export type RacaDoSrd = RegistroDe<"racas">;
export type ClasseDoSrd = RegistroDe<"classes">;
export type SubclasseDoSrd = RegistroDe<"subclasses">;
export type CaracteristicaDoSrd = RegistroDe<"caracteristicas">;
export type AntecedenteDoSrd = RegistroDe<"antecedentes">;
export type MagiaDoSrd = RegistroDe<"magias">;
export type EquipamentoDoSrd = RegistroDe<"equipamentos">;
export type ItemMagicoDoSrd = RegistroDe<"itensMagicos">;
export type CriaturaDoSrd = RegistroDe<"criaturas">;

/**
 * Atribuição exigida pela licença CC-BY-4.0 do SRD 5.2.1, no texto oficial da
 * Wizards of the Coast (em inglês, como o original pede).
 */
export const ATRIBUICAO_DO_SRD =
  'This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.';
