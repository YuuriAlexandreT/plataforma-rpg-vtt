import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BarraDeVida, faixaDeVida } from "./BarraDeVida.tsx";

describe("faixaDeVida", () => {
  it.each([
    [20, 20, "saudavel"],
    [11, 20, "saudavel"],
    [10, 20, "ferido"],
    [5, 20, "critico"],
    [1, 20, "critico"],
    [0, 20, "caido"],
    [-3, 20, "caido"],
    [5, 0, "caido"],
  ] as const)("%i de %i é %s", (atual, maximo, esperado) => {
    expect(faixaDeVida(atual, maximo)).toBe(esperado);
  });
});

describe("BarraDeVida", () => {
  it("expõe os valores para leitores de tela", () => {
    render(<BarraDeVida atual={12} maximo={20} rotulo="Vida de Thorin" />);
    const barra = screen.getByRole("meter", { name: "Vida de Thorin" });
    expect(barra).toHaveAttribute("aria-valuenow", "12");
    expect(barra).toHaveAttribute("aria-valuemax", "20");
    expect(barra).toHaveAttribute("aria-valuetext", "12 de 20 pontos de vida, saudável");
    expect(barra).toHaveTextContent("12 / 20");
  });

  it("mostra a faixa e a largura da vida", () => {
    render(<BarraDeVida atual={5} maximo={20} rotulo="Vida" />);
    const barra = screen.getByRole("meter");
    expect(barra).toHaveAttribute("data-faixa", "critico");
    expect(barra.querySelector("[data-parte='vida']")).toHaveStyle({ width: "25%" });
  });

  it("acrescenta os pontos temporários e alarga a escala quando passam do máximo", () => {
    render(<BarraDeVida atual={18} maximo={20} temporarios={6} rotulo="Vida" />);
    const barra = screen.getByRole("meter");
    expect(barra).toHaveTextContent("18 + 6 / 20");
    expect(barra).toHaveAttribute(
      "aria-valuetext",
      "18 de 20 pontos de vida, mais 6 temporários, saudável",
    );
    expect(barra.querySelector("[data-parte='vida']")).toHaveStyle({ width: "75%" });
    expect(barra.querySelector("[data-parte='temporarios']")).toHaveStyle({
      left: "75%",
      width: "25%",
    });
  });

  it("corrige valores fora do intervalo", () => {
    render(<BarraDeVida atual={30} maximo={20} temporarios={-2} rotulo="Vida" />);
    const barra = screen.getByRole("meter");
    expect(barra).toHaveAttribute("aria-valuenow", "20");
    expect(barra.querySelector("[data-parte='temporarios']")).toBeNull();
  });

  it("pode esconder os números e dizer só o estado", () => {
    render(<BarraDeVida atual={3} maximo={20} rotulo="Vida do Ogro" ocultarNumeros />);
    const barra = screen.getByRole("meter");
    expect(barra).toHaveAttribute("aria-valuetext", "em estado crítico");
    expect(barra).not.toHaveTextContent("3");
  });

  it("no tamanho pequeno não mostra números", () => {
    render(<BarraDeVida atual={0} maximo={20} rotulo="Vida" tamanho="pequeno" />);
    const barra = screen.getByRole("meter");
    expect(barra).toHaveClass("h-2");
    expect(barra).toHaveAttribute("data-faixa", "caido");
    expect(barra).toHaveTextContent("");
  });
});
