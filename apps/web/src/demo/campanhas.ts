import { create } from "zustand";
import type { NomeDoIcone } from "@vtt/ui";
import type {
  Atributo,
  EscolhaDeEquipamento,
  IdDaClasse,
  IdDaRaca,
  IdDoAntecedente,
} from "./criacao.ts";

/*
 * Campanhas e personagens de DEMONSTRAÇÃO, só na memória do navegador.
 * Os dados reais vêm da API na Etapa 3 e as regras de personagem na Etapa 4.
 */

export type Papel = "mestre" | "jogador";

export interface PersonagemDemo {
  id: string;
  nome: string;
  raca: string;
  classe: string;
  nivel: number;
  vidaAtual: number;
  vidaMaxima: number;
  icone: NomeDoIcone;
  idDaRaca: IdDaRaca;
  idDaClasse: IdDaClasse;
  idDoAntecedente: IdDoAntecedente;
  atributos: Record<Atributo, number>;
  /** Perícias escolhidas na classe; as do antecedente vêm dele. */
  pericias: readonly string[];
  equipamento: EscolhaDeEquipamento;
}

export interface CampanhaDemo {
  id: string;
  nome: string;
  papel: Papel;
  jogadores: number;
  /** Data e hora da próxima sessão, ou null se não houver uma marcada. */
  proximaSessao: Date | null;
  icone: NomeDoIcone;
  /** Cor do cartão, uma das cores de significado do tema. */
  cor: "vida" | "magia" | "cura" | "ouro";
  personagens: PersonagemDemo[];
}

export const CODIGO_DE_CONVITE_DEMO = "DRAGAO-42";

const campanhasIniciais: CampanhaDemo[] = [
  {
    id: "sombras-de-valdoria",
    nome: "Sombras sobre Valdoria",
    papel: "jogador",
    jogadores: 4,
    proximaSessao: new Date(2026, 11, 19, 20, 0),
    icone: "espada",
    cor: "vida",
    personagens: [
      {
        id: "thorin",
        nome: "Thorin Martelo-Rubro",
        raca: "Anão",
        classe: "Guerreiro",
        nivel: 3,
        vidaAtual: 24,
        vidaMaxima: 31,
        icone: "escudo",
        idDaRaca: "anao",
        idDaClasse: "guerreiro",
        idDoAntecedente: "soldado",
        atributos: {
          forca: 15,
          destreza: 13,
          constituicao: 14,
          inteligencia: 8,
          sabedoria: 12,
          carisma: 10,
        },
        pericias: ["Percepção", "Sobrevivência"],
        equipamento: "pacote",
      },
      {
        id: "lira",
        nome: "Lira Folha-de-Prata",
        raca: "Elfa",
        classe: "Maga",
        nivel: 1,
        vidaAtual: 7,
        vidaMaxima: 7,
        icone: "livro-de-magias",
        idDaRaca: "elfo",
        idDaClasse: "mago",
        idDoAntecedente: "sabio",
        atributos: {
          forca: 8,
          destreza: 14,
          constituicao: 13,
          inteligencia: 15,
          sabedoria: 12,
          carisma: 10,
        },
        pericias: ["Investigação", "Medicina"],
        equipamento: "pacote",
      },
      {
        id: "seren",
        nome: "Irmã Seren Alvorada",
        raca: "Humana",
        classe: "Clériga",
        nivel: 5,
        vidaAtual: 30,
        vidaMaxima: 38,
        icone: "clerigo",
        idDaRaca: "humano",
        idDaClasse: "clerigo",
        idDoAntecedente: "acolito",
        atributos: {
          forca: 13,
          destreza: 8,
          constituicao: 14,
          inteligencia: 10,
          sabedoria: 16,
          carisma: 12,
        },
        pericias: ["Medicina", "Persuasão"],
        equipamento: "pacote",
      },
    ],
  },
  {
    id: "cripta-do-rei",
    nome: "A Cripta do Rei Esquecido",
    papel: "mestre",
    jogadores: 3,
    proximaSessao: new Date(2026, 11, 21, 19, 30),
    icone: "caido",
    cor: "ouro",
    personagens: [],
  },
  {
    id: "farol-de-brumaclara",
    nome: "O Farol de Brumaclara",
    papel: "jogador",
    jogadores: 5,
    proximaSessao: null,
    icone: "magia",
    cor: "magia",
    personagens: [],
  },
];

const campanhaDoConvite: CampanhaDemo = {
  id: "torre-do-arquimago",
  nome: "A Torre do Arquimago",
  papel: "jogador",
  jogadores: 2,
  proximaSessao: null,
  icone: "pergaminho",
  cor: "cura",
  personagens: [],
};

interface EstadoDasCampanhas {
  campanhas: CampanhaDemo[];
  adicionar: (campanha: CampanhaDemo) => void;
  adicionarPersonagem: (campanhaId: string, personagem: PersonagemDemo) => void;
  reiniciar: () => void;
}

export const useCampanhasDemo = create<EstadoDasCampanhas>((definir) => ({
  campanhas: campanhasIniciais,
  adicionarPersonagem: (campanhaId, personagem) => {
    definir((estado) => ({
      campanhas: estado.campanhas.map((campanha) =>
        campanha.id === campanhaId
          ? { ...campanha, personagens: [...campanha.personagens, personagem] }
          : campanha,
      ),
    }));
  },
  adicionar: (campanha) => {
    definir((estado) => ({ campanhas: [...estado.campanhas, campanha] }));
  },
  reiniciar: () => {
    definir({ campanhas: campanhasIniciais });
  },
}));

let atrasoEmMs = 500;

/** Os testes zeram o atraso para não esperar. */
export function definirAtrasoDasCampanhas(ms: number): void {
  atrasoEmMs = ms;
}

const esperar = () => new Promise((resolver) => setTimeout(resolver, atrasoEmMs));

export async function listarCampanhasDemo(): Promise<CampanhaDemo[]> {
  await esperar();
  return useCampanhasDemo.getState().campanhas;
}

export async function buscarCampanhaDemo(id: string): Promise<CampanhaDemo | null> {
  await esperar();
  return useCampanhasDemo.getState().campanhas.find((campanha) => campanha.id === id) ?? null;
}

export type ErroDeConvite = "codigoInvalido" | "jaParticipa";

/** Aceita o código de demonstração uma vez; depois avisa que você já participa. */
export async function entrarComConviteDemo(
  codigo: string,
): Promise<{ campanha: CampanhaDemo } | { erro: ErroDeConvite }> {
  await esperar();
  if (codigo.trim().toUpperCase() !== CODIGO_DE_CONVITE_DEMO) return { erro: "codigoInvalido" };
  const estado = useCampanhasDemo.getState();
  if (estado.campanhas.some((campanha) => campanha.id === campanhaDoConvite.id)) {
    return { erro: "jaParticipa" };
  }
  estado.adicionar(campanhaDoConvite);
  return { campanha: campanhaDoConvite };
}
