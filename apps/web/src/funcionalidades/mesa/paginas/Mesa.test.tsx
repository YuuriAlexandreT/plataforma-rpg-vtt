import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useMesa } from "../estado/mesa.ts";
import { useConfiguracoes } from "../../nucleo/demo/configuracoes.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { MotorDaMesa } from "../../../teste/motorFalso.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

async function abrirMesa(personagem = "thorin") {
  const resultado = await renderizarRota(`/campanhas/sombras-de-valdoria/mesa/${personagem}`);
  await screen.findByRole("heading", { level: 1, name: "Mesa: Salão do Rei Goblin" });
  await screen.findByRole("navigation", { name: "Ordem de iniciativa" });
  return resultado;
}

function motor(): MotorDaMesa {
  if (MotorDaMesa.ultimo === null) throw new Error("a mesa não foi criada");
  return MotorDaMesa.ultimo;
}

describe("Mesa de jogo", () => {
  beforeEach(() => {
    MotorDaMesa.semWebgl = false;
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("mostra iniciativa, grupo, barra de ações e registro", async () => {
    await abrirMesa();
    const iniciativa = screen.getByRole("navigation", { name: "Ordem de iniciativa" });
    const botoes = within(iniciativa).getAllByRole("button");
    expect(botoes).toHaveLength(6);
    expect(botoes[0]).toHaveAccessibleName("Thorin Martelo-Rubro, iniciativa 16, vez atual");
    expect(botoes[0]).toHaveAttribute("aria-current", "step");
    expect(within(iniciativa).getByText("Rodada 1")).toBeInTheDocument();

    const grupo = screen.getByRole("region", { name: "Grupo" });
    expect(within(grupo).getAllByRole("button", { name: /centralizar no mapa$/ })).toHaveLength(3);
    expect(within(grupo).getAllByRole("button", { name: /^Ver ficha de / })).toHaveLength(3);

    const barra = screen.getByRole("region", { name: "Barra de ações" });
    expect(within(barra).getByText("Mov. 9/9 m")).toBeInTheDocument();
    expect(within(barra).getByText("Ação")).toHaveTextContent("Ação disponível");
    expect(screen.getByRole("log")).toHaveTextContent("O combate começou. É a sua vez.");
    await aguardar(() => motor().chamadas.includes("alcance 6"));
  });

  it("clicar num inimigo abre o menu; Atacar fora de alcance avisa no registro", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    act(() => {
      motor().opcoes.aoClicarToken("goblin-1");
    });
    const menu = await screen.findByRole("menu", { name: "Ações sobre Goblin 1" });
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Atacar", "Examinar", "Conversar"]);
    expect(within(menu).getByRole("menuitem", { name: "Atacar" })).toHaveFocus();
    await usuario.keyboard("{Enter}");
    expect(screen.getByRole("log")).toHaveTextContent("O alvo está fora de alcance.");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("andar mostra o caminho, gasta movimento e permite atacar quem está ao lado", async () => {
    useConfiguracoes.getState().alterar({ dados: "rapidos" });
    const usuario = userEvent.setup();
    await abrirMesa();
    act(() => {
      motor().opcoes.aoPassarNoChao({ x: 10, y: 7 });
    });
    expect(motor().chamadas).toContain("caminho 10,7 possível");
    act(() => {
      motor().opcoes.aoPassarNoChao({ x: 14, y: 7 });
    });
    expect(motor().chamadas).toContain("caminho 14,7 impossível");

    act(() => {
      motor().opcoes.aoClicarChao({ x: 10, y: 7 });
    });
    expect(screen.getByText("Mov. 0/9 m")).toBeInTheDocument();
    expect(screen.getByRole("log")).toHaveTextContent("Thorin Martelo-Rubro anda 9 m.");

    act(() => {
      motor().opcoes.aoClicarToken("goblin-2");
    });
    const menu = await screen.findByRole("menu", { name: "Ações sobre Goblin 2" });
    expect(menu).toHaveTextContent("Espada grande 50% 2d6 + 2");
    await usuario.click(within(menu).getByRole("menuitem", { name: "Atacar" }));
    expect(screen.getByRole("log")).toHaveTextContent(/ataca Goblin 2 com Espada grande/);
    expect(motor().chamadas.some((chamada) => chamada.startsWith("número goblin-2"))).toBe(true);
    expect(screen.queryByTestId("rolagem-do-d20")).not.toBeInTheDocument();
    expect(screen.getByText("Ação")).toHaveTextContent("Ação usada");

    await usuario.click(screen.getByRole("button", { name: "Fim do turno" }));
    expect(screen.getByText("Rodada 2")).toBeInTheDocument();
    expect(screen.getByText("Mov. 9/9 m")).toBeInTheDocument();
  });

  it("Examinar e Conversar escrevem no registro; Esc fecha o menu", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    act(() => {
      motor().opcoes.aoClicarToken("lobo");
    });
    await usuario.keyboard("{ArrowDown}{Enter}");
    expect(screen.getByRole("log")).toHaveTextContent("Lobo: CA 12, vida 11/11.");
    act(() => {
      motor().opcoes.aoClicarToken("lobo");
    });
    await usuario.keyboard("{ArrowUp}{Enter}");
    expect(screen.getByRole("log")).toHaveTextContent("Lobo rosna");
    act(() => {
      motor().opcoes.aoClicarToken("lobo");
    });
    await screen.findByRole("menu");
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("com dados animados, o d20 gira e o dano só aparece quando ele para", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    act(() => {
      motor().opcoes.aoClicarChao({ x: 10, y: 7 });
    });
    act(() => {
      motor().opcoes.aoClicarToken("goblin-2");
    });
    const menu = await screen.findByRole("menu", { name: "Ações sobre Goblin 2" });
    await usuario.click(within(menu).getByRole("menuitem", { name: "Atacar" }));
    const quadro = screen.getByTestId("rolagem-do-d20");
    expect(quadro).toHaveAttribute("aria-hidden", "true");
    expect(quadro).toHaveAttribute("data-parado", "nao");
    const temNumero = () =>
      motor().chamadas.some((chamada) => chamada.startsWith("número goblin-2"));
    expect(temNumero()).toBe(false);
    // O ataque só se resolve quando o dado para: nada no registro nem na ação ainda.
    expect(screen.getByRole("log")).not.toHaveTextContent(/ataca Goblin 2/);
    expect(screen.getByText("Ação")).toHaveTextContent("Ação disponível");

    await waitFor(
      () => {
        expect(quadro).toHaveAttribute("data-parado", "sim");
      },
      { timeout: 3000 },
    );
    expect(temNumero()).toBe(true);
    expect(screen.getByRole("log")).toHaveTextContent(/ataca Goblin 2 com Espada grande/);
    expect(screen.getByText("Ação")).toHaveTextContent("Ação usada");
    expect(quadro).toHaveTextContent(/contra CA 15/);
    // O resultado fica na tela até o fim do turno.
    await new Promise((pronto) => setTimeout(pronto, 1500));
    expect(screen.getByTestId("rolagem-do-d20")).toHaveAttribute("data-parado", "sim");
    await usuario.click(screen.getByRole("button", { name: "Fim do turno" }));
    expect(screen.queryByTestId("rolagem-do-d20")).not.toBeInTheDocument();
  });

  it("com animações reduzidas, o resultado aparece na hora mesmo com dados animados", async () => {
    useConfiguracoes.getState().alterar({ reduzirAnimacoes: true });
    const usuario = userEvent.setup();
    await abrirMesa();
    act(() => {
      motor().opcoes.aoClicarChao({ x: 10, y: 7 });
    });
    act(() => {
      motor().opcoes.aoClicarToken("goblin-2");
    });
    const menu = await screen.findByRole("menu", { name: "Ações sobre Goblin 2" });
    await usuario.click(within(menu).getByRole("menuitem", { name: "Atacar" }));
    expect(screen.queryByTestId("rolagem-do-d20")).not.toBeInTheDocument();
    expect(motor().chamadas.some((chamada) => chamada.startsWith("número goblin-2"))).toBe(true);
  });

  it("o botão Atacar da barra mira: o próximo inimigo clicado é atacado", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    const atacar = screen.getByRole("button", { name: "Atacar" });
    await usuario.click(atacar);
    expect(atacar).toHaveAttribute("aria-pressed", "true");
    act(() => {
      motor().opcoes.aoClicarToken("goblin-1");
    });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("log")).toHaveTextContent("O alvo está fora de alcance.");
    expect(atacar).toHaveAttribute("aria-pressed", "false");
  });

  it("aliados centralizam a câmera; ações futuras avisam no registro", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    await usuario.click(
      screen.getByRole("button", { name: "Lira Folha-de-Prata, centralizar no mapa" }),
    );
    expect(motor().chamadas).toContain("centralizar lira");
    await usuario.click(screen.getByRole("button", { name: "Magias" }));
    expect(screen.getByRole("log")).toHaveTextContent("Magias chega numa próxima etapa.");
  });

  it("sem WebGL, avisa e mantém o HUD", async () => {
    MotorDaMesa.semWebgl = true;
    await abrirMesa();
    expect(
      await screen.findByText(/Este navegador não conseguiu desenhar o mapa/),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Barra de ações" })).toBeInTheDocument();
  });

  it("o link Jogar da campanha leva à mesa", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas/sombras-de-valdoria");
    await usuario.click(await screen.findByRole("link", { name: "Jogar com Lira Folha-de-Prata" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Mesa: Salão do Rei Goblin" }),
    ).toBeInTheDocument();
    expect(useMesa.getState().meuToken).toBe("lira");
  });
});

async function aguardar(condicao: () => boolean) {
  const { waitFor } = await import("@testing-library/react");
  await waitFor(() => {
    expect(condicao()).toBe(true);
  });
}

describe("Fichas sobre a mesa", () => {
  beforeEach(() => {
    MotorDaMesa.semWebgl = false;
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  function painel() {
    return screen.getByRole("region", { name: "Fichas abertas" });
  }

  /** Só as abas das fichas abertas, sem as abas de dentro de cada ficha. */
  function abasDasFichas() {
    return within(within(painel()).getByRole("tablist", { name: "Fichas" })).getAllByRole("tab");
  }

  it("o retrato abre a ficha numa aba; outras fichas viram abas e o jogo segue", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    const grupo = screen.getByRole("region", { name: "Grupo" });
    await usuario.click(
      within(grupo).getByRole("button", { name: "Ver ficha de Lira Folha-de-Prata" }),
    );
    expect(within(painel()).getByRole("tab", { name: "Lira Folha-de-Prata" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(
      within(painel()).getByRole("tabpanel", { name: "Lira Folha-de-Prata" }),
    ).toHaveTextContent("Atributos");

    await usuario.click(
      within(grupo).getByRole("button", { name: "Ver ficha de Thorin Martelo-Rubro" }),
    );
    const abas = abasDasFichas();
    expect(abas.map((aba) => aba.textContent)).toEqual([
      "Lira Folha-de-Prata",
      "Thorin Martelo-Rubro",
    ]);
    expect(abas[1]).toHaveAttribute("aria-selected", "true");

    // As setas trocam de aba; o painel não trava a mesa.
    abas[1]?.focus();
    await usuario.keyboard("{ArrowLeft}");
    expect(abas[0]).toHaveAttribute("aria-selected", "true");
    expect(abas[0]).toHaveFocus();
    await usuario.click(screen.getByRole("button", { name: "Fim do turno" }));
    // O registro, na aba ao lado, avisa quantas entradas chegaram.
    await usuario.click(screen.getByRole("tab", { name: /^Registro \(\d+\)$/ }));
    expect(screen.getByRole("log")).toHaveTextContent("Rodada 2");
    expect(screen.getByRole("tab", { name: "Registro" })).toBeInTheDocument();
  });

  it("a ficha aberta na mesa tem abas de inventário e magias", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    const grupo = screen.getByRole("region", { name: "Grupo" });
    await usuario.click(
      within(grupo).getByRole("button", { name: "Ver ficha de Lira Folha-de-Prata" }),
    );
    const partes = () =>
      within(painel()).getByRole("tablist", { name: "Partes da ficha de Lira Folha-de-Prata" });
    expect(
      within(partes())
        .getAllByRole("tab")
        .map((aba) => aba.textContent),
    ).toEqual(["Ficha", "Inventário", "Magias"]);

    await usuario.click(within(partes()).getByRole("tab", { name: "Inventário" }));
    expect(within(painel()).getByRole("list", { name: "Mochila" })).toBeInTheDocument();
    expect(within(painel()).getByRole("list", { name: "Baú do grupo" })).toBeInTheDocument();

    await usuario.click(within(partes()).getByRole("tab", { name: "Magias" }));
    expect(within(painel()).getByRole("heading", { name: "Truques" })).toBeInTheDocument();

    // Thorin não conjura: não tem a aba Magias e volta para a ficha.
    await usuario.click(
      within(grupo).getByRole("button", { name: "Ver ficha de Thorin Martelo-Rubro" }),
    );
    const partesDoThorin = within(painel()).getByRole("tablist", {
      name: "Partes da ficha de Thorin Martelo-Rubro",
    });
    expect(
      within(partesDoThorin)
        .getAllByRole("tab")
        .map((aba) => aba.textContent),
    ).toEqual(["Ficha", "Inventário"]);
    expect(within(partesDoThorin).getByRole("tab", { name: "Ficha" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("Fichas do grupo abre todas; recolher o painel, fechar uma e fechar todas", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    await usuario.click(screen.getByRole("button", { name: "Fichas do grupo" }));
    expect(abasDasFichas()).toHaveLength(3);

    // Recolhido, o painel vira uma faixa de ícones e as fichas continuam abertas.
    await usuario.click(screen.getByRole("button", { name: "Recolher" }));
    expect(screen.queryByRole("region", { name: "Fichas abertas" })).toBeNull();
    const faixa = screen.getByRole("complementary", { name: "Painel da mesa" });
    await usuario.click(within(faixa).getByRole("button", { name: "Fichas" }));
    expect(abasDasFichas()).toHaveLength(3);
    expect(within(painel()).getAllByRole("tabpanel")[0]).toBeVisible();

    const ativa = abasDasFichas().find((aba) => aba.getAttribute("aria-selected") === "true");
    if (ativa === undefined) throw new Error("nenhuma ficha ativa");
    await usuario.click(
      within(painel()).getByRole("button", { name: `Fechar a ficha de ${ativa.textContent}` }),
    );
    expect(abasDasFichas()).toHaveLength(2);
    await usuario.click(within(painel()).getByRole("button", { name: "Fechar todas" }));
    expect(screen.queryByRole("region", { name: "Fichas abertas" })).toBeNull();
    expect(screen.getByText(/^Nenhuma ficha aberta\./)).toBeInTheDocument();
  });

  it("a coluna do grupo mostra classe e nível, e o quadro do alvo traz a chance de acerto", async () => {
    await abrirMesa();
    await aguardar(() => MotorDaMesa.ultimo !== null);
    const coluna = screen.getByRole("complementary", { name: "Grupo e seleção" });
    expect(within(coluna).getByText("Maga, nível 1")).toBeInTheDocument();
    expect(within(coluna).getByText("Guerreiro, nível 3")).toBeInTheDocument();
    const quadro = () => within(coluna).getByRole("region", { name: /^(Você|Alvo)$/ });
    expect(quadro()).toHaveAccessibleName("Você");
    expect(quadro()).toHaveTextContent("Thorin Martelo-Rubro");

    act(() => {
      motor().opcoes.aoClicarToken("goblin-1");
    });
    await screen.findByRole("menu", { name: "Ações sobre Goblin 1" });
    expect(quadro()).toHaveAccessibleName("Alvo");
    expect(quadro()).toHaveTextContent("Goblin 1");
    expect(quadro()).toHaveTextContent(/CA \d+, vida \d+ de \d+/);
    expect(quadro()).toHaveTextContent(/Seu ataque: .+% de acerto|Fora de alcance/);
  });

  it("clicar num aliado no mapa abre a ficha; num inimigo, o menu sem ficha para o jogador", async () => {
    await abrirMesa();
    await aguardar(() => MotorDaMesa.ultimo !== null);
    act(() => {
      motor().opcoes.aoClicarToken("lira");
    });
    expect(await screen.findByRole("tab", { name: "Lira Folha-de-Prata" })).toBeInTheDocument();
    act(() => {
      motor().opcoes.aoClicarToken("goblin-1");
    });
    const menu = await screen.findByRole("menu", { name: "Ações sobre Goblin 1" });
    expect(within(menu).queryByRole("menuitem", { name: "Ficha" })).toBeNull();
  });

  it("o retrato tem um botão à parte para centralizar a câmera", async () => {
    const usuario = userEvent.setup();
    await abrirMesa();
    await aguardar(() => MotorDaMesa.ultimo !== null);
    await usuario.click(
      screen.getByRole("button", { name: "Lira Folha-de-Prata, centralizar no mapa" }),
    );
    expect(motor().chamadas).toContain("centralizar lira");
    expect(screen.queryByRole("region", { name: "Fichas abertas" })).toBeNull();
  });

  it("o Mestre vê a ficha resumida da criatura pelo menu", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas/cripta-do-rei/mesa");
    await screen.findByRole("region", { name: "Ferramentas do Mestre" });
    await aguardar(() => MotorDaMesa.ultimo !== null);
    act(() => {
      motor().opcoes.aoClicarToken("guardiao");
    });
    const menu = await screen.findByRole("menu", { name: "Ações sobre Guardião esqueleto" });
    await usuario.click(within(menu).getByRole("menuitem", { name: "Ficha" }));
    const ficha = within(painel()).getByRole("tabpanel", { name: "Guardião esqueleto" });
    expect(
      within(ficha).getByText("Ficha resumida da criatura, só para o Mestre."),
    ).toBeInTheDocument();
    expect(
      within(ficha).getByText("Espada longa: +5 para acertar, 1d8 + 3 de dano"),
    ).toBeInTheDocument();
    expect(within(ficha).getByText("26 de 26")).toBeInTheDocument();
    expect(within(ficha).getByText("Escondido dos jogadores")).toBeInTheDocument();
  });

  it("o Mestre abre as fichas do grupo da Cripta", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas/cripta-do-rei/mesa");
    await usuario.click(await screen.findByRole("button", { name: "Fichas do grupo" }));
    expect(abasDasFichas().map((aba) => aba.textContent)).toEqual([
      "Bram Pedra-Funda",
      "Nyx",
      "Irmão Tomas",
    ]);
  });
});
