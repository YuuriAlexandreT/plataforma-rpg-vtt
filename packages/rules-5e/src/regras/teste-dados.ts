import type { Item, Personagem } from "@vtt/protocol";
import type { RotulosDaFicha } from "./ficha.js";

/* Personagens e itens de exemplo para os testes do motor. */

export const thorin: Personagem = {
  id: "thorin",
  nome: "Thorin",
  raca: "Anão",
  classe: "Guerreiro",
  nivel: 3,
  vidaAtual: 31,
  vidaMaxima: 31,
  icone: "escudo",
  idDaRaca: "anao",
  idDaClasse: "guerreiro",
  idDoAntecedente: "soldado",
  atributos: {
    forca: 15,
    destreza: 13,
    constituicao: 14,
    inteligencia: 8,
    sabedoria: 12,
    carisma: 10,
  },
  pericias: ["Percepção", "Sobrevivência"],
  equipamento: "pacote",
};

export const nyx: Personagem = {
  ...thorin,
  id: "nyx",
  nome: "Nyx",
  idDaRaca: "golias",
  idDaClasse: "ladino",
  idDoAntecedente: "criminoso",
  nivel: 5,
  atributos: { ...thorin.atributos, destreza: 16, inteligencia: 12 },
  pericias: ["Acrobacia"],
};

export const seren: Personagem = {
  ...thorin,
  id: "seren",
  idDaRaca: "humano",
  idDaClasse: "clerigo",
  idDoAntecedente: "acolito",
  nivel: 5,
  atributos: { ...thorin.atributos, sabedoria: 16 },
  pericias: [],
};

export function item(campos: Partial<Item> & Pick<Item, "id" | "tipo">): Item {
  return { nome: campos.id, icone: "x", raridade: "comum", peso: 1, descricao: "", ...campos };
}

export const rotulos: RotulosDaFicha = {
  atributo: (id) => `atributo:${id}`,
  classe: (id) => `classe:${id}`,
  raca: (id) => `raca:${id}`,
  antecedente: (id) => `antecedente:${id}`,
};
