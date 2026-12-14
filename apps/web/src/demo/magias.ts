import { create } from "zustand";
import type { PersonagemDemo } from "./campanhas.ts";
import { modificador, type Atributo, type IdDaClasse } from "./criacao.ts";
import { bonusDeProficiencia, type ValorComOrigem } from "./ficha.ts";

/*
 * Magias de EXEMPLO para o protótipo do livro de magias: uma amostra do
 * SRD 5.2.1 (CC-BY-4.0), com textos resumidos por nós. A lista completa e as
 * regras de conjuração chegam do banco do SRD e do motor na Etapa 4.
 */

export type Escola =
  | "abjuracao"
  | "adivinhacao"
  | "conjuracao"
  | "encantamento"
  | "evocacao"
  | "ilusao"
  | "necromancia"
  | "transmutacao";

export type ClasseConjuradora = Extract<IdDaClasse, "clerigo" | "mago">;

export interface MagiaDemo {
  id: string;
  nome: string;
  /** 0 é truque. */
  circulo: number;
  escola: Escola;
  tempo: string;
  alcance: string;
  duracao: string;
  concentracao?: true;
  ritual?: true;
  descricao: string;
  classes: readonly ClasseConjuradora[];
}

export const magias: readonly MagiaDemo[] = [
  // Truques
  {
    id: "chama-sagrada",
    nome: "Chama Sagrada",
    circulo: 0,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "18 m",
    duracao: "Instantânea",
    descricao: "Fogo radiante desce sobre um alvo: 1d8 de dano radiante se falhar em Destreza.",
    classes: ["clerigo"],
  },
  {
    id: "orientacao",
    nome: "Orientação",
    circulo: 0,
    escola: "adivinhacao",
    tempo: "1 ação",
    alcance: "Toque",
    duracao: "1 minuto",
    concentracao: true,
    descricao: "O aliado soma 1d4 num teste de perícia à escolha dele.",
    classes: ["clerigo"],
  },
  {
    id: "taumaturgia",
    nome: "Taumaturgia",
    circulo: 0,
    escola: "transmutacao",
    tempo: "1 ação",
    alcance: "9 m",
    duracao: "1 minuto",
    descricao: "Pequenos prodígios: voz trovejante, chamas que tremulam, tremores no chão.",
    classes: ["clerigo"],
  },
  {
    id: "luz",
    nome: "Luz",
    circulo: 0,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "Toque",
    duracao: "1 hora",
    descricao: "Um objeto brilha e ilumina 6 m ao redor.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "raio-de-fogo",
    nome: "Raio de Fogo",
    circulo: 0,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "36 m",
    duracao: "Instantânea",
    descricao: "Ataque de magia à distância: 1d10 de dano de fogo.",
    classes: ["mago"],
  },
  {
    id: "maos-magicas",
    nome: "Mãos Mágicas",
    circulo: 0,
    escola: "conjuracao",
    tempo: "1 ação",
    alcance: "9 m",
    duracao: "1 minuto",
    descricao: "Uma mão espectral manipula objetos leves a distância.",
    classes: ["mago"],
  },
  {
    id: "raio-de-gelo",
    nome: "Raio de Gelo",
    circulo: 0,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "18 m",
    duracao: "Instantânea",
    descricao: "1d8 de dano de frio e o alvo anda 3 m a menos até o seu próximo turno.",
    classes: ["mago"],
  },
  // 1º círculo
  {
    id: "bencao",
    nome: "Bênção",
    circulo: 1,
    escola: "encantamento",
    tempo: "1 ação",
    alcance: "9 m",
    duracao: "1 minuto",
    concentracao: true,
    descricao: "Até três aliados somam 1d4 nos ataques e testes de resistência.",
    classes: ["clerigo"],
  },
  {
    id: "curar-ferimentos",
    nome: "Curar Ferimentos",
    circulo: 1,
    escola: "abjuracao",
    tempo: "1 ação",
    alcance: "Toque",
    duracao: "Instantânea",
    descricao: "Recupera 2d8 + o seu modificador de conjuração em pontos de vida.",
    classes: ["clerigo"],
  },
  {
    id: "palavra-curativa",
    nome: "Palavra Curativa",
    circulo: 1,
    escola: "abjuracao",
    tempo: "1 ação bônus",
    alcance: "18 m",
    duracao: "Instantânea",
    descricao: "Recupera 2d4 + o seu modificador de conjuração a distância.",
    classes: ["clerigo"],
  },
  {
    id: "raio-guia",
    nome: "Raio Guia",
    circulo: 1,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "36 m",
    duracao: "1 rodada",
    descricao: "4d6 de dano radiante, e o próximo ataque contra o alvo tem vantagem.",
    classes: ["clerigo"],
  },
  {
    id: "escudo-da-fe",
    nome: "Escudo da Fé",
    circulo: 1,
    escola: "abjuracao",
    tempo: "1 ação bônus",
    alcance: "18 m",
    duracao: "10 minutos",
    concentracao: true,
    descricao: "+2 na CA de uma criatura.",
    classes: ["clerigo"],
  },
  {
    id: "comando",
    nome: "Comando",
    circulo: 1,
    escola: "encantamento",
    tempo: "1 ação",
    alcance: "18 m",
    duracao: "Instantânea",
    descricao: "Uma palavra de ordem: aproxime-se, largue, fuja, caia ou pare.",
    classes: ["clerigo"],
  },
  {
    id: "detectar-magia",
    nome: "Detectar Magia",
    circulo: 1,
    escola: "adivinhacao",
    tempo: "1 ação",
    alcance: "Pessoal",
    duracao: "10 minutos",
    concentracao: true,
    ritual: true,
    descricao: "Sente a presença de magia a até 9 m.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "misseis-magicos",
    nome: "Mísseis Mágicos",
    circulo: 1,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "36 m",
    duracao: "Instantânea",
    descricao: "Três dardos que nunca erram: 1d4 + 1 de dano de energia cada.",
    classes: ["mago"],
  },
  {
    id: "escudo-arcano",
    nome: "Escudo Arcano",
    circulo: 1,
    escola: "abjuracao",
    tempo: "1 reação",
    alcance: "Pessoal",
    duracao: "1 rodada",
    descricao: "+5 na CA contra o ataque que o atingiria, até o seu próximo turno.",
    classes: ["mago"],
  },
  {
    id: "armadura-arcana",
    nome: "Armadura Arcana",
    circulo: 1,
    escola: "abjuracao",
    tempo: "1 ação",
    alcance: "Toque",
    duracao: "8 horas",
    descricao: "Sem armadura, a CA passa a ser 13 + Destreza.",
    classes: ["mago"],
  },
  {
    id: "sono",
    nome: "Sono",
    circulo: 1,
    escola: "encantamento",
    tempo: "1 ação",
    alcance: "18 m",
    duracao: "1 minuto",
    concentracao: true,
    descricao: "Criaturas numa área de 1,5 m de raio podem cair no sono.",
    classes: ["mago"],
  },
  {
    id: "maos-flamejantes",
    nome: "Mãos Flamejantes",
    circulo: 1,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "Cone de 4,5 m",
    duracao: "Instantânea",
    descricao: "3d6 de dano de fogo no cone; metade com sucesso em Destreza.",
    classes: ["mago"],
  },
  {
    id: "queda-suave",
    nome: "Queda Suave",
    circulo: 1,
    escola: "transmutacao",
    tempo: "1 reação",
    alcance: "18 m",
    duracao: "1 minuto",
    descricao: "Até cinco criaturas caem devagar e não sofrem dano da queda.",
    classes: ["mago"],
  },
  // 2º círculo
  {
    id: "arma-espiritual",
    nome: "Arma Espiritual",
    circulo: 2,
    escola: "evocacao",
    tempo: "1 ação bônus",
    alcance: "18 m",
    duracao: "1 minuto",
    concentracao: true,
    descricao: "Uma arma flutuante ataca com 1d8 + o modificador de conjuração.",
    classes: ["clerigo"],
  },
  {
    id: "auxilio",
    nome: "Auxílio",
    circulo: 2,
    escola: "abjuracao",
    tempo: "1 ação",
    alcance: "9 m",
    duracao: "8 horas",
    descricao: "Até três criaturas ganham 5 pontos de vida máximos e atuais.",
    classes: ["clerigo"],
  },
  {
    id: "imobilizar-pessoa",
    nome: "Imobilizar Pessoa",
    circulo: 2,
    escola: "encantamento",
    tempo: "1 ação",
    alcance: "18 m",
    duracao: "1 minuto",
    concentracao: true,
    descricao: "Um humanoide fica paralisado se falhar em Sabedoria.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "passo-nebuloso",
    nome: "Passo Nebuloso",
    circulo: 2,
    escola: "conjuracao",
    tempo: "1 ação bônus",
    alcance: "Pessoal",
    duracao: "Instantânea",
    descricao: "Teleporta-se até 9 m para um lugar que consiga ver.",
    classes: ["mago"],
  },
  {
    id: "raio-ardente",
    nome: "Raio Ardente",
    circulo: 2,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "36 m",
    duracao: "Instantânea",
    descricao: "Três raios de fogo, cada um com 2d6 de dano.",
    classes: ["mago"],
  },
  // 3º círculo
  {
    id: "guardioes-espirituais",
    nome: "Guardiões Espirituais",
    circulo: 3,
    escola: "conjuracao",
    tempo: "1 ação",
    alcance: "Pessoal (4,5 m)",
    duracao: "10 minutos",
    concentracao: true,
    descricao: "Espíritos ao seu redor causam 3d8 de dano a inimigos que entram na área.",
    classes: ["clerigo"],
  },
  {
    id: "revivificar",
    nome: "Revivificar",
    circulo: 3,
    escola: "necromancia",
    tempo: "1 ação",
    alcance: "Toque",
    duracao: "Instantânea",
    descricao: "Traz de volta quem morreu há no máximo 1 minuto, com 1 ponto de vida.",
    classes: ["clerigo"],
  },
  {
    id: "bola-de-fogo",
    nome: "Bola de Fogo",
    circulo: 3,
    escola: "evocacao",
    tempo: "1 ação",
    alcance: "45 m",
    duracao: "Instantânea",
    descricao: "Explosão de 6 m de raio: 8d6 de dano de fogo, metade com sucesso em Destreza.",
    classes: ["mago"],
  },
  {
    id: "contramagica",
    nome: "Contramágica",
    circulo: 3,
    escola: "abjuracao",
    tempo: "1 reação",
    alcance: "18 m",
    duracao: "Instantânea",
    descricao: "Interrompe uma magia que outra criatura está conjurando.",
    classes: ["mago"],
  },
];

