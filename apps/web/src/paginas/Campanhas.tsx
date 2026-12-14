import { Link } from "@tanstack/react-router";
import { Botao } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import { Fundo } from "../componentes/Fundo.tsx";
import { useSessao } from "../demo/sessao.ts";

/** Provisória: os cartões das campanhas chegam na parte 2 da issue #5. */
export function Campanhas() {
  const { t } = useTranslation();
  const conta = useSessao((estado) => estado.conta);
  const sair = useSessao((estado) => estado.sair);
  return (
    <Fundo>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-8">
        <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
          {t("campanhas.titulo")}
        </h1>
        {conta !== null && (
          <p className="text-lg">{t("campanhas.boasVindas", { nome: conta.nome })}</p>
        )}
        <p className="text-pergaminho-suave">{t("campanhas.emBreve")}</p>
        <Botao comoFilho variante="secundario" className="self-start">
          <Link to="/" onClick={sair}>
            {t("campanhas.sair")}
          </Link>
        </Botao>
      </main>
    </Fundo>
  );
}
