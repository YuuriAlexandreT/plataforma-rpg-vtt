import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// O jsdom não tem WebGL: a mesa PixiJS dá lugar a um substituto que registra as chamadas.
vi.mock("./funcionalidades/mesa/motor/MotorDaMesa.ts", () => import("./teste/motorFalso.ts"));
vi.mock("./funcionalidades/mestre/motor/MotorDoEditor.ts", () => import("./teste/editorFalso.ts"));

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
const { definirAtrasoDaDemo } = await import("./funcionalidades/nucleo/demo/contas.ts");
const { useSessao } = await import("./funcionalidades/nucleo/demo/sessao.ts");
const { definirAtrasoDasCampanhas, useCampanhasDemo } =
  await import("./funcionalidades/nucleo/demo/campanhas.ts");
const { useConfiguracoes } = await import("./funcionalidades/nucleo/demo/configuracoes.ts");
const { useRascunho } = await import("./funcionalidades/personagem/estado/criacao.ts");
const { useInventario } = await import("./funcionalidades/inventario/estado/inventario.ts");
const { useMagias } = await import("./funcionalidades/magias/estado/magias.ts");
const { useMesa } = await import("./funcionalidades/mesa/estado/mesa.ts");
const { useEditor } = await import("./funcionalidades/mestre/estado/editor.ts");
const { usePainel } = await import("./funcionalidades/mestre/estado/painel.ts");
const { definirFonteDeDados } = await import("./funcionalidades/nucleo/dados/fonte.ts");
const { fonteDaDemo } = await import("./funcionalidades/nucleo/dados/fonteDaDemo.ts");
definirAtrasoDaDemo(0);
definirAtrasoDasCampanhas(0);
afterEach(() => {
  definirFonteDeDados(fonteDaDemo);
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
