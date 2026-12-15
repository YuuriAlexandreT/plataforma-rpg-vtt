import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { elementoEm, useEditor } from "../estado/editor.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { MotorDoEditor } from "../../../teste/editorFalso.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

async function abrirEditor() {
  const resultado = await renderizarRota("/campanhas/cripta-do-rei/editor");
  await screen.findByRole("heading", { level: 1, name: /Editor de cena/ });
  await screen.findByRole("navigation", { name: "Ferramentas" });
  return resultado;
}

function editor(): MotorDoEditor {
  if (MotorDoEditor.ultimo === null) throw new Error("o editor não foi criado");
  return MotorDoEditor.ultimo;
}

async function clicarNoMapa(x: number, y: number) {
  await screen.findByTestId("editor");
  await act(async () => {
    await Promise.resolve();
    editor().opcoes.aoClicar({ x, y });
  });
}

describe("Editor de cena", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("o Mestre chega pelo botão da campanha", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas/cripta-do-rei");
    await usuario.click(await screen.findByRole("link", { name: "Abrir o editor de cena" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: /Editor de cena/ }),
    ).toBeInTheDocument();
  });

  it("mostra as sete ferramentas e o resumo da cena", async () => {
    await abrirEditor();
    const barra = screen.getByRole("navigation", { name: "Ferramentas" });
    expect(
      within(barra)
        .getAllByRole("button")
        .map((botao) => botao.textContent),
    ).toEqual(["Selecionar", "Paredes", "Portas", "Luzes", "Objetos", "Criaturas", "Névoa"]);
    expect(within(barra).getByRole("button", { name: "Selecionar" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const painel = screen.getByRole("complementary", { name: "Propriedades" });
    expect(within(painel).getByText("79 paredes")).toBeInTheDocument();
    expect(within(painel).getByText("1 porta")).toBeInTheDocument();
    expect(within(painel).getByText("126 quadrados sob a névoa")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Desfazer" })).toBeDisabled();
  });

  it("erguer uma parede avisa, conta e pode ser desfeita", async () => {
    const usuario = userEvent.setup();
    await abrirEditor();
    await usuario.click(screen.getByRole("button", { name: "Paredes" }));
    expect(screen.getByText(/Clique num quadrado para erguer uma parede/)).toBeInTheDocument();
    await clicarNoMapa(5, 5);
    expect(screen.getByRole("status")).toHaveTextContent("Parede erguida no quadrado 5, 5.");
    expect(screen.getByText("80 paredes")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Desfazer" }));
    expect(screen.getByText("79 paredes")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Refazer" }));
    expect(screen.getByText("80 paredes")).toBeInTheDocument();
  });

  it("selecionar a porta mostra o estado e permite mudá-lo", async () => {
    const usuario = userEvent.setup();
    await abrirEditor();
    await clicarNoMapa(12, 7);
    const painel = screen.getByRole("complementary", { name: "Propriedades" });
    expect(within(painel).getByRole("heading", { name: "Porta" })).toBeInTheDocument();
    expect(within(painel).getByRole("radio", { name: "Trancada" })).toBeChecked();
    await usuario.click(within(painel).getByRole("radio", { name: "Aberta" }));
    expect(elementoEm(useEditor.getState().cena, { x: 12, y: 7 })).toMatchObject({
      estado: "aberta",
    });
    expect(editor().selecionadoDesenhado).toBe("porta-cripta");
    await usuario.click(within(painel).getByRole("button", { name: "Fechar" }));
    expect(screen.getByText("79 paredes")).toBeInTheDocument();
  });

  it("criatura nova fica selecionada; dá para renomear, ferir, esconder e remover", async () => {
    const usuario = userEvent.setup();
    await abrirEditor();
    await usuario.click(screen.getByRole("button", { name: "Criaturas" }));
    await usuario.click(screen.getByRole("button", { name: "Lobo" }));
    await clicarNoMapa(4, 4);
    expect(screen.getByRole("status")).toHaveTextContent("Criatura posta no quadrado 4, 4.");
    const nome = screen.getByLabelText("Nome");
    expect(nome).toHaveValue("Lobo 1");
    await usuario.clear(nome);
    await usuario.type(nome, "Lobo alfa");
    const vida = screen.getByLabelText("Vida (máximo 11)");
    await usuario.clear(vida);
    await usuario.type(vida, "4");
    await usuario.click(screen.getByRole("checkbox", { name: "Escondida dos jogadores" }));
    expect(elementoEm(useEditor.getState().cena, { x: 4, y: 4 })).toMatchObject({
      nome: "Lobo alfa",
      vida: 4,
      oculta: true,
    });
    await usuario.click(screen.getByRole("button", { name: "Remover do mapa" }));
    expect(elementoEm(useEditor.getState().cena, { x: 4, y: 4 })).toBeUndefined();
    expect(screen.getByText("2 criaturas")).toBeInTheDocument();
  });

  it("luz: alcance em metros e cor", async () => {
    const usuario = userEvent.setup();
    await abrirEditor();
    await clicarNoMapa(3, 3);
    expect(screen.getByRole("slider", { name: "Alcance" })).toHaveAttribute(
      "aria-valuetext",
      "7,5 m",
    );
    await usuario.click(screen.getByRole("radio", { name: "Mágica" }));
    expect(elementoEm(useEditor.getState().cena, { x: 3, y: 3 })).toMatchObject({ cor: "magica" });
  });

  it("atalhos: números trocam a ferramenta; Ctrl+Z desfaz e Ctrl+Y refaz", async () => {
    const usuario = userEvent.setup();
    await abrirEditor();
    await usuario.keyboard("7");
    expect(screen.getByRole("button", { name: "Névoa" })).toHaveAttribute("aria-pressed", "true");
    await clicarNoMapa(2, 2);
    expect(screen.getByRole("status")).toHaveTextContent("Quadrado 2, 2 escondido pela névoa.");
    expect(screen.getByText("127 quadrados sob a névoa")).toBeInTheDocument();
    await usuario.keyboard("{Control>}z{/Control}");
    expect(screen.getByText("126 quadrados sob a névoa")).toBeInTheDocument();
    await usuario.keyboard("{Control>}y{/Control}");
    expect(screen.getByText("127 quadrados sob a névoa")).toBeInTheDocument();
  });
});
