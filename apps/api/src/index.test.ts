import { describe, expect, it } from "vitest";
import { modulo } from "./index.js";

describe("@vtt/api", () => {
  it("se identifica", () => {
    expect(modulo.nome).toBe("@vtt/api");
    expect(modulo.descricao.length).toBeGreaterThan(0);
    expect(modulo.estado).toBe("demonstrativo");
  });
});
