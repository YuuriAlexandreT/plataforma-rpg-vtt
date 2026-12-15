import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";

/*
 * Painel do Mestre de DEMONSTRAÇÃO (issue #7, parte 3): encontros da campanha
 * com a dificuldade calculada, biblioteca de criaturas e notas secretas.
 * A dificuldade segue a tabela de orçamento de XP do SRD 5.2.1 (baixa,
 * moderada e alta por personagem); a biblioteca completa vem na Etapa 4.
 */

export interface CriaturaDaBiblioteca {
  id: string;
  nome: string;
  icone: NomeDoIcone;
  /** Nível de desafio como no SRD: "1/4", "1", "2"... */
  nd: string;
  xp: number;
  tipo: string;
  /** Criatura que o editor de cena sabe pôr no mapa. */
  noEditor: "goblin" | "lobo" | "esqueleto" | "aranha";
}

export const bibliotecaDeCriaturas: CriaturaDaBiblioteca[] = [
  {
    id: "goblin",
    nome: "Goblin",
    icone: "goblin",
    nd: "1/4",
    xp: 50,
    tipo: "Fada",
    noEditor: "goblin",
  },
  { id: "lobo", nome: "Lobo", icone: "lobo", nd: "1/4", xp: 50, tipo: "Fera", noEditor: "lobo" },
  {
    id: "esqueleto",
    nome: "Esqueleto",
    icone: "esqueleto",
    nd: "1/4",
    xp: 50,
    tipo: "Morto-vivo",
    noEditor: "esqueleto",
  },
  {
    id: "chefe-goblin",
    nome: "Chefe goblin",
    icone: "goblin",
    nd: "1",
    xp: 200,
    tipo: "Fada",
    noEditor: "goblin",
  },
  {
    id: "aranha-gigante",
    nome: "Aranha gigante",
    icone: "aranha",
    nd: "1",
    xp: 200,
    tipo: "Fera",
    noEditor: "aranha",
  },
  {
    id: "lobo-atroz",
    nome: "Lobo atroz",
    icone: "lobo",
    nd: "1",
    xp: 200,
    tipo: "Fera",
    noEditor: "lobo",
  },
  {
    id: "guerreiro-esqueleto",
    nome: "Guardião esqueleto",
    icone: "esqueleto",
    nd: "2",
    xp: 450,
    tipo: "Morto-vivo",
    noEditor: "esqueleto",
  },
];

export function criaturaDaBiblioteca(id: string): CriaturaDaBiblioteca | undefined {
  return bibliotecaDeCriaturas.find((criatura) => criatura.id === id);
}

/** Orçamento de XP por personagem, por nível (SRD 5.2.1): baixa, moderada, alta. */
const orcamentoPorNivel: readonly (readonly [number, number, number])[] = [
  [50, 75, 100],
  [100, 150, 200],
  [150, 225, 400],
  [250, 375, 500],
  [500, 750, 1100],
  [600, 1000, 1400],
  [750, 1300, 1700],
  [1000, 1700, 2100],
  [1300, 2000, 2600],
  [1600, 2300, 3100],
  [1900, 2900, 4100],
  [2200, 3700, 4700],
  [2600, 4200, 5400],
  [2900, 4900, 6200],
  [3300, 5400, 7800],
  [3800, 6100, 9800],
  [4500, 7200, 11700],
  [5000, 8700, 14200],
  [5500, 10700, 17200],
  [6400, 13200, 22000],
];

export interface Orcamento {
  baixa: number;
  moderada: number;
  alta: number;
}

/** Soma o orçamento de cada personagem do grupo. */
export function orcamentoDoGrupo(niveis: readonly number[]): Orcamento {
  return niveis.reduce<Orcamento>(
    (total, nivel) => {
      const linha = orcamentoPorNivel[Math.min(Math.max(nivel, 1), 20) - 1] ?? [0, 0, 0];
      return {
        baixa: total.baixa + linha[0],
        moderada: total.moderada + linha[1],
        alta: total.alta + linha[2],
      };
    },
    { baixa: 0, moderada: 0, alta: 0 },
  );
}

export type Dificuldade = "vazio" | "baixa" | "moderada" | "alta" | "acimaDoOrcamento";

