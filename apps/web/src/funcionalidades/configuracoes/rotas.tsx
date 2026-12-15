import { createRoute } from "@tanstack/react-router";
import { exigirSessao, raiz } from "../nucleo/rotas.tsx";
import { Configuracoes } from "./paginas/Configuracoes.tsx";

export const rotasDasConfiguracoes = [
  createRoute({
    getParentRoute: () => raiz,
    path: "/configuracoes",
    beforeLoad: exigirSessao,
    component: Configuracoes,
  }),
] as const;
