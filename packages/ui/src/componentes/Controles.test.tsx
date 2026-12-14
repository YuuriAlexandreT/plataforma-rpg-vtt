import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Deslizante } from "./Deslizante.tsx";
import { GrupoDeOpcoes } from "./GrupoDeOpcoes.tsx";
import { Interruptor } from "./Interruptor.tsx";

describe("Interruptor", () => {
  function Exemplo() {
    const [ligado, setLigado] = useState(false);
    return (
      <Interruptor
        rotulo="Reduzir animações"
        descricao="Desliga transições e efeitos."
        ligado={ligado}
        aoMudar={setLigado}
      />
    );
  }

  it("tem nome e descrição acessíveis e alterna com clique e espaço", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    const chave = screen.getByRole("switch", { name: "Reduzir animações" });
    expect(chave).toHaveAccessibleDescription("Desliga transições e efeitos.");
    expect(chave).not.toBeChecked();
    await usuario.click(screen.getByText("Reduzir animações"));
    expect(chave).toBeChecked();
    await usuario.keyboard(" ");
    expect(chave).not.toBeChecked();
  });
});

describe("Deslizante", () => {
  function Exemplo() {
    const [valor, setValor] = useState(80);
    return (
      <Deslizante
        rotulo="Música"
        valor={valor}
        aoMudar={setValor}
        passo={10}
        formatar={(v) => `${String(v)}%`}
      />
    );
  }

  it("anuncia o valor formatado e muda com as setas", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    const controle = screen.getByRole("slider", { name: "Música" });
    expect(controle).toHaveAttribute("aria-valuetext", "80%");
    controle.focus();
    await usuario.keyboard("{ArrowRight}");
    expect(controle).toHaveAttribute("aria-valuenow", "90");
    await usuario.keyboard("{Home}");
    expect(controle).toHaveAttribute("aria-valuetext", "0%");
  });
});

describe("GrupoDeOpcoes", () => {
  function Exemplo() {
    const [valor, setValor] = useState<"normal" | "grande">("normal");
    return (
      <>
        <GrupoDeOpcoes
          rotulo="Tamanho do texto"
          opcoes={[
            { valor: "normal", rotulo: "Normal" },
            { valor: "grande", rotulo: "Grande" },
          ]}
          valor={valor}
          aoMudar={setValor}
        />
        <output>{valor}</output>
      </>
    );
  }

  it("é um grupo nomeado e troca a opção com clique e anda com as setas", async () => {
    const usuario = userEvent.setup();
    render(<Exemplo />);
    expect(screen.getByRole("radiogroup", { name: "Tamanho do texto" })).toBeInTheDocument();
    await usuario.click(screen.getByRole("radio", { name: "Grande" }));
    expect(screen.getByRole("status")).toHaveTextContent("grande");
    // As setas movem o foco entre as opções; marcar ao focar é verificado no navegador (e2e).
    await usuario.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Normal" })).toHaveFocus();
  });
});
