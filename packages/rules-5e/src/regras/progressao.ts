import type {
  Atributo,
  CaracteristicaDoSrd,
  ClasseDoSrd,
  IdDaClasse,
  IdDaRaca,
  SubclasseDoSrd,
} from "@vtt/protocol";
import { bonusDeProficiencia, nivelNaFaixa } from "./basicas.js";

/*
 * Progressão das classes do MVP pelo SRD 5.2.1: o que cada nível dá em
 * números (usos, dados, ataques) e quais características o personagem tem.
 * As características vêm do conteúdo importado (`@vtt/content-srd`), que quem
 * chama injeta: o motor só sabe a regra, não guarda textos.
 */

/** Um recurso de classe com o valor no nível: usos, dados ou contagem. */
export interface RecursoDeClasse {
  chave: ChaveDoRecurso;
  valor: number;
  /** Lados do dado, quando o valor é uma quantidade de dados. */
  dado?: number;
}

export type ChaveDoRecurso =
  | "retomarFolego"
  | "surtoDeAcao"
  | "indomavel"
  | "maestriasDeArma"
  | "ataqueFurtivo"
  | "canalizarDivindade"
  | "recuperacaoArcana"
  | "magiasNoGrimorio";

/** Primeiro valor da faixa de níveis em que o nível cai: [[1, 2], [4, 3]] dá 3 no nível 5. */
function porFaixa(nivel: number, faixas: readonly (readonly [number, number])[]): number {
  let valor = 0;
  for (const [aPartirDe, quanto] of faixas) if (nivel >= aPartirDe) valor = quanto;
  return valor;
}

const RECURSOS: Record<IdDaClasse, (nivel: number) => RecursoDeClasse[]> = {
  guerreiro: (nivel) => [
    {
      chave: "retomarFolego",
      valor: porFaixa(nivel, [
        [1, 2],
        [4, 3],
        [10, 4],
      ]),
    },
    {
      chave: "surtoDeAcao",
      valor: porFaixa(nivel, [
        [2, 1],
        [17, 2],
      ]),
    },
    {
      chave: "indomavel",
      valor: porFaixa(nivel, [
        [9, 1],
        [13, 2],
        [17, 3],
      ]),
    },
    {
      chave: "maestriasDeArma",
      valor: porFaixa(nivel, [
        [1, 3],
        [4, 4],
        [10, 5],
        [16, 6],
      ]),
    },
  ],
  ladino: (nivel) => [
    { chave: "ataqueFurtivo", valor: Math.ceil(nivel / 2), dado: 6 },
    { chave: "maestriasDeArma", valor: 2 },
  ],
  clerigo: (nivel) => [
    {
      chave: "canalizarDivindade",
      valor: porFaixa(nivel, [
        [2, 2],
        [6, 3],
        [18, 4],
      ]),
    },
  ],
  mago: (nivel) => [
    // Recupera espaços cuja soma de círculos é até metade do nível, arredondada para cima.
    { chave: "recuperacaoArcana", valor: Math.ceil(nivel / 2) },
    // Seis magias no nível 1 e duas a cada nível depois.
    { chave: "magiasNoGrimorio", valor: 6 + 2 * (nivel - 1) },
  ],
};

/** Recursos da classe no nível, sem os que ainda valem zero. */
export function recursosDaClasse(classe: IdDaClasse, nivel: number): RecursoDeClasse[] {
  return RECURSOS[classe](nivelNaFaixa(nivel)).filter((recurso) => recurso.valor > 0);
}

/** Ataques por ação de Ataque: Ataque Extra do Guerreiro nos níveis 5, 11 e 20. */
export function ataquesPorAcao(classe: IdDaClasse, nivel: number): number {
  if (classe !== "guerreiro") return 1;
  return porFaixa(nivelNaFaixa(nivel), [
    [1, 1],
    [5, 2],
    [11, 3],
    [20, 4],
  ]);
}

/** Menor resultado do d20 que é acerto crítico (Crítico Aprimorado e Superior do Campeão). */
export function margemDeCritico(subclasse: string | undefined, nivel: number): number {
  if (subclasse !== "champion") return 20;
  return porFaixa(nivelNaFaixa(nivel), [
    [1, 20],
    [3, 19],
    [15, 18],
  ]);
}

