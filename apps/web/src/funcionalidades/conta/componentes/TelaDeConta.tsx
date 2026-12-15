import { Link } from "@tanstack/react-router";
import { Painel } from "@vtt/ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";

/** Moldura das telas de login, cadastro e recuperação: um painel no centro da arte. */
export function TelaDeConta({ titulo, children }: { titulo: string; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Fundo>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
        <Painel
          titulo={<span className="text-2xl">{titulo}</span>}
          nivelDoTitulo={1}
          className="w-full max-w-md"
        >
          {children}
        </Painel>
        <Link to="/" className="text-sm text-pergaminho-suave underline hover:text-ouro-claro">
          {t("app.voltar")}
        </Link>
      </main>
    </Fundo>
  );
}
