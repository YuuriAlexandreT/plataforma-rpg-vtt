import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { afterEach } from "vitest";
import { NAMESPACE_UI, recursosDaUi } from "../i18n/recursos.ts";

await i18next.use(initReactI18next).init({
  lng: "pt-BR",
  fallbackLng: "pt-BR",
  ns: [NAMESPACE_UI],
  defaultNS: NAMESPACE_UI,
  resources: recursosDaUi,
  interpolation: { escapeValue: false },
});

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
