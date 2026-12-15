import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useRascunho } from "../estado/criacao.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

const CRIADOR = "/campanhas/farol-de-brumaclara/novo-personagem";

beforeEach(() => {
  useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
});

function previa() {
  return screen.getByRole("complementary", { name: "Prévia do personagem" });
}

describe("Criador de personagem", () => {
  it("abre pela seleção de personagem no passo 1 e avisa que os dados são de exemplo", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas/farol-de-brumaclara");
    await usuario.click(await screen.findByRole("link", { name: "Criar personagem" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Criar personagem" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe(CRIADOR);
    expect(screen.getByText("Passo 1 de 7")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Escolha a raça" })).toBeInTheDocument();
    expect(screen.getByText(/Dados de exemplo/)).toBeInTheDocument();
    const passos = within(screen.getByRole("navigation", { name: "Passos da criação" }));
    expect(passos.getAllByRole("link")).toHaveLength(7);
    expect(passos.getByRole("link", { name: "Raça" })).toHaveAttribute("aria-current", "page");
  });

  it("não avança sem escolha e explica o que falta", async () => {
    const usuario = userEvent.setup();
    await renderizarRota(CRIADOR);
    await usuario.click(await screen.findByRole("button", { name: "Próximo" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha uma raça para continuar.");
    expect(screen.getByText("Passo 1 de 7")).toBeInTheDocument();
  });

  it("a escolha mostra o que muda e aparece na prévia", async () => {
    const usuario = userEvent.setup();
    await renderizarRota(CRIADOR);
    await usuario.click(await screen.findByRole("radio", { name: "Anão" }));
    expect(screen.getByRole("radio", { name: "Anão" })).toBeChecked();
    expect(screen.getByRole("heading", { name: "O que muda com Anão" })).toBeInTheDocument();
    expect(screen.getByText("Resiste a dano de veneno.")).toBeInTheDocument();
    expect(within(previa()).getByText("Anão")).toBeInTheDocument();
    expect(within(previa()).getByText("Resiliência anã")).toBeInTheDocument();
  });

  it("percorre raça, classe e antecedente e guarda as escolhas ao voltar", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota(CRIADOR);
    await usuario.click(await screen.findByRole("radio", { name: "Elfo" }));
    await usuario.click(screen.getByRole("button", { name: "Próximo" }));
    expect(await screen.findByRole("heading", { name: "Escolha a classe" })).toBeInTheDocument();
    expect(roteador.state.location.search).toEqual({ passo: "classe" });

    await usuario.click(screen.getByRole("radio", { name: "Mago" }));
    await usuario.click(screen.getByRole("button", { name: "Próximo" }));
    await usuario.click(await screen.findByRole("radio", { name: "Sábio" }));

    const passos = within(screen.getByRole("navigation", { name: "Passos da criação" }));
    expect(passos.getByRole("link", { name: "Raça (concluído)" })).toBeInTheDocument();
    expect(passos.getByRole("link", { name: "Antecedente (concluído)" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await usuario.click(screen.getByRole("button", { name: "Anterior" }));
    expect(await screen.findByRole("radio", { name: "Mago" })).toBeChecked();
    expect(within(previa()).getByText("Elfo")).toBeInTheDocument();
    expect(within(previa()).getByText("Sábio")).toBeInTheDocument();
    expect(useRascunho.getState()).toMatchObject({
      raca: "elfo",
      classe: "mago",
      antecedente: "sabio",
    });
  });

  it("um passo desconhecido no endereço volta ao primeiro", async () => {
    await renderizarRota(`${CRIADOR}?passo=xyz`);
    expect(await screen.findByText("Passo 1 de 7")).toBeInTheDocument();
  });

  it("cancelar volta à seleção de personagem", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota(CRIADOR);
    await usuario.click(await screen.findByRole("link", { name: "Cancelar e voltar" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Escolha seu personagem" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas/farol-de-brumaclara");
  });
});

async function escolherAte(passo: "atributos" | "pericias" | "equipamento" | "historia") {
  useRascunho.getState().abrir("farol-de-brumaclara");
  useRascunho.getState().escolher({ raca: "anao", classe: "guerreiro", antecedente: "soldado" });
  return renderizarRota(`${CRIADOR}?passo=${passo}`);
}

describe("Criador de personagem, passos 4 a 7", () => {
  it("atributos: cada valor só pode ser usado uma vez e mostra o modificador", async () => {
    const usuario = userEvent.setup();
    await escolherAte("atributos");
    const forca = await screen.findByRole("combobox", { name: "Força" });
    await usuario.selectOptions(forca, "15");
    expect(screen.getByLabelText("Modificador +2")).toBeInTheDocument();
    const destreza = screen.getByRole("combobox", { name: "Destreza" });
    expect(within(destreza).queryByRole("option", { name: "15" })).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Próximo" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Distribua os seis valores para continuar.",
    );

    await usuario.click(screen.getByRole("button", { name: "Usar a sugestão para Guerreiro" }));
    expect(screen.getByRole("combobox", { name: "Inteligência" })).toHaveValue("8");
    expect(screen.getByLabelText("Modificador −1")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Próximo" }));
    expect(
      await screen.findByRole("heading", { name: "Escolha perícias e talentos" }),
    ).toBeInTheDocument();
  });

  it("perícias: as do antecedente já vêm marcadas e o limite da classe é respeitado", async () => {
    const usuario = userEvent.setup();
    await escolherAte("pericias");
    const atletismo = await screen.findByRole("checkbox", { name: "Atletismo" });
    expect(atletismo).toBeChecked();
    expect(atletismo).toBeDisabled();
    expect(atletismo).toHaveAccessibleDescription("do antecedente");
    expect(screen.getByText("Atacante selvagem")).toBeInTheDocument();

    await usuario.click(screen.getByRole("checkbox", { name: "Acrobacia" }));
    await usuario.click(screen.getByRole("checkbox", { name: "Percepção" }));
    expect(screen.getByRole("status")).toHaveTextContent("2 de 2 escolhidas");
    expect(screen.getByRole("checkbox", { name: "História" })).toBeDisabled();
    await usuario.click(screen.getByRole("checkbox", { name: "Percepção" }));
    expect(screen.getByRole("checkbox", { name: "História" })).toBeEnabled();
  });

  it("perícias e equipamento pedem a classe antes", async () => {
    useRascunho.getState().abrir("farol-de-brumaclara");
    await renderizarRota(`${CRIADOR}?passo=equipamento`);
    expect(
      await screen.findByText("Este passo depende da classe. Escolha uma classe primeiro."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para o passo Classe" })).toHaveAttribute(
      "href",
      `${CRIADOR}?passo=classe`,
    );
  });

  it("no último passo, avisa o que falta e leva até lá", async () => {
    const usuario = userEvent.setup();
    await escolherAte("historia");
    await usuario.type(await screen.findByLabelText("Nome do personagem"), "Brana");
    await usuario.click(screen.getByRole("button", { name: "Criar personagem" }));
    const alerta = screen.getByRole("alert");
    expect(alerta).toHaveTextContent("Ainda faltam estes passos:");
    expect(within(alerta).getByRole("link", { name: "Atributos" })).toBeInTheDocument();
    expect(within(alerta).getByRole("link", { name: "Equipamento" })).toBeInTheDocument();
    expect(within(previa()).getByText("Brana")).toBeInTheDocument();
  });

  it("sem nome, o campo acusa o erro", async () => {
    const usuario = userEvent.setup();
    await escolherAte("historia");
    await usuario.click(await screen.findByRole("button", { name: "Criar personagem" }));
    expect(screen.getByLabelText("Nome do personagem")).toHaveAccessibleDescription(
      "O nome precisa de pelo menos 2 caracteres.",
    );
  });

  it("com tudo escolhido, cria o personagem e o mostra na seleção", async () => {
    const usuario = userEvent.setup();
    useRascunho.getState().abrir("farol-de-brumaclara");
    useRascunho.getState().escolher({
      raca: "anao",
      classe: "guerreiro",
      antecedente: "soldado",
      atributos: {
        forca: 15,
        constituicao: 14,
        destreza: 13,
        sabedoria: 12,
        carisma: 10,
        inteligencia: 8,
      },
    });
    useRascunho
      .getState()
      .escolher({ pericias: ["Acrobacia", "Percepção"], equipamento: "pacote" });
    const { roteador } = await renderizarRota(`${CRIADOR}?passo=historia`);
    await usuario.type(await screen.findByLabelText("Nome do personagem"), "Brana Pedra-Funda");
    await usuario.click(screen.getByRole("button", { name: "Criar personagem" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Escolha seu personagem" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/campanhas/farol-de-brumaclara");
    expect(screen.getByRole("heading", { name: "Brana Pedra-Funda" })).toBeInTheDocument();
    // Anão guerreiro: d10 + Constituição (+2) + Robustez anã (+1) = 13 PV no nível 1.
    expect(screen.getByRole("meter", { name: "Vida de Brana Pedra-Funda" })).toHaveAttribute(
      "aria-valuemax",
      "13",
    );
    expect(useRascunho.getState().campanhaId).toBeNull();
  });
});
