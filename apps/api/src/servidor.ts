import cookie from "@fastify/cookie";
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from "fastify";
import {
  CONTRATO_DA_API,
  esquemaDeConta,
  type Conta,
  type EntradaDe,
  type NomeDaOperacao,
  type RespostaDeErro,
  type SaidaDe,
} from "@vtt/protocol";
import type { z } from "zod";
import type { Autenticacao } from "./autenticacao.js";
import { FalhaDaApi } from "./falhas.js";

/*
 * O servidor HTTP. Cada operação do CONTRATO_DA_API vira uma rota: a entrada
 * é validada com o esquema do protocolo (400 com os campos), a sessão é
 * conferida quando a operação exige (401), e a saída é validada antes de sair.
 * As rotas próprias do Better Auth ficam em /autenticacao/*.
 */

export interface Contexto<N extends NomeDaOperacao> {
  entrada: EntradaDe<N>;
  parametros: Record<string, string>;
  /** A conta da sessão. Nas operações abertas, pode ser null. */
  conta: Conta | null;
  cabecalhos: Headers;
}

export interface Resultado<N extends NomeDaOperacao> {
  corpo: SaidaDe<N>;
  status?: number;
  /** Cabeçalhos Set-Cookie vindos do Better Auth. */
  cookies?: string[];
}

export type Tratador<N extends NomeDaOperacao> = (
  contexto: Contexto<N> & { conta: N extends OperacaoAberta ? Conta | null : Conta },
) => Promise<Resultado<N>>;

type OperacaoAberta = {
  [N in NomeDaOperacao]: (typeof CONTRATO_DA_API)[N]["autenticada"] extends false ? N : never;
}[NomeDaOperacao];

export type Tratadores = { [N in NomeDaOperacao]: Tratador<N> };

function cabecalhosDe(pedido: FastifyRequest): Headers {
  const cabecalhos = new Headers();
  for (const [nome, valor] of Object.entries(pedido.headers)) {
    if (Array.isArray(valor)) for (const v of valor) cabecalhos.append(nome, v);
    else if (valor !== undefined) cabecalhos.set(nome, valor);
  }
  return cabecalhos;
}

function errosPorCampo(erro: z.ZodError): Record<string, string> {
  const campos: Record<string, string> = {};
  for (const problema of erro.issues) {
    const campo = String(problema.path[0] ?? "");
    campos[campo] ??= problema.message;
  }
  return campos;
}

function responderErro(resposta: FastifyReply, status: number, corpo: RespostaDeErro) {
  return resposta.status(status).send(corpo);
}

export interface OpcoesDoServidor {
  autenticacao: Autenticacao;
  tratadores: Tratadores;
  /** Escreve no log os erros inesperados. */
  registrarErro?: (erro: unknown) => void;
}

export function criarServidor({
  autenticacao,
  tratadores,
  registrarErro = () => undefined,
}: OpcoesDoServidor): FastifyInstance {
  const app = Fastify({ logger: false });
  void app.register(cookie);

  // Rotas do próprio Better Auth (usadas pelo cliente dele, se um dia for preciso).
  app.all("/autenticacao/*", async (pedido, resposta) => {
    const url = new URL(pedido.url, `http://${pedido.headers.host ?? "localhost"}`);
    const corpo =
      pedido.method === "GET" || pedido.method === "HEAD" ? undefined : JSON.stringify(pedido.body);
    const respostaDoAuth = await autenticacao.handler(
      new Request(url, {
        method: pedido.method,
        headers: cabecalhosDe(pedido),
        ...(corpo === undefined ? {} : { body: corpo }),
      }),
    );
    resposta.status(respostaDoAuth.status);
    respostaDoAuth.headers.forEach((valor, nome) => {
      if (nome !== "set-cookie") void resposta.header(nome, valor);
    });
    const cookies = respostaDoAuth.headers.getSetCookie();
    if (cookies.length > 0) void resposta.header("set-cookie", cookies);
    return resposta.send(await respostaDoAuth.text());
  });

  for (const nome of Object.keys(CONTRATO_DA_API) as NomeDaOperacao[]) {
    const operacao = CONTRATO_DA_API[nome];
    const tratar = tratadores[nome] as unknown as (
      contexto: Contexto<NomeDaOperacao>,
    ) => Promise<Resultado<NomeDaOperacao>>;

    app.route({
      method: operacao.metodo,
      url: operacao.caminho,
      handler: async (pedido, resposta) => {
        try {
          const cabecalhos = cabecalhosDe(pedido);
          const bruto = operacao.metodo === "GET" ? {} : (pedido.body ?? {});
          const lido = operacao.entrada.safeParse(bruto);
          if (!lido.success) {
            return await responderErro(resposta, 400, {
              erro: "dadosInvalidos",
              campos: errosPorCampo(lido.error),
            });
          }

          let conta: Conta | null = null;
          const sessao = await autenticacao.api.getSession({ headers: cabecalhos });
          if (sessao !== null) {
            conta = esquemaDeConta.parse({
              id: sessao.user.id,
              nome: sessao.user.name,
              email: sessao.user.email,
            });
          }
          if (operacao.autenticada && conta === null) {
            return await responderErro(resposta, 401, { erro: "naoAutenticado" });
          }

          const resultado = await tratar({
            entrada: lido.data,
            parametros: pedido.params as Record<string, string>,
            conta,
            cabecalhos,
          });
          const corpo = operacao.saida.parse(resultado.corpo);
          if (resultado.cookies !== undefined && resultado.cookies.length > 0) {
            void resposta.header("set-cookie", resultado.cookies);
          }
          return await resposta.status(resultado.status ?? 200).send(corpo);
        } catch (erro) {
          if (erro instanceof FalhaDaApi) {
            return responderErro(resposta, erro.status, {
              erro: erro.erro,
              ...(erro.campos === undefined ? {} : { campos: erro.campos }),
            });
          }
          registrarErro(erro);
          return responderErro(resposta, 500, { erro: "interno" });
        }
      },
    });
  }

  return app;
}
