import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useMesa } from "../estado/mesa.ts";
import { usePainel } from "../../mestre/index.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { MotorDaMesa } from "../../../teste/motorFalso.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

async function abrirMesaDoMestre() {
  const resultado = await renderizarRota("/campanhas/cripta-do-rei/mesa");
  await screen.findByRole("heading", {
    level: 1,
    name: "Mesa do Mestre: Cripta: salão dos guardas",
  });
  return resultado;
}

function motor(): MotorDaMesa {
  if (MotorDaMesa.ultimo === null) throw new Error("a mesa não foi criada");
  return MotorDaMesa.ultimo;
}

function faixa() {
  return screen.getByRole("region", { name: "Ferramentas do Mestre" });
}

/** O Mestre abre a mesa na aba Mestre; o registro fica na aba ao lado. */
async function verRegistro(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(screen.getByRole("tab", { name: /^Registro/ }));
  return screen.getByRole("log");
}

describe("Ferramentas do Mestre na mesa", () => {
  beforeEach(() => {
    MotorDaMesa.semWebgl = false;
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("a campanha do Mestre leva à mesa com a aba do Mestre aberta; a dos jogadores não tem essa mesa", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas/cripta-do-rei");
    await usuario.click(await screen.findByRole("link", { name: "Abrir a mesa como Mestre" }));
    expect(await screen.findByRole("region", { name: "Ferramentas do Mestre" })).toBeVisible();
    expect(screen.getByRole("tab", { name: "Mestre" })).toHaveAttribute("aria-selected", "true");
    expect(roteador.state.location.pathname).toBe("/campanhas/cripta-do-rei/mesa");
    expect(within(faixa()).getByText("Na vez: Bram Pedra-Funda")).toBeInTheDocument();
    expect(within(faixa()).getByRole("button", { name: "Desfazer" })).toBeDisabled();
    expect(within(faixa()).getByText("Ainda não houve ataque nesta mesa.")).toBeInTheDocument();
    expect(await verRegistro(usuario)).toHaveTextContent(
      "O combate começou. Você joga a vez de cada combatente.",
    );

    await renderizarRota("/campanhas/sombras-de-valdoria/mesa");
    expect(await screen.findByText("Campanha não encontrada.")).toBeInTheDocument();
  });

  it("Fim do turno passa a vez; Desfazer e Ctrl+Z voltam", async () => {
    const usuario = userEvent.setup();
    await abrirMesaDoMestre();
    await usuario.click(screen.getByRole("button", { name: "Fim do turno" }));
    expect(within(faixa()).getByText("Na vez: Nyx")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Fim do turno" }));
    expect(within(faixa()).getByText("Na vez: Esqueleto 1")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Barra de ações" })).toHaveTextContent("Mov. 9/9 m");

    await usuario.click(within(faixa()).getByRole("button", { name: "Desfazer" }));
    expect(within(faixa()).getByText("Na vez: Nyx")).toBeInTheDocument();
    await usuario.keyboard("{Control>}z{/Control}");
    expect(within(faixa()).getByText("Na vez: Bram Pedra-Funda")).toBeInTheDocument();
    expect(within(faixa()).getByRole("button", { name: "Desfazer" })).toBeDisabled();
    // O atalho vale com qualquer aba do painel aberta.
    expect(await verRegistro(usuario)).toHaveTextContent("O Mestre desfez a última ação.");
    await usuario.click(screen.getByRole("button", { name: "Fim do turno" }));
    await usuario.keyboard("{Control>}z{/Control}");
    expect(screen.getByRole("log")).toHaveTextContent(/O Mestre desfez a última ação\.$/);
  });

  it("a lista das criaturas esconde e mostra tokens e centraliza a câmera", async () => {
    const usuario = userEvent.setup();
    await abrirMesaDoMestre();
    // O grupo fica na coluna da esquerda; a lista do Mestre traz só as criaturas.
    const lista = within(faixa()).getByRole("list", { name: "Criaturas da cena" });
    expect(within(lista).getAllByRole("listitem")).toHaveLength(4);
    expect(within(lista).getAllByText("escondido")).toHaveLength(2);

    const esconder = within(lista).getByRole("button", {
      name: "Esconder Esqueleto 1 dos jogadores",
    });
    expect(esconder).toHaveAttribute("aria-pressed", "false");
    await usuario.click(esconder);
    expect(
      within(lista).getByRole("button", { name: "Mostrar Esqueleto 1 aos jogadores" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(motor().tokens.find((token) => token.id === "esqueleto-1")?.oculto).toBe(true);

    await usuario.click(
      within(lista).getByRole("button", { name: /^Centralizar em Guardião esqueleto/ }),
    );
    expect(motor().chamadas).toContain("centralizar guardiao");
  });

  it("a névoa cobre e revela as salas no mapa", async () => {
    const usuario = userEvent.setup();
    await abrirMesaDoMestre();
    expect(motor().chamadas).toContain("névoa 2 mestre");
    await usuario.click(within(faixa()).getByRole("tab", { name: "Névoa" }));
    const corredor = within(faixa()).getByRole("checkbox", { name: "Corredor revelada" });
    expect(corredor).not.toBeChecked();
    expect(within(faixa()).getByRole("checkbox", { name: "Salão revelada" })).toBeChecked();
    await usuario.click(corredor);
    expect(corredor).toBeChecked();
    expect(motor().chamadas.at(-1)).toBe("névoa 1 mestre");
  });

  it("as notas são as mesmas do painel do Mestre", async () => {
    const usuario = userEvent.setup();
    await abrirMesaDoMestre();
    await usuario.click(within(faixa()).getByRole("tab", { name: "Notas" }));
    const notas = within(faixa()).getByRole("textbox", { name: "Notas secretas" });
    expect(notas).toHaveValue(usePainel.getState().notas);
    await usuario.clear(notas);
    await usuario.type(notas, "O rei acorda na rodada 3.");
    expect(usePainel.getState().notas).toBe("O rei acorda na rodada 3.");
  });

  it("Sobrescrever resultado troca o dano do último ataque", async () => {
    const usuario = userEvent.setup();
    await abrirMesaDoMestre();
    act(() => {
      const cena = useMesa.getState().cena;
      if (cena === null) return;
      useMesa.setState({
        cena: {
          ...cena,
          tokens: cena.tokens.map((token) =>
            token.id === "bram" ? { ...token, posicao: { x: 8, y: 4 } } : token,
          ),
        },
      });
      useMesa.getState().atacar("esqueleto-1", (lados) => (lados === 20 ? 15 : 3));
    });
    expect(
      within(faixa()).getByText("Último ataque: Bram Pedra-Funda em Esqueleto 1, 9 de dano."),
    ).toBeInTheDocument();
    const campo = within(faixa()).getByRole("spinbutton", { name: "Dano novo" });
    expect(campo).toHaveValue(9);
    await usuario.clear(campo);
    await usuario.type(campo, "13");
    await usuario.click(within(faixa()).getByRole("button", { name: "Aplicar o dano novo" }));
    expect(useMesa.getState().cena?.tokens.find((token) => token.id === "esqueleto-1")?.vida).toBe(
      0,
    );
    expect(
      within(faixa()).getByText("Último ataque: Bram Pedra-Funda em Esqueleto 1, 13 de dano."),
    ).toBeInTheDocument();
    expect(await verRegistro(usuario)).toHaveTextContent(
      "O Mestre mudou o dano de Bram Pedra-Funda em Esqueleto 1 de 9 para 13.",
    );
  });

  it("na mesa do jogador não há aba do Mestre e o que o Mestre esconde some do mapa", async () => {
    await renderizarRota("/campanhas/sombras-de-valdoria/mesa/thorin");
    await screen.findByRole("heading", { level: 1, name: "Mesa: Salão do Rei Goblin" });
    expect(screen.queryByRole("tab", { name: "Mestre" })).toBeNull();
    act(() => {
      useMesa.getState().alternarOculto("lobo");
    });
    expect(motor().tokens.map((token) => token.id)).not.toContain("lobo");
    const iniciativa = screen.getByRole("navigation", { name: "Ordem de iniciativa" });
    expect(within(iniciativa).getAllByRole("button")).toHaveLength(5);
  });
});