/**
 * O encontro cabe na menor faixa cujo orçamento comporta o XP dele, como no
 * SRD: o Mestre escolhe a dificuldade e gasta o orçamento com criaturas.
 */
export function dificuldade(xp: number, orcamento: Orcamento): Dificuldade {
  if (xp <= 0) return "vazio";
  if (xp <= orcamento.baixa) return "baixa";
  if (xp <= orcamento.moderada) return "moderada";
  if (xp <= orcamento.alta) return "alta";
  return "acimaDoOrcamento";
}

export interface Encontro {
  id: string;
  nome: string;
  /** Criaturas do encontro: id da biblioteca e quantidade. */
  criaturas: Record<string, number>;
}

export function xpDoEncontro(encontro: Encontro): number {
  return Object.entries(encontro.criaturas).reduce(
    (total, [id, quantidade]) => total + (criaturaDaBiblioteca(id)?.xp ?? 0) * quantidade,
    0,
  );
}

/** Grupo de exemplo da campanha do Mestre: três personagens de nível 3. */
export const grupoDaCripta = [
  { nome: "Bram Pedra-Funda", classe: "Guerreiro", nivel: 3, jogador: "Caio" },
  { nome: "Nyx", classe: "Ladina", nivel: 3, jogador: "Bia" },
  { nome: "Irmão Tomas", classe: "Clérigo", nivel: 3, jogador: "Davi" },
] as const;

function encontrosIniciais(): Encontro[] {
  return [
    { id: "antecamara", nome: "Guardas da antecâmara", criaturas: { esqueleto: 2 } },
    {
      id: "cripta",
      nome: "O rei e sua guarda",
      criaturas: { "guerreiro-esqueleto": 1, esqueleto: 2 },
    },
    { id: "ninho", nome: "Ninho nas catacumbas", criaturas: { "aranha-gigante": 2 } },
  ];
}

const notasIniciais =
  "O rei esquecido só desperta se alguém tocar a coroa.\nA porta da cripta abre com a chave que está com o goblin fugido.";

let proximoEncontro = 1;

interface EstadoDoPainel {
  encontros: Encontro[];
  escolhido: string;
  notas: string;
  escolher: (id: string) => void;
  novoEncontro: (nome: string) => string;
  renomear: (id: string, nome: string) => void;
  /** Soma (ou tira, com quantidade negativa) criaturas do encontro. */
  ajustar: (encontroId: string, criaturaId: string, quantidade: number) => void;
  apagarEncontro: (id: string) => void;
  escreverNotas: (notas: string) => void;
  reiniciar: () => void;
}

export const usePainel = create<EstadoDoPainel>((definir, ler) => ({
  encontros: encontrosIniciais(),
  escolhido: "antecamara",
  notas: notasIniciais,
  escolher: (id) => {
    definir({ escolhido: id });
  },
  novoEncontro: (nome) => {
    const id = `encontro-${String(proximoEncontro++)}`;
    definir({ encontros: [...ler().encontros, { id, nome, criaturas: {} }], escolhido: id });
    return id;
  },
  renomear: (id, nome) => {
    definir({
      encontros: ler().encontros.map((encontro) =>
        encontro.id === id ? { ...encontro, nome } : encontro,
      ),
    });
  },
  ajustar: (encontroId, criaturaId, quantidade) => {
    if (criaturaDaBiblioteca(criaturaId) === undefined) return;
    definir({
      encontros: ler().encontros.map((encontro) => {
        if (encontro.id !== encontroId) return encontro;
        const nova = Math.min(Math.max((encontro.criaturas[criaturaId] ?? 0) + quantidade, 0), 20);
        const criaturas = Object.fromEntries(
          Object.entries({ ...encontro.criaturas, [criaturaId]: nova }).filter(
            ([, quantos]) => quantos > 0,
          ),
        );
        return { ...encontro, criaturas };
      }),
    });
  },
  apagarEncontro: (id) => {
    const encontros = ler().encontros.filter((encontro) => encontro.id !== id);
    definir({
      encontros,
      escolhido: ler().escolhido === id ? (encontros[0]?.id ?? "") : ler().escolhido,
    });
  },
  escreverNotas: (notas) => {
    definir({ notas });
  },
  reiniciar: () => {
    definir({ encontros: encontrosIniciais(), escolhido: "antecamara", notas: notasIniciais });
  },
}));
