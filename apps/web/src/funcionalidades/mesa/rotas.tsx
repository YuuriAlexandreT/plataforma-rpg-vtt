import { createRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import type { CampanhaDemo } from "../nucleo/demo/campanhas.ts";
import {
  CampanhaNaoEncontrada,
  carregarCampanha,
  carregarPersonagem,
  ErroDasCampanhas,
  exigirSessao,
  PersonagemNaoEncontrado,
  raiz,
  TextoDeCarga,
  type DadosDaFicha,
} from "../nucleo/rotas.tsx";
import { Mesa } from "./paginas/Mesa.tsx";

function TelaDaMesa(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const { campanha, personagem } = rotaDaMesa.useLoaderData({
    select: (dados: DadosDaFicha) => dados,
  });
  const { tokens } = rotaDaMesa.useSearch({ select: (busca: { tokens: number }) => busca });
  return <Mesa campanha={campanha} personagem={personagem} extras={tokens} />;
}

const rotaDaMesa = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/mesa/$personagemId",
  // ?tokens=200 enche a cena de criaturas para medir o desempenho do mapa.
  validateSearch: (busca: Record<string, unknown>): { tokens: number } => {
    const tokens = Number(busca["tokens"]);
    return { tokens: Number.isInteger(tokens) && tokens > 0 ? Math.min(tokens, 500) : 0 };
  },
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: TelaDaMesa,
  pendingComponent: () => <TextoDeCarga chave="ficha.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

function TelaDaMesaDoMestre(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDaMesaDoMestre.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return <Mesa campanha={campanha} />;
}

const rotaDaMesaDoMestre = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/mesa",
  beforeLoad: exigirSessao,
  loader: ({ params }): Promise<CampanhaDemo> => carregarCampanha(params.id, true),
  component: TelaDaMesaDoMestre,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

export const rotasDaMesa = [rotaDaMesa, rotaDaMesaDoMestre] as const;
