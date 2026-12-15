import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useSessao } from "../../nucleo/demo/sessao.ts";
import { renderizarRota } from "../../../teste/renderizar.tsx";

const BASE = "/campanhas/sombras-de-valdoria/personagens";

async function abrir(personagem: string) {
  const resultado = await renderizarRota(`${BASE}/${personagem}/magias`);
  await screen.findByRole("heading", { level: 1, name: "Livro de magias" });
  return resultado;
}

describe("Livro de magias", () => {
  beforeEach(() => {
    useSessao.getState().entrar({ nome: "Ana", email: "ana@exemplo.com" });
  });

  it("a aba Magias só aparece para quem conjura", async () => {
    await renderizarRota(`${BASE}/thorin`);
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("link", { name: "Magias" })).not.toBeInTheDocument();

    const usuario = userEvent.setup();
    await renderizarRota(`${BASE}/seren`);
    await usuario.click(await screen.findByRole("link", { name: "Magias" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Livro de magias" }),
    ).toBeInTheDocument();
  });

  it("quem não conjura vê um aviso", async () => {
    await abrir("thorin");
    expect(
      screen.getByText("Guerreiro não conjura magias. O livro de magias é do clérigo e do mago."),
    ).toBeInTheDocument();
  });

  it("mostra truques e círculos, CD, ataque e preparadas", async () => {
    await abrir("seren");
    expect(screen.getByRole("button", { name: "14 CD de magia" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "+6 Ataque com magia" })).toBeInTheDocument();
    expect(screen.getByText("8 / 9")).toBeInTheDocument();
    for (const nome of ["Truques", "1º círculo", "2º círculo", "3º círculo"]) {
      expect(screen.getByRole("region", { name: nome })).toBeInTheDocument();
    }
    expect(screen.queryByRole("region", { name: "4º círculo" })).not.toBeInTheDocument();
    const terceiro = screen.getByRole("region", { name: "3º círculo" });
    expect(within(terceiro).getByRole("heading", { name: "Revivificar" })).toBeInTheDocument();
  });

  it("prepara com um clique até o limite", async () => {
    const usuario = userEvent.setup();
    await abrir("seren");
    const revivificar = screen.getByRole("button", { name: "Preparar Revivificar" });
    expect(revivificar).toHaveAttribute("aria-pressed", "false");
    await usuario.click(revivificar);
    expect(revivificar).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Revivificar preparada.");
    expect(screen.getByText("9 / 9")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Preparar Comando" })).toBeDisabled();

    await usuario.click(screen.getByRole("button", { name: "Preparar Bênção" }));
    expect(screen.getByRole("status")).toHaveTextContent("Bênção não está mais preparada.");
    expect(screen.getByRole("button", { name: "Preparar Comando" })).toBeEnabled();
  });

  it("as gemas gastam e devolvem espaços, e o descanso longo restaura", async () => {
    const usuario = userEvent.setup();
    await abrir("seren");
    await usuario.click(
      screen.getByRole("button", { name: "3º círculo, espaço 1 de 2: disponível" }),
    );
    expect(screen.getByText("1 de 2 espaços de 3º círculo disponíveis")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "3º círculo, espaço 2 de 2: gasto" }),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Descanso longo" }));
    expect(screen.getByText("2 de 2 espaços de 3º círculo disponíveis")).toBeInTheDocument();
  });

  it("a CD mostra a conta ao receber o foco", async () => {
    await abrir("lira");
    act(() => {
      screen.getByRole("button", { name: "12 CD de magia" }).focus();
    });
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Base8Nível 1+2Inteligência+2Total12",
    );
  });
});
