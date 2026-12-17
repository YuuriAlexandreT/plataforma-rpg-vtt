import { criarBancoDeTeste, type BancoDeTeste } from "@vtt/db/teste";
import { criarApi, type Api } from "../aplicacao.js";
import { criarCarteiroDeRegistro, type CarteiroDeRegistro } from "../carteiro.js";

/*
 * API de teste: banco próprio (um esquema do PostgreSQL), relógio fixo,
 * sorteio previsível e carteiro que guarda as mensagens.
 */

export interface ApiDeTeste extends Api {
  banco: BancoDeTeste;
  carteiro: CarteiroDeRegistro;
  relogio: { agora: Date };
  descartar: () => Promise<void>;
}

export function criarApiDeTeste(sorteios: number[] = []): ApiDeTeste {
  const banco = criarBancoDeTeste();
  const carteiro = criarCarteiroDeRegistro();
  const relogio = { agora: new Date("2026-12-16T12:00:00Z") };
  let indice = 0;
  const api = criarApi({
    banco: banco.cliente,
    segredo: "segredo-de-teste-com-mais-de-32-caracteres",
    urlDaApi: "http://localhost:3000",
    urlDoWeb: "http://localhost:5173",
    carteiro,
    agora: () => relogio.agora,
    sortear: () => sorteios[indice++ % Math.max(sorteios.length, 1)] ?? 0,
    limitarTentativas: false,
  });
  return {
    ...api,
    banco,
    carteiro,
    relogio,
    descartar: async () => {
      await api.servidor.close();
      await banco.descartar();
    },
  };
}

/** Um navegador de mentira: guarda os cookies entre as chamadas. */
export function criarNavegador(api: Api) {
  const cookies = new Map<string, string>();
  return async function chamar(metodo: string, caminho: string, corpo?: unknown) {
    const cabecalhoDeCookie = [...cookies].map(([nome, valor]) => `${nome}=${valor}`).join("; ");
    const resposta = await api.servidor.inject({
      method: metodo as "GET",
      url: caminho,
      headers: {
        origin: "http://localhost:5173",
        ...(cabecalhoDeCookie === "" ? {} : { cookie: cabecalhoDeCookie }),
      },
      ...(corpo === undefined ? {} : { payload: corpo as object }),
    });
    for (const recebido of resposta.cookies) {
      if (recebido.value === "" || recebido.maxAge === 0) cookies.delete(recebido.name);
      else cookies.set(recebido.name, recebido.value);
    }
    return { status: resposta.statusCode, corpo: resposta.json<unknown>() as never };
  };
}
