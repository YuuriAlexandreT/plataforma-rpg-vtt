import { createRoute } from "@tanstack/react-router";
import type { ReactElement } from "react";
import {
  carregarPersonagem,
  ErroDasCampanhas,
  exigirSessao,
  PersonagemNaoEncontrado,
  raiz,
  TextoDeCarga,
  type DadosDaFicha,
} from "../nucleo/rotas.tsx";
import { PaginaDoInventario } from "./paginas/PaginaDoInventario.tsx";

const rotaDoInventario = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/personagens/$personagemId/inventario",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: function TelaDoInventario(): ReactElement {
    // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
    const { campanha, personagem } = rotaDoInventario.useLoaderData({
      select: (dados: DadosDaFicha) => dados,
    });
    return <PaginaDoInventario campanha={campanha} personagem={personagem} />;
  },
  pendingComponent: () => <TextoDeCarga chave="inventario.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

export const rotasDoInventario = [rotaDoInventario] as const;
