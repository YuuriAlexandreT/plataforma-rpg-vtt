import { createRoute, type SearchSchemaInput } from "@tanstack/react-router";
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
import { passos, type Passo } from "./estado/criacao.ts";
import { CriadorDePersonagem } from "./paginas/CriadorDePersonagem.tsx";
import { Ficha } from "./paginas/Ficha.tsx";

function ehPasso(valor: unknown): valor is Passo {
  return typeof valor === "string" && (passos as readonly string[]).includes(valor);
}

function TelaDoCriador(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoCriador.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  const { passo } = rotaDoCriador.useSearch({ select: (busca: { passo: Passo }) => busca });
  return <CriadorDePersonagem campanha={campanha} passo={passo} />;
}

const rotaDoCriador = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/novo-personagem",
  // Sem ?passo, o criador abre na raça: o parâmetro é opcional para os links.
  validateSearch: (busca: { passo?: unknown } & SearchSchemaInput): { passo: Passo } => ({
    passo: ehPasso(busca["passo"]) ? busca["passo"] : "raca",
  }),
  beforeLoad: exigirSessao,
  loader: ({ params }): Promise<CampanhaDemo> => carregarCampanha(params.id),
  component: TelaDoCriador,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

const rotaDaFicha = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/personagens/$personagemId",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: function TelaDaFicha(): ReactElement {
    // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
    const { campanha, personagem } = rotaDaFicha.useLoaderData({
      select: (dados: DadosDaFicha) => dados,
    });
    return <Ficha campanha={campanha} personagem={personagem} />;
  },
  pendingComponent: () => <TextoDeCarga chave="ficha.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

export const rotasDoPersonagem = [rotaDoCriador, rotaDaFicha] as const;
