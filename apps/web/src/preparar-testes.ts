import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// O jsdom não tem WebGL: a mesa PixiJS dá lugar a um substituto que registra as chamadas.
vi.mock("./mesa/MotorDaMesa.ts", () => import("./teste/motorFalso.ts"));
vi.mock("./mesa/MotorDoEditor.ts", () => import("./teste/editorFalso.ts"));

// O jsdom não implementa algumas APIs que o Radix usa para posicionar menus e dicas.
class ResizeObserverFalso {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
const apisAusentes: [object, string, unknown][] = [
  [globalThis, "ResizeObserver", ResizeObserverFalso],
  [Element.prototype, "scrollIntoView", () => undefined],
  [Element.prototype, "hasPointerCapture", () => false],
  [Element.prototype, "releasePointerCapture", () => undefined],
  [window, "scrollTo", () => undefined],
];
for (const [alvo, nome, valor] of apisAusentes) {
  if (!(nome in alvo)) Object.defineProperty(alvo, nome, { value: valor, configurable: true });
}

afterEach(() => {
  cleanup();
});

// As contas de demonstração respondem na hora nos testes, e cada teste começa sem sessão.
const { definirAtrasoDaDemo } = await import("./demo/contas.ts");
const { useSessao } = await import("./demo/sessao.ts");
const { definirAtrasoDasCampanhas, useCampanhasDemo } = await import("./demo/campanhas.ts");
const { useConfiguracoes } = await import("./demo/configuracoes.ts");
const { useRascunho } = await import("./demo/criacao.ts");
const { useInventario } = await import("./demo/inventario.ts");
const { useMagias } = await import("./demo/magias.ts");
const { useMesa } = await import("./demo/mesa.ts");
const { useEditor } = await import("./demo/editor.ts");
const { usePainel } = await import("./demo/painel.ts");
definirAtrasoDaDemo(0);
definirAtrasoDasCampanhas(0);
afterEach(() => {
  useSessao.getState().sair();
  useCampanhasDemo.getState().reiniciar();
  useConfiguracoes.getState().restaurarPadrao();
  useRascunho.getState().descartar();
  useInventario.getState().reiniciar();
  useMagias.getState().reiniciar();
  useEditor.getState().reiniciar();
  usePainel.getState().reiniciar();
  useMesa.setState({ cena: null, meuToken: null, mestre: false, registro: [], historico: [] });
  localStorage.clear();
});
