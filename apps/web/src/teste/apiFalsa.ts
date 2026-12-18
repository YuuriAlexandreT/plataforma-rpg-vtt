import type { Buscar } from "../funcionalidades/nucleo/dados/http.ts";

/*
 * Uma API de mentira para os testes do web: responde por método e caminho,
 * como a de verdade, e guarda as chamadas. Cada teste declara só as rotas que
 * usa; as outras respondem 404.
 */

export interface RespostaFalsa {
  status?: number;
  corpo: unknown;
}

export type RotasFalsas = Record<string, (corpo: unknown) => RespostaFalsa>;

export interface ApiFalsa {
  buscar: Buscar;
  chamadas: { metodo: string; caminho: string; corpo: unknown }[];
}

export function criarApiFalsa(rotas: RotasFalsas): ApiFalsa {
  const chamadas: ApiFalsa["chamadas"] = [];
  const buscar: Buscar = (endereco, opcoes) => {
    const metodo = opcoes.method ?? "GET";
    const caminho = endereco.replace(/^\/api/, "");
    const corpo: unknown = typeof opcoes.body === "string" ? JSON.parse(opcoes.body) : undefined;
    chamadas.push({ metodo, caminho, corpo });
    const rota = rotas[`${metodo} ${caminho}`];
    const resposta = rota?.(corpo) ?? { status: 404, corpo: { erro: "naoEncontrado" } };
    return Promise.resolve(
      new Response(JSON.stringify(resposta.corpo), {
        status: resposta.status ?? 200,
        headers: { "content-type": "application/json" },
      }),
    );
  };
  return { buscar, chamadas };
}
