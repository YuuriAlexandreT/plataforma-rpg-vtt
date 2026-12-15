/* Itens, espaços do boneco e inventário. Só formato de dados. */

export const RARIDADES = ["comum", "incomum", "raro", "muitoRaro", "lendario"] as const;
export type Raridade = (typeof RARIDADES)[number];

export type TipoDeItem =
  | "arma"
  | "distancia"
  | "armadura"
  | "escudo"
  | "cabeca"
  | "pescoco"
  | "capa"
  | "maos"
  | "pes"
  | "anel"
  | "consumivel"
  | "equipamento";

export interface Item<Icone extends string = string> {
  id: string;
  nome: string;
  icone: Icone;
  raridade: Raridade;
  tipo: TipoDeItem;
  /** Peso em quilos, por unidade. */
  peso: number;
  descricao: string;
  /** Dano da arma, como "2d6 cortante". */
  dano?: string;
  /** Armadura: CA base. Escudo e itens mágicos: bônus na CA. */
  ca?: number;
  /** Armadura: quanto da Destreza soma na CA; null é sem limite. */
  destrezaMaxima?: number | null;
  duasMaos?: true;
  /** Arma leve: cabe na mão secundária. */
  leve?: true;
  quantidade?: number;
}

/** Os espaços do boneco, na ordem em que aparecem na tela. */
export const ESPACOS = [
  "cabeca",
  "pescoco",
  "capa",
  "corpo",
  "maos",
  "pes",
  "anel1",
  "anel2",
  "maoPrincipal",
  "maoSecundaria",
  "distancia",
] as const;
export type Espaco = (typeof ESPACOS)[number];

/** Uma célula da mochila ou do baú: um item ou vazia. */
export type Celula<Icone extends string = string> = Item<Icone> | null;

export interface Inventario<Icone extends string = string> {
  equipados: Partial<Record<Espaco, Item<Icone>>>;
  /** Grade da mochila; a posição de cada item importa para arrastar. */
  mochila: Celula<Icone>[];
  ouro: number;
}

/** Onde um item está: num espaço do boneco, na mochila ou no baú do grupo. */
export type Lugar =
  | { onde: "espaco"; espaco: Espaco }
  | { onde: "mochila"; indice: number }
  | { onde: "bau"; indice: number };
