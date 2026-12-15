import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

const FICHA_DO_THORIN = "/campanhas/sombras-de-valdoria/personagens/thorin";

describe("Ficha do personagem", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("abre pela seleção de personagem", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas/sombras-de-valdoria");
    await usuario.click(
      await screen.findByRole("link", { name: "Ver ficha de Thorin Martelo-Rubro" }),
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Thorin Martelo-Rubro" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe(FICHA_DO_THORIN);
  });

  it("mostra o resumo de combate, os atributos e as perícias", async () => {
    await renderizarRota(FICHA_DO_THORIN);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByText("Anão, Guerreiro")).toBeInTheDocument();
    expect(screen.getByText("Antecedente: Soldado")).toBeInTheDocument();

    const resumo = screen.getByRole("list", { name: "Resumo de combate" });
    expect(
      within(resumo)
        .getAllByRole("button")
        .map((botao) => botao.getAttribute("aria-label")),
    ).toEqual([
      "16 Classe de Armadura",
      "31 Vida máxima",
      "+1 Iniciativa",
      "9 m Deslocamento",
      "+2 Bônus de proficiência",
      "13 Percepção passiva",
    ]);

    expect(
      screen.getByRole("button", { name: "FOR +2 15: Força 15, modificador +2" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "INT −1 8: Inteligência 8, modificador −1" }),
    ).toBeInTheDocument();

    const pericias = screen.getByRole("region", { name: "Perícias" });
    expect(within(pericias).getAllByRole("button")).toHaveLength(18);
    expect(
      within(pericias).getByRole("button", { name: "Atletismo FOR +4, proficiente" }),
    ).toBeInTheDocument();
    expect(within(pericias).getByRole("button", { name: "Acrobacia DES +1" })).toBeInTheDocument();

    const resistencias = screen.getByRole("region", { name: "Testes de resistência" });
    expect(
      within(resistencias).getByRole("button", { name: "Constituição +4, proficiente" }),
    ).toBeInTheDocument();
  });

  it("cada número mostra de onde vem ao receber o foco", async () => {
    await renderizarRota(FICHA_DO_THORIN);
    await screen.findByRole("heading", { level: 1 });

    act(() => {
      screen.getByRole("button", { name: "Atletismo FOR +4, proficiente" }).focus();
    });
    const dica = await screen.findByRole("tooltip");
    expect(dica).toHaveTextContent("Força+2Proficiência (Soldado)+2Total+4");

    act(() => {
      screen.getByRole("button", { name: "31 Vida máxima" }).focus();
    });
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Nível 1: máximo do d1010Níveis 2 a 3: 6 por nível+12Constituição × 3 níveis+6Robustez anã × 3 níveis+3Total31",
    );
  });

  it("avisa quando o personagem não existe", async () => {
    await renderizarRota("/campanhas/sombras-de-valdoria/personagens/ninguem");
    expect(await screen.findByText("Personagem não encontrado.")).toBeInTheDocument();
  });
});
