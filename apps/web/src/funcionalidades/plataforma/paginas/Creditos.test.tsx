import { screen, within } from "@testing-library/react";
import { agruparIconesPorAutor } from "@vtt/ui";
import { renderizarRota } from "../../../teste/renderizar.tsx";
import { describe, expect, it } from "vitest";

describe("Créditos e licenças", () => {
  it("credita cada autor de ícones com a licença", async () => {
    await renderizarRota("/creditos");
    for (const credito of agruparIconesPorAutor()) {
      const lista = screen.getByRole("list", { name: `Ícones de ${credito.autor}` });
      expect(within(lista).getAllByRole("link")).toHaveLength(credito.icones.length);
    }
    expect(screen.getAllByRole("link", { name: "CC BY 3.0" }).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "game-icons.net" })).toHaveAttribute(
      "href",
      "https://game-icons.net",
    );
    expect(screen.getByRole("link", { name: "Lorc" })).toHaveAttribute(
      "href",
      "http://lorcblog.blogspot.com",
    );
  });

  it("cada ícone leva à página de origem no game-icons", async () => {
    await renderizarRota("/creditos");
    const link = screen.getByRole("link", { name: "crossed-swords" });
    expect(link).toHaveAttribute("href", "https://game-icons.net/1x1/lorc/crossed-swords.html");
  });

  it("inclui o texto da licença de cada fonte", async () => {
    await renderizarRota("/creditos");
    for (const fonte of ["Cinzel", "EB Garamond", "Inter"]) {
      expect(screen.getByText(`Ler a licença de ${fonte}`)).toBeInTheDocument();
    }
    expect(screen.getAllByText(/SIL OPEN FONT LICENSE Version 1\.1/)).toHaveLength(3);
  });

  it("traz a atribuição do SRD com os links e o crédito da tradução", async () => {
    await renderizarRota("/creditos");
    expect(screen.getByRole("link", { name: "https://www.dndbeyond.com/srd" })).toHaveAttribute(
      "href",
      "https://www.dndbeyond.com/srd",
    );
    expect(
      screen.getByRole("link", { name: "https://creativecommons.org/licenses/by/4.0/legalcode" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "5e-srd-api" })).toHaveAttribute(
      "href",
      "https://github.com/5e-bits/5e-srd-api",
    );
  });
});
