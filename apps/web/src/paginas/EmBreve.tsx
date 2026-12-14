import { Link } from "@tanstack/react-router";
import { Painel } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import { Fundo } from "../componentes/Fundo.tsx";

export const recursosEmBreve = ["mesa", "criador", "painel"] as const;
export type RecursoEmBreve = (typeof recursosEmBreve)[number];

/** Aponta para telas que chegam nas próximas issues, sem deixar o jogador sem saída. */
export function EmBreve({ recurso }: { recurso: RecursoEmBreve }) {
  const { t } = useTranslation();
  return (
    <Fundo>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
        <Painel titulo={t("emBreve.titulo")} nivelDoTitulo={1} className="w-full max-w-md">
          <p>{t(`emBreve.${recurso}`)}</p>
        </Painel>
        <Link
          to="/campanhas"
          className="text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("emBreve.voltar")}
        </Link>
      </main>
    </Fundo>
  );
}
