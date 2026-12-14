import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./App.tsx";
import { renderizar } from "./teste/renderizar.tsx";

function irPara(ancora: string) {
  act(() => {
    window.location.hash = ancora;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

afterEach(() => {
  window.location.hash = "";
});

describe("App", () => {
  it("abre no catálogo e troca para os créditos pela navegação", async () => {
    await renderizar(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Catálogo de componentes");
    expect(screen.getByRole("link", { name: "Catálogo" })).toHaveAttribute("aria-current", "page");

    irPara("#/creditos");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Créditos e licenças");
    expect(screen.getByRole("link", { name: "Créditos e licenças" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    irPara("#/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Catálogo de componentes");
  });
});
