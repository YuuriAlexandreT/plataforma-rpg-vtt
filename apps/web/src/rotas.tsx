import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  type RouterHistory,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Cadastro } from "./paginas/Cadastro.tsx";
import { Campanhas } from "./paginas/Campanhas.tsx";
import { Catalogo } from "./paginas/Catalogo.tsx";
import { Creditos } from "./paginas/Creditos.tsx";
import { Entrar } from "./paginas/Entrar.tsx";
import { NaoEncontrada } from "./paginas/NaoEncontrada.tsx";
import { RecuperarSenha } from "./paginas/RecuperarSenha.tsx";
import { TelaInicial } from "./paginas/TelaInicial.tsx";

function Raiz() {
  const { t } = useTranslation();
  const titulo = t("app.titulo");
  useEffect(() => {
    document.title = titulo;
  }, [titulo]);
  return <Outlet />;
}

const raiz = createRootRoute({ component: Raiz, notFoundComponent: NaoEncontrada });

const arvore = raiz.addChildren([
  createRoute({ getParentRoute: () => raiz, path: "/", component: TelaInicial }),
  createRoute({ getParentRoute: () => raiz, path: "/entrar", component: Entrar }),
  createRoute({ getParentRoute: () => raiz, path: "/cadastro", component: Cadastro }),
  createRoute({ getParentRoute: () => raiz, path: "/recuperar-senha", component: RecuperarSenha }),
  createRoute({ getParentRoute: () => raiz, path: "/campanhas", component: Campanhas }),
  createRoute({ getParentRoute: () => raiz, path: "/catalogo", component: Catalogo }),
  createRoute({ getParentRoute: () => raiz, path: "/creditos", component: Creditos }),
]);

/** O app usa o histórico do navegador; os testes passam um histórico em memória. */
export function criarRoteador(historico?: RouterHistory) {
  return createRouter({
    routeTree: arvore,
    ...(historico === undefined ? {} : { history: historico }),
  });
}

export type Roteador = ReturnType<typeof criarRoteador>;

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof criarRoteador>;
  }
}
