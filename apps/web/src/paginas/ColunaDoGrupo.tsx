import { Link } from "@tanstack/react-router";
import { BarraDeVida, Botao, cn, Dica, Icone } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import type { PersonagemDemo } from "../demo/campanhas.ts";
import { distancia, previsaoDoAtaque, type TokenDemo } from "../demo/mesa.ts";

/**
 * Coluna fixa à esquerda da mesa (opção C da revisão de UX): o grupo inteiro,
 * com nome completo e vida, e embaixo o quadro de quem está selecionado.
 */
export function ColunaDoGrupo({
  campanhaId,
  grupo,
  personagens,
  meuId,
  selecionado,
  atacante,
  mestre,
  aoVerFicha,
  aoVerTodas,
  aoCentralizar,
}: {
  campanhaId: string;
  grupo: readonly TokenDemo[];
  personagens: readonly PersonagemDemo[];
  meuId: string;
  /** O alvo escolhido no mapa; sem alvo, o quadro mostra quem joga. */
  selecionado: TokenDemo | undefined;
  atacante: TokenDemo | undefined;
  mestre: boolean;
  aoVerFicha: (id: string) => void;
  aoVerTodas: () => void;
  aoCentralizar: (id: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <aside
      aria-label={t("mesa.coluna")}
      className="flex w-60 shrink-0 flex-col gap-4 overflow-y-auto border-r border-ouro-escuro bg-couro p-3"
    >
      <Link
        to="/campanhas/$id"
        params={{ id: campanhaId }}
        className="self-start rounded-sm border border-ouro-escuro px-3 py-1 text-sm text-pergaminho-suave hover:text-ouro-claro"
      >
        {t("mesa.sair")}
      </Link>

      <section aria-labelledby="titulo-do-grupo" className="flex flex-col gap-2">
        <h2 id="titulo-do-grupo" className="font-titulo text-sm tracking-wide text-ouro">
          {t("mesa.grupo")}
        </h2>
        <ul className="flex flex-col gap-2">
          {grupo.map((token) => {
            const personagem = personagens.find((item) => item.id === token.personagemId);
            return (
              <li
                key={token.id}
                className={cn(
                  "relative flex flex-col gap-1.5 rounded-sm border bg-pedra/60 p-2",
                  token.id === meuId ? "border-ouro" : "border-ouro-escuro",
                  token.vida <= 0 && "opacity-60",
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    aoVerFicha(token.id);
                  }}
                  className={cn(
                    "group flex items-start gap-2 pr-7 text-left",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  )}
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-cura bg-couro group-hover:border-ouro">
                    <Icone nome={token.icone} className="size-7 text-ouro-claro" />
                  </span>
                  <span className="pt-0.5 text-sm leading-tight group-hover:text-ouro-claro">
                    <span className="sr-only">{t("mesa.verFicha")}</span>{" "}
                    <span data-sem-traducao>{token.nome}</span>
                  </span>
                </button>
                {personagem !== undefined && (
                  <p className="-mt-1 pl-12 text-xs text-pergaminho-suave">
                    {t("mesa.classeENivel", { classe: personagem.classe, nivel: personagem.nivel })}
                  </p>
                )}
                <BarraDeVida
                  atual={token.vida}
                  maximo={token.vidaMaxima}
                  rotulo={t("selecao.vida", { nome: token.nome })}
                  tamanho="pequeno"
                />
                <Dica conteudo={t("mesa.centralizarDica")}>
                  <button
                    type="button"
                    aria-label={t("mesa.centralizar", { nome: token.nome })}
                    onClick={() => {
                      aoCentralizar(token.id);
                    }}
                    className={cn(
                      "absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-sm text-pergaminho-suave",
                      "hover:bg-couro hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                    )}
                  >
                    <Icone nome="examinar" className="size-4" />
                  </button>
                </Dica>
              </li>
            );
          })}
        </ul>
        <Botao tamanho="pequeno" variante="secundario" onClick={aoVerTodas}>
          {t("mesa.fichas.doGrupo")}
        </Botao>
      </section>

      {selecionado !== undefined && (
        <QuadroDoSelecionado
          token={selecionado}
          atacante={atacante}
          titulo={t(
            selecionado.id !== atacante?.id
              ? "mesa.selecionado.alvo"
              : mestre
                ? "mesa.selecionado.naVez"
                : "mesa.selecionado.voce",
          )}
        />
      )}
    </aside>
  );
}

/** CA, vida e, quando é um adversário, a chance de acerto de quem joga. */
function QuadroDoSelecionado({
  token,
  atacante,
  titulo,
}: {
  token: TokenDemo;
  atacante: TokenDemo | undefined;
  titulo: string;
}) {
  const { t } = useTranslation();
  const adversario = atacante !== undefined && token.lado !== atacante.lado;
  const longe =
    atacante !== undefined && distancia(atacante.posicao, token.posicao) > atacante.ataque.alcance;
  const previsao = adversario ? previsaoDoAtaque(atacante, token) : null;
  return (
    <section
      aria-labelledby="titulo-do-selecionado"
      className="mt-auto flex flex-col gap-1.5 border-t border-ouro-escuro/60 pt-3"
    >
      <h2 id="titulo-do-selecionado" className="font-titulo text-sm tracking-wide text-ouro">
        {titulo}
      </h2>
      <p className="flex items-center gap-2 text-sm">
        <Icone
          nome={token.icone}
          className={cn("size-5", token.lado === "grupo" ? "text-cura-clara" : "text-vida-clara")}
        />
        <span data-sem-traducao>{token.nome}</span>
      </p>
      <p className="text-xs text-pergaminho-suave">
        {t("mesa.selecionado.dados", {
          ca: token.ca,
          vida: token.vida,
          vidaMaxima: token.vidaMaxima,
        })}
      </p>
      {token.oculto === true && (
        <p className="text-xs text-magia-clara">{t("mesa.ficha.criatura.escondido")}</p>
      )}
      {previsao !== null && (
        <p className="text-xs text-ouro-claro">
          {longe
            ? t("mesa.menu.longe")
            : t("mesa.selecionado.previsao", {
                arma: previsao.arma,
                chance: previsao.chance,
                dano: previsao.dano,
              })}
        </p>
      )}
    </section>
  );
}
