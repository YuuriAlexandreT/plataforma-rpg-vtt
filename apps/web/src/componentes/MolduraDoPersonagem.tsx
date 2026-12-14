import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CampanhaDemo, PersonagemDemo } from "../demo/campanhas.ts";
import { ehConjurador } from "../demo/magias.ts";
import { Fundo } from "./Fundo.tsx";

const abaAtiva =
  "aria-[current=page]:border-ouro aria-[current=page]:text-ouro-claro aria-[current=page]:bg-couro";

/** Volta para a campanha, abas do personagem e o aviso de dados de exemplo. */
export function MolduraDoPersonagem({
  campanha,
  personagem,
  aviso,
  children,
}: {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
  aviso: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const parametros = { id: campanha.id, personagemId: personagem.id };
  const estiloDaAba = `rounded-t-sm border border-b-0 border-ouro-escuro px-4 py-2 text-sm text-pergaminho-suave hover:text-ouro-claro ${abaAtiva}`;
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
        <nav
          aria-label={t("personagem.secoes", { nome: personagem.nome })}
          className="-mb-6 flex gap-1 border-b border-ouro-escuro"
        >
          <Link
            to="/campanhas/$id/personagens/$personagemId"
            params={parametros}
            activeOptions={{ exact: true }}
            className={estiloDaAba}
          >
            {t("personagem.ficha")}
          </Link>
          <Link
            to="/campanhas/$id/personagens/$personagemId/inventario"
            params={parametros}
            className={estiloDaAba}
          >
            {t("personagem.inventario")}
          </Link>
          {ehConjurador(personagem.idDaClasse) && (
            <Link
              to="/campanhas/$id/personagens/$personagemId/magias"
              params={parametros}
              className={estiloDaAba}
            >
              {t("personagem.magias")}
            </Link>
          )}
        </nav>
        <p className="mt-6 rounded-sm border border-magia/60 bg-magia/15 px-4 py-2 text-sm">
          {aviso}
        </p>
        {children}
      </main>
    </Fundo>
  );
}
