import { createRoute } from "@tanstack/react-router";
import { raiz } from "../nucleo/rotas.tsx";
import { Cadastro } from "./paginas/Cadastro.tsx";
import { Entrar } from "./paginas/Entrar.tsx";
import { RecuperarSenha } from "./paginas/RecuperarSenha.tsx";
import { TelaInicial } from "./paginas/TelaInicial.tsx";

export const rotasDaConta = [
  createRoute({ getParentRoute: () => raiz, path: "/", component: TelaInicial }),
  createRoute({ getParentRoute: () => raiz, path: "/entrar", component: Entrar }),
  createRoute({ getParentRoute: () => raiz, path: "/cadastro", component: Cadastro }),
  createRoute({ getParentRoute: () => raiz, path: "/recuperar-senha", component: RecuperarSenha }),
] as const;
