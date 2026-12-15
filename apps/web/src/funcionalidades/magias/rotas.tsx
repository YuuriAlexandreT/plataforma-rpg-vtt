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
import { PaginaDasMagias } from "./paginas/PaginaDasMagias.tsx";

const rotaDasMagias = createRoute({
  getParentRoute: () => raiz,
  path: "/campanhas/$id/personagens/$personagemId/magias",
  beforeLoad: exigirSessao,
  loader: ({ params }) => carregarPersonagem(params),
  component: function TelaDasMagias(): ReactElement {
    // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
    const { campanha, personagem } = rotaDasMagias.useLoaderData({
      select: (dados: DadosDaFicha) => dados,
    });
    return <PaginaDasMagias campanha={campanha} personagem={personagem} />;
  },
  pendingComponent: () => <TextoDeCarga chave="magias.carregando" />,
  notFoundComponent: PersonagemNaoEncontrado,
  errorComponent: ErroDasCampanhas,
});

export const rotasDasMagias = [rotaDasMagias] as const;
