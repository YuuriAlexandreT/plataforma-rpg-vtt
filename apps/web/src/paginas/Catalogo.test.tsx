import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Catalogo } from "./Catalogo.tsx";

describe("Catálogo de componentes", () => {
  it("mostra todas as seções do tema", () => {
    render(<Catalogo />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Catálogo de componentes" }),
    ).toBeInTheDocument();
    for (const secao of ["Cores", "Tipografia", "Botões", "Painéis"]) {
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
});
