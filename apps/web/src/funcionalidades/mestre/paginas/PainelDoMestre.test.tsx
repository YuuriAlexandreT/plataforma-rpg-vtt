import { createEvent, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { contagemPorTipo, useEditor } from "../estado/editor.ts";
import { usePainel } from "../estado/painel.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

async function abrirPainel() {
  const resultado = await renderizarRota("/campanhas/cripta-do-rei/painel");
  await screen.findByRole("heading", { level: 1, name: "Painel do Mestre" });
  return resultado;
}

/** Arrastar HTML no jsdom: o mesmo DataTransfer passa do início ao soltar. */
function arrastar(origem: Element, destino: Element) {
  const dados = new Map<string, string>();
  const dataTransfer = {
    get types() {
      return [...dados.keys()];
    },
    setData: (tipo: string, valor: string) => dados.set(tipo, valor),
    getData: (tipo: string) => dados.get(tipo) ?? "",
    effectAllowed: "all",
    dropEffect: "none",
  };
  for (const [alvo, criar] of [
    [origem, createEvent.dragStart],
    [destino, createEvent.dragOver],
    [destino, createEvent.drop],
  ] as const) {
    const evento = criar(alvo);
    Object.defineProperty(evento, "dataTransfer", { value: dataTransfer });
    fireEvent(alvo, evento);
  }
}

describe("Painel do Mestre", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("mostra os encontros com a dificuldade para o grupo", async () => {
    await abrirPainel();
    expect(screen.getByRole("tab", { name: "Encontros" })).toHaveAttribute("aria-selected", "true");
    const lista = screen.getByRole("region", { name: "Encontros da campanha" });
    const botoes = within(lista).getAllByRole("button", { name: /antecâmara|guarda|Ninho/ });
    expect(botoes.map((botao) => botao.textContent)).toEqual([
      "Guardas da antecâmara Baixa",
      "O rei e sua guarda Moderada",
      "Ninho nas catacumbas Baixa",
    ]);
    const detalhe = screen.getByRole("region", { name: "Encontro escolhido" });
    expect(
      within(detalhe).getByText(/^100 XP\. Orçamento do grupo: baixa até 450/),
    ).toBeInTheDocument();
    expect(within(detalhe).getByText("2 × Esqueleto")).toBeInTheDocument();
  });

  it("+ e − mudam as criaturas e a dificuldade acompanha", async () => {
    const usuario = userEvent.setup();
    await abrirPainel();
    const detalhe = screen.getByRole("region", { name: "Encontro escolhido" });
    for (let i = 0; i < 8; i++) {
      await usuario.click(within(detalhe).getByRole("button", { name: "Pôr mais um Esqueleto" }));
    }
    expect(within(detalhe).getByText("10 × Esqueleto")).toBeInTheDocument();
    expect(within(detalhe).getByText("Moderada")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Pôr Guardião esqueleto no encontro" }));
    expect(within(detalhe).getByText("Alta")).toBeInTheDocument();
    for (let i = 0; i < 10; i++) {
      await usuario.click(within(detalhe).getByRole("button", { name: "Tirar um Esqueleto" }));
    }
    expect(within(detalhe).queryByText(/× Esqueleto$/)).not.toBeInTheDocument();
  });

  it("arrastar da biblioteca para o encontro põe a criatura", async () => {
    await abrirPainel();
    const biblioteca = screen.getByRole("region", { name: "Biblioteca de criaturas" });
    const lobo = within(biblioteca).getByText("Lobo atroz").closest("li");
    const detalhe = screen.getByRole("region", { name: "Encontro escolhido" });
    if (lobo === null) throw new Error("sem o lobo atroz");
    arrastar(lobo, detalhe);
    expect(within(detalhe).getByText("1 × Lobo atroz")).toBeInTheDocument();
  });

  it("a busca filtra a biblioteca por nome ou tipo", async () => {
    const usuario = userEvent.setup();
    await abrirPainel();
    const biblioteca = screen.getByRole("region", { name: "Biblioteca de criaturas" });
    await usuario.type(within(biblioteca).getByLabelText("Buscar por nome ou tipo"), "morto");
    expect(within(biblioteca).getAllByRole("listitem")).toHaveLength(2);
    await usuario.type(within(biblioteca).getByLabelText("Buscar por nome ou tipo"), "-xyz");
    expect(within(biblioteca).getByText("Nenhuma criatura encontrada.")).toBeInTheDocument();
  });

  it("novo encontro, renomear e apagar", async () => {
    const usuario = userEvent.setup();
    await abrirPainel();
    await usuario.click(screen.getByRole("button", { name: "Novo encontro" }));
    const nome = screen.getByLabelText("Nome do encontro");
    expect(nome).toHaveValue("Novo encontro");
    await usuario.clear(nome);
    await usuario.type(nome, "Emboscada");
    expect(usePainel.getState().encontros.at(-1)?.nome).toBe("Emboscada");
    expect(
      within(screen.getByRole("region", { name: "Encontro escolhido" })).getByText("Sem criaturas"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Levar para o editor de cena" })).toBeDisabled();
    await usuario.click(screen.getByRole("button", { name: "Apagar encontro" }));
    expect(usePainel.getState().encontros).toHaveLength(3);
  });

  it("levar para o editor põe as criaturas escondidas na cena e abre o editor", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await abrirPainel();
    await usuario.click(screen.getByRole("button", { name: /O rei e sua guarda/ }));
    await usuario.click(screen.getByRole("button", { name: "Levar para o editor de cena" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: /Editor de cena/ }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas/cripta-do-rei/editor");
    expect(contagemPorTipo(useEditor.getState().cena).criatura).toBe(5);
  });

  it("abas do grupo e das notas secretas", async () => {
    const usuario = userEvent.setup();
    await abrirPainel();
    await usuario.click(screen.getByRole("tab", { name: "Grupo" }));
    const tabela = screen.getByRole("table", { name: "Personagens da campanha" });
    expect(within(tabela).getAllByRole("row")).toHaveLength(4);
    expect(
      screen.getByText(
        "Orçamento de XP do grupo por encontro: baixa 450, moderada 675, alta 1200.",
      ),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("tab", { name: "Notas secretas" }));
    const notas = screen.getByRole("textbox", { name: "Notas secretas" });
    await usuario.clear(notas);
    await usuario.type(notas, "Segredo");
    expect(usePainel.getState().notas).toBe("Segredo");
  });
});
