import type { Atributo, IdDaClasse, IdDaRaca, IdDoAntecedente } from "@vtt/protocol";

/* Tabelas do SRD 5.2.1 usadas pelos cálculos. */

/** Dado de vida de cada classe. */
export const DADO_DE_VIDA: Record<IdDaClasse, number> = {
  guerreiro: 10,
  ladino: 8,
  clerigo: 8,
  mago: 6,
};

/** Testes de resistência em que cada classe é proficiente. */
export const RESISTENCIAS_DA_CLASSE: Record<IdDaClasse, readonly Atributo[]> = {
  guerreiro: ["forca", "constituicao"],
  ladino: ["destreza", "inteligencia"],
  clerigo: ["sabedoria", "carisma"],
  mago: ["inteligencia", "sabedoria"],
};

/** Deslocamento em metros: 9 m (30 pés), e o golias anda 10,5 m (35 pés). */
export const DESLOCAMENTO_DA_RACA: Record<IdDaRaca, number> = {
  anao: 9,
  elfo: 9,
  humano: 9,
  halfling: 9,
  draconato: 9,
  gnomo: 9,
  orc: 9,
  tiefling: 9,
  golias: 10.5,
};

/** As 18 perícias do SRD e o atributo de cada uma. */
export const PERICIAS = [
  { nome: "Acrobacia", atributo: "destreza" },
  { nome: "Adestrar Animais", atributo: "sabedoria" },
  { nome: "Arcanismo", atributo: "inteligencia" },
  { nome: "Atletismo", atributo: "forca" },
  { nome: "Atuação", atributo: "carisma" },
  { nome: "Enganação", atributo: "carisma" },
  { nome: "Furtividade", atributo: "destreza" },
  { nome: "História", atributo: "inteligencia" },
  { nome: "Intimidação", atributo: "carisma" },
  { nome: "Intuição", atributo: "sabedoria" },
  { nome: "Investigação", atributo: "inteligencia" },
  { nome: "Medicina", atributo: "sabedoria" },
  { nome: "Natureza", atributo: "inteligencia" },
  { nome: "Percepção", atributo: "sabedoria" },
  { nome: "Persuasão", atributo: "carisma" },
  { nome: "Prestidigitação", atributo: "destreza" },
  { nome: "Religião", atributo: "inteligencia" },
  { nome: "Sobrevivência", atributo: "sabedoria" },
] as const satisfies readonly { nome: string; atributo: Atributo }[];

/** Perícias e talento de origem que cada antecedente dá. */
export const BENEFICIOS_DO_ANTECEDENTE: Record<
  IdDoAntecedente,
  { pericias: readonly string[]; talento: string }
> = {
  acolito: { pericias: ["Intuição", "Religião"], talento: "Iniciado em magia (clérigo)" },
  criminoso: { pericias: ["Furtividade", "Prestidigitação"], talento: "Alerta" },
  sabio: { pericias: ["Arcanismo", "História"], talento: "Iniciado em magia (mago)" },
  soldado: { pericias: ["Atletismo", "Intimidação"], talento: "Atacante selvagem" },
};
