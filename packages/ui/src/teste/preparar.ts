import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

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
];
for (const [alvo, nome, valor] of apisAusentes) {
  if (!(nome in alvo)) Object.defineProperty(alvo, nome, { value: valor, configurable: true });
}

afterEach(() => {
  cleanup();
});
