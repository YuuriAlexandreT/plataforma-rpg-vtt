import { render as renderizarSemProvedor, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProvedorDeDicas } from "@vtt/ui";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { Catalogo } from "./Catalogo.tsx";

function render(elemento: ReactElement) {
  return renderizarSemProvedor(<ProvedorDeDicas>{elemento}</ProvedorDeDicas>);
}

describe("Catálogo de componentes", () => {
  it("mostra todas as seções do tema", () => {
    render(<Catalogo />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Catálogo de componentes" }),
    ).toBeInTheDocument();
    for (const secao of [
      "Cores",
      "Tipografia",
      "Botões",
      "Ícones",
      "Dicas",
      "Menus",
      "Barras de vida",
      "Painéis",
    ]) {
      expect(screen.getByRole("region", { name: secao })).toBeInTheDocument();
    }
  });

  it("mostra os botões nos estados normal, desabilitado e carregando", () => {
    render(<Catalogo />);
    const botoes = within(screen.getByRole("region", { name: "Botões" }));
    expect(botoes.getAllByRole("button", { name: "Normal" })).toHaveLength(4);
    for (const botao of botoes.getAllByRole("button", { name: "Desabilitado" })) {
      expect(botao).toBeDisabled();
    }
    for (const botao of botoes.getAllByRole("button", { name: "Carregando" })) {
      expect(botao).toHaveAttribute("aria-busy", "true");
    }
  });

  it("mostra o estado de erro como alerta", () => {
    render(<Catalogo />);
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar a campanha.");
  });

  it("lista as cinco raridades", () => {
    render(<Catalogo />);
    expect(
      within(screen.getByRole("list", { name: "Raridades" })).getAllByRole("listitem"),
    ).toHaveLength(5);
  });

  it("o menu de ações registra a ação escolhida", async () => {
    const usuario = userEvent.setup();
    render(<Catalogo />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhuma ação escolhida.");
    await usuario.click(screen.getByRole("button", { name: "Goblin (clique)" }));
    await usuario.click(await screen.findByRole("menuitem", { name: /Atacar com espada longa/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Ação escolhida: Atacar com espada longa");
  });

  it("mostra as barras de vida em todas as faixas", () => {
    render(<Catalogo />);
    const barras = within(screen.getByRole("region", { name: "Barras de vida" })).getAllByRole(
      "meter",
    );
    expect(barras.map((barra) => barra.dataset["faixa"])).toEqual([
      "saudavel",
      "ferido",
      "critico",
      "saudavel",
      "caido",
      "critico",
      "saudavel",
    ]);
  });
});
