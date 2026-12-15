import { Link } from "@tanstack/react-router";
import { BarraDeVida, Botao, Icone, Painel } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import { Fundo } from "../../nucleo/componentes/Fundo.tsx";
import type { CampanhaDemo, PersonagemDemo } from "../../nucleo/demo/campanhas.ts";

export function SelecaoDePersonagem({ campanha }: { campanha: CampanhaDemo }) {
  const { t } = useTranslation();

  return (
    <Fundo>
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-8">
        <Link
          to="/campanhas"
          className="self-start text-sm text-pergaminho-suave underline hover:text-ouro-claro"
        >
          {t("selecao.voltar")}
        </Link>
        <header className="flex flex-col gap-1">
          <p data-sem-traducao className="font-semibold text-ouro-claro">
            {campanha.nome}
          </p>
          <h1 className="font-titulo text-3xl font-bold tracking-wide text-ouro">
            {campanha.papel === "mestre" ? t("selecao.mestre") : t("selecao.titulo")}
          </h1>
        </header>

        {campanha.papel === "mestre" ? (
          <div className="flex flex-wrap gap-3">
            <Botao comoFilho>
              <Link to="/campanhas/$id/mesa" params={{ id: campanha.id }}>
                {t("selecao.abrirMesa")}
              </Link>
            </Botao>
            <Botao comoFilho variante="secundario">
              <Link to="/campanhas/$id/mestre" params={{ id: campanha.id }}>
                {t("selecao.abrirEspaco")}
              </Link>
            </Botao>
            <Botao comoFilho variante="secundario">
              <Link to="/campanhas/$id/editor" params={{ id: campanha.id }}>
                {t("selecao.abrirEditor")}
              </Link>
            </Botao>
            <Botao comoFilho variante="secundario">
              <Link to="/campanhas/$id/painel" params={{ id: campanha.id }}>
                {t("selecao.abrirPainel")}
              </Link>
            </Botao>
          </div>
        ) : (
          <>
            {campanha.personagens.length === 0 ? (
              <Painel>
                <p>{t("selecao.semPersonagem")}</p>
              </Painel>
            ) : (
              <ul aria-label={t("selecao.lista")} className="grid gap-5 md:grid-cols-2">
                {campanha.personagens.map((personagem) => (
                  <li key={personagem.id}>
                    <CartaoDePersonagem campanhaId={campanha.id} personagem={personagem} />
                  </li>
                ))}
              </ul>
            )}
            <Botao comoFilho variante="secundario" className="self-start">
              <Link to="/campanhas/$id/novo-personagem" params={{ id: campanha.id }}>
                {t("selecao.novoPersonagem")}
              </Link>
            </Botao>
          </>
        )}
      </main>
    </Fundo>
  );
}

function CartaoDePersonagem({
  campanhaId,
  personagem,
}: {
  campanhaId: string;
  personagem: PersonagemDemo;
}) {
  const { t } = useTranslation();
  return (
    <article className="flex gap-4 rounded-sm border border-ouro-escuro bg-couro p-4 shadow-[0_8px_24px_rgb(0_0_0/0.45)] hover:border-ouro">
      <div
        aria-hidden="true"
        className="flex size-20 shrink-0 items-center justify-center rounded-sm border border-ouro bg-pedra"
      >
        <Icone nome={personagem.icone} className="size-12 text-ouro-claro" />
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <h2 data-sem-traducao className="text-lg font-semibold text-ouro">
          {personagem.nome}
        </h2>
        <p className="text-sm text-pergaminho-suave">
          <span data-sem-traducao>
            {/* Raça e classe virão do conteúdo do SRD na Etapa 4. */}
            {personagem.raca}, {personagem.classe}
          </span>
          , {t("selecao.nivel", { nivel: personagem.nivel })}
        </p>
        <BarraDeVida
          atual={personagem.vidaAtual}
          maximo={personagem.vidaMaxima}
          rotulo={t("selecao.vida", { nome: personagem.nome })}
          tamanho="pequeno"
        />
        <div className="mt-1 flex flex-wrap gap-2">
          <Botao comoFilho tamanho="pequeno">
            <Link
              to="/campanhas/$id/mesa/$personagemId"
              params={{ id: campanhaId, personagemId: personagem.id }}
              search={{ tokens: 0 }}
              aria-label={t("selecao.jogar", { nome: personagem.nome })}
            >
              {t("selecao.jogarCurto")}
            </Link>
          </Botao>
          <Botao comoFilho tamanho="pequeno" variante="secundario">
            <Link
              to="/campanhas/$id/personagens/$personagemId"
              params={{ id: campanhaId, personagemId: personagem.id }}
              aria-label={t("selecao.verFicha", { nome: personagem.nome })}
            >
              {t("selecao.verFichaCurto")}
            </Link>
          </Botao>
        </div>
      </div>
    </article>
  );
}
