import type { ContaDemo } from "../demo/contas.ts";
import type { CampanhaDemo, ErroDeConvite } from "../demo/campanhas.ts";

/*
 * A fonte de dados do web: as mesmas operações, servidas pela demonstração
 * (memória do navegador) ou pela API de verdade. As telas usam só esta
 * interface, por `useDados()` ou `dados()`; qual fonte vale é decidido uma
 * vez, em `fonte.ts`.
 */

export type ContaDaSessao = ContaDemo;

/** Falhas de conta que a tela mostra com texto próprio (formularios.erros.*). */
export type ErroDeConta = "credenciais" | "emailEmUso" | "tokenInvalido" | "muitasTentativas";

export class FalhaDeConta extends Error {
  constructor(readonly codigo: ErroDeConta) {
    super(codigo);
    this.name = "FalhaDeConta";
  }
}

export type ResultadoDoConvite = { campanha: CampanhaDemo } | { erro: ErroDeConvite };

export interface FonteDeDados {
  readonly tipo: "demo" | "api";
  /** Conta do atalho "Entrar com a conta de teste", quando a fonte tem uma. */
  readonly contaDeTeste?: { email: string; senha: string };
  readonly contas: {
    entrar: (email: string, senha: string) => Promise<ContaDaSessao>;
    cadastrar: (nome: string, email: string, senha: string) => Promise<ContaDaSessao>;
    sair: () => Promise<void>;
    /** A conta da sessão guardada (cookie), ou null. */
    contaAtual: () => Promise<ContaDaSessao | null>;
    renomear: (nome: string) => Promise<ContaDaSessao>;
    pedirRecuperacao: (email: string) => Promise<void>;
    definirNovaSenha: (token: string, senha: string) => Promise<void>;
  };
  readonly campanhas: {
    listar: () => Promise<CampanhaDemo[]>;
    buscar: (id: string) => Promise<CampanhaDemo | null>;
    entrarPorConvite: (codigo: string) => Promise<ResultadoDoConvite>;
  };
}
