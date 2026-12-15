import { beforeEach, describe, expect, it } from "vitest";
import { contagemPorTipo, useEditor } from "./editor.ts";
import { dificuldade, orcamentoDoGrupo, usePainel, xpDoEncontro } from "./painel.ts";

const painel = () => usePainel.getState();

describe("dificuldade dos encontros (SRD 5.2.1)", () => {
  it("soma o orçamento de cada personagem", () => {
    expect(orcamentoDoGrupo([3, 3, 3])).toEqual({ baixa: 450, moderada: 675, alta: 1200 });
    expect(orcamentoDoGrupo([1, 5, 20])).toEqual({ baixa: 6950, moderada: 14025, alta: 23200 });
    // Níveis fora da faixa usam o mais próximo.
    expect(orcamentoDoGrupo([0, 25])).toEqual(orcamentoDoGrupo([1, 20]));
  });

  it("o encontro cai na menor faixa que comporta o XP", () => {
    const orcamento = orcamentoDoGrupo([3, 3, 3]);
    expect(dificuldade(0, orcamento)).toBe("vazio");
    expect(dificuldade(100, orcamento)).toBe("baixa");
    expect(dificuldade(450, orcamento)).toBe("baixa");
    expect(dificuldade(451, orcamento)).toBe("moderada");
    expect(dificuldade(1200, orcamento)).toBe("alta");
    expect(dificuldade(1201, orcamento)).toBe("acimaDoOrcamento");
  });

  it("XP do encontro soma as criaturas", () => {
    expect(
      xpDoEncontro({ id: "x", nome: "x", criaturas: { esqueleto: 2, "guerreiro-esqueleto": 1 } }),
    ).toBe(550);
    expect(xpDoEncontro({ id: "x", nome: "x", criaturas: { inexistente: 3 } })).toBe(0);
  });
});

describe("estado do painel", () => {
  beforeEach(() => {
    painel().reiniciar();
    useEditor.getState().reiniciar();
  });

  it("começa com três encontros da cripta", () => {
    expect(painel().encontros.map((encontro) => encontro.nome)).toEqual([
      "Guardas da antecâmara",
      "O rei e sua guarda",
      "Ninho nas catacumbas",
    ]);
    expect(painel().escolhido).toBe("antecamara");
  });

  it("ajusta quantidades entre 0 e 20 e ignora criaturas desconhecidas", () => {
    painel().ajustar("antecamara", "goblin", 1);
    expect(painel().encontros[0]?.criaturas).toEqual({ esqueleto: 2, goblin: 1 });
    painel().ajustar("antecamara", "esqueleto", -5);
    expect(painel().encontros[0]?.criaturas).toEqual({ goblin: 1 });
    painel().ajustar("antecamara", "goblin", 50);
    expect(painel().encontros[0]?.criaturas).toEqual({ goblin: 20 });
    painel().ajustar("antecamara", "dragao", 1);
    expect(painel().encontros[0]?.criaturas).toEqual({ goblin: 20 });
  });

  it("cria, renomeia e apaga encontros", () => {
    const id = painel().novoEncontro("Emboscada");
    expect(painel().escolhido).toBe(id);
    painel().renomear(id, "Emboscada na estrada");
    expect(painel().encontros.at(-1)).toMatchObject({
      nome: "Emboscada na estrada",
      criaturas: {},
    });
    painel().apagarEncontro(id);
    expect(painel().escolhido).toBe("antecamara");
    expect(painel().encontros).toHaveLength(3);
  });

  it("guarda as notas secretas", () => {
    painel().escreverNotas("O traidor é o taverneiro.");
    expect(painel().notas).toBe("O traidor é o taverneiro.");
  });

  it("o editor recebe as criaturas do encontro escondidas, em quadrados livres", () => {
    const postas = useEditor.getState().adicionarCriaturas([
      { criatura: "esqueleto", nome: "Esqueleto 1" },
      { criatura: "aranha", nome: "Aranha gigante" },
    ]);
    expect(postas).toBe(2);
    const cena = useEditor.getState().cena;
    expect(contagemPorTipo(cena).criatura).toBe(4);
    const novas = cena.elementos.slice(-2);
    expect(novas).toMatchObject([
      { tipo: "criatura", nome: "Esqueleto 1", oculta: true, posicao: { x: 1, y: 1 } },
      { tipo: "criatura", nome: "Aranha gigante", oculta: true, posicao: { x: 2, y: 1 } },
    ]);
    // Desfazer tira as duas de uma vez.
    useEditor.getState().desfazer();
    expect(contagemPorTipo(useEditor.getState().cena).criatura).toBe(2);
  });
});
