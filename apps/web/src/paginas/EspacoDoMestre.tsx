import { Link } from "@tanstack/react-router";
import { cn } from "@vtt/ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { CampanhaDemo } from "../demo/campanhas.ts";

export type FerramentaDoMestre = "roteiro" | "cenas" | "encontros" | "personagens" | "palco";
export type ModoDoMestre = "preparacao" | "sessao";

/**
 * Espaço do Mestre (issue #7, revisão do Yuri): um lugar só para preparar e
 * conduzir a aventura, com as ferramentas sempre à esquerda. Em Preparação, o
 * Roteiro se edita; em Sessão, o Mestre conduz o grupo por ele. Cenas e
 * Encontros ainda levam ao editor e ao painel de hoje.
 */
export function EspacoDoMestre({
  campanha,
  ferramenta,
  modo,
  children,
}: {
  campanha: CampanhaDemo;
  ferramenta: FerramentaDoMestre;
  modo: ModoDoMestre;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const params = { id: campanha.id };
  const itens: {
    chave: FerramentaDoMestre;
    para?: "/campanhas/$id/editor" | "/campanhas/$id/painel";
  }[] = [
    { chave: "roteiro" },
    { chave: "cenas", para: "/campanhas/$id/editor" },
    { chave: "encontros", para: "/campanhas/$id/painel" },
    { chave: "personagens" },
    { chave: "palco" },
  ];
  const emBreve: FerramentaDoMestre[] = ["personagens"];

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
        <nav aria-label={t("mestre.modos.rotulo")} className="flex">
          {(["preparacao", "sessao"] as const).map((opcao, indice) => (
            <Link
              key={opcao}
              to="/campanhas/$id/mestre"
              params={params}
              search={opcao === "sessao" ? { modo: "sessao" } : {}}
              aria-current={opcao === modo ? "page" : undefined}
              className={cn(
                "border px-4 py-1.5 text-sm font-semibold",
                indice === 0 ? "rounded-l-sm" : "-ml-px rounded-r-sm",
                opcao === modo
                  ? "border-ouro-claro bg-ouro text-pedra"
                  : "border-ouro-escuro text-pergaminho hover:bg-couro-claro",
              )}
            >
              {t(`mestre.modos.${opcao}`)}
            </Link>
          ))}
        </nav>
        <Link
          to="/campanhas/$id/mesa"
          params={params}
          className="ml-auto flex h-10 items-center rounded-sm border border-ouro-claro bg-ouro px-5 text-sm font-semibold text-pedra hover:bg-ouro-claro"
        >
          {t("mestre.abrirMesa")}
        </Link>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav
          aria-label={t("mestre.ferramentas.rotulo")}
          className="flex w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r border-ouro-escuro bg-couro p-3"
        >
          {itens.map(({ chave, para }) => {
            const atual = chave === ferramenta;
            const conteudo = (
              <>
                <span
                  className={cn(
                    "text-sm font-semibold",
                    atual ? "text-ouro-claro" : "text-pergaminho",
                  )}
                >
                  {t(`mestre.ferramentas.${chave}.nome`)}
                </span>
                <span className="text-xs text-pergaminho-suave">
                  {emBreve.includes(chave)
                    ? t("mestre.ferramentas.emBreve")
                    : chave === "roteiro" && modo === "sessao"
                      ? t("mestre.ferramentas.roteiro.descricaoNaSessao")
                      : t(`mestre.ferramentas.${chave}.descricao`)}
                </span>
              </>
            );
            const classes = cn(
              "flex flex-col rounded-sm border px-3 py-2.5",
              atual ? "border-ouro bg-couro-claro" : "border-transparent",
            );
            if (chave === "palco" && modo === "preparacao") {
              return (
                <Link
                  key={chave}
                  to="/campanhas/$id/mestre"
                  params={params}
                  search={{ modo: "sessao" }}
                  className={cn(classes, "hover:border-ouro-escuro")}
                >
                  {conteudo}
                </Link>
              );
            }
            if (para !== undefined) {
              return (
                <Link
                  key={chave}
                  to={para}
                  params={params}
                  className={cn(classes, "hover:border-ouro-escuro")}
                >
                  {conteudo}
                </Link>
              );
            }
            return (
              <div key={chave} aria-current={atual ? "page" : undefined} className={classes}>
                {conteudo}
              </div>
            );
          })}
        </nav>
        <div className="flex min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
