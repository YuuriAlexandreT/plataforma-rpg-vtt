import { Link } from "@tanstack/react-router";
import { Botao } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";

export function TelaInicial() {
  const { t } = useTranslation();
  return (
    <Fundo>
      <main className="flex flex-1 flex-col items-center justify-center gap-10 p-6 text-center">
        <header className="flex flex-col items-center gap-3">
          <h1 className="font-titulo text-5xl font-bold tracking-wider text-ouro drop-shadow-[0_2px_12px_rgb(0_0_0)]">
            {t("inicial.titulo")}
          </h1>
          <p className="max-w-xl font-narrativa text-xl text-pergaminho">
            {t("inicial.subtitulo")}
          </p>
        </header>
        <nav className="flex w-64 flex-col gap-3">
          <Botao comoFilho tamanho="grande">
            <Link to="/entrar">{t("inicial.entrar")}</Link>
          </Botao>
          <Botao comoFilho tamanho="grande" variante="secundario">
            <Link to="/cadastro">{t("inicial.criarConta")}</Link>
          </Botao>
        </nav>
      </main>
      <footer aria-label={t("inicial.rodape")} className="flex justify-center gap-6 p-4 text-sm">
        <Link to="/catalogo" className="text-pergaminho-suave underline hover:text-ouro-claro">
          {t("inicial.catalogo")}
        </Link>
        <Link to="/creditos" className="text-pergaminho-suave underline hover:text-ouro-claro">
          {t("inicial.creditos")}
        </Link>
      </footer>
    </Fundo>
  );
}
