import { useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { Catalogo } from "./paginas/Catalogo.tsx";
import { Creditos } from "./paginas/Creditos.tsx";

/*
 * Navegação provisória por âncora (#/creditos). O roteador de verdade
 * (TanStack Router) entra com as telas da issue #5.
 */
function assinar(aoMudar: () => void) {
  window.addEventListener("hashchange", aoMudar);
  return () => {
    window.removeEventListener("hashchange", aoMudar);
  };
}

export function App() {
  const { t } = useTranslation();
  const ancora = useSyncExternalStore(assinar, () => window.location.hash);
  const pagina = ancora === "#/creditos" ? "creditos" : "catalogo";
  const titulo = t("app.titulo");
  useEffect(() => {
    document.title = titulo;
  }, [titulo]);
  return (
    <>
      <nav aria-label={t("app.navegacao")} className="border-b border-ouro-escuro/50 bg-couro">
        <ul className="mx-auto flex max-w-6xl gap-6 px-8 py-3 text-sm">
          <li>
            <a
              href="#/"
              aria-current={pagina === "catalogo" ? "page" : undefined}
              className="text-pergaminho-suave hover:text-ouro-claro aria-[current=page]:text-ouro"
            >
              {t("app.catalogo")}
            </a>
          </li>
          <li>
            <a
              href="#/creditos"
              aria-current={pagina === "creditos" ? "page" : undefined}
              className="text-pergaminho-suave hover:text-ouro-claro aria-[current=page]:text-ouro"
            >
              {t("app.creditos")}
            </a>
          </li>
        </ul>
      </nav>
      {pagina === "creditos" ? <Creditos /> : <Catalogo />}
    </>
  );
}
