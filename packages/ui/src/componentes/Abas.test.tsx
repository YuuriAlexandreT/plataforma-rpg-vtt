import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Abas } from "./Abas.tsx";

function Exemplo() {
  const [valor, setValor] = useState<"a" | "b">("a");
  return (
    <Abas
      rotulo="Seções"
      valor={valor}
      aoMudar={setValor}
      abas={[
        { valor: "a", rotulo: "Primeira", conteudo: <p>Conteúdo A</p> },
        { valor: "b", rotulo: "Segunda", conteudo: <p>Conteúdo B</p> },
      ]}
    />
  );
}

describe("Abas", () => {
  it("mostra a aba escolhida e troca com clique e com as setas", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    expect(screen.getByRole("tablist", { name: "Seções" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Primeira" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Conteúdo A");
    await usuario.click(screen.getByRole("tab", { name: "Segunda" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Conteúdo B");
    await usuario.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Primeira" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Conteúdo A");
  });
});
