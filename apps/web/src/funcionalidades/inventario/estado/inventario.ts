import {
  ESPACOS,
  RARIDADES,
  type Celula as CelulaDoContrato,
  type Espaco,
  type Inventario,
  type Item,
  type Lugar,
  type Raridade,
  type TipoDeItem,
} from "@vtt/protocol";
import {
  cabeNoEspaco,
  capacidadeDeCarga,
  cargaTotal,
  danoMedio,
  destinoAutomatico,
  espacoParaEquipar,
  moverItem,
  type Locais,
  type ResultadoDaMudanca as ResultadoDoMotor,
} from "@vtt/rules-5e";
import { CATALOGO_DE_ITENS } from "@vtt/content-srd";
import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";
import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import type { IdDaClasse } from "@vtt/protocol";

/*
 * Itens e inventário do PROTÓTIPO. Os nomes e números vêm do SRD 5.2.1
 * (CC-BY-4.0) de forma resumida; as regras de verdade (sintonização, peso,
 * proficiência com armas) chegam com o motor na Etapa 4.
 */

export const raridades = RARIDADES;
export type { Espaco, Lugar, Raridade, TipoDeItem };

/** Os espaços do boneco, na ordem em que aparecem na tela. */
export const espacos = ESPACOS;

export {
  cabeNoEspaco,
  capacidadeDeCarga,
  cargaTotal,
  danoMedio,
  destinoAutomatico,
  espacoParaEquipar,
  moverItem,
};

const catalogo = CATALOGO_DE_ITENS satisfies Record<string, Omit<ItemDemo, "id">>;

type IdDoCatalogo = keyof typeof catalogo;

/** Cria uma cópia do item do catálogo com um id único na tela. */
function item(id: IdDoCatalogo, sufixo = ""): ItemDemo {
  return { id: `${id}${sufixo}`, ...catalogo[id] };
}

export const TAMANHO_DA_MOCHILA = 24;
export const TAMANHO_DO_BAU = 12;

export type ItemDemo = Item<NomeDoIcone>;
export type Celula = CelulaDoContrato<NomeDoIcone>;
export type InventarioDemo = Inventario<NomeDoIcone>;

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

export type ResultadoDaMudanca = ResultadoDoMotor<NomeDoIcone>;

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
    const locais: Locais<NomeDoIcone> = {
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
