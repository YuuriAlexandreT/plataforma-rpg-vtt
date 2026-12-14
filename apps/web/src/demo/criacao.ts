import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";
import type { PersonagemDemo } from "./campanhas.ts";

/*
 * Opções da criação de personagem para o PROTÓTIPO. Os nomes vêm do SRD 5.2.1
 * (CC-BY-4.0), mas os textos são resumos nossos e não aplicam regras: os
 * números de verdade chegam com o motor de regras na Etapa 4.
 */

export interface OpcaoDeCriacao<V extends string = string> {
  id: V;
  nome: string;
  /** Uma linha para o cartão. */
  resumo: string;
  icone: NomeDoIcone;
  /**
   * O que a escolha dá ao personagem, mostrado em "O que muda". Os que não são
   * detalhe (como Proficiências ou Perícias) também aparecem na prévia.
   */
  tracos: readonly { nome: string; descricao: string; detalhe?: true }[];
}

export const racas = [
  {
    id: "anao",
    nome: "Anão",
    resumo: "Robusto, teimoso e quase imune a venenos.",
    icone: "anao",
    tracos: [
      { nome: "Visão no escuro", descricao: "Enxerga no escuro até 36 m." },
      { nome: "Resiliência anã", descricao: "Resiste a dano de veneno." },
      { nome: "Robustez anã", descricao: "+1 ponto de vida a cada nível." },
    ],
  },
  {
    id: "elfo",
    nome: "Elfo",
    resumo: "Gracioso, de sentidos aguçados e sangue feérico.",
    icone: "elfo",
    tracos: [
      { nome: "Visão no escuro", descricao: "Enxerga no escuro até 18 m." },
      { nome: "Ancestralidade feérica", descricao: "Difícil de enfeitiçar." },
      { nome: "Transe", descricao: "Descansa em 4 horas de meditação." },
    ],
  },
  {
    id: "humano",
    nome: "Humano",
    resumo: "Versátil e cheio de recursos.",
    icone: "humano",
    tracos: [
      { nome: "Engenhoso", descricao: "Ganha Inspiração heroica ao descansar." },
      { nome: "Habilidoso", descricao: "Uma perícia a mais, à sua escolha." },
      { nome: "Versátil", descricao: "Um talento de origem a mais." },
    ],
  },
  {
    id: "halfling",
    nome: "Halfling",
    resumo: "Pequeno, corajoso e com muita sorte.",
    icone: "halfling",
    tracos: [
      { nome: "Sorte", descricao: "Rola de novo um 1 no d20." },
      { nome: "Bravura", descricao: "Difícil de amedrontar." },
      { nome: "Agilidade halfling", descricao: "Passa pelo espaço de criaturas maiores." },
    ],
  },
  {
    id: "draconato",
    nome: "Draconato",
    resumo: "Descendente de dragões, com sopro elemental.",
    icone: "draconato",
    tracos: [
      { nome: "Arma de sopro", descricao: "Cone ou linha de dano do seu ancestral." },
      { nome: "Resistência dracônica", descricao: "Resiste ao dano do seu ancestral." },
      { nome: "Voo dracônico", descricao: "Asas temporárias a partir do nível 5." },
    ],
  },
  {
    id: "gnomo",
    nome: "Gnomo",
    resumo: "Curioso, inventivo e difícil de enganar.",
    icone: "gnomo",
    tracos: [
      { nome: "Visão no escuro", descricao: "Enxerga no escuro até 18 m." },
      { nome: "Esperteza gnômica", descricao: "Vantagem contra magias da mente." },
    ],
  },
  {
    id: "orc",
    nome: "Orc",
    resumo: "Forte, incansável e difícil de derrubar.",
    icone: "orc",
    tracos: [
      { nome: "Pico de adrenalina", descricao: "Avança como ação bônus." },
      { nome: "Resistência implacável", descricao: "Fica com 1 PV em vez de cair, uma vez." },
      { nome: "Visão no escuro", descricao: "Enxerga no escuro até 36 m." },
    ],
  },
  {
    id: "tiefling",
    nome: "Tiefling",
    resumo: "Marcado por um legado ínfero.",
    icone: "tiefling",
    tracos: [
      { nome: "Legado ínfero", descricao: "Magias inatas e uma resistência." },
      { nome: "Presença sobrenatural", descricao: "Conhece o truque Taumaturgia." },
      { nome: "Visão no escuro", descricao: "Enxerga no escuro até 18 m." },
    ],
  },
  {
    id: "golias",
    nome: "Golias",
    resumo: "Gigante entre os povos, de força ancestral.",
    icone: "golias",
    tracos: [
      { nome: "Ancestral gigante", descricao: "Um dom dos gigantes, como o do fogo ou da pedra." },
      { nome: "Constituição poderosa", descricao: "Carrega e empurra como alguém maior." },
      { nome: "Forma grande", descricao: "Fica Grande a partir do nível 5." },
    ],
  },
] as const satisfies readonly OpcaoDeCriacao[];

