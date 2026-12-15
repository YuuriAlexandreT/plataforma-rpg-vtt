import { createRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import type { CampanhaDemo } from "../nucleo/demo/campanhas.ts";
import {
  CampanhaNaoEncontrada,
  carregarCampanha,
  ErroDasCampanhas,
  exigirSessao,
  raiz,
  TextoDeCarga,
} from "../nucleo/rotas.tsx";
import { EditorDeCena } from "./paginas/EditorDeCena.tsx";
import { EspacoDoMestre } from "./paginas/EspacoDoMestre.tsx";
import { PainelDoMestre } from "./paginas/PainelDoMestre.tsx";
import { Roteiro } from "./paginas/Roteiro.tsx";

function TelaDoEditor(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoEditor.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return <EditorDeCena campanha={campanha} />;
}

const rotaDoEditor = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/editor",
  beforeLoad: exigirSessao,
  loader: ({ params }): Promise<CampanhaDemo> => carregarCampanha(params.id),
  component: TelaDoEditor,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function TelaDoPainel(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoPainel.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return <PainelDoMestre campanha={campanha} />;
}

const rotaDoPainel = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/painel",
  beforeLoad: exigirSessao,
  loader: ({ params }): Promise<CampanhaDemo> => carregarCampanha(params.id),
  component: TelaDoPainel,
  pendingComponent: () => <TextoDeCarga chave="selecao.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

function TelaDoEspacoDoMestre(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const campanha = rotaDoEspacoDoMestre.useLoaderData({ select: (dados: CampanhaDemo) => dados });
  return (
    <EspacoDoMestre campanha={campanha}>
      <Roteiro />
    </EspacoDoMestre>
  );
}

const rotaDoEspacoDoMestre = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/mestre",
  beforeLoad: exigirSessao,
  loader: ({ params }): Promise<CampanhaDemo> => carregarCampanha(params.id, true),
  component: TelaDoEspacoDoMestre,
  pendingComponent: () => <TextoDeCarga chave="mestre.carregando" />,
  notFoundComponent: CampanhaNaoEncontrada,
  errorComponent: ErroDasCampanhas,
});

export const rotasDoMestre = [rotaDoEditor, rotaDoPainel, rotaDoEspacoDoMestre] as const;
