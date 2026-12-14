import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { icones } from "../icones/gerados.ts";
import { Icone, nomesDosIcones } from "./Icone.tsx";

describe("Icone", () => {
  it("sem rótulo é decorativo e fica escondido de leitores de tela", () => {
    const { container } = render(<Icone nome="atacar" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("com rótulo vira uma imagem com nome", () => {
    render(<Icone nome="curar" rotulo="Curar" />);
    expect(screen.getByRole("img", { name: "Curar" })).toBeInTheDocument();
  });

  it("desenha os caminhos do ícone com a cor do texto", () => {
    const { container } = render(<Icone nome="mochila" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("fill", "currentColor");
    expect(svg?.querySelectorAll("path")).toHaveLength(icones.mochila.caminhos.length);
  });

  it.each([
    ["ataque", "text-vida-clara"],
    ["magia", "text-magia-clara"],
    ["item", "text-cura-clara"],
  ] as const)("a categoria %s usa a cor %s", (categoria, classe) => {
    const { container } = render(<Icone nome="atacar" categoria={categoria} />);
    expect(container.querySelector("svg")).toHaveClass(classe);
  });
});

describe("ícones importados", () => {
  it.each(nomesDosIcones)("%s tem caminhos, autor, licença e origem", (nome) => {
    const icone = icones[nome];
    expect(icone.caminhos.length).toBeGreaterThan(0);
    expect(icone.autor).not.toBe("");
    expect(["CC-BY-3.0", "CC0-1.0"]).toContain(icone.licenca);
    expect(icone.origem).toMatch(/^https:\/\/game-icons\.net\/1x1\/[\w-]+\/[\w-]+\.html$/);
  });
});
