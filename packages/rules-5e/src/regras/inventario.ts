import {
  ESPACOS,
  type Celula,
  type IdDaRaca,
  type Espaco,
  type Inventario,
  type Item,
  type Lugar,
  type TipoDeItem,
} from "@vtt/protocol";

/* Regras do inventário: o que cabe em cada espaço, mover e trocar itens, carga. */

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
export function cabeNoEspaco(item: Item, espaco: Espaco): boolean {
  if (espaco === "maoSecundaria") return item.tipo === "escudo" || item.leve === true;
  return item.tipo === tipoDoEspaco[espaco];
}

/** O primeiro espaço do boneco que aceita o item, preferindo um vazio. */
export function espacoParaEquipar(
  item: Item,
  equipados: Partial<Record<Espaco, Item>>,
): Espaco | undefined {
  const possiveis = ESPACOS.filter(
    (espaco) => cabeNoEspaco(item, espaco) && !(espaco === "maoSecundaria" && item.tipo === "arma"),
  );
  return possiveis.find((espaco) => equipados[espaco] === undefined) ?? possiveis[0];
}

export type ResultadoDaMudanca<Icone extends string = string> =
  | { ok: true; item: Item<Icone>; destino: Lugar; trocouCom?: Item<Icone> }
  | {
      ok: false;
      motivo: "vazio" | "naoCabe" | "trocaNaoCabe" | "mesmoLugar";
      item?: Item<Icone>;
    };

/** O inventário de um personagem e o baú do grupo, onde os itens se movem. */
export interface Locais<Icone extends string = string> {
  inventario: Inventario<Icone>;
  bau: Celula<Icone>[];
}

function ler<I extends string>(locais: Locais<I>, lugar: Lugar): Celula<I> {
  switch (lugar.onde) {
    case "espaco":
      return locais.inventario.equipados[lugar.espaco] ?? null;
    case "mochila":
      return locais.inventario.mochila[lugar.indice] ?? null;
    case "bau":
      return locais.bau[lugar.indice] ?? null;
  }
}

function escrever<I extends string>(locais: Locais<I>, lugar: Lugar, valor: Celula<I>): Locais<I> {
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

function primeiraCelulaVazia(celulas: readonly Celula[]): number {
  return celulas.findIndex((celula) => celula === null);
}

/**
 * Move um item de um lugar para outro. Se o destino tiver item, os dois trocam
 * de lugar, desde que cada um caiba onde vai ficar. Uma arma de duas mãos
 * equipada manda o item da mão secundária para a mochila.
 */
export function moverItem<I extends string>(
  locais: Locais<I>,
  origem: Lugar,
  destino: Lugar,
): { locais: Locais<I>; resultado: ResultadoDaMudanca<I> } {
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
  item: Item,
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
export function cargaTotal(inventario: Inventario): number {
  const itens = [
    ...Object.values(inventario.equipados),
    ...inventario.mochila.filter((celula): celula is Item => celula !== null),
  ];
  return itens.reduce((soma, atual) => soma + atual.peso * (atual.quantidade ?? 1), 0);
}

/**
 * Capacidade de carga: Força × 7,5 kg (15 libras por ponto). O golias conta
 * como um tamanho maior (Constituição Poderosa), o que dobra a capacidade.
 */
export function capacidadeDeCarga(forca: number, raca?: IdDaRaca): number {
  return forca * 7.5 * (raca === "golias" ? 2 : 1);
}