export function ehConjurador(classe: IdDaClasse): classe is ClasseConjuradora {
  return classe === "clerigo" || classe === "mago";
}

/** Atributo de conjuração de cada classe. */
export const atributoDeConjuracao: Record<ClasseConjuradora, Atributo> = {
  clerigo: "sabedoria",
  mago: "inteligencia",
};

/** Espaços de magia por círculo de um conjurador completo, do nível 1 ao 20 (SRD). */
const espacosPorNivel: readonly (readonly number[])[] = [
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Espaços de cada círculo: o índice 0 é o 1º círculo. */
export function espacosDeMagia(nivel: number): readonly number[] {
  return espacosPorNivel[Math.min(Math.max(nivel, 1), 20) - 1] ?? [];
}

/** Quantas magias preparadas cada classe pode ter, do nível 1 ao 20 (SRD 5.2.1). */
const preparadasPorNivel: Record<ClasseConjuradora, readonly number[]> = {
  clerigo: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  mago: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
};

export function limiteDePreparadas(classe: ClasseConjuradora, nivel: number): number {
  return preparadasPorNivel[classe][Math.min(Math.max(nivel, 1), 20) - 1] ?? 0;
}

/** Truques conhecidos: 3 até o nível 3, 4 até o 9, depois 5. */
export function quantosTruques(nivel: number): number {
  if (nivel >= 10) return 5;
  if (nivel >= 4) return 4;
  return 3;
}

function parteDeConjuracao(personagem: PersonagemDemo, classe: ClasseConjuradora) {
  const atributo = atributoDeConjuracao[classe];
  return {
    atributo,
    mod: modificador(personagem.atributos[atributo]),
    proficiencia: bonusDeProficiencia(personagem.nivel),
  };
}

const nomeDoAtributo: Record<Atributo, string> = {
  forca: "Força",
  destreza: "Destreza",
  constituicao: "Constituição",
  inteligencia: "Inteligência",
  sabedoria: "Sabedoria",
  carisma: "Carisma",
};

/** CD para resistir às suas magias: 8 + proficiência + atributo de conjuração. */
export function cdDeMagia(personagem: PersonagemDemo, classe: ClasseConjuradora): ValorComOrigem {
  const { atributo, mod, proficiencia } = parteDeConjuracao(personagem, classe);
  return {
    total: 8 + proficiencia + mod,
    partes: [
      { chave: "base", valor: 8, absoluto: true },
      { chave: "proficienciaPorNivel", valor: proficiencia, params: { nivel: personagem.nivel } },
      { chave: "atributo", valor: mod, params: { nome: nomeDoAtributo[atributo] } },
    ],
  };
}

/** Bônus de ataque com magia: proficiência + atributo de conjuração. */
export function ataqueDeMagia(
  personagem: PersonagemDemo,
  classe: ClasseConjuradora,
): ValorComOrigem {
  const { atributo, mod, proficiencia } = parteDeConjuracao(personagem, classe);
  return {
    total: proficiencia + mod,
    partes: [
      { chave: "proficienciaPorNivel", valor: proficiencia, params: { nivel: personagem.nivel } },
      { chave: "atributo", valor: mod, params: { nome: nomeDoAtributo[atributo] } },
    ],
  };
}

export interface LivroDemo {
  /** Truques que o personagem conhece. */
  truques: readonly string[];
  /** Magias que pode preparar: o grimório do mago, ou a lista toda do clérigo. */
  disponiveis: readonly string[];
  preparadas: readonly string[];
  /** Espaços gastos por círculo (índice 0 é o 1º círculo). */
  gastos: readonly number[];
}

const livrosDeExemplo: Record<string, Pick<LivroDemo, "preparadas" | "disponiveis">> = {
  lira: {
    disponiveis: [
      "misseis-magicos",
      "escudo-arcano",
      "armadura-arcana",
      "sono",
      "detectar-magia",
      "queda-suave",
    ],
    preparadas: ["misseis-magicos", "escudo-arcano", "armadura-arcana"],
  },
  seren: {
    disponiveis: [],
    preparadas: [
      "bencao",
      "curar-ferimentos",
      "palavra-curativa",
      "raio-guia",
      "escudo-da-fe",
      "arma-espiritual",
      "auxilio",
      "guardioes-espirituais",
    ],
  },
};

/** O maior círculo que o personagem consegue conjurar. */
export function maiorCirculo(nivel: number): number {
  return espacosDeMagia(nivel).length;
}

function idsDaClasse(classe: ClasseConjuradora, ate: number, deCirculo = 1): string[] {
  return magias
    .filter(
      (magia) =>
        magia.classes.includes(classe) && magia.circulo >= deCirculo && magia.circulo <= ate,
    )
    .map((magia) => magia.id);
}

export function livroInicial(personagem: PersonagemDemo): LivroDemo | null {
  const classe = personagem.idDaClasse;
  if (!ehConjurador(classe)) return null;
  const ate = maiorCirculo(personagem.nivel);
  const truques = idsDaClasse(classe, 0, 0).slice(0, quantosTruques(personagem.nivel));
  const exemplo = livrosDeExemplo[personagem.id];
  // O clérigo prepara de toda a lista da classe; o mago, só do grimório (6 magias no nível 1).
  const disponiveis =
    classe === "clerigo"
      ? idsDaClasse(classe, ate)
      : (exemplo?.disponiveis ?? idsDaClasse(classe, ate).slice(0, 6));
  return {
    truques,
    disponiveis,
    preparadas: exemplo?.preparadas ?? [],
    gastos: espacosDeMagia(personagem.nivel).map(() => 0),
  };
}

export function buscarMagia(id: string): MagiaDemo | undefined {
  return magias.find((magia) => magia.id === id);
}

interface EstadoDasMagias {
  porPersonagem: Record<string, LivroDemo>;
  /** Prepara ou despreparada; recusa se o limite já foi atingido. */
  alternarPreparada: (personagem: PersonagemDemo, magiaId: string) => boolean;
  /** Gasta um espaço do círculo, ou devolve se todos já estiverem gastos daquele ponto. */
  definirGastos: (personagem: PersonagemDemo, circulo: number, gastos: number) => void;
  descansoLongo: (personagem: PersonagemDemo) => void;
  reiniciar: () => void;
}

export const useMagias = create<EstadoDasMagias>((definir, ler) => {
  function livroDe(personagem: PersonagemDemo): LivroDemo | null {
    return ler().porPersonagem[personagem.id] ?? livroInicial(personagem);
  }
  function salvar(personagem: PersonagemDemo, livro: LivroDemo) {
    definir((estado) => ({ porPersonagem: { ...estado.porPersonagem, [personagem.id]: livro } }));
  }
  return {
    porPersonagem: {},
    alternarPreparada: (personagem, magiaId) => {
      const livro = livroDe(personagem);
      if (livro === null || !ehConjurador(personagem.idDaClasse)) return false;
      if (livro.preparadas.includes(magiaId)) {
        salvar(personagem, {
          ...livro,
          preparadas: livro.preparadas.filter((id) => id !== magiaId),
        });
        return true;
      }
      const limite = limiteDePreparadas(personagem.idDaClasse, personagem.nivel);
      if (livro.preparadas.length >= limite || !livro.disponiveis.includes(magiaId)) return false;
      salvar(personagem, { ...livro, preparadas: [...livro.preparadas, magiaId] });
      return true;
    },
    definirGastos: (personagem, circulo, gastos) => {
      const livro = livroDe(personagem);
      if (livro === null) return;
      const total = espacosDeMagia(personagem.nivel)[circulo - 1] ?? 0;
      salvar(personagem, {
        ...livro,
        gastos: livro.gastos.map((atual, indice) =>
          indice === circulo - 1 ? Math.min(Math.max(gastos, 0), total) : atual,
        ),
      });
    },
    descansoLongo: (personagem) => {
      const livro = livroDe(personagem);
      if (livro === null) return;
      salvar(personagem, { ...livro, gastos: livro.gastos.map(() => 0) });
    },
    reiniciar: () => {
      definir({ porPersonagem: {} });
    },
  };
});

export function useLivroDo(personagem: PersonagemDemo): LivroDemo | null {
  const salvo = useMagias((estado) => estado.porPersonagem[personagem.id]);
  return salvo ?? livroInicial(personagem);
}