export const classes = [
  {
    id: "guerreiro",
    nome: "Guerreiro",
    resumo: "Mestre das armas e das armaduras. Dado de vida d10.",
    icone: "guerreiro",
    tracos: [
      { nome: "Estilo de luta", descricao: "Uma especialidade de combate." },
      { nome: "Retomar o fôlego", descricao: "Recupera vida no meio da luta." },
      { nome: "Proficiências", descricao: "Todas as armaduras, escudos e armas.", detalhe: true },
    ],
  },
  {
    id: "ladino",
    nome: "Ladino",
    resumo: "Furtivo, preciso e cheio de truques. Dado de vida d8.",
    icone: "ladino",
    tracos: [
      { nome: "Ataque furtivo", descricao: "Dano extra quando pega o alvo desprevenido." },
      { nome: "Especialização", descricao: "Dobra o bônus em duas perícias." },
      { nome: "Gíria dos ladrões", descricao: "Uma linguagem secreta de sinais." },
    ],
  },
  {
    id: "clerigo",
    nome: "Clérigo",
    resumo: "Canal do poder divino, cura e protege. Dado de vida d8.",
    icone: "clerigo",
    tracos: [
      { nome: "Conjuração divina", descricao: "Prepara magias com Sabedoria." },
      { nome: "Ordem divina", descricao: "Protetor ou taumaturgo." },
      { nome: "Proficiências", descricao: "Armaduras leves e médias e escudos.", detalhe: true },
    ],
  },
  {
    id: "mago",
    nome: "Mago",
    resumo: "Estudioso da magia arcana. Dado de vida d6.",
    icone: "mago",
    tracos: [
      { nome: "Grimório", descricao: "Começa com seis magias no livro." },
      { nome: "Recuperação arcana", descricao: "Recupera espaços de magia num descanso curto." },
      { nome: "Ritualista", descricao: "Conjura rituais direto do livro." },
    ],
  },
] as const satisfies readonly OpcaoDeCriacao[];

export const antecedentes = [
  {
    id: "acolito",
    nome: "Acólito",
    resumo: "Serviu num templo. Intuição e Religião.",
    icone: "acolito",
    tracos: [
      { nome: "Talento", descricao: "Iniciado em magia (clérigo).", detalhe: true },
      { nome: "Perícias", descricao: "Intuição e Religião.", detalhe: true },
      { nome: "Atributos", descricao: "Inteligência, Sabedoria ou Carisma.", detalhe: true },
    ],
  },
  {
    id: "criminoso",
    nome: "Criminoso",
    resumo: "Viveu fora da lei. Furtividade e Prestidigitação.",
    icone: "criminoso",
    tracos: [
      { nome: "Talento", descricao: "Alerta.", detalhe: true },
      { nome: "Perícias", descricao: "Furtividade e Prestidigitação.", detalhe: true },
      { nome: "Atributos", descricao: "Destreza, Constituição ou Inteligência.", detalhe: true },
    ],
  },
  {
    id: "sabio",
    nome: "Sábio",
    resumo: "Passou a vida entre livros. Arcanismo e História.",
    icone: "sabio",
    tracos: [
      { nome: "Talento", descricao: "Iniciado em magia (mago).", detalhe: true },
      { nome: "Perícias", descricao: "Arcanismo e História.", detalhe: true },
      { nome: "Atributos", descricao: "Constituição, Inteligência ou Sabedoria.", detalhe: true },
    ],
  },
  {
    id: "soldado",
    nome: "Soldado",
    resumo: "Treinado para a guerra. Atletismo e Intimidação.",
    icone: "soldado",
    tracos: [
      { nome: "Talento", descricao: "Atacante selvagem.", detalhe: true },
      { nome: "Perícias", descricao: "Atletismo e Intimidação.", detalhe: true },
      { nome: "Atributos", descricao: "Força, Destreza ou Constituição.", detalhe: true },
    ],
  },
] as const satisfies readonly OpcaoDeCriacao[];

export type IdDaRaca = (typeof racas)[number]["id"];
export type IdDaClasse = (typeof classes)[number]["id"];
export type IdDoAntecedente = (typeof antecedentes)[number]["id"];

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

export const atributos = [
  { id: "forca", nome: "Força", sigla: "FOR" },
  { id: "destreza", nome: "Destreza", sigla: "DES" },
  { id: "constituicao", nome: "Constituição", sigla: "CON" },
  { id: "inteligencia", nome: "Inteligência", sigla: "INT" },
  { id: "sabedoria", nome: "Sabedoria", sigla: "SAB" },
  { id: "carisma", nome: "Carisma", sigla: "CAR" },
] as const;
export type Atributo = (typeof atributos)[number]["id"];

/** Os seis valores que o jogador distribui (o "conjunto padrão"). */
export const valoresDosAtributos = [15, 14, 13, 12, 10, 8] as const;

