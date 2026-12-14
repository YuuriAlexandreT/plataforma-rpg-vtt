import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";
import type { PersonagemDemo } from "./campanhas.ts";
import type { IdDaClasse } from "./criacao.ts";

/*
 * Itens e inventário do PROTÓTIPO. Os nomes e números vêm do SRD 5.2.1
 * (CC-BY-4.0) de forma resumida; as regras de verdade (sintonização, peso,
 * proficiência com armas) chegam com o motor na Etapa 4.
 */

export const raridades = ["comum", "incomum", "raro", "muitoRaro", "lendario"] as const;
export type Raridade = (typeof raridades)[number];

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

export interface ItemDemo {
  id: string;
  nome: string;
  icone: NomeDoIcone;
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
export const espacos = [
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
export type Espaco = (typeof espacos)[number];

const tipoDoEspaco: Record<Espaco, TipoDeItem> = {
  cabeca: "cabeca",
  pescoco: "pescoco",
  capa: "capa",
  corpo: "armadura",
  maos: "maos",
  pes: "pes",
  anel1: "anel",
  anel2: "anel",
  maoPrincipal: "arma",
  maoSecundaria: "escudo",
  distancia: "distancia",
};

/** O item pode ir para este espaço do boneco? */
export function cabeNoEspaco(item: ItemDemo, espaco: Espaco): boolean {
  if (espaco === "maoSecundaria") return item.tipo === "escudo" || item.leve === true;
  return item.tipo === tipoDoEspaco[espaco];
}

/** O primeiro espaço do boneco que aceita o item, preferindo um vazio. */
export function espacoParaEquipar(
  item: ItemDemo,
  equipados: Partial<Record<Espaco, ItemDemo>>,
): Espaco | undefined {
  const possiveis = espacos.filter(
    (espaco) => cabeNoEspaco(item, espaco) && !(espaco === "maoSecundaria" && item.tipo === "arma"),
  );
  return possiveis.find((espaco) => equipados[espaco] === undefined) ?? possiveis[0];
}

const catalogo = {
  espadaLonga: {
    nome: "Espada longa",
    icone: "espada",
    raridade: "comum",
    tipo: "arma",
    peso: 1.5,
    dano: "1d8 cortante",
    descricao: "Versátil: 1d10 com as duas mãos.",
  },
  espadaGrande: {
    nome: "Espada grande",
    icone: "espada-grande",
    raridade: "comum",
    tipo: "arma",
    peso: 3,
    dano: "2d6 cortante",
    duasMaos: true,
    descricao: "Pesada e de duas mãos.",
  },
  espadaCurta: {
    nome: "Espada curta",
    icone: "espada",
    raridade: "comum",
    tipo: "arma",
    peso: 1,
    dano: "1d6 perfurante",
    leve: true,
    descricao: "Leve e de acuidade.",
  },
  adaga: {
    nome: "Adaga",
    icone: "adaga",
    raridade: "comum",
    tipo: "arma",
    peso: 0.5,
    dano: "1d4 perfurante",
    leve: true,
    descricao: "Leve, de acuidade e de arremesso.",
  },
  maca: {
    nome: "Maça",
    icone: "maca",
    raridade: "comum",
    tipo: "arma",
    peso: 2,
    dano: "1d6 concussão",
    descricao: "Simples e confiável.",
  },
  cajado: {
    nome: "Cajado arcano",
    icone: "cajado",
    raridade: "comum",
    tipo: "arma",
    peso: 2,
    dano: "1d6 concussão",
    descricao: "Foco para conjurar magias de mago.",
  },
  vingadora: {
    nome: "Vingadora sagrada",
    icone: "espada",
    raridade: "lendario",
    tipo: "arma",
    peso: 1.5,
    dano: "1d8 + 3 cortante",
    descricao: "Espada longa +3 que fere com radiância os mortos-vivos e os ínferos.",
  },
  arcoCurto: {
    nome: "Arco curto",
    icone: "arco",
    raridade: "comum",
    tipo: "distancia",
    peso: 1,
    dano: "1d6 perfurante",
    duasMaos: true,
    descricao: "Alcance de 24 m, até 96 m com desvantagem.",
  },
  arcoLongo: {
    nome: "Arco longo +1",
    icone: "arco",
    raridade: "incomum",
    tipo: "distancia",
    peso: 1,
    dano: "1d8 + 1 perfurante",
    duasMaos: true,
    descricao: "+1 no ataque e no dano. Alcance de 45 m.",
  },
  cotaDeMalha: {
    nome: "Cota de malha",
    icone: "cota-de-malha",
    raridade: "comum",
    tipo: "armadura",
    peso: 27.5,
    ca: 16,
    destrezaMaxima: 0,
    descricao: "Armadura pesada. Desvantagem em Furtividade.",
  },
  camisaoDeMalha: {
    nome: "Camisão de malha",
    icone: "cota-de-malha",
    raridade: "comum",
    tipo: "armadura",
    peso: 10,
    ca: 13,
    destrezaMaxima: 2,
    descricao: "Armadura média: soma até +2 de Destreza.",
  },
  couro: {
    nome: "Armadura de couro",
    icone: "armadura-de-couro",
    raridade: "comum",
    tipo: "armadura",
    peso: 5,
    ca: 11,
    destrezaMaxima: null,
    descricao: "Armadura leve: soma toda a Destreza.",
  },
  escudo: {
    nome: "Escudo",
    icone: "escudo",
    raridade: "comum",
    tipo: "escudo",
    peso: 3,
    ca: 2,
    descricao: "+2 na CA. Ocupa a mão secundária.",
  },
  elmo: {
    nome: "Elmo de compreender idiomas",
    icone: "capacete",
    raridade: "incomum",
    tipo: "cabeca",
    peso: 1.5,
    descricao: "Entende qualquer idioma falado que ouvir.",
  },
  amuletoDeSaude: {
    nome: "Amuleto de saúde",
    icone: "amuleto",
    raridade: "muitoRaro",
    tipo: "pescoco",
    peso: 0.5,
    descricao: "Sua Constituição passa a ser 19.",
  },
  mantoDeProtecao: {
    nome: "Manto de proteção",
    icone: "manto",
    raridade: "incomum",
    tipo: "capa",
    peso: 0.5,
    ca: 1,
    descricao: "+1 na CA e nos testes de resistência.",
  },
  manoplas: {
    nome: "Manoplas de força de ogro",
    icone: "luvas",
    raridade: "incomum",
    tipo: "maos",
    peso: 1,
    descricao: "Sua Força passa a ser 19.",
  },
  botasElficas: {
    nome: "Botas élficas",
    icone: "botas",
    raridade: "incomum",
    tipo: "pes",
    peso: 0.5,
    descricao: "Seus passos não fazem barulho.",
  },
  anelDeProtecao: {
    nome: "Anel de proteção",
    icone: "anel",
    raridade: "raro",
    tipo: "anel",
    peso: 0,
    ca: 1,
    descricao: "+1 na CA e nos testes de resistência.",
  },
  pocaoDeCura: {
    nome: "Poção de cura",
    icone: "pocao",
    raridade: "comum",
    tipo: "consumivel",
    peso: 0.25,
    quantidade: 2,
    descricao: "Recupera 2d4 + 2 pontos de vida.",
  },
  pergaminho: {
    nome: "Pergaminho de mísseis mágicos",
    icone: "pergaminho",
    raridade: "comum",
    tipo: "consumivel",
    peso: 0,
    descricao: "Conjura Mísseis mágicos uma vez.",
  },
  flechas: {
    nome: "Flechas",
    icone: "flechas",
    raridade: "comum",
    tipo: "equipamento",
    peso: 0.05,
    quantidade: 20,
    descricao: "Munição para arcos.",
  },
  tochas: {
    nome: "Tocha",
    icone: "tocha",
    raridade: "comum",
    tipo: "equipamento",
    peso: 0.5,
    quantidade: 5,
    descricao: "Ilumina 6 m por uma hora.",
  },
  corda: {
    nome: "Corda de cânhamo",
    icone: "corda",
    raridade: "comum",
    tipo: "equipamento",
    peso: 2.5,
    descricao: "15 metros.",
  },
  grimorio: {
    nome: "Grimório",
    icone: "livro-de-magias",
    raridade: "comum",
    tipo: "equipamento",
    peso: 1.5,
    descricao: "Onde o mago guarda as magias que aprendeu.",
  },
} satisfies Record<string, Omit<ItemDemo, "id">>;

type IdDoCatalogo = keyof typeof catalogo;

/** Cria uma cópia do item do catálogo com um id único na tela. */
function item(id: IdDoCatalogo, sufixo = ""): ItemDemo {
  return { id: `${id}${sufixo}`, ...catalogo[id] };
}

export const TAMANHO_DA_MOCHILA = 24;
export const TAMANHO_DO_BAU = 12;

export type Celula = ItemDemo | null;

export interface InventarioDemo {
  equipados: Partial<Record<Espaco, ItemDemo>>;
  /** Grade da mochila; a posição de cada item importa para arrastar. */
  mochila: Celula[];
  ouro: number;
}

function grade(itens: ItemDemo[], tamanho: number): Celula[] {
  return Array.from({ length: tamanho }, (_, indice) => itens[indice] ?? null);
}

const pacoteDaClasse: Record<
  IdDaClasse,
  { equipados: Partial<Record<Espaco, ItemDemo>>; mochila: ItemDemo[]; ouro: number }
> = {
  guerreiro: {
    equipados: { corpo: item("cotaDeMalha"), maoPrincipal: item("espadaGrande") },
    mochila: [item("pocaoDeCura"), item("tochas"), item("corda")],
    ouro: 4,
  },
  ladino: {
    equipados: {
      corpo: item("couro"),
      maoPrincipal: item("espadaCurta"),
      maoSecundaria: item("adaga"),
      distancia: item("arcoCurto"),
    },
    mochila: [item("flechas"), item("adaga", "-2"), item("pocaoDeCura"), item("corda")],
    ouro: 8,
  },
  clerigo: {
    equipados: {
      corpo: item("camisaoDeMalha"),
      maoPrincipal: item("maca"),
      maoSecundaria: item("escudo"),
    },
    mochila: [item("pocaoDeCura"), item("tochas")],
    ouro: 7,
  },
  mago: {
    equipados: { maoPrincipal: item("cajado") },
    mochila: [item("grimorio"), item("adaga"), item("adaga", "-2"), item("pergaminho")],
    ouro: 5,
  },
};

const ouroDaClasse: Record<IdDaClasse, number> = {
  guerreiro: 155,
  ladino: 100,
  clerigo: 110,
  mago: 55,
};

/** Inventários prontos dos personagens de exemplo, com alguns itens mágicos para mostrar as raridades. */
const inventariosDeExemplo: Record<string, () => InventarioDemo> = {
  thorin: () => ({
    equipados: {
      corpo: item("cotaDeMalha"),
      maoPrincipal: item("espadaGrande"),
    },
    mochila: grade(
      [
        item("mantoDeProtecao"),
        item("escudo"),
        item("espadaLonga"),
        item("anelDeProtecao"),
        item("botasElficas"),
        item("pocaoDeCura"),
        item("tochas"),
        item("corda"),
      ],
      TAMANHO_DA_MOCHILA,
    ),
    ouro: 37,
  }),
  lira: () => ({
    equipados: { maoPrincipal: item("cajado") },
    mochila: grade(
      [item("grimorio"), item("adaga"), item("pergaminho"), item("pocaoDeCura")],
      TAMANHO_DA_MOCHILA,
    ),
    ouro: 12,
  }),
};

export function inventarioInicial(personagem: PersonagemDemo): InventarioDemo {
  const exemplo = inventariosDeExemplo[personagem.id];
  if (exemplo !== undefined) return exemplo();
  if (personagem.equipamento === "ouro") {
    return {
      equipados: {},
      mochila: grade([], TAMANHO_DA_MOCHILA),
      ouro: ouroDaClasse[personagem.idDaClasse],
    };
  }
  const pacote = pacoteDaClasse[personagem.idDaClasse];
  return { ...pacote, mochila: grade(pacote.mochila, TAMANHO_DA_MOCHILA) };
}

/** O baú que o grupo divide em cada campanha. */
export function bauInicial(): Celula[] {
  return grade(
    [
      item("vingadora"),
      item("amuletoDeSaude"),
      item("arcoLongo"),
      item("manoplas"),
      item("elmo"),
      item("couro"),
    ],
    TAMANHO_DO_BAU,
  );
}

/** Onde um item está: num espaço do boneco, na mochila ou no baú do grupo. */
export type Lugar =
  | { onde: "espaco"; espaco: Espaco }
  | { onde: "mochila"; indice: number }
  | { onde: "bau"; indice: number };

export type ResultadoDaMudanca =
  | { ok: true; item: ItemDemo; destino: Lugar; trocouCom?: ItemDemo }
  | { ok: false; motivo: "vazio" | "naoCabe" | "trocaNaoCabe" | "mesmoLugar"; item?: ItemDemo };

interface Locais {
  inventario: InventarioDemo;
  bau: Celula[];
}

function ler(locais: Locais, lugar: Lugar): Celula {
  switch (lugar.onde) {
    case "espaco":
      return locais.inventario.equipados[lugar.espaco] ?? null;
    case "mochila":
      return locais.inventario.mochila[lugar.indice] ?? null;
    case "bau":
      return locais.bau[lugar.indice] ?? null;
  }
}

function escrever(locais: Locais, lugar: Lugar, valor: Celula): Locais {
  switch (lugar.onde) {
    case "espaco": {
      const equipados = Object.fromEntries(
        Object.entries(locais.inventario.equipados).filter(([chave]) => chave !== lugar.espaco),
      );
      return {
        ...locais,
        inventario: {
          ...locais.inventario,
          equipados: valor === null ? equipados : { ...equipados, [lugar.espaco]: valor },
        },
      };
    }
    case "mochila":
      return {
        ...locais,
        inventario: {
          ...locais.inventario,
          mochila: locais.inventario.mochila.map((celula, indice) =>
            indice === lugar.indice ? valor : celula,
          ),
        },
      };
    case "bau":
      return {
        ...locais,
        bau: locais.bau.map((celula, indice) => (indice === lugar.indice ? valor : celula)),
      };
  }
}

function mesmoLugar(a: Lugar, b: Lugar): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function primeiraCelulaVazia(celulas: Celula[]): number {
  return celulas.findIndex((celula) => celula === null);
}

/**
 * Move um item de um lugar para outro. Se o destino tiver item, os dois trocam
 * de lugar, desde que cada um caiba onde vai ficar. Uma arma de duas mãos
 * equipada manda o item da mão secundária para a mochila.
 */
export function moverItem(
  locais: Locais,
  origem: Lugar,
  destino: Lugar,
): { locais: Locais; resultado: ResultadoDaMudanca } {
  const movido = ler(locais, origem);
  if (movido === null) return { locais, resultado: { ok: false, motivo: "vazio" } };
  if (mesmoLugar(origem, destino)) {
    return { locais, resultado: { ok: false, motivo: "mesmoLugar", item: movido } };
  }
  if (destino.onde === "espaco" && !cabeNoEspaco(movido, destino.espaco)) {
    return { locais, resultado: { ok: false, motivo: "naoCabe", item: movido } };
  }
  const noDestino = ler(locais, destino);
  if (noDestino !== null && origem.onde === "espaco" && !cabeNoEspaco(noDestino, origem.espaco)) {
    return { locais, resultado: { ok: false, motivo: "trocaNaoCabe", item: movido } };
  }
  let novos = escrever(escrever(locais, origem, noDestino), destino, movido);

  // Duas mãos: a mão secundária vai para a mochila (ou o contrário, se for ela a nova).
  const equipados = novos.inventario.equipados;
  const conflito =
    destino.onde === "espaco" &&
    ((destino.espaco === "maoPrincipal" &&
      movido.duasMaos === true &&
      equipados.maoSecundaria !== undefined) ||
      (destino.espaco === "maoSecundaria" && equipados.maoPrincipal?.duasMaos === true));
  if (conflito) {
    const liberar: Espaco = destino.espaco === "maoPrincipal" ? "maoSecundaria" : "maoPrincipal";
    const vaga = primeiraCelulaVazia(novos.inventario.mochila);
    if (vaga === -1) {
      return { locais, resultado: { ok: false, motivo: "naoCabe", item: movido } };
    }
    const liberado = ler(novos, { onde: "espaco", espaco: liberar });
    novos = escrever(
      escrever(novos, { onde: "espaco", espaco: liberar }, null),
      { onde: "mochila", indice: vaga },
      liberado,
    );
  }

  return {
    locais: novos,
    resultado: {
      ok: true,
      item: movido,
      destino,
      ...(noDestino === null ? {} : { trocouCom: noDestino }),
    },
  };
}

/** Destino de "Equipar", "Guardar na mochila" e "Pôr no baú", para quem usa o teclado ou o menu. */
export function destinoAutomatico(
  locais: Locais,
  item: ItemDemo,
  para: "equipar" | "mochila" | "bau",
): Lugar | undefined {
  if (para === "equipar") {
    const espaco = espacoParaEquipar(item, locais.inventario.equipados);
    return espaco === undefined ? undefined : { onde: "espaco", espaco };
  }
  const celulas = para === "mochila" ? locais.inventario.mochila : locais.bau;
  const indice = primeiraCelulaVazia(celulas);
  return indice === -1 ? undefined : { onde: para, indice };
}

/** Peso total carregado, em quilos (equipados e mochila). */
export function cargaTotal(inventario: InventarioDemo): number {
  const itens = [
    ...Object.values(inventario.equipados),
    ...inventario.mochila.filter((celula): celula is ItemDemo => celula !== null),
  ];
  return itens.reduce((soma, atual) => soma + atual.peso * (atual.quantidade ?? 1), 0);
}

/** Capacidade de carga: Força × 7,5 kg (15 libras por ponto). */
export function capacidadeDeCarga(forca: number): number {
  return forca * 7.5;
}

/** Média de uma expressão de dano como "2d6 cortante" ou "1d8 + 3 cortante". */
export function danoMedio(dano: string): number | undefined {
  const partes = /^(\d+)d(\d+)(?:\s*\+\s*(\d+))?/.exec(dano);
  if (partes === null) return undefined;
  const [, quantos, lados, bonus] = partes;
  return (Number(quantos) * (Number(lados) + 1)) / 2 + Number(bonus ?? 0);
}

interface EstadoDoInventario {
  /** Inventário de cada personagem, criado na primeira vez que é aberto. */
  porPersonagem: Record<string, InventarioDemo>;
  /** Baú do grupo de cada campanha. */
  bauPorCampanha: Record<string, Celula[]>;
  mover: (
    campanhaId: string,
    personagem: PersonagemDemo,
    origem: Lugar,
    destino: Lugar,
  ) => ResultadoDaMudanca;
  reiniciar: () => void;
}

export const useInventario = create<EstadoDoInventario>((definir, lerEstado) => ({
  porPersonagem: {},
  bauPorCampanha: {},
  mover: (campanhaId, personagem, origem, destino) => {
    const estado = lerEstado();
    const locais: Locais = {
      inventario: estado.porPersonagem[personagem.id] ?? inventarioInicial(personagem),
      bau: estado.bauPorCampanha[campanhaId] ?? bauInicial(),
    };
    const { locais: novos, resultado } = moverItem(locais, origem, destino);
    if (resultado.ok) {
      definir({
        porPersonagem: { ...estado.porPersonagem, [personagem.id]: novos.inventario },
        bauPorCampanha: { ...estado.bauPorCampanha, [campanhaId]: novos.bau },
      });
    }
    return resultado;
  },
  reiniciar: () => {
    definir({ porPersonagem: {}, bauPorCampanha: {} });
  },
}));

/** O inventário atual do personagem (o inicial, se ainda não mudou). */
export function useInventarioDo(personagem: PersonagemDemo): InventarioDemo {
  const salvo = useInventario((estado) => estado.porPersonagem[personagem.id]);
  return salvo ?? inventarioInicial(personagem);
}

export function useBauDa(campanhaId: string): Celula[] {
  const salvo = useInventario((estado) => estado.bauPorCampanha[campanhaId]);
  return salvo ?? bauInicial();
}
