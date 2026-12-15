import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useRoteiro } from "../demo/roteiro.ts";
import { useSessao } from "../demo/sessao.ts";
import { renderizarRota } from "../teste/renderizar.tsx";

async function abrirEspaco() {
  const resultado = await renderizarRota("/campanhas/cripta-do-rei/mestre");
  await screen.findByRole("heading", { level: 1, name: "Roteiro" });
  return resultado;
}

describe("Espaço do Mestre", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
    useRoteiro.getState().reiniciar();
  });

  it("só o Mestre entra; o jogador vê a campanha não encontrada", async () => {
    await renderizarRota("/campanhas/sombras-de-valdoria/mestre");
    expect(await screen.findByText(/não encontrada/i)).toBeInTheDocument();
  });

  it("a campanha do Mestre leva ao espaço, com as ferramentas à esquerda", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas/cripta-do-rei");
    await usuario.click(await screen.findByRole("link", { name: "Abrir o espaço do Mestre" }));
    await screen.findByRole("heading", { level: 1, name: "Roteiro" });
    const ferramentas = screen.getByRole("navigation", { name: "Ferramentas do Mestre" });
    expect(within(ferramentas).getByText("Roteiro").closest("[aria-current]")).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(ferramentas).getByRole("link", { name: /Cenas/ })).toHaveAttribute(
      "href",
      "/campanhas/cripta-do-rei/editor",
    );
    expect(within(ferramentas).getByRole("link", { name: /Encontros/ })).toHaveAttribute(
      "href",
      "/campanhas/cripta-do-rei/painel",
    );
    expect(screen.getByRole("link", { name: "Abrir a mesa" })).toHaveAttribute(
      "href",
      "/campanhas/cripta-do-rei/mesa",
    );
  });

  it("escolher um cartão mostra o texto e as ligações; editar muda o quadro", async () => {
    const usuario = userEvent.setup();
    await abrirEspaco();
    const quadro = screen.getByRole("group", { name: "Quadro do roteiro" });
    expect(within(quadro).getAllByRole("button")).toHaveLength(7);
    expect(screen.getByText(/^Escolha um cartão no quadro/)).toBeInTheDocument();

    await usuario.click(within(quadro).getByRole("button", { name: /^Pista Inscrição na porta/ }));
    const detalhe = screen.getByRole("complementary", { name: "Cartão escolhido" });
    expect(
      within(detalhe).getByLabelText<HTMLTextAreaElement>("Para ler em voz alta").value,
    ).toContain("Letras antigas");
    expect(within(detalhe).getByText("Vem de: Os portões selados")).toBeInTheDocument();
    expect(within(detalhe).getByText("Guardiões esqueletos")).toBeInTheDocument();

    const titulo = within(detalhe).getByLabelText("Título");
    await usuario.clear(titulo);
    await usuario.type(titulo, "Runas do arco");
    expect(within(quadro).getByRole("button", { name: /^Pista Runas do arco/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("liga, desfaz a ligação e exclui pelo painel do cartão", async () => {
    const usuario = userEvent.setup();
    await abrirEspaco();
    const quadro = screen.getByRole("group", { name: "Quadro do roteiro" });
    await usuario.click(within(quadro).getByRole("button", { name: /^Local Estrada da colina/ }));
    const detalhe = screen.getByRole("complementary", { name: "Cartão escolhido" });

    await usuario.selectOptions(within(detalhe).getByLabelText("Leva a"), "Irmão Aldric");
    await usuario.click(within(detalhe).getByRole("button", { name: "Ligar" }));
    expect(within(detalhe).getByRole("status")).toHaveTextContent("Ligado a Irmão Aldric.");

    await usuario.click(
      within(detalhe).getByRole("button", { name: "Desfazer a ligação com Os portões selados" }),
    );
    expect(within(detalhe).getByRole("status")).toHaveTextContent(
      "Ligação com Os portões selados desfeita.",
    );

    await usuario.click(within(detalhe).getByRole("button", { name: "Excluir cartão" }));
    expect(within(quadro).queryByRole("button", { name: /Estrada da colina/ })).toBeNull();
    expect(screen.getByText(/^Escolha um cartão no quadro/)).toBeInTheDocument();
  });

  it("cria cartões pelos botões e move com as setas do teclado", async () => {
    const usuario = userEvent.setup();
    await abrirEspaco();
    await usuario.click(screen.getByRole("button", { name: "Pista" }));
    const quadro = screen.getByRole("group", { name: "Quadro do roteiro" });
    const nova = within(quadro).getByRole("button", { name: /^Pista Nova pista/ });
    expect(nova).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("8 cartões no roteiro")).toBeInTheDocument();

    const antes = { left: nova.style.left, top: nova.style.top };
    nova.focus();
    await usuario.keyboard("{ArrowRight}{ArrowRight}{ArrowDown}");
    expect(nova.style.left).toBe(`${String(Number.parseInt(antes.left) + 32)}px`);
    expect(nova.style.top).toBe(`${String(Number.parseInt(antes.top) + 16)}px`);
  });
});
