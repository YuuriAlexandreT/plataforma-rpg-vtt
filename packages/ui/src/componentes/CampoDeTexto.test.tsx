import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CampoDeTexto } from "./CampoDeTexto.tsx";

describe("CampoDeTexto", () => {
  it("liga o rótulo ao campo", async () => {
    const usuario = userEvent.setup();
    render(<CampoDeTexto rotulo="E-mail" type="email" />);
    const campo = screen.getByLabelText("E-mail");
    await usuario.type(campo, "ana@exemplo.com");
    expect(campo).toHaveValue("ana@exemplo.com");
    expect(campo).not.toHaveAttribute("aria-invalid");
    expect(campo).not.toHaveAttribute("aria-describedby");
  });

  it("descreve o campo com a ajuda", () => {
    render(<CampoDeTexto rotulo="Senha" ajuda="Pelo menos 8 caracteres" />);
    expect(screen.getByLabelText("Senha")).toHaveAccessibleDescription("Pelo menos 8 caracteres");
  });

  it("marca o erro e o anuncia junto com a ajuda", () => {
    render(
      <CampoDeTexto rotulo="Senha" ajuda="Pelo menos 8 caracteres" erro="A senha é muito curta" />,
    );
    const campo = screen.getByLabelText("Senha");
    expect(campo).toHaveAttribute("aria-invalid", "true");
    expect(campo).toHaveAccessibleDescription("Pelo menos 8 caracteres A senha é muito curta");
    expect(campo).toHaveClass("border-vida-clara");
  });
});
