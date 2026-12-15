import { createRoute } from "@tanstack/react-router";
import { raiz } from "../nucleo/rotas.tsx";
import { Catalogo } from "./paginas/Catalogo.tsx";
import { Creditos } from "./paginas/Creditos.tsx";

export { NaoEncontrada } from "./paginas/NaoEncontrada.tsx";

export const rotasDaPlataforma = [
  createRoute({ getParentRoute: () => raiz, path: "/catalogo", component: Catalogo }),
  createRoute({ getParentRoute: () => raiz, path: "/creditos", component: Creditos }),
] as const;
