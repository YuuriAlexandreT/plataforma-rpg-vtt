import {
  CONTRATO_DA_API,
  esquemaDeErroDaApi,
  type EntradaDe,
  type ErroDaApi,
  type NomeDaOperacao,
  type SaidaDe,
} from "@vtt/protocol";

/*
 * Cliente HTTP da API, montado sobre o CONTRATO_DA_API: o caminho, o método
 * e a validação da resposta vêm do protocolo. Os cookies de sessão vão junto
 * (mesma origem: o Vite repassa /api para a API em desenvolvimento).
 */

export class FalhaDaApi extends Error {
  constructor(
    readonly status: number,
    readonly erro: ErroDaApi,
    readonly campos: Record<string, string> = {},
  ) {
    super(erro);
    this.name = "FalhaDaApi";
  }
}

export type Buscar = (endereco: string, opcoes: RequestInit) => Promise<Response>;

export type ChamarApi = <N extends NomeDaOperacao>(
  nome: N,
  ...argumentos: EntradaDe<N> extends Record<string, never>
    ? [entrada?: EntradaDe<N>, parametros?: Record<string, string>]
    : [entrada: EntradaDe<N>, parametros?: Record<string, string>]
) => Promise<SaidaDe<N>>;

function montarCaminho(caminho: string, parametros: Record<string, string>): string {
  return caminho.replace(/:([a-z]+)/g, (_, nome: string) =>
    encodeURIComponent(parametros[nome] ?? ""),
  );
}

export function criarClienteHttp(base: string, buscar: Buscar = fetch): ChamarApi {
  return (async (nome: NomeDaOperacao, entrada?: unknown, parametros = {}) => {
    const operacao = CONTRATO_DA_API[nome];
    const comCorpo = operacao.metodo !== "GET" && operacao.metodo !== "DELETE";
    const resposta = await buscar(`${base}${montarCaminho(operacao.caminho, parametros)}`, {
      method: operacao.metodo,
      credentials: "include",
      headers: comCorpo ? { "content-type": "application/json" } : {},
      ...(comCorpo ? { body: JSON.stringify(entrada ?? {}) } : {}),
    });
    const corpo: unknown = await resposta.json();
    if (!resposta.ok) {
      const lido = esquemaDeErroDaApi.safeParse(corpo);
      throw lido.success
        ? new FalhaDaApi(resposta.status, lido.data.erro, lido.data.campos)
        : new FalhaDaApi(resposta.status, "interno");
    }
    return operacao.saida.parse(corpo);
  }) as ChamarApi;
}
