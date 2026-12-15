import type { ClasseConjuradora, Escola, LivroDeMagias, Magia } from "@vtt/protocol";
import { MAGIAS_DA_AMOSTRA } from "@vtt/content-srd";
import { create } from "zustand";
import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import {
  ATRIBUTO_DE_CONJURACAO,
  ehConjurador,
  espacosDeMagia,
  limiteDePreparadas,
  maiorCirculo,
  quantosTruques,
} from "@vtt/rules-5e";

/*
 * Magias de EXEMPLO para o protótipo do livro de magias: uma amostra do
 * SRD 5.2.1 (CC-BY-4.0), com textos resumidos por nós. A lista completa e as
 * regras de conjuração chegam do banco do SRD e do motor na Etapa 4.
 */

export type { ClasseConjuradora, Escola };
export type MagiaDemo = Magia;
export type LivroDemo = LivroDeMagias;

export const magias: readonly MagiaDemo[] = MAGIAS_DA_AMOSTRA;

export { ehConjurador, espacosDeMagia, limiteDePreparadas, maiorCirculo, quantosTruques };
export { ataqueDeMagia, cdDeMagia } from "../../personagem/index.ts";

/** Atributo de conjuração de cada classe. */
export const atributoDeConjuracao = ATRIBUTO_DE_CONJURACAO;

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