/** Modificador de um valor de atributo, como +2 para 15. */
export function modificador(valor: number): number {
  return Math.floor((valor - 10) / 2);
}

/** Distribuição sugerida por classe, para quem não quer pensar nisso agora. */
export const sugestaoDeAtributos: Record<IdDaClasse, Record<Atributo, number>> = {
  guerreiro: {
    forca: 15,
    constituicao: 14,
    destreza: 13,
    sabedoria: 12,
    carisma: 10,
    inteligencia: 8,
  },
  ladino: {
    destreza: 15,
    constituicao: 14,
    inteligencia: 13,
    sabedoria: 12,
    carisma: 10,
    forca: 8,
  },
  clerigo: {
    sabedoria: 15,
    constituicao: 14,
    forca: 13,
    carisma: 12,
    inteligencia: 10,
    destreza: 8,
  },
  mago: { inteligencia: 15, constituicao: 14, destreza: 13, sabedoria: 12, carisma: 10, forca: 8 },
};

/** Perícias que cada classe deixa escolher, e quantas. */
export const periciasDaClasse: Record<
  IdDaClasse,
  { quantidade: number; opcoes: readonly string[] }
> = {
  guerreiro: {
    quantidade: 2,
    opcoes: [
      "Acrobacia",
      "Adestrar Animais",
      "Atletismo",
      "História",
      "Intimidação",
      "Intuição",
      "Percepção",
      "Persuasão",
      "Sobrevivência",
    ],
  },
  ladino: {
    quantidade: 4,
    opcoes: [
      "Acrobacia",
      "Atletismo",
      "Atuação",
      "Enganação",
      "Furtividade",
      "Intimidação",
      "Intuição",
      "Investigação",
      "Percepção",
      "Persuasão",
      "Prestidigitação",
    ],
  },
  clerigo: { quantidade: 2, opcoes: ["História", "Intuição", "Medicina", "Persuasão", "Religião"] },
  mago: {
    quantidade: 2,
    opcoes: [
      "Arcanismo",
      "História",
      "Intuição",
      "Investigação",
      "Medicina",
      "Natureza",
      "Religião",
    ],
  },
};

/** Perícias e talento que o antecedente já dá. */
export const beneficiosDoAntecedente: Record<
  IdDoAntecedente,
  { pericias: readonly string[]; talento: string }
> = {
  acolito: { pericias: ["Intuição", "Religião"], talento: "Iniciado em magia (clérigo)" },
  criminoso: { pericias: ["Furtividade", "Prestidigitação"], talento: "Alerta" },
  sabio: { pericias: ["Arcanismo", "História"], talento: "Iniciado em magia (mago)" },
  soldado: { pericias: ["Atletismo", "Intimidação"], talento: "Atacante selvagem" },
};

export type EscolhaDeEquipamento = "pacote" | "ouro";

/** As duas opções de equipamento inicial de cada classe. */
export const equipamentoDaClasse: Record<IdDaClasse, Record<EscolhaDeEquipamento, string>> = {
  guerreiro: {
    pacote: "Cota de malha, espada grande, mangual, 8 azagaias, pacote de aventureiro e 4 PO.",
    ouro: "155 PO para comprar o que quiser.",
  },
  ladino: {
    pacote:
      "Armadura de couro, 2 adagas, espada curta, arco curto, 20 flechas, ferramentas de ladrão e 8 PO.",
    ouro: "100 PO para comprar o que quiser.",
  },
  clerigo: {
    pacote: "Camisão de malha, escudo, maça, símbolo sagrado, pacote de sacerdote e 7 PO.",
    ouro: "110 PO para comprar o que quiser.",
  },
  mago: {
    pacote: "2 adagas, cajado arcano, túnica, grimório, pacote de estudioso e 5 PO.",
    ouro: "55 PO para comprar o que quiser.",
  },
};

/** Dado de vida de cada classe: os pontos de vida no nível 1 são o máximo dele + CON. */
export const dadoDeVida: Record<IdDaClasse, number> = {
  guerreiro: 10,
  ladino: 8,
  clerigo: 8,
  mago: 6,
};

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

/**
 * Monta o personagem do protótipo a partir de um rascunho completo.
 * Vida no nível 1: máximo do dado de vida + modificador de Constituição.
 */
export function montarPersonagem(rascunho: Rascunho, id: string): PersonagemDemo | null {
  const raca = racas.find((item) => item.id === rascunho.raca);
  const classe = classes.find((item) => item.id === rascunho.classe);
  const constituicao = rascunho.atributos.constituicao;
  if (!passos.every((passo) => passoCompleto(rascunho, passo))) return null;
  if (raca === undefined || classe === undefined || constituicao === undefined) return null;
  const vida = Math.max(1, dadoDeVida[classe.id] + modificador(constituicao));
  return {
    id,
    nome: rascunho.nome.trim(),
    raca: raca.nome,
    classe: classe.nome,
    nivel: 1,
    vidaAtual: vida,
    vidaMaxima: vida,
    icone: classe.icone,
  };
}
