import type {
  Atributo,
  EscolhaDeEquipamento,
  IdDaClasse,
  IdDaRaca,
  IdDoAntecedente,
} from "@vtt/protocol";
import {
  EQUIPAMENTO_DA_CLASSE,
  NOMES_DOS_ATRIBUTOS,
  OPCOES_DE_ANTECEDENTE,
  OPCOES_DE_CLASSE,
  OPCOES_DE_RACA,
  PERICIAS_DA_CLASSE,
  SUGESTAO_DE_ATRIBUTOS,
  type OpcaoDeCriacao as OpcaoDaAmostra,
} from "@vtt/content-srd";
import { BENEFICIOS_DO_ANTECEDENTE, DADO_DE_VIDA, modificador } from "@vtt/rules-5e";
import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";

/*
 * Opções da criação de personagem para o PROTÓTIPO. Os dados são a amostra do
 * SRD 5.2.1 em @vtt/content-srd; aqui elas só ganham a checagem dos ícones.
 */

export type OpcaoDeCriacao<V extends string = string> = OpcaoDaAmostra<V, NomeDoIcone>;

export const racas = OPCOES_DE_RACA satisfies readonly OpcaoDeCriacao<IdDaRaca>[];

export const classes = OPCOES_DE_CLASSE satisfies readonly OpcaoDeCriacao<IdDaClasse>[];

export const antecedentes =
  OPCOES_DE_ANTECEDENTE satisfies readonly OpcaoDeCriacao<IdDoAntecedente>[];

export type {
  Atributo,
  EscolhaDeEquipamento,
  IdDaClasse,
  IdDaRaca,
  IdDoAntecedente,
} from "@vtt/protocol";

/** Os 7 passos do assistente, na ordem. */
export const passos = [
  "raca",
  "classe",
  "antecedente",
  "atributos",
  "pericias",
  "equipamento",
  "historia",
] as const;
export type Passo = (typeof passos)[number];

/* ---------- Passos 4 a 7 ---------- */

export const atributos = NOMES_DOS_ATRIBUTOS;

/** Os seis valores que o jogador distribui (o "conjunto padrão"). */
export const valoresDosAtributos = [15, 14, 13, 12, 10, 8] as const;

export { modificador };

/** Distribuição sugerida por classe, para quem não quer pensar nisso agora. */
export const sugestaoDeAtributos = SUGESTAO_DE_ATRIBUTOS;

/** Perícias que cada classe deixa escolher, e quantas. */
export const periciasDaClasse = PERICIAS_DA_CLASSE;

/** Perícias e talento que o antecedente já dá. */
export const beneficiosDoAntecedente = BENEFICIOS_DO_ANTECEDENTE;

/** As duas opções de equipamento inicial de cada classe. */
export const equipamentoDaClasse = EQUIPAMENTO_DA_CLASSE;

/** Dado de vida de cada classe: os pontos de vida no nível 1 são o máximo dele + CON. */
export const dadoDeVida = DADO_DE_VIDA;

export interface Rascunho {
  campanhaId: string | null;
  raca?: IdDaRaca | undefined;
  classe?: IdDaClasse | undefined;
  antecedente?: IdDoAntecedente | undefined;
  atributos: Partial<Record<Atributo, number>>;
  pericias: readonly string[];
  equipamento?: EscolhaDeEquipamento | undefined;
  nome: string;
  aparencia: string;
  historia: string;
}

const rascunhoVazio: Omit<Rascunho, "campanhaId"> = {
  raca: undefined,
  classe: undefined,
  antecedente: undefined,
  atributos: {},
  pericias: [],
  equipamento: undefined,
  nome: "",
  aparencia: "",
  historia: "",
};

interface EstadoDoRascunho extends Rascunho {
  /** Começa um rascunho novo se a campanha mudou; senão mantém as escolhas. */
  abrir: (campanhaId: string) => void;
  escolher: (mudancas: Partial<Omit<Rascunho, "campanhaId">>) => void;
  descartar: () => void;
}

export const useRascunho = create<EstadoDoRascunho>((definir, ler) => ({
  campanhaId: null,
  ...rascunhoVazio,
  abrir: (campanhaId) => {
    if (ler().campanhaId !== campanhaId) definir({ campanhaId, ...rascunhoVazio });
  },
  escolher: (mudancas) => {
    // Trocar de classe ou de antecedente muda as perícias possíveis: recomeça a escolha delas.
    const limpaPericias = mudancas.classe !== undefined || mudancas.antecedente !== undefined;
    definir(
      limpaPericias && mudancas.pericias === undefined ? { ...mudancas, pericias: [] } : mudancas,
    );
  },
  descartar: () => {
    definir({ campanhaId: null, ...rascunhoVazio });
  },
}));

/** Cada passo está completo? Usado na navegação e para liberar "Criar personagem". */
export function passoCompleto(rascunho: Rascunho, passo: Passo): boolean {
  switch (passo) {
    case "raca":
    case "classe":
    case "antecedente":
      return rascunho[passo] !== undefined;
    case "atributos":
      return atributos.every(({ id }) => rascunho.atributos[id] !== undefined);
    case "pericias":
      return (
        rascunho.classe !== undefined &&
        rascunho.pericias.length === periciasDaClasse[rascunho.classe].quantidade
      );
    case "equipamento":
      return rascunho.equipamento !== undefined;
    case "historia":
      return rascunho.nome.trim().length >= 2;
  }
}

/** Passos 1 a 3: qual escolha cada um exige. */
export const escolhaDoPasso = {
  raca: { opcoes: racas, campo: "raca" },
  classe: { opcoes: classes, campo: "classe" },
  antecedente: { opcoes: antecedentes, campo: "antecedente" },
} as const;

export type PassoDeEscolha = keyof typeof escolhaDoPasso;

export function ehPassoDeEscolha(passo: Passo): passo is PassoDeEscolha {
  return passo in escolhaDoPasso;
}

export function buscarOpcao(
  passo: PassoDeEscolha,
  id: string | undefined,
): OpcaoDeCriacao | undefined {
  const lista: readonly OpcaoDeCriacao[] = escolhaDoPasso[passo].opcoes;
  return lista.find((opcao) => opcao.id === id);
}
