import { Botao, cn, Icone } from "@vtt/ui";
import { useRef, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { comSinal, FichaDoPersonagem } from "../componentes/FichaDoPersonagem.tsx";
import type { PersonagemDemo } from "../demo/campanhas.ts";
import { METROS_POR_QUADRADO, type TokenDemo } from "../demo/mesa.ts";

/** Fichas abertas sobre a mesa, em abas: ficam abertas enquanto o jogo segue. */
export interface FichasAbertas {
  abertas: string[];
  ativa: string | null;
  minimizado: boolean;
}

export const nenhumaFicha: FichasAbertas = { abertas: [], ativa: null, minimizado: false };

/** Abre (ou traz para a frente) as fichas pedidas; a última vira a aba ativa. */
export function abrirFichas(estado: FichasAbertas, ids: readonly string[]): FichasAbertas {
  if (ids.length === 0) return estado;
  const abertas = [...estado.abertas];
  for (const id of ids) if (!abertas.includes(id)) abertas.push(id);
  return { abertas, ativa: ids.at(-1) ?? estado.ativa, minimizado: false };
}

/** Fecha uma aba; a ativa passa para a vizinha. */
export function fecharFicha(estado: FichasAbertas, id: string): FichasAbertas {
  const indice = estado.abertas.indexOf(id);
  if (indice < 0) return estado;
  const abertas = estado.abertas.filter((item) => item !== id);
  const ativa =
    estado.ativa === id ? (abertas[Math.min(indice, abertas.length - 1)] ?? null) : estado.ativa;
  return { ...estado, abertas, ativa };
}

/**
 * Painel com uma aba por ficha aberta. Não é modal: o mapa e o HUD continuam
 * funcionando, e o painel pode ser minimizado para só a barra de abas.
 */
export function PainelDeFichas({
  estado,
  tokens,
  personagens,
  aoMudar,
}: {
  estado: FichasAbertas;
  tokens: readonly TokenDemo[];
  personagens: readonly PersonagemDemo[];
  aoMudar: (estado: FichasAbertas) => void;
}) {
  const { t } = useTranslation();
  const lista = useRef<HTMLDivElement>(null);
  const abertas = estado.abertas
    .map((id) => tokens.find((token) => token.id === id))
    .filter((token) => token !== undefined);
  if (abertas.length === 0) return null;
  const ativa = abertas.find((token) => token.id === estado.ativa) ?? abertas[0];
  if (ativa === undefined) return null;

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    const indice = abertas.findIndex((token) => token.id === ativa?.id);
    const passo = evento.key === "ArrowRight" ? 1 : evento.key === "ArrowLeft" ? -1 : 0;
    if (passo === 0) return;
    evento.preventDefault();
    const proxima = abertas[(indice + passo + abertas.length) % abertas.length];
    if (proxima === undefined) return;
    aoMudar({ ...estado, ativa: proxima.id });
    lista.current?.querySelector<HTMLButtonElement>(`[data-aba="${proxima.id}"]`)?.focus();
  }

  return (
    <section
      aria-label={t("mesa.fichas.titulo")}
      className={cn(
        "absolute top-20 left-60 z-20 flex w-[min(44rem,calc(100%-16rem))] flex-col rounded-sm border border-ouro-escuro bg-couro/95 shadow-[0_16px_48px_rgb(0_0_0/0.6)]",
        !estado.minimizado && "bottom-3",
      )}
    >
      <div className="flex items-end gap-2 border-b border-ouro-escuro px-2 pt-2">
        <div
          ref={lista}
          role="tablist"
          aria-label={t("mesa.fichas.abas")}
          onKeyDown={aoTeclar}
          className="flex min-w-0 flex-1 gap-1 overflow-x-auto"
        >
          {abertas.map((token) => {
            const selecionada = token.id === ativa.id;
            return (
              <button
                key={token.id}
                type="button"
                role="tab"
                id={`aba-ficha-${token.id}`}
                data-aba={token.id}
                aria-selected={selecionada}
                aria-controls="painel-da-ficha"
                tabIndex={selecionada ? 0 : -1}
                onClick={() => {
                  aoMudar({ ...estado, ativa: token.id, minimizado: false });
                }}
                className={cn(
                  "-mb-px flex shrink-0 items-center gap-1.5 rounded-t-sm border border-transparent px-3 py-1.5 text-sm",
                  "hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  selecionada
                    ? "border-ouro-escuro border-b-couro bg-couro text-ouro"
                    : "text-pergaminho-suave",
                )}
              >
                <Icone nome={token.icone} className="size-4" />
                <span data-sem-traducao>{token.nome}</span>
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 gap-1 pb-1.5">
          <Botao
            tamanho="pequeno"
            variante="secundario"
            onClick={() => {
              aoMudar(fecharFicha(estado, ativa.id));
            }}
            aria-label={t("mesa.fichas.fecharUma", { nome: ativa.nome })}
          >
            {t("mesa.fichas.fechar")}
          </Botao>
          <Botao
            tamanho="pequeno"
            variante="secundario"
            aria-expanded={!estado.minimizado}
            aria-controls="painel-da-ficha"
            onClick={() => {
              aoMudar({ ...estado, minimizado: !estado.minimizado });
            }}
          >
            {t(estado.minimizado ? "mesa.fichas.mostrar" : "mesa.fichas.minimizar")}
          </Botao>
          <Botao
            tamanho="pequeno"
            variante="secundario"
            onClick={() => {
              aoMudar(nenhumaFicha);
            }}
          >
            {t("mesa.fichas.fecharTodas")}
          </Botao>
        </div>
      </div>
      <div
        id="painel-da-ficha"
        role="tabpanel"
        aria-labelledby={`aba-ficha-${ativa.id}`}
        hidden={estado.minimizado}
        className="min-h-0 flex-1 overflow-y-auto p-4"
      >
        <ConteudoDaFicha
          token={ativa}
          personagem={personagens.find((item) => item.id === ativa.personagemId)}
        />
      </div>
    </section>
  );
}

/** A ficha completa de um personagem, ou a resumida de uma criatura. */
function ConteudoDaFicha({
  token,
  personagem,
}: {
  token: TokenDemo;
  personagem: PersonagemDemo | undefined;
}) {
  const { t, i18n } = useTranslation();
  const metros = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });
  if (personagem !== undefined) {
    return <FichaDoPersonagem personagem={{ ...personagem, vidaAtual: token.vida }} />;
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-pergaminho-suave">{t("mesa.ficha.criatura.descricao")}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-pergaminho-suave">{t("mesa.ficha.criatura.ca")}</dt>
        <dd data-sem-traducao>{token.ca}</dd>
        <dt className="text-pergaminho-suave">{t("mesa.ficha.criatura.vida")}</dt>
        <dd>
          {t("mesa.ficha.criatura.vidaValor", { vida: token.vida, vidaMaxima: token.vidaMaxima })}
        </dd>
        <dt className="text-pergaminho-suave">{t("mesa.ficha.criatura.ataque")}</dt>
        <dd>
          {t("mesa.ficha.criatura.ataqueValor", {
            arma: token.ataque.arma,
            bonus: comSinal(token.ataque.bonus),
            dano: token.ataque.dano,
          })}
        </dd>
        <dt className="text-pergaminho-suave">{t("mesa.ficha.criatura.deslocamento")}</dt>
        <dd>
          {t("mesa.ficha.criatura.deslocamentoValor", {
            metros: metros.format(token.deslocamento * METROS_POR_QUADRADO),
          })}
        </dd>
        <dt className="text-pergaminho-suave">{t("mesa.ficha.criatura.iniciativa")}</dt>
        <dd data-sem-traducao>{token.iniciativa}</dd>
        {token.oculto === true && (
          <dd className="col-span-2 text-magia-clara">{t("mesa.ficha.criatura.escondido")}</dd>
        )}
      </dl>
    </div>
  );
}
