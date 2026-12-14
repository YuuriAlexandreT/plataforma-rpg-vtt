import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Painel } from "./Painel.tsx";

describe("Painel", () => {
  it("mostra o título como cabeçalho da seção", () => {
    render(<Painel titulo="Inventário">Conteúdo</Painel>);
    expect(screen.getByRole("heading", { name: "Inventário" })).toBeInTheDocument();
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
  });

  it("sem título não cria cabeçalho", () => {
    render(<Painel>Só conteúdo</Painel>);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("usa couro por padrão e pergaminho para narrativa", () => {
    const { container, rerender } = render(<Painel titulo="Diário">Texto</Painel>);
    const secao = container.querySelector("section");
    expect(secao).toHaveAttribute("data-superficie", "couro");
    expect(secao).toHaveClass("bg-couro");

    rerender(
      <Painel titulo="Diário" superficie="pergaminho">
        Texto
      </Painel>,
    );
    expect(secao).toHaveAttribute("data-superficie", "pergaminho");
    expect(secao).toHaveClass("bg-pergaminho", "font-narrativa");
  });

  it("os cantos decorativos ficam escondidos de leitores de tela", () => {
    const { container } = render(<Painel>Texto</Painel>);
    expect(container.querySelector("[aria-hidden='true']")).toBeInTheDocument();
  });

  it("pode usar o título como cabeçalho principal da tela", () => {
    render(
      <Painel titulo="Entrar" nivelDoTitulo={1}>
        Formulário
      </Painel>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Entrar" })).toBeInTheDocument();
  });
});
