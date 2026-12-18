import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/*
 * Preferências do jogador. Ficam no navegador (localStorage) e valem para
 * todas as contas deste aparelho. Na Etapa 3 passam a ser salvas na conta.
 */

export const tamanhosDoTexto = ["normal", "grande", "muito-grande"] as const;
export type TamanhoDoTexto = (typeof tamanhosDoTexto)[number];

/** Animados: um d20 gira e para no resultado. Rápidos: o número aparece na hora. */
export const modosDosDados = ["animados", "rapidos"] as const;
export type ModoDosDados = (typeof modosDosDados)[number];

export interface Configuracoes {
  tamanhoDoTexto: TamanhoDoTexto;
  reduzirAnimacoes: boolean;
  altoContraste: boolean;
  dados: ModoDosDados;
  /** Volumes de 0 a 100. O som chega com a mesa de jogo. */
  volumeGeral: number;
  volumeDaMusica: number;
  volumeDosEfeitos: number;
}

export const configuracoesPadrao: Configuracoes = {
  tamanhoDoTexto: "normal",
  reduzirAnimacoes: false,
  altoContraste: false,
  dados: "animados",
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
  {
    tamanhoDoTexto,
    reduzirAnimacoes,
    altoContraste,
  }: Pick<Configuracoes, "tamanhoDoTexto" | "reduzirAnimacoes" | "altoContraste">,
  html: HTMLElement = document.documentElement,
): void {
  if (tamanhoDoTexto === "normal") html.removeAttribute("data-tamanho-do-texto");
  else html.setAttribute("data-tamanho-do-texto", tamanhoDoTexto);
  html.toggleAttribute("data-reduzir-animacoes", reduzirAnimacoes);
  html.toggleAttribute("data-alto-contraste", altoContraste);
}

/** Os dados giram só se o jogador quer animação e não pediu para reduzir os movimentos. */
export function dadosAnimados({
  dados,
  reduzirAnimacoes,
}: Pick<Configuracoes, "dados" | "reduzirAnimacoes">): boolean {
  if (dados === "rapidos" || reduzirAnimacoes) return false;
  return (
    typeof matchMedia !== "function" || !matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
