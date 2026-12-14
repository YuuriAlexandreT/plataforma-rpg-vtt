import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useRascunho } from "../demo/criacao.ts";
import { useSessao } from "../demo/sessao.ts";
import { renderizarRota } from "../teste/renderizar.tsx";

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
    expect(
      screen.getByRole("heading", { level: 2, name: "Escolha a espécie" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Dados de exemplo/)).toBeInTheDocument();
    const passos = within(screen.getByRole("navigation", { name: "Passos da criação" }));
    expect(passos.getAllByRole("link")).toHaveLength(7);
    expect(passos.getByRole("link", { name: "Espécie" })).toHaveAttribute("aria-current", "page");
  });

  it("não avança sem escolha e explica o que falta", async () => {
    const usuario = userEvent.setup();
    await renderizarRota(CRIADOR);
    await usuario.click(await screen.findByRole("button", { name: "Próximo" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha uma espécie para continuar.");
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

  it("percorre espécie, classe e antecedente e guarda as escolhas ao voltar", async () => {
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
    expect(passos.getByRole("link", { name: "Espécie (concluído)" })).toBeInTheDocument();
    expect(passos.getByRole("link", { name: "Antecedente (concluído)" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await usuario.click(screen.getByRole("button", { name: "Anterior" }));
    expect(await screen.findByRole("radio", { name: "Mago" })).toBeChecked();
    expect(within(previa()).getByText("Elfo")).toBeInTheDocument();
    expect(within(previa()).getByText("Sábio")).toBeInTheDocument();
    expect(useRascunho.getState()).toMatchObject({
      especie: "elfo",
      classe: "mago",
      antecedente: "sabio",
    });
  });

  it("os passos de 4 a 7 avisam que chegam na próxima parte", async () => {
    await renderizarRota(`${CRIADOR}?passo=historia`);
    expect(
      await screen.findByRole("heading", { level: 2, name: "Aparência e história" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Este passo chega na próxima parte do protótipo.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Próximo" })).not.toBeInTheDocument();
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
