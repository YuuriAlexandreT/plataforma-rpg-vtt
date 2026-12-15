import type {
  CriaturaDaBiblioteca as CriaturaDoContrato,
  Dificuldade,
  Encontro,
  Orcamento,
} from "@vtt/protocol";
import { dificuldade, orcamentoDoGrupo, xpDoEncontro as xpPelaBiblioteca } from "@vtt/rules-5e";
import type { NomeDoIcone } from "@vtt/ui";
import { create } from "zustand";

/*
 * Painel do Mestre de DEMONSTRAÇÃO (issue #7, parte 3): encontros da campanha
 * com a dificuldade calculada, biblioteca de criaturas e notas secretas.
 * A dificuldade segue a tabela de orçamento de XP do SRD 5.2.1 (baixa,
 * moderada e alta por personagem); a biblioteca completa vem na Etapa 4.
 */

export type { Dificuldade, Encontro, Orcamento };
export type CriaturaDaBiblioteca = CriaturaDoContrato<NomeDoIcone>;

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

export { dificuldade, orcamentoDoGrupo };

export function xpDoEncontro(encontro: Encontro): number {
  return xpPelaBiblioteca(encontro, (id) => criaturaDaBiblioteca(id)?.xp);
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