/** Níveis em que cada classe ganha Aumento no Valor de Atributo (o 19 é a Dádiva Épica). */
const NIVEIS_DE_AUMENTO: Record<IdDaClasse, readonly number[]> = {
  guerreiro: [4, 6, 8, 12, 14, 16],
  ladino: [4, 8, 10, 12, 16],
  clerigo: [4, 8, 12, 16],
  mago: [4, 8, 12, 16],
};

/** Quantos Aumentos no Valor de Atributo (ou talentos) o personagem já ganhou. */
export function aumentosDeAtributo(classe: IdDaClasse, nivel: number): number {
  return NIVEIS_DE_AUMENTO[classe].filter((n) => n <= nivel).length;
}

/** A Dádiva Épica do nível 19 deixa um atributo ir até 30; antes, o limite é 20. */
export function limiteDeAtributo(nivel: number): number {
  return nivel >= 19 ? 30 : 20;
}

/** A subclasse entra no nível 3 em todas as classes do MVP. */
export const NIVEL_DA_SUBCLASSE = 3;

/** Testes de resistência que a classe acrescenta com o nível (Mente Escorregadia do Ladino, 15). */
export function resistenciasPorNivel(classe: IdDaClasse, nivel: number): readonly Atributo[] {
  return classe === "ladino" && nivel >= 15 ? ["sabedoria", "carisma"] : [];
}

/** Quantas perícias com Especialização o personagem pode ter. */
export function limiteDeEspecializacoes(classe: IdDaClasse, nivel: number): number {
  if (classe === "ladino")
    return porFaixa(nivel, [
      [1, 2],
      [6, 4],
    ]);
  if (classe === "mago") return porFaixa(nivel, [[2, 1]]);
  return 0;
}

/**
 * Características que o personagem tem até o nível, em ordem. Os marcadores
 * "característica de subclasse" da classe dão lugar às da subclasse escolhida
 * naquele nível; sem subclasse, o marcador fica.
 */
export function caracteristicasAteONivel(
  classe: ClasseDoSrd,
  nivel: number,
  caracteristicas: readonly CaracteristicaDoSrd[],
  subclasse?: SubclasseDoSrd,
): CaracteristicaDoSrd[] {
  const porId = new Map(caracteristicas.map((c) => [c.id, c]));
  const daSubclasse = subclasse ? caracteristicas.filter((c) => c.subclasse === subclasse.id) : [];
  return classe.niveis
    .filter((n) => n.nivel <= nivel)
    .flatMap((n) =>
      n.caracteristicas.flatMap((id) => {
        if (subclasse && id.endsWith("-subclass")) {
          return daSubclasse.filter((c) => c.nivel === n.nivel);
        }
        const caracteristica = porId.get(id);
        return caracteristica ? [caracteristica] : [];
      }),
    );
}

export const LINHAGEM_DROW = "elven-lineage-drow";
/** O elfo da floresta anda 10,5 m (35 pés). */
export const LINHAGEM_ELFO_DA_FLORESTA = "elven-lineage-wood-elf";

/** Visão no Escuro da raça em metros (0 é sem). A linhagem drow do elfo leva a 36 m. */
export function visaoNoEscuro(raca: IdDaRaca, linhagem?: string): number {
  if (raca === "elfo" && linhagem === LINHAGEM_DROW) return 36;
  const metros: Record<IdDaRaca, number> = {
    anao: 36,
    orc: 36,
    elfo: 18,
    gnomo: 18,
    draconato: 18,
    tiefling: 18,
    golias: 0,
    halfling: 0,
    humano: 0,
  };
  return metros[raca];
}

/** Sopro do draconato: 1d10, 2d10 no 5, 3d10 no 11, 4d10 no 17; usos iguais à proficiência. */
export function soproDraconico(nivel: number): { dados: number; dado: 10; usos: number } {
  const n = nivelNaFaixa(nivel);
  return {
    dados: porFaixa(n, [
      [1, 1],
      [5, 2],
      [11, 3],
      [17, 4],
    ]),
    dado: 10,
    usos: bonusDeProficiencia(n),
  };
}
