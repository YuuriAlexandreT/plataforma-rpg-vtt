import { create } from "zustand";

/*
 * Condução da sessão de DEMONSTRAÇÃO (issue #7, modo Sessão do espaço do Mestre):
 * em que cartão do roteiro o grupo está, o que já foi revelado, o que o Palco
 * mostra e o registro do que aconteceu. Fica só neste navegador; com o servidor
 * (Etapa 3 em diante), o Palco passa a mudar a tela dos jogadores.
 */

export const opcoesDoPalco = ["mesa", "retrato", "pausa"] as const;
export type OpcaoDoPalco = (typeof opcoesDoPalco)[number];

/** O que entra no registro: o texto é montado na tela, com a tradução. */
export type EntradaDoRegistro =
  | { id: number; tipo: "seguiu" | "voltou" | "revelou" | "leu"; titulo: string }
  | { id: number; tipo: "palco"; palco: OpcaoDoPalco };

/** Cartão onde a sessão de exemplo começa: o grupo acabou de chegar aos portões. */
export const CARTAO_INICIAL = "portoes";

interface EstadoDaConducao {
  atual: string;
  /** Cartões por onde o grupo passou, do mais antigo ao mais recente. */
  anteriores: string[];
  revelados: string[];
  palco: OpcaoDoPalco;
  registro: EntradaDoRegistro[];
  /** Leva o grupo a outro cartão e anota no registro. */
  irPara: (id: string, titulo: string) => void;
  /** Volta ao cartão anterior; não faz nada se não houver um. */
  voltar: (titulo: string) => void;
  /** Marca o cartão como revelado aos jogadores; revelar de novo não repete no registro. */
  revelar: (id: string, titulo: string) => void;
  /** Anota no registro que o texto do cartão foi lido em voz alta. */
  anotarLeitura: (titulo: string) => void;
  mudarPalco: (palco: OpcaoDoPalco) => void;
  reiniciar: () => void;
}

let contador = 0;

function entrada<T extends Omit<EntradaDoRegistro, "id">>(dados: T): T & { id: number } {
  contador += 1;
  return { ...dados, id: contador };
}

const inicial = {
  atual: CARTAO_INICIAL,
  anteriores: [] as string[],
  revelados: [] as string[],
  palco: "mesa" as OpcaoDoPalco,
  registro: [] as EntradaDoRegistro[],
};

export const useConducao = create<EstadoDaConducao>()((definir) => ({
  ...inicial,
  irPara: (id, titulo) => {
    definir((estado) =>
      estado.atual === id
        ? estado
        : {
            atual: id,
            anteriores: [...estado.anteriores, estado.atual],
            registro: [...estado.registro, entrada({ tipo: "seguiu" as const, titulo })],
          },
    );
  },
  voltar: (titulo) => {
    definir((estado) => {
      const anterior = estado.anteriores.at(-1);
      if (anterior === undefined) return estado;
      return {
        atual: anterior,
        anteriores: estado.anteriores.slice(0, -1),
        registro: [...estado.registro, entrada({ tipo: "voltou" as const, titulo })],
      };
    });
  },
  revelar: (id, titulo) => {
    definir((estado) =>
      estado.revelados.includes(id)
        ? estado
        : {
            revelados: [...estado.revelados, id],
            registro: [...estado.registro, entrada({ tipo: "revelou" as const, titulo })],
          },
    );
  },
  anotarLeitura: (titulo) => {
    definir((estado) => ({
      registro: [...estado.registro, entrada({ tipo: "leu" as const, titulo })],
    }));
  },
  mudarPalco: (palco) => {
    definir((estado) =>
      estado.palco === palco
        ? estado
        : { palco, registro: [...estado.registro, entrada({ tipo: "palco" as const, palco })] },
    );
  },
  reiniciar: () => {
    contador = 0;
    definir(inicial);
  },
}));
