import { z } from "zod";
import {
  esquemaDeCadastro,
  esquemaDeConta,
  esquemaDeEntrada,
  esquemaDeNovaSenha,
  esquemaDePedidoDeRecuperacao,
  esquemaDeRenomeacao,
} from "./contas.js";
import {
  esquemaDeConvite,
  esquemaDeEdicaoDeCampanha,
  esquemaDeEntradaPorConvite,
  esquemaDeNovaCampanha,
  esquemaDeParticipante,
} from "./campanhas.js";
import { esquemaDeCampanha } from "./dominio/personagem.js";

/*
 * O contrato HTTP da API: cada operação com método, caminho, o que entra e o
 * que sai. A API registra as rotas a partir desta tabela, e o cliente monta as
 * chamadas com ela. Caminhos com `:nome` recebem parâmetros.
 */

/** Códigos de erro que a API devolve. O cliente traduz cada um. */
export const ERROS_DA_API = [
  "dadosInvalidos",
  "naoAutenticado",
  "semPermissao",
  "naoEncontrado",
  "credenciais",
  "emailEmUso",
  "tokenInvalido",
  "codigoInvalido",
  "jaParticipa",
  "muitasTentativas",
  "interno",
] as const;
export type ErroDaApi = (typeof ERROS_DA_API)[number];

export const esquemaDeErroDaApi = z.object({
  erro: z.enum(ERROS_DA_API),
  /** Nos dados inválidos, o primeiro erro de cada campo, como chave de tradução. */
  campos: z.record(z.string(), z.string()).optional(),
});
export type RespostaDeErro = z.output<typeof esquemaDeErroDaApi>;

export type MetodoHttp = "GET" | "POST" | "PATCH" | "DELETE";

export interface OperacaoDaApi<Entrada extends z.ZodType, Saida extends z.ZodType> {
  readonly metodo: MetodoHttp;
  readonly caminho: string;
  /** Exige sessão. */
  readonly autenticada: boolean;
  readonly entrada: Entrada;
  readonly saida: Saida;
}

function operacao<Entrada extends z.ZodType, Saida extends z.ZodType>(
  op: OperacaoDaApi<Entrada, Saida>,
): OperacaoDaApi<Entrada, Saida> {
  return op;
}

const nada = z.object({}).strict();
const vazio = z.null();

export const CONTRATO_DA_API = {
  cadastrar: operacao({
    metodo: "POST",
    caminho: "/contas",
    autenticada: false,
    entrada: esquemaDeCadastro,
    saida: esquemaDeConta,
  }),
  entrar: operacao({
    metodo: "POST",
    caminho: "/sessao",
    autenticada: false,
    entrada: esquemaDeEntrada,
    saida: esquemaDeConta,
  }),
  sair: operacao({
    metodo: "DELETE",
    caminho: "/sessao",
    autenticada: true,
    entrada: nada,
    saida: vazio,
  }),
  contaAtual: operacao({
    metodo: "GET",
    caminho: "/sessao",
    autenticada: true,
    entrada: nada,
    saida: esquemaDeConta,
  }),
  renomear: operacao({
    metodo: "PATCH",
    caminho: "/contas/eu",
    autenticada: true,
    entrada: esquemaDeRenomeacao,
    saida: esquemaDeConta,
  }),
  pedirRecuperacao: operacao({
    metodo: "POST",
    caminho: "/recuperacao",
    autenticada: false,
    entrada: esquemaDePedidoDeRecuperacao,
    // Responde igual exista ou não a conta, para não revelar e-mails.
    saida: vazio,
  }),
  definirNovaSenha: operacao({
    metodo: "POST",
    caminho: "/recuperacao/nova-senha",
    autenticada: false,
    entrada: esquemaDeNovaSenha,
    saida: vazio,
  }),
  listarCampanhas: operacao({
    metodo: "GET",
    caminho: "/campanhas",
    autenticada: true,
    entrada: nada,
    saida: z.array(esquemaDeCampanha),
  }),
  buscarCampanha: operacao({
    metodo: "GET",
    caminho: "/campanhas/:id",
    autenticada: true,
    entrada: nada,
    saida: esquemaDeCampanha,
  }),
  criarCampanha: operacao({
    metodo: "POST",
    caminho: "/campanhas",
    autenticada: true,
    entrada: esquemaDeNovaCampanha,
    saida: esquemaDeCampanha,
  }),
  editarCampanha: operacao({
    metodo: "PATCH",
    caminho: "/campanhas/:id",
    autenticada: true,
    entrada: esquemaDeEdicaoDeCampanha,
    saida: esquemaDeCampanha,
  }),
  arquivarCampanha: operacao({
    metodo: "DELETE",
    caminho: "/campanhas/:id",
    autenticada: true,
    entrada: nada,
    saida: vazio,
  }),
  listarParticipantes: operacao({
    metodo: "GET",
    caminho: "/campanhas/:id/participantes",
    autenticada: true,
    entrada: nada,
    saida: z.array(esquemaDeParticipante),
  }),
  gerarConvite: operacao({
    metodo: "POST",
    caminho: "/campanhas/:id/convites",
    autenticada: true,
    entrada: nada,
    saida: esquemaDeConvite,
  }),
  entrarPorConvite: operacao({
    metodo: "POST",
    caminho: "/convites",
    autenticada: true,
    entrada: esquemaDeEntradaPorConvite,
    saida: esquemaDeCampanha,
  }),
} as const;

export type NomeDaOperacao = keyof typeof CONTRATO_DA_API;

/** O que uma operação recebe, já validado. */
export type EntradaDe<N extends NomeDaOperacao> = z.output<(typeof CONTRATO_DA_API)[N]["entrada"]>;

/** O que uma operação devolve, já validado. */
export type SaidaDe<N extends NomeDaOperacao> = z.output<(typeof CONTRATO_DA_API)[N]["saida"]>;
