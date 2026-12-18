import { afterEach, describe, expect, it, vi } from "vitest";
import { aplicarNoDocumento, dadosAnimados } from "./configuracoes.ts";

describe("dadosAnimados", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("anima só com dados animados e sem pedido de reduzir movimentos", () => {
    expect(dadosAnimados({ dados: "animados", reduzirAnimacoes: false })).toBe(true);
    expect(dadosAnimados({ dados: "rapidos", reduzirAnimacoes: false })).toBe(false);
    expect(dadosAnimados({ dados: "animados", reduzirAnimacoes: true })).toBe(false);
  });

  it("respeita a preferência do sistema por menos movimento", () => {
    vi.stubGlobal("matchMedia", (consulta: string) => ({
      matches: consulta === "(prefers-reduced-motion: reduce)",
    }));
    expect(dadosAnimados({ dados: "animados", reduzirAnimacoes: false })).toBe(false);
  });
});

describe("aplicarNoDocumento", () => {
  it("liga e desliga os atributos no <html>", () => {
    const html = document.createElement("html");
    aplicarNoDocumento(
      { tamanhoDoTexto: "grande", reduzirAnimacoes: true, altoContraste: true },
      html,
    );
    expect(html.getAttribute("data-tamanho-do-texto")).toBe("grande");
    expect(html.hasAttribute("data-reduzir-animacoes")).toBe(true);
    expect(html.hasAttribute("data-alto-contraste")).toBe(true);
    aplicarNoDocumento(
      { tamanhoDoTexto: "normal", reduzirAnimacoes: false, altoContraste: false },
      html,
    );
    expect(html.hasAttribute("data-tamanho-do-texto")).toBe(false);
    expect(html.hasAttribute("data-alto-contraste")).toBe(false);
  });
});
