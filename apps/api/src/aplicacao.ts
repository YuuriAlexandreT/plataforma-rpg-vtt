import {
  criarRepositorioDeCampanhas,
  criarRepositorioDeConvites,
  type PrismaClient,
} from "@vtt/db";
import type { FastifyInstance } from "fastify";
import { criarAutenticacao, type Autenticacao } from "./autenticacao.js";
import type { Carteiro } from "./carteiro.js";
import { tratadoresDeCampanhas } from "./rotas/campanhas.js";
import { tratadoresDeContas } from "./rotas/contas.js";
import { criarServidor } from "./servidor.js";

/** Tudo que a API recebe de fora. Os testes trocam o relógio, o sorteio e o carteiro. */
export interface DependenciasDaApi {
  banco: PrismaClient;
  segredo: string;
  urlDaApi: string;
  urlDoWeb: string;
  carteiro: Carteiro;
  agora: () => Date;
  sortear: () => number;
  limitarTentativas: boolean;
  registrarErro?: (erro: unknown) => void;
}

export const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

export interface Api {
  servidor: FastifyInstance;
  autenticacao: Autenticacao;
}

export function criarApi(dep: DependenciasDaApi): Api {
  const autenticacao = criarAutenticacao({
    banco: dep.banco,
    segredo: dep.segredo,
    urlDaApi: dep.urlDaApi,
    urlDoWeb: dep.urlDoWeb,
    carteiro: dep.carteiro,
    limitarTentativas: dep.limitarTentativas,
  });
  const servidor = criarServidor({
    autenticacao,
    ...(dep.registrarErro === undefined ? {} : { registrarErro: dep.registrarErro }),
    tratadores: {
      ...tratadoresDeContas(autenticacao),
      ...tratadoresDeCampanhas({
        campanhas: criarRepositorioDeCampanhas(dep.banco),
        convites: criarRepositorioDeConvites(dep.banco),
        agora: dep.agora,
        sortear: dep.sortear,
        validadeDoConvite: SETE_DIAS,
      }),
    },
  });
  return { servidor, autenticacao };
}
