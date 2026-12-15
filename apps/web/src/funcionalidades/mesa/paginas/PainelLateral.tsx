import { Abas, cn, Dica, Icone, type NomeDoIcone } from "@vtt/ui";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { PersonagemDemo } from "../../nucleo/demo/campanhas.ts";
import { useMesa, type TokenDemo } from "../estado/mesa.ts";
import { FaixaDoMestre } from "./FaixaDoMestre.tsx";
import { PainelDeFichas, type FichasAbertas } from "./PainelDeFichas.tsx";

export type AbaDoPainel = "registro" | "fichas" | "mestre";

export interface EstadoDoPainel {
  aberto: boolean;
  aba: AbaDoPainel;
}

const ICONES: Record<AbaDoPainel, NomeDoIcone> = {
  registro: "dado",
  fichas: "pergaminho",
  mestre: "examinar",
};

/**
 * Painel fixo à direita da mesa (opção C da revisão de UX), com abas Registro,
 * Fichas e, para o Mestre, Mestre. Recolhido, vira uma faixa fina de ícones e
 * o mapa ganha o espaço.
 */
export function PainelLateral({
  campanhaId,
  estado,
  aoMudar,
  mestre,
  fichas,
  aoMudarFichas,
  tokens,
  personagens,
  aoCentralizar,
}: {
  campanhaId: string;
  estado: EstadoDoPainel;
  aoMudar: (estado: EstadoDoPainel) => void;
  mestre: boolean;
  fichas: FichasAbertas;
  aoMudarFichas: (fichas: FichasAbertas) => void;
  tokens: readonly TokenDemo[];
  personagens: readonly PersonagemDemo[];
  aoCentralizar: (id: string) => void;
}) {
  const { t } = useTranslation();
  const novas = useNovasNoRegistro(estado.aberto && estado.aba === "registro");
  const abas: AbaDoPainel[] = mestre ? ["registro", "fichas", "mestre"] : ["registro", "fichas"];
  const rotulo = (aba: AbaDoPainel) =>
    aba === "registro" && novas > 0
      ? t("mesa.painel.registroNovas", { novas })
      : t(`mesa.painel.${aba}`);

  if (!estado.aberto) {
    return (
      <aside
        aria-label={t("mesa.painel.titulo")}
        className="flex w-12 shrink-0 flex-col items-center gap-2 border-l border-ouro-escuro bg-couro py-3"
      >
        {abas.map((aba) => (
          <Dica key={aba} conteudo={rotulo(aba)} lado="left">
            <button
              type="button"
              aria-label={rotulo(aba)}
              onClick={() => {
                aoMudar({ aberto: true, aba });
              }}
              className={cn(
                "relative flex size-9 items-center justify-center rounded-sm border border-ouro-escuro bg-pedra",
                "hover:border-ouro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
              )}
            >
              <Icone nome={ICONES[aba]} className="size-5 text-ouro-claro" />
              {aba === "registro" && novas > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 size-2.5 rounded-full bg-vida-clara"
                />
              )}
            </button>
          </Dica>
        ))}
      </aside>
    );
  }

  return (
    <aside
      aria-label={t("mesa.painel.titulo")}
      className="flex w-96 shrink-0 flex-col border-l border-ouro-escuro bg-couro"
    >
      <Abas
        rotulo={t("mesa.painel.abas")}
        valor={estado.aba}
        aoMudar={(aba) => {
          aoMudar({ aberto: true, aba });
        }}
        className="h-full pt-2"
        extra={
          <button
            type="button"
            onClick={() => {
              aoMudar({ ...estado, aberto: false });
            }}
            className={cn(
              "mr-2 mb-1 ml-auto self-center rounded-sm px-2 py-1 text-xs text-pergaminho-suave",
              "hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
            )}
          >
            {t("mesa.painel.recolher")}
          </button>
        }
        abas={abas.map((aba) => ({
          valor: aba,
          rotulo: rotulo(aba),
          conteudo:
            aba === "registro" ? (
              <RegistroDeAcoes />
            ) : aba === "fichas" ? (
              <PainelDeFichas
                campanhaId={campanhaId}
                estado={fichas}
                tokens={tokens}
                personagens={personagens}
                aoMudar={aoMudarFichas}
              />
            ) : (
              <div className="h-full overflow-y-auto">
                <FaixaDoMestre aoCentralizar={aoCentralizar} />
              </div>
            ),
        }))}
      />
    </aside>
  );
}

/** Quantas entradas chegaram ao registro desde a última vez que a aba esteve à vista. */
function useNovasNoRegistro(aVista: boolean): number {
  const total = useMesa((estado) => estado.registro.length);
  const [vistas, setVistas] = useState(total);
  if (aVista && vistas !== total) setVistas(total);
  // Ao abrir outra cena o registro recomeça: não conta como novidade.
  if (total < vistas) setVistas(total);
  return aVista ? 0 : total - vistas;
}

function RegistroDeAcoes() {
  const { t } = useTranslation();
  const registro = useMesa((estado) => estado.registro);
  const fim = useRef<HTMLLIElement>(null);
  useEffect(() => {
    fim.current?.scrollIntoView({ block: "end" });
  }, [registro.length]);
  return (
    <section aria-label={t("mesa.registro.titulo")} className="h-full">
      <div role="log" className="h-full overflow-y-auto px-3 py-3 text-sm">
        <ol className="flex flex-col gap-2">
          {registro.map((entrada, indice) => (
            <li
              key={entrada.id}
              ref={indice === registro.length - 1 ? fim : undefined}
              className={cn(
                entrada.chave === "acerto" || entrada.chave === "acertoECai"
                  ? "text-vida-clara"
                  : entrada.chave === "erro"
                    ? "text-pergaminho-suave"
                    : "text-pergaminho",
              )}
            >
              {t(`mesa.registro.${entrada.chave}`, entrada.params)}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
