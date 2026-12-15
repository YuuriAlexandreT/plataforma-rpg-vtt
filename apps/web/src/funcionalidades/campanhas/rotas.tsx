import { createRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { listarCampanhasDemo } from "../nucleo/demo/campanhas.ts";
import {
  CampanhaNaoEncontrada,
  carregarCampanha,
  ErroDasCampanhas,
  exigirSessao,
  raiz,
  TextoDeCarga,
} from "../nucleo/rotas.tsx";
import { Campanhas } from "./paginas/Campanhas.tsx";
import { SelecaoDePersonagem } from "./paginas/SelecaoDePersonagem.tsx";

const rotaDasCampanhas = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas",
  beforeLoad: exigirSessao,
  loader: () => listarCampanhasDemo(),
  component: function TelaDasCampanhas(): ReactElement {
    return <Campanhas campanhas={rotaDasCampanhas.useLoaderData()} />;
  },
  pendingComponent: () => <TextoDeCarga chave="campanhas.carregando" />,
  errorComponent: ErroDasCampanhas,
});

const rotaDaCampanha = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarCampanha(params.id),
  component: function TelaDaCampanha(): ReactElement {
    return <SelecaoDePersonagem campanha={rotaDaCampanha.useLoaderData()} />;
  },
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

export const rotasDasCampanhas = [rotaDasCampanhas, rotaDaCampanha] as const;
