import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Botao } from "./Botao.tsx";
import { MenuContextual, MenuDeAcoes, type GrupoDeMenu } from "./Menu.tsx";

function criarGrupos() {
  const atacar = vi.fn();
  const magia = vi.fn();
  const examinar = vi.fn();
  const grupos: GrupoDeMenu[] = [
    {
      id: "acoes",
      titulo: "Ações",
      itens: [
        {
          id: "atacar",
          rotulo: "Atacar",
          detalhe: "1 ação",
          perigo: true,
          icone: "⚔",
          aoSelecionar: atacar,
        },
        {
          id: "magia",
          rotulo: "Mísseis Mágicos",
          desabilitado: true,
          motivo: "Sem espaços de magia",
          aoSelecionar: magia,
        },
      ],
    },
    { id: "outros", itens: [{ id: "examinar", rotulo: "Examinar", aoSelecionar: examinar }] },
  ];
  return { grupos, atacar, magia, examinar };
}

describe("MenuDeAcoes", () => {
  it("abre com um clique e executa a ação escolhida", async () => {
    const usuario = userEvent.setup();
    const { grupos, atacar } = criarGrupos();
    render(
      <MenuDeAcoes grupos={grupos} rotulo="Ações para Goblin">
        <Botao>Goblin</Botao>
      </MenuDeAcoes>,
    );
    await usuario.click(screen.getByRole("button", { name: "Goblin" }));
    const menu = await screen.findByRole("menu", { name: "Ações para Goblin" });
    expect(menu).toHaveTextContent("Ações");
    expect(menu).toHaveTextContent("1 ação");

    await usuario.click(screen.getByRole("menuitem", { name: /Atacar/ }));
    expect(atacar).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("funciona só com o teclado", async () => {
    const usuario = userEvent.setup();
    const { grupos, examinar } = criarGrupos();
    render(
      <MenuDeAcoes grupos={grupos} rotulo="Ações para Goblin">
        <Botao>Goblin</Botao>
      </MenuDeAcoes>,
    );
    await usuario.tab();
    await usuario.keyboard("{Enter}");
    await screen.findByRole("menu");
    // O item desabilitado é pulado: Atacar -> Examinar.
    await usuario.keyboard("{ArrowDown}{Enter}");
    expect(examinar).toHaveBeenCalledOnce();
  });

  it("mostra por que um item está desabilitado e não o executa", async () => {
    const usuario = userEvent.setup();
    const { grupos, magia } = criarGrupos();
    render(
      <MenuDeAcoes grupos={grupos} rotulo="Ações para Goblin">
        <Botao>Goblin</Botao>
      </MenuDeAcoes>,
    );
    await usuario.click(screen.getByRole("button"));
    const item = await screen.findByRole("menuitem", { name: /Mísseis Mágicos/ });
    expect(item).toHaveAttribute("aria-disabled", "true");
    expect(item).toHaveTextContent("Sem espaços de magia");
    await usuario.click(item);
    expect(magia).not.toHaveBeenCalled();
  });

  it("fecha com Esc e devolve o foco ao botão", async () => {
    const usuario = userEvent.setup();
    const { grupos } = criarGrupos();
    render(
      <MenuDeAcoes grupos={grupos} rotulo="Ações para Goblin">
        <Botao>Goblin</Botao>
      </MenuDeAcoes>,
    );
    await usuario.click(screen.getByRole("button"));
    await screen.findByRole("menu");
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Goblin" })).toHaveFocus();
  });
});

describe("MenuContextual", () => {
  it("abre com o botão direito", async () => {
    const usuario = userEvent.setup();
    const { grupos, examinar } = criarGrupos();
    render(
      <MenuContextual grupos={grupos} rotulo="Ações para Baú">
        <div>Baú</div>
      </MenuContextual>,
    );
    fireEvent.contextMenu(screen.getByText("Baú"));
    expect(await screen.findByRole("menu", { name: "Ações para Baú" })).toBeInTheDocument();
    await usuario.click(screen.getByRole("menuitem", { name: "Examinar" }));
    expect(examinar).toHaveBeenCalledOnce();
  });
});
