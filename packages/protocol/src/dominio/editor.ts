import type { Quadrado } from "./mesa.js";

/* Cena montada pelo Mestre no editor: paredes, portas, luzes, objetos,
 * criaturas e névoa. Só formato de dados. */

export const ESTADOS_DE_PORTA = ["fechada", "aberta", "trancada"] as const;
export type EstadoDePorta = (typeof ESTADOS_DE_PORTA)[number];

export const CORES_DE_LUZ = ["tocha", "magica"] as const;
export type CorDeLuz = (typeof CORES_DE_LUZ)[number];

export const TIPOS_DE_OBJETO = ["bau", "tocha", "corda", "pergaminho"] as const;
export type TipoDeObjeto = (typeof TIPOS_DE_OBJETO)[number];

/** Criaturas que o editor sabe pôr no mapa. */
export const CRIATURAS_DO_EDITOR = ["goblin", "lobo", "esqueleto", "aranha"] as const;
export type TipoDeCriatura = (typeof CRIATURAS_DO_EDITOR)[number];

interface BaseDoElemento {
  id: string;
  posicao: Quadrado;
}

export type Elemento =
  | (BaseDoElemento & { tipo: "parede" })
  | (BaseDoElemento & { tipo: "porta"; estado: EstadoDePorta })
  | (BaseDoElemento & { tipo: "luz"; raio: number; cor: CorDeLuz })
  | (BaseDoElemento & { tipo: "objeto"; objeto: TipoDeObjeto; nome: string })
  | (BaseDoElemento & {
      tipo: "criatura";
      criatura: TipoDeCriatura;
      nome: string;
      vida: number;
      vidaMaxima: number;
      ca: number;
      oculta: boolean;
    });

export type TipoDeElemento = Elemento["tipo"];

export interface CenaDoEditor {
  nome: string;
  largura: number;
  altura: number;
  elementos: Elemento[];
  /** Quadrados cobertos pela névoa, como "x,y". */
  nevoa: string[];
}
