import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { AreaDeTexto } from "./AreaDeTexto.tsx";
import { CaixaDeMarcacao } from "./CaixaDeMarcacao.tsx";
import { CampoDeSelecao } from "./CampoDeSelecao.tsx";

describe("CaixaDeMarcacao", () => {
  function Exemplo({ desativada = false }: { desativada?: boolean }) {
    const [marcada, setMarcada] = useState(false);
    return (
      <CaixaDeMarcacao
        rotulo="Atletismo"
        observacao="do antecedente"
        marcada={marcada}
        aoMudar={setMarcada}
        desativada={desativada}
      />
    );
  }

  it("marca e desmarca pelo rótulo e pelo espaço", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    const caixa = screen.getByRole("checkbox", { name: "Atletismo" });
    expect(caixa).toHaveAccessibleDescription("do antecedente");
    await usuario.click(screen.getByText("Atletismo"));
    expect(caixa).toBeChecked();
    await usuario.keyboard(" ");
    expect(caixa).not.toBeChecked();
  });

  it("desativada não muda", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo desativada />);
    await usuario.click(screen.getByRole("checkbox", { name: "Atletismo" }));
    expect(screen.getByRole("checkbox", { name: "Atletismo" })).not.toBeChecked();
  });
});

describe("CampoDeSelecao", () => {
  it("liga rótulo e erro ao select", async () => {
    const usuario = userEvent.setup();
    render(
      <CampoDeSelecao rotulo="Força" erro="Escolha um valor." defaultValue="">
        <option value="">—</option>
        <option value="15">15</option>
      </CampoDeSelecao>,
    );
    const campo = screen.getByRole("combobox", { name: "Força" });
    expect(campo).toHaveAccessibleDescription("Escolha um valor.");
    expect(campo).toBeInvalid();
    await usuario.selectOptions(campo, "15");
    expect(campo).toHaveValue("15");
  });
});

describe("AreaDeTexto", () => {
  it("tem rótulo e ajuda acessíveis", async () => {
    const usuario = userEvent.setup();
    render(<AreaDeTexto rotulo="História" ajuda="Opcional." />);
    const area = screen.getByRole("textbox", { name: "História" });
    expect(area).toHaveAccessibleDescription("Opcional.");
    await usuario.type(area, "Nasceu no farol.");
    expect(area).toHaveValue("Nasceu no farol.");
  });
});
