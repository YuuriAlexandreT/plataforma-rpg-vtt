import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Botao } from "./Botao.tsx";
import { Dica, ProvedorDeDicas } from "./Dica.tsx";

function renderizar() {
  return render(
    <ProvedorDeDicas>
      <Dica conteudo="Ataque corpo a corpo com a arma equipada">
        <Botao>Atacar</Botao>
      </Dica>
    </ProvedorDeDicas>,
  );
}

describe("Dica", () => {
  it("não aparece até o jogador interagir", () => {
    renderizar();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("aparece com o foco do teclado e descreve o botão", async () => {
    const usuario = userEvent.setup();
    renderizar();
    await usuario.tab();
    const dica = await screen.findByRole("tooltip");
    expect(dica).toHaveTextContent("Ataque corpo a corpo com a arma equipada");
    expect(screen.getByRole("button", { name: "Atacar" })).toHaveAccessibleDescription(
      "Ataque corpo a corpo com a arma equipada",
    );
  });

  it("some com Esc", async () => {
    const usuario = userEvent.setup();
    renderizar();
    await usuario.tab();
    await screen.findByRole("tooltip");
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("aparece ao passar o mouse", async () => {
    const usuario = userEvent.setup();
    renderizar();
    await usuario.hover(screen.getByRole("button"));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  });
});
