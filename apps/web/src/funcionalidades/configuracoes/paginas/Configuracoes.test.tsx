import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useConfiguracoes } from "../../nucleo/demo/configuracoes.ts";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

beforeEach(() => {
  useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
});

describe("Configurações", () => {
  it("abre pelo salão e volta para ele", async () => {
    const usuario = userEvent.setup();
    const { roteador } = await renderizarRota("/campanhas");
    await usuario.click(await screen.findByRole("link", { name: "Configurações" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Configurações" }),
    ).toBeInTheDocument();
    expect(roteador.state.location.pathname).toBe("/configuracoes");
    await usuario.click(screen.getByRole("link", { name: "Voltar ao salão" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Salão das campanhas" }),
    ).toBeInTheDocument();
  });

  it("sem sessão, manda para Entrar", async () => {
    useSessao.getState().sair();
    const { roteador } = await renderizarRota("/configuracoes");
    await screen.findByRole("heading", { level: 1, name: "Entrar" });
    expect(roteador.state.location.pathname).toBe("/entrar");
  });

  it("muda o nome de exibição e valida o campo", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/configuracoes");
    const campo = await screen.findByLabelText("Nome de exibição");
    expect(campo).toHaveValue("Ana");
    expect(screen.getByText("ana@exemplo.com")).toBeInTheDocument();

    await usuario.clear(campo);
    await usuario.type(campo, "A");
    await usuario.click(screen.getByRole("button", { name: "Salvar nome" }));
    expect(campo).toHaveAccessibleDescription(
      "É assim que o grupo vai ver você na mesa. O nome precisa de pelo menos 2 caracteres.",
    );

    await usuario.type(campo, "na Clara");
    await usuario.click(screen.getByRole("button", { name: "Salvar nome" }));
    expect(screen.getByRole("status")).toHaveTextContent("Nome salvo.");
    expect(useSessao.getState().conta?.nome).toBe("Ana Clara");
  });

  it("aplica o tamanho do texto e a redução de animações no documento", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/configuracoes");
    const html = document.documentElement;
    await usuario.click(await screen.findByRole("radio", { name: "Muito grande" }));
    expect(html).toHaveAttribute("data-tamanho-do-texto", "muito-grande");
    await usuario.click(screen.getByRole("switch", { name: "Reduzir animações" }));
    expect(html).toHaveAttribute("data-reduzir-animacoes");

    await usuario.click(screen.getByRole("button", { name: "Restaurar padrões" }));
    expect(html).not.toHaveAttribute("data-tamanho-do-texto");
    expect(html).not.toHaveAttribute("data-reduzir-animacoes");
    expect(screen.getByRole("radio", { name: "Normal" })).toBeChecked();
  });

  it("liga o alto contraste no documento e escolhe o modo dos dados", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/configuracoes");
    const html = document.documentElement;
    const contraste = await screen.findByRole("switch", { name: "Alto contraste" });
    await usuario.click(contraste);
    expect(html).toHaveAttribute("data-alto-contraste");

    expect(screen.getByRole("radio", { name: "Animados" })).toBeChecked();
    expect(screen.getByText(/Um d20 gira e para no resultado/)).toBeInTheDocument();
    await usuario.click(screen.getByRole("radio", { name: "Rápidos" }));
    expect(useConfiguracoes.getState().dados).toBe("rapidos");
    expect(screen.getByText("O resultado aparece na hora, sem animação.")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Restaurar padrões" }));
    expect(html).not.toHaveAttribute("data-alto-contraste");
    expect(screen.getByRole("radio", { name: "Animados" })).toBeChecked();
  });

  it("guarda os volumes no navegador", async () => {
    const usuario = userEvent.setup();
    await renderizarRota("/configuracoes");
    const musica = await screen.findByRole("slider", { name: "Música" });
    expect(musica).toHaveAttribute("aria-valuetext", "60%");
    musica.focus();
    await usuario.keyboard("{ArrowRight}");
    expect(musica).toHaveAttribute("aria-valuetext", "65%");
    expect(useConfiguracoes.getState().volumeDaMusica).toBe(65);
    const guardado = JSON.parse(localStorage.getItem("vtt:configuracoes") ?? "{}") as {
      state?: { volumeDaMusica?: number };
    };
    expect(guardado.state?.volumeDaMusica).toBe(65);
  });
});
