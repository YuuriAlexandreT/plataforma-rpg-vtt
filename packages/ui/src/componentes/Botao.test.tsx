import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Botao } from "./Botao.tsx";

describe("Botao", () => {
  it("é um botão acessível pelo nome e não envia formulários por padrão", () => {
    render(<Botao>Atacar</Botao>);
    const botao = screen.getByRole("button", { name: "Atacar" });
    expect(botao).toHaveAttribute("type", "button");
  });

  it("chama a ação ao ser clicado e ao receber Enter pelo teclado", async () => {
    const usuario = userEvent.setup();
    const aoClicar = vi.fn();
    render(<Botao onClick={aoClicar}>Atacar</Botao>);

    await usuario.click(screen.getByRole("button"));
    await usuario.tab();
    await usuario.tab({ shift: true });
    await usuario.keyboard("{Enter}");

    expect(aoClicar).toHaveBeenCalledTimes(2);
  });

  it("recebe foco pelo teclado", async () => {
    const usuario = userEvent.setup();
    render(<Botao>Atacar</Botao>);
    await usuario.tab();
    expect(screen.getByRole("button")).toHaveFocus();
  });

  it("desabilitado não reage a cliques", async () => {
    const usuario = userEvent.setup();
    const aoClicar = vi.fn();
    render(
      <Botao disabled onClick={aoClicar}>
        Atacar
      </Botao>,
    );
    await usuario.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toBeDisabled();
    expect(aoClicar).not.toHaveBeenCalled();
  });

  it("carregando mostra o indicador, avisa leitores de tela e bloqueia cliques", async () => {
    const usuario = userEvent.setup();
    const aoClicar = vi.fn();
    render(
      <Botao carregando onClick={aoClicar}>
        Salvando
      </Botao>,
    );
    const botao = screen.getByRole("button", { name: "Salvando" });
    expect(botao).toHaveAttribute("aria-busy", "true");
    expect(botao).toBeDisabled();
    expect(screen.getByTestId("indicador-carregando")).toBeInTheDocument();
    await usuario.click(botao);
    expect(aoClicar).not.toHaveBeenCalled();
  });

  it.each(["primario", "secundario", "perigo", "fantasma"] as const)(
    "aplica estilos diferentes para a variante %s",
    (variante) => {
      render(<Botao variante={variante}>Ok</Botao>);
      expect(screen.getByRole("button").className).toMatch(/bg-/);
    },
  );

  it("respeita o tamanho e permite classes extras", () => {
    render(
      <Botao tamanho="grande" className="w-full">
        Ok
      </Botao>,
    );
    expect(screen.getByRole("button")).toHaveClass("h-12", "w-full");
  });

  it("com comoFilho, aplica o estilo a um link", () => {
    render(
      <Botao comoFilho variante="secundario">
        <a href="/campanhas">Campanhas</a>
      </Botao>,
    );
    const link = screen.getByRole("link", { name: "Campanhas" });
    expect(link).toHaveAttribute("href", "/campanhas");
    expect(link).toHaveClass("bg-couro");
  });

  it("com comoFilho e carregando, marca o link como ocupado e indisponível", () => {
    render(
      <Botao comoFilho carregando>
        <a href="/campanhas">Campanhas</a>
      </Botao>,
    );
    const link = screen.getByRole("link", { name: "Campanhas" });
    expect(link).toHaveAttribute("aria-busy", "true");
    expect(link).toHaveAttribute("aria-disabled", "true");
  });
});
