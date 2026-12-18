import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { dados } from "../dados/fonte.ts";

/**
 * Fundo das telas fora da mesa: pedra escura com as bordas mais escuras.
 * Sem brilho colorido nem animação decorativa (docs/regras-de-interface.md).
 */
export function Fundo({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-pedra">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(0_0_0/0.7))]"
      />
      <p className="relative z-10 bg-magia/20 px-4 py-1.5 text-center text-xs text-pergaminho">
        {t(dados().tipo === "api" ? "app.emDesenvolvimento" : "app.demonstrativo")}
      </p>
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
