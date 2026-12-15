import { create } from "zustand";
import type { ContaDemo } from "./contas.ts";

/** Quem entrou no protótipo. Fica só na memória: recarregar a página sai da conta. */
interface EstadoDaSessao {
  conta: ContaDemo | null;
  entrar: (conta: ContaDemo) => void;
  sair: () => void;
  renomear: (nome: string) => void;
}

export const useSessao = create<EstadoDaSessao>((definir) => ({
  conta: null,
  entrar: (conta) => {
    definir({ conta });
  },
  sair: () => {
    definir({ conta: null });
  },
  renomear: (nome) => {
    definir((estado) => (estado.conta === null ? estado : { conta: { ...estado.conta, nome } }));
  },
}));
