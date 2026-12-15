import { Botao, cn, Icone } from "@vtt/ui";
import { useRef, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { comSinal, FichaDoPersonagem } from "../componentes/FichaDoPersonagem.tsx";
import type { PersonagemDemo } from "../demo/campanhas.ts";
import { METROS_POR_QUADRADO, type TokenDemo } from "../demo/mesa.ts";

/** Fichas abertas no painel da mesa, em abas: ficam abertas enquanto o jogo segue. */
export interface FichasAbertas {
  abertas: string[];
  ativa: string | null;
}

export const nenhumaFicha: FichasAbertas = { abertas: [], ativa: null };

/** Abre (ou traz para a frente) as fichas pedidas; a última vira a aba ativa. */
export function abrirFichas(estado: FichasAbertas, ids: readonly string[]): FichasAbertas {
  if (ids.length === 0) return estado;
  const abertas = [...estado.abertas];
  for (const id of ids) if (!abertas.includes(id)) abertas.push(id);
  return { abertas, ativa: ids.at(-1) ?? estado.ativa };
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
 * Aba "Fichas" do painel lateral: uma aba por ficha aberta. O mapa continua
 * funcionando ao lado, e o painel inteiro pode ser recolhido.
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
  const ativa = abertas.find((token) => token.id === estado.ativa) ?? abertas[0];
  if (ativa === undefined) {
    return <p className="p-3 text-sm text-pergaminho-suave">{t("mesa.fichas.nenhuma")}</p>;
  }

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
    <section aria-label={t("mesa.fichas.titulo")} className="flex h-full min-h-0 flex-col">
      <div className="flex flex-col gap-2 border-b border-ouro-escuro/60 px-3 pt-3">
        <div
          ref={lista}
          role="tablist"
          aria-label={t("mesa.fichas.abas")}
          onKeyDown={aoTeclar}
          className="flex flex-wrap gap-1"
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
                  aoMudar({ ...estado, ativa: token.id });
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs",
                  "hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                  selecionada
                    ? "border-ouro bg-pedra text-ouro-claro"
                    : "border-ouro-escuro/60 text-pergaminho-suave",
                )}
              >
                <Icone nome={token.icone} className="size-4" />
                <span data-sem-traducao>{token.nome}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-1 pb-2">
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
        className="min-h-0 flex-1 overflow-y-auto p-3"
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
