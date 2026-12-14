import { describe, expect, it } from "vitest";
import { cn } from "./utilitarios.ts";

describe("cn", () => {
  it("junta classes e resolve conflitos do Tailwind", () => {
    expect(cn("px-2 text-sm", false, "px-4")).toBe("text-sm px-4");
  });
});

describe("cn com o tema", () => {
  it("mantém a fonte do tema junto com o peso", () => {
    expect(cn("font-titulo font-semibold")).toBe("font-titulo font-semibold");
    expect(cn("font-titulo", "font-narrativa")).toBe("font-narrativa");
  });
});
