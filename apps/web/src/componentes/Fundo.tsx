import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

/**
 * Fundo das telas de entrada: pedra escura com uma luz de tocha que pulsa devagar.
 * Não há arte própria ainda; a animação para quando o sistema pede menos movimento.
 */
export function Fundo({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-pedra">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgb(201_164_92/0.18),transparent_60%)] motion-safe:animate-[pulse_6s_ease-in-out_infinite]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(0_0_0/0.7))]"
      />
      <p className="relative z-10 bg-magia/20 px-4 py-1.5 text-center text-xs text-pergaminho">
        {t("app.demonstrativo")}
      </p>
      <div className="relative z-10 flex flex-1 flex-col">{children}</div>
    </div>
  );
}
