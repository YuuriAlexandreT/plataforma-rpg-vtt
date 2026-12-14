import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as campanhas from "../demo/campanhas.ts";
import { useSessao } from "../demo/sessao.ts";
import { renderizarRota } from "../teste/renderizar.tsx";

function entrarComoAna() {
  useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
}

describe("sem sessão", () => {
  it.each(["/campanhas", "/campanhas/sombras-de-valdoria", "/em-breve/mesa"])(
    "%s leva para Entrar",
    async (caminho) => {
      const { roteador } = await renderizarRota(caminho);
      expect(await screen.findByRole("heading", { level: 1, name: "Entrar" })).toBeInTheDocument();
      expect(roteador.state.location.pathname).toBe("/entrar");
    },
  );
});

describe("Salão das campanhas", () => {
  beforeEach(entrarComoAna);

  it("lista as campanhas com papel, jogadores e próxima sessão", async () => {
    await renderizarRota("/campanhas");
    const lista = await screen.findByRole("list", { name: "Suas campanhas" });
    const cartoes = within(lista).getAllByRole("listitem");
    expect(cartoes.map((cartao) => within(cartao).getByRole("heading").textContent)).toEqual([
      "Sombras sobre Valdoria",
      "A Cripta do Rei Esquecido",
      "O Farol de Brumaclara",
    ]);
    const [valdoria, cripta, farol] = cartoes as [HTMLElement, HTMLElement, HTMLElement];
    expect(within(valdoria).getByText("Jogador")).toBeInTheDocument();
    expect(within(valdoria).getByText("4 jogadores")).toBeInTheDocument();
    expect(within(valdoria).getByText(/^Próxima sessão: /)).toBeInTheDocument();
    expect(within(cripta).getByText("Mestre")).toBeInTheDocument();
    expect(within(farol).getByText("Nenhuma sessão marcada")).toBeInTheDocument();
  });

  it("mostra o carregamento e, se falhar, deixa tentar de novo", async () => {
    const listar = vi
      .spyOn(campanhas, "listarCampanhasDemo")
      .mockRejectedValueOnce(new Error("sem rede"));
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas");
    expect(await screen.findByText("Não foi possível carregar as campanhas.")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByRole("list", { name: "Suas campanhas" })).toBeInTheDocument();
    expect(listar).toHaveBeenCalledTimes(2);
    listar.mockRestore();
  });

  it("sair encerra a sessão e volta à tela inicial", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas");
    await usuario.click(await screen.findByRole("link", { name: "Sair" }));
    expect(useSessao.getState().conta).toBeNull();
    expect(roteador.state.location.pathname).toBe("/");
  });
});

describe("Convite por código", () => {
  beforeEach(entrarComoAna);

  async function abrirJanela() {
    const usuario = userEvent.setup();
    await renderizarRota("/campanhas");
    await usuario.click(
      await screen.findByRole("button", { name: "Entrar com código de convite" }),
    );
    const janela = screen.getByRole("dialog", { name: "Entrar com código de convite" });
    return { usuario, janela };
  }

  it("com um código inválido, avisa no próprio campo", async () => {
    const { usuario, janela } = await abrirJanela();
    await usuario.type(within(janela).getByLabelText("Código de convite"), "XYZ");
    await usuario.click(within(janela).getByRole("button", { name: "Entrar na campanha" }));
    expect(await within(janela).findByLabelText("Código de convite")).toHaveAccessibleDescription(
      "Código não encontrado. Confira com o Mestre.",
    );
  });

  it("com o código certo, fecha a janela, avisa e mostra a nova campanha", async () => {
    const { usuario, janela } = await abrirJanela();
    await usuario.type(within(janela).getByLabelText("Código de convite"), "dragao-42");
    await usuario.click(within(janela).getByRole("button", { name: "Entrar na campanha" }));
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Você entrou em A Torre do Arquimago.",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: "A Torre do Arquimago" }),
    ).toBeInTheDocument();
  });

  it("usar o mesmo código de novo avisa que você já participa", async () => {
    await campanhas.entrarComConviteDemo(campanhas.CODIGO_DE_CONVITE_DEMO);
    const { usuario, janela } = await abrirJanela();
    await usuario.type(within(janela).getByLabelText("Código de convite"), "DRAGAO-42");
    await usuario.click(within(janela).getByRole("button", { name: "Entrar na campanha" }));
    expect(await within(janela).findByLabelText("Código de convite")).toHaveAccessibleDescription(
      "Você já participa desta campanha.",
    );
  });
});

describe("Seleção de personagem", () => {
  beforeEach(entrarComoAna);

  it("abre pelo cartão e mostra os personagens com nível e vida", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas");
    await usuario.click(await screen.findByRole("link", { name: "Abrir Sombras sobre Valdoria" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Escolha seu personagem" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas/sombras-de-valdoria");
    const lista = screen.getByRole("list", { name: "Seus personagens" });
    expect(within(lista).getAllByRole("listitem")).toHaveLength(3);
    expect(within(lista).getByText(/nível 3/)).toBeInTheDocument();
    expect(
      within(lista).getByRole("meter", { name: "Vida de Thorin Martelo-Rubro" }),
    ).toHaveAttribute("aria-valuenow", "24");
  });

  it("o painel do Mestre leva ao aviso de em breve, que volta ao salão", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas/cripta-do-rei");
    await usuario.click(await screen.findByRole("link", { name: "Abrir o painel do Mestre" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Em breve" })).toBeInTheDocument();
    expect(
      screen.getByText("O painel do Mestre chega no protótipo da issue #7."),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("link", { name: "Voltar ao salão" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Salão das campanhas" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas");
  });

  it("sem personagem, convida a criar um", async () => {
    await renderizarRota("/campanhas/farol-de-brumaclara");
    expect(
      await screen.findByText("Você ainda não tem personagem nesta campanha."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Criar personagem" })).toHaveAttribute(
      "href",
      "/campanhas/farol-de-brumaclara/novo-personagem",
    );
  });

  it("o Mestre vê o atalho para o painel em vez de personagens", async () => {
    await renderizarRota("/campanhas/cripta-do-rei");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Você é o Mestre desta campanha." }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Abrir o painel do Mestre" })).toHaveAttribute(
      "href",
      "/em-breve/painel",
    );
    expect(screen.queryByRole("list", { name: "Seus personagens" })).not.toBeInTheDocument();
  });

  it("uma campanha que não existe mostra o aviso", async () => {
    await renderizarRota("/campanhas/nao-existe");
    expect(await screen.findByText("Campanha não encontrada.")).toBeInTheDocument();
  });

  it("um recurso desconhecido em em-breve é página não encontrada", async () => {
    await renderizarRota("/em-breve/qualquer-coisa");
    expect(await screen.findByRole("heading", { level: 1 })).not.toHaveTextContent("Em breve");
  });
});
