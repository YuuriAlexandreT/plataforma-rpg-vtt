import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import { montarCena, type CenaDemo, type TokenDemo } from "./mesa.ts";

/*
 * Mesa do Mestre de DEMONSTRAÇÃO: o grupo da "Cripta do Rei Esquecido"
 * (os mesmos três do painel do Mestre) contra mortos-vivos, alguns escondidos.
 */

export const personagensDaCripta: PersonagemDemo[] = [
  {
    id: "bram",
    nome: "Bram Pedra-Funda",
    raca: "Anão",
    classe: "Guerreiro",
    nivel: 3,
    vidaAtual: 31,
    vidaMaxima: 31,
    icone: "guerreiro",
    idDaRaca: "anao",
    idDaClasse: "guerreiro",
    idDoAntecedente: "soldado",
    atributos: {
      forca: 16,
      destreza: 12,
      constituicao: 15,
      inteligencia: 8,
      sabedoria: 13,
      carisma: 10,
    },
    pericias: ["Atletismo", "Intimidação"],
    equipamento: "pacote",
  },
  {
    id: "nyx",
    nome: "Nyx",
    raca: "Halfling",
    classe: "Ladina",
    nivel: 3,
    vidaAtual: 21,
    vidaMaxima: 21,
    icone: "ladino",
    idDaRaca: "halfling",
    idDaClasse: "ladino",
    idDoAntecedente: "criminoso",
    atributos: {
      forca: 8,
      destreza: 14,
      constituicao: 14,
      inteligencia: 12,
      sabedoria: 13,
      carisma: 10,
    },
    pericias: ["Acrobacia", "Furtividade", "Percepção", "Enganação"],
    equipamento: "pacote",
  },
  {
    id: "tomas",
    nome: "Irmão Tomas",
    raca: "Humano",
    classe: "Clérigo",
    nivel: 3,
    vidaAtual: 24,
    vidaMaxima: 24,
    icone: "clerigo",
    idDaRaca: "humano",
    idDaClasse: "clerigo",
    idDoAntecedente: "acolito",
    atributos: {
      forca: 14,
      destreza: 10,
      constituicao: 14,
      inteligencia: 10,
      sabedoria: 16,
      carisma: 12,
    },
    pericias: ["Medicina", "Religião"],
    equipamento: "pacote",
  },
];

function esqueleto(id: string, nome: string, x: number, y: number, iniciativa: number) {
  return {
    id,
    nome,
    icone: "esqueleto",
    lado: "inimigo",
    posicao: { x, y },
    vida: 13,
    vidaMaxima: 13,
    ca: 14,
    ataque: { arma: "Espada curta", bonus: 4, dano: "1d6 + 2", alcance: 1 },
    deslocamento: 6,
    iniciativa,
  } satisfies TokenDemo;
}

/** Só o salão começa revelado; o corredor e a câmara do fundo ficam na névoa. */
export const salasReveladasDoMestre = [true, false, false];

export function montarCenaDoMestre(): CenaDemo {
  const base = montarCena(personagensDaCripta);
  const grupo = base.tokens.filter((token) => token.lado === "grupo");
  return {
    ...base,
    nome: "Cripta: salão dos guardas",
    tokens: [
      ...grupo,
      esqueleto("esqueleto-1", "Esqueleto 1", 9, 4, 13),
      esqueleto("esqueleto-2", "Esqueleto 2", 11, 7, 10),
      { ...esqueleto("esqueleto-3", "Esqueleto 3", 23, 4, 6), oculto: true },
      {
        ...esqueleto("guardiao", "Guardião esqueleto", 24, 7, 8),
        vida: 26,
        vidaMaxima: 26,
        ca: 15,
        ataque: { arma: "Espada longa", bonus: 5, dano: "1d8 + 3", alcance: 1 },
        oculto: true,
      },
    ],
  };
}
