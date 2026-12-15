import { createRouter, type RouterHistory } from "@tanstack/react-router";
import { rotasDasCampanhas } from "./funcionalidades/campanhas/index.ts";
import { rotasDasConfiguracoes } from "./funcionalidades/configuracoes/index.ts";
import { rotasDaConta } from "./funcionalidades/conta/index.ts";
import { rotasDoInventario } from "./funcionalidades/inventario/index.ts";
import { rotasDasMagias } from "./funcionalidades/magias/index.ts";
import { rotasDaMesa } from "./funcionalidades/mesa/index.ts";
import { rotasDoMestre } from "./funcionalidades/mestre/index.ts";
import { raiz } from "./funcionalidades/nucleo/rotas.tsx";
import { rotasDoPersonagem } from "./funcionalidades/personagem/index.ts";
import { NaoEncontrada, rotasDaPlataforma } from "./funcionalidades/plataforma/index.ts";

/*
 * Raiz de composição do app: junta as rotas que cada funcionalidade declara
 * no seu rotas.tsx. É o único arquivo que conhece todas as funcionalidades.
 */
const arvore = raiz.addChildren([
  ...rotasDaConta,
  ...rotasDasCampanhas,
  ...rotasDoPersonagem,
  ...rotasDoInventario,
  ...rotasDasMagias,
  ...rotasDaMesa,
  ...rotasDoMestre,
  ...rotasDasConfiguracoes,
  ...rotasDaPlataforma,
]);

/** O app usa o histórico do navegador; os testes passam um histórico em memória. */
export function criarRoteador(historico?: RouterHistory) {
  return createRouter({
    routeTree: arvore,
    defaultNotFoundComponent: NaoEncontrada,
    // Mostra o carregamento logo, para o protótipo exibir esse estado.
    defaultPendingMs: 150,
    defaultPendingMinMs: 300,
    ...(historico === undefined ? {} : { history: historico }),
  });
}

export type Roteador = ReturnType<typeof criarRoteador>;

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof criarRoteador>;
  }
}
