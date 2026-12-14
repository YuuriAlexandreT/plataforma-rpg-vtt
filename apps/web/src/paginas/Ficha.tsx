import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { FichaDoPersonagem } from "../componentes/FichaDoPersonagem.tsx";
import { Fundo } from "../componentes/Fundo.tsx";
import type { CampanhaDemo, PersonagemDemo } from "../demo/campanhas.ts";

export function Ficha({
  campanha,
  personagem,
}: {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
}) {
  const { t } = useTranslation();
  return (
    <Fundo>
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-8">
        <Link
          to="/campanhas/$id"
          params={{ id: campanha.id }}
          className="self-start text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("ficha.voltar")}
        </Link>
        <p className="rounded-sm border border-magia/60 bg-magia/15 px-4 py-2 text-sm">
          {t("ficha.demo")}
        </p>
        <FichaDoPersonagem personagem={personagem} />
      </main>
    </Fundo>
  );
}
