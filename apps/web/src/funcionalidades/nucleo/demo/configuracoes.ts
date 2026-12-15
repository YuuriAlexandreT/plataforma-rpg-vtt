import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/*
 * Preferências do jogador. Ficam no navegador (localStorage) e valem para
 * todas as contas deste aparelho. Na Etapa 3 passam a ser salvas na conta.
 */

export const tamanhosDoTexto = ["normal", "grande", "muito-grande"] as const;
export type TamanhoDoTexto = (typeof tamanhosDoTexto)[number];

export interface Configuracoes {
  tamanhoDoTexto: TamanhoDoTexto;
  reduzirAnimacoes: boolean;
  /** Volumes de 0 a 100. O som chega com a mesa de jogo. */
  volumeGeral: number;
  volumeDaMusica: number;
  volumeDosEfeitos: number;
}

export const configuracoesPadrao: Configuracoes = {
  tamanhoDoTexto: "normal",
  reduzirAnimacoes: false,
  volumeGeral: 80,
  volumeDaMusica: 60,
  volumeDosEfeitos: 80,
};

interface EstadoDasConfiguracoes extends Configuracoes {
  alterar: (mudancas: Partial<Configuracoes>) => void;
  restaurarPadrao: () => void;
}

export const useConfiguracoes = create<EstadoDasConfiguracoes>()(
  persist(
    (definir) => ({
      ...configuracoesPadrao,
      alterar: (mudancas) => {
        definir(mudancas);
      },
      restaurarPadrao: () => {
        definir(configuracoesPadrao);
      },
    }),
    { name: "vtt:configuracoes", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

/** Reflete as preferências visuais no <html>, onde o tema as aplica. */
export function aplicarNoDocumento(
  { tamanhoDoTexto, reduzirAnimacoes }: Pick<Configuracoes, "tamanhoDoTexto" | "reduzirAnimacoes">,
  html: HTMLElement = document.documentElement,
): void {
  if (tamanhoDoTexto === "normal") html.removeAttribute("data-tamanho-do-texto");
  else html.setAttribute("data-tamanho-do-texto", tamanhoDoTexto);
  html.toggleAttribute("data-reduzir-animacoes", reduzirAnimacoes);
}
