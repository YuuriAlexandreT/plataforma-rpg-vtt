import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { GrupoDeCartoes } from "./GrupoDeCartoes.tsx";

function Exemplo() {
  const [valor, setValor] = useState<"guerreiro" | "mago" | undefined>(undefined);
  return (
    <>
      <GrupoDeCartoes
        rotulo="Classes"
        opcoes={[
          {
            valor: "guerreiro",
            titulo: "Guerreiro",
            resumo: "Mestre das armas.",
            icone: "guerreiro",
          },
          { valor: "mago", titulo: "Mago", resumo: "Estudioso da magia.", icone: "mago" },
        ]}
        valor={valor}
        aoMudar={setValor}
      />
      <output>{valor ?? "nenhuma"}</output>
    </>
  );
}

describe("GrupoDeCartoes", () => {
  it("cada cartão é uma opção com nome e resumo acessíveis", () => {
    render(<Exemplo />);
    expect(screen.getByRole("radiogroup", { name: "Classes" })).toBeInTheDocument();
    const mago = screen.getByRole("radio", { name: "Mago" });
    expect(mago).toHaveAccessibleDescription("Estudioso da magia.");
    expect(mago).not.toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("nenhuma");
  });

  it("escolhe com clique e anda com as setas", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    await usuario.click(screen.getByRole("radio", { name: "Guerreiro" }));
    expect(screen.getByRole("radio", { name: "Guerreiro" })).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("guerreiro");
    await usuario.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Mago" })).toHaveFocus();
  });
});
