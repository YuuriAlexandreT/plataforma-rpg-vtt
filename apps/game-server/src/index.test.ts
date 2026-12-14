import { describe, expect, it } from "vitest";
import { modulo } from "./index.js";

describe("@vtt/game-server", () => {
  it("se identifica e ainda está só na estrutura", () => {
    expect(modulo.nome).toBe("@vtt/game-server");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("estrutura");
  });
});
