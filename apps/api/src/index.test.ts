import { describe, expect, it } from "vitest";
import { modulo } from "./index.js";

describe("@vtt/api", () => {
  it("se identifica e ainda está só na estrutura", () => {
    expect(modulo.nome).toBe("@vtt/api");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("estrutura");
  });
});
