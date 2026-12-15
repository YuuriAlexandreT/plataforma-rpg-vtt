import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CampanhaDemo } from "../../nucleo/demo/campanhas.ts";

/**
 * Espaço do Mestre (issue #7, revisão do Yuri): por ora só o Roteiro, até ele
 * ficar claro e funcionar bem. As outras ferramentas entram uma de cada vez.
 */
export function EspacoDoMestre({
  campanha,
  children,
}: {
  campanha: CampanhaDemo;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const params = { id: campanha.id };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-pedra text-pergaminho">
      <p className="bg-magia/20 px-4 py-1 text-center text-xs">{t("mestre.demo")}</p>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-ouro-escuro bg-couro px-5 py-3">
        <Link
          to="/campanhas/$id"
          params={params}
          className="text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("mestre.voltar")}
        </Link>
        <div className="flex flex-col">
          <span className="text-xs text-pergaminho-suave">{t("mestre.titulo")}</span>
          <span data-sem-traducao className="font-semibold text-ouro-claro">
            {campanha.nome}
          </span>
        </div>
        <Link
          to="/campanhas/$id/mesa"
          params={params}
          className="ml-auto flex h-10 items-center rounded-sm border border-ouro-claro bg-ouro px-5 text-sm font-semibold text-pedra hover:bg-ouro-claro"
        >
          {t("mestre.abrirMesa")}
        </Link>
      </header>
      <div className="flex min-h-0 flex-1">{children}</div>
    </div>
  );
}
