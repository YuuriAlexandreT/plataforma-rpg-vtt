import { act, createEvent, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

const INVENTARIO = "/campanhas/sombras-de-valdoria/personagens/thorin/inventario";

/** Simula arrastar e soltar do HTML: o jsdom não tem DataTransfer. */
function arrastar(origem: HTMLElement, destino: HTMLElement) {
  const dataTransfer = {
    effectAllowed: "",
    dropEffect: "",
    setData: () => undefined,
    getData: () => "",
  };
  for (const [alvo, tipo] of [
    [origem, "dragStart"],
    [destino, "dragOver"],
    [destino, "drop"],
    [origem, "dragEnd"],
  ] as const) {
    const evento = createEvent[tipo](alvo);
    Object.defineProperty(evento, "dataTransfer", { value: dataTransfer });
    fireEvent(alvo, evento);
  }
}

async function abrir() {
  const resultado = await renderizarRota(INVENTARIO);
  await screen.findByRole("heading", { level: 1, name: "Inventário" });
  return resultado;
}

describe("Inventário", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("abre pela aba da ficha e mostra boneco, mochila e baú", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas/sombras-de-valdoria/personagens/thorin");
    await usuario.click(await screen.findByRole("link", { name: "Inventário" }));
    await screen.findByRole("heading", { level: 1, name: "Inventário" });
    expect(screen.getByRole("link", { name: "Inventário" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const equipamento = screen.getByRole("region", { name: "Equipamento" });
    expect(within(equipamento).getAllByRole("button")).toHaveLength(11);
    expect(
      within(equipamento).getByRole("button", { name: "Cota de malha, Comum, Armadura" }),
    ).toBeInTheDocument();
    expect(within(equipamento).getByRole("button", { name: "Capa, vazio" })).toBeInTheDocument();

    const mochila = screen.getByRole("list", { name: "Mochila" });
    expect(within(mochila).getAllByRole("button")).toHaveLength(24);
    expect(within(mochila).getByRole("button", { name: "2 × Poção de cura, Comum" })).toBeVisible();
    expect(screen.getByText("Carga: 41,5 kg de 112,5 kg")).toBeInTheDocument();

    const bau = screen.getByRole("list", { name: "Baú do grupo" });
    expect(within(bau).getByRole("button", { name: "Vingadora sagrada, Lendário" })).toBeVisible();
  });

  it("arrastar para o boneco equipa, e a CA da ficha muda", async () => {
    const usuario = userEvent.setup();
    await abrir();
    arrastar(
      screen.getByRole("button", { name: "Manto de proteção, Incomum" }),
      screen.getByRole("button", { name: "Capa, vazio" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Manto de proteção foi para Capa.");
    expect(
      screen.getByRole("button", { name: "Manto de proteção, Incomum, Capa" }),
    ).toBeInTheDocument();

    await usuario.click(screen.getByRole("link", { name: "Ficha" }));
    expect(
      await screen.findByRole("button", { name: "17 Classe de Armadura" }),
    ).toBeInTheDocument();
  });

  it("arrastar para um espaço errado não muda nada", async () => {
    await abrir();
    arrastar(
      screen.getByRole("button", { name: "Escudo, Comum" }),
      screen.getByRole("button", { name: "Cabeça, vazio" }),
    );
    expect(screen.getByRole("button", { name: "Escudo, Comum" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cabeça, vazio" })).toBeInTheDocument();
  });

  it("pelo teclado: Enter pega o item, Enter no destino o coloca, Esc cancela", async () => {
    const usuario = userEvent.setup();
    await abrir();
    const mochila = screen.getByRole("list", { name: "Mochila" });

    // Tab entra na mochila pela primeira célula; as setas andam pela grade.
    within(mochila).getByRole("button", { name: "Manto de proteção, Incomum" }).focus();
    await usuario.keyboard("{ArrowRight}");
    expect(within(mochila).getByRole("button", { name: "Escudo, Comum" })).toHaveFocus();
    await usuario.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Escudo selecionado. Escolha onde colocar, ou Esc para cancelar.",
    );
    expect(screen.getByRole("button", { name: "Escudo, Comum, selecionado" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await usuario.keyboard("{Escape}");
    expect(screen.getByRole("status")).toHaveTextContent("Nada foi movido.");

    await usuario.keyboard("{Enter}");
    screen.getByRole("button", { name: "Mão secundária, vazio" }).focus();
    await usuario.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("Escudo foi para Mão secundária.");
    // A espada grande é de duas mãos: voltou para a mochila.
    expect(screen.getByRole("button", { name: "Mão principal, vazio" })).toBeInTheDocument();
    expect(
      within(mochila).getByRole("button", { name: "Espada grande, Comum" }),
    ).toBeInTheDocument();
  });

  it("duplo clique equipa e guarda", async () => {
    const usuario = userEvent.setup();
    await abrir();
    await usuario.dblClick(screen.getByRole("button", { name: "Anel de proteção, Raro" }));
    expect(screen.getByRole("status")).toHaveTextContent("Anel de proteção foi para Anel 1.");
    await usuario.dblClick(screen.getByRole("button", { name: "Anel de proteção, Raro, Anel 1" }));
    expect(screen.getByRole("status")).toHaveTextContent("Anel de proteção foi para Mochila.");
  });

  it("a dica do item compara com o que está equipado", async () => {
    await abrir();
    act(() => {
      screen.getByRole("button", { name: "Espada longa, Comum" }).focus();
    });
    const dica = await screen.findByRole("tooltip");
    expect(dica).toHaveTextContent("Comparado com Espada grande, equipado:");
    expect(dica).toHaveTextContent("Dano médio 7 → 4,5");
  });
});
