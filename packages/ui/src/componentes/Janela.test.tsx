import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Botao } from "./Botao.tsx";
import { Janela } from "./Janela.tsx";

function Exemplo({ descricao }: { descricao?: string }) {
  return (
    <Janela
      gatilho={<Botao>Entrar com código</Botao>}
      titulo="Código de convite"
      {...(descricao === undefined ? {} : { descricao })}
    >
      <input aria-label="Código" />
    </Janela>
  );
}

describe("Janela", () => {
  it("abre pelo botão com título e descrição acessíveis", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo descricao="Peça o código ao Mestre." />);
    await usuario.click(screen.getByRole("button", { name: "Entrar com código" }));
    const janela = screen.getByRole("dialog", { name: "Código de convite" });
    expect(janela).toHaveAccessibleDescription("Peça o código ao Mestre.");
  });

  it("fecha com Esc e devolve o foco ao botão", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    await usuario.click(screen.getByRole("button", { name: "Entrar com código" }));
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar com código" })).toHaveFocus();
  });

  it("fecha pelo botão Fechar", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    await usuario.click(screen.getByRole("button", { name: "Entrar com código" }));
    await usuario.click(screen.getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("pode ser controlada por fora", async () => {
    const usuario = userEvent.setup();
    function Controlada() {
      const [aberta, setAberta] = useState(true);
      return (
        <>
          <p>{aberta ? "aberta" : "fechada"}</p>
          <Janela gatilho={<Botao>Abrir</Botao>} titulo="Teste" aberta={aberta} aoMudar={setAberta}>
            ok
          </Janela>
        </>
      );
    }
    render(<Controlada />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await usuario.keyboard("{Escape}");
    expect(screen.getByText("fechada")).toBeInTheDocument();
  });

  it("sem gatilho, abre pelo estado; com foco na janela, nenhum campo recebe o foco", () => {
    render(
      <Janela aberta focoInicial="janela" titulo="Ficha de Nyx">
        <input aria-label="Nome" />
      </Janela>,
    );
    const janela = screen.getByRole("dialog", { name: "Ficha de Nyx" });
    expect(screen.getByRole("textbox", { name: "Nome" })).not.toHaveFocus();
    expect(janela).toHaveFocus();
  });
});
