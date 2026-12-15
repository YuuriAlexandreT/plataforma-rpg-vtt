import type { CriaturaDaBiblioteca, TipoDeCriatura } from "@vtt/protocol";

/*
 * Criaturas da AMOSTRA do protótipo, do SRD 5.2.1 (CC-BY-4.0): a biblioteca do
 * painel do Mestre e as fichas que o editor de cena põe no mapa.
 */

export const BIBLIOTECA_DE_CRIATURAS = [
  {
    id: "goblin",
    nome: "Goblin",
    icone: "goblin",
    nd: "1/4",
    xp: 50,
    tipo: "Fada",
    noEditor: "goblin",
  },
  { id: "lobo", nome: "Lobo", icone: "lobo", nd: "1/4", xp: 50, tipo: "Fera", noEditor: "lobo" },
  {
    id: "esqueleto",
    nome: "Esqueleto",
    icone: "esqueleto",
    nd: "1/4",
    xp: 50,
    tipo: "Morto-vivo",
    noEditor: "esqueleto",
  },
  {
    id: "chefe-goblin",
    nome: "Chefe goblin",
    icone: "goblin",
    nd: "1",
    xp: 200,
    tipo: "Fada",
    noEditor: "goblin",
  },
  {
    id: "aranha-gigante",
    nome: "Aranha gigante",
    icone: "aranha",
    nd: "1",
    xp: 200,
    tipo: "Fera",
    noEditor: "aranha",
  },
  {
    id: "lobo-atroz",
    nome: "Lobo atroz",
    icone: "lobo",
    nd: "1",
    xp: 200,
    tipo: "Fera",
    noEditor: "lobo",
  },
  {
    id: "guerreiro-esqueleto",
    nome: "Guardião esqueleto",
    icone: "esqueleto",
    nd: "2",
    xp: 450,
    tipo: "Morto-vivo",
    noEditor: "esqueleto",
  },
] as const satisfies readonly CriaturaDaBiblioteca[];

/** Criaturas de exemplo que a ferramenta Criaturas põe no mapa. */
export const FICHAS_DO_EDITOR = {
  goblin: { nome: "Goblin", icone: "goblin", vidaMaxima: 7, ca: 15 },
  lobo: { nome: "Lobo", icone: "lobo", vidaMaxima: 11, ca: 12 },
  esqueleto: { nome: "Esqueleto", icone: "esqueleto", vidaMaxima: 13, ca: 13 },
  aranha: { nome: "Aranha gigante", icone: "aranha", vidaMaxima: 26, ca: 14 },
} as const satisfies Record<
  TipoDeCriatura,
  { nome: string; icone: string; vidaMaxima: number; ca: number }
>;
