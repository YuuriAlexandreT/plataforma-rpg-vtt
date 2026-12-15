import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";

export function NaoEncontrada() {
  const { t } = useTranslation();
  return (
    <Fundo>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
        <h1 className="font-titulo text-3xl text-ouro">{t("naoEncontrada.titulo")}</h1>
        <Link to="/" className="text-ouro-claro underline">
          {t("naoEncontrada.voltar")}
        </Link>
      </main>
    </Fundo>
  );
}
