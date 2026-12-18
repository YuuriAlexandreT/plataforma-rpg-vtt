import { createRoute, type SearchSchemaInput } from "@tanstack/react-router";
import type { ReactElement } from "react";
import { raiz } from "../nucleo/rotas.tsx";
import { Cadastro } from "./paginas/Cadastro.tsx";
import { Entrar } from "./paginas/Entrar.tsx";
import { NovaSenha } from "./paginas/NovaSenha.tsx";
import { RecuperarSenha } from "./paginas/RecuperarSenha.tsx";
import { TelaInicial } from "./paginas/TelaInicial.tsx";

function TelaDeNovaSenha(): ReactElement {
  // O tipo do roteador registrado é circular neste arquivo; o select tipado evita o any.
  const { token } = rotaDaNovaSenha.useSearch({ select: (busca: { token: string }) => busca });
  return <NovaSenha token={token} />;
}

const rotaDaNovaSenha = createRoute({
  getParentRoute: () => raiz,
  path: "/nova-senha",
  validateSearch: (busca: { token?: unknown } & SearchSchemaInput): { token: string } => ({
    token: typeof busca["token"] === "string" ? busca["token"] : "",
  }),
  component: TelaDeNovaSenha,
});

export const rotasDaConta = [
  createRoute({ getParentRoute: () => raiz, path: "/", component: TelaInicial }),
  createRoute({ getParentRoute: () => raiz, path: "/entrar", component: Entrar }),
  createRoute({ getParentRoute: () => raiz, path: "/cadastro", component: Cadastro }),
  createRoute({ getParentRoute: () => raiz, path: "/recuperar-senha", component: RecuperarSenha }),
  rotaDaNovaSenha,
] as const;
