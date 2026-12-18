import { cn, Icone } from "@vtt/ui";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export interface ContaDoAtaque {
  natural: number;
  bonus: number;
  total: number;
  ca: number;
  acertou: boolean;
}

/** Tempo do d20 girando e do resultado parado na tela, em milissegundos. */
export const TEMPO_GIRANDO = 800;
export const TEMPO_PARADO = 1400;
const TROCA_DE_FACE = 70;

type Desfecho = "critico" | "falhaCritica" | "acerto" | "erro";

function desfecho({ natural, acertou }: ContaDoAtaque): Desfecho {
  if (natural === 20) return "critico";
  if (natural === 1) return "falhaCritica";
  return acertou ? "acerto" : "erro";
}

const corDoDesfecho: Record<Desfecho, string> = {
  critico: "text-ouro-claro",
  falhaCritica: "text-vida-clara",
  acerto: "text-cura-clara",
  erro: "text-pergaminho-suave",
};

/**
 * O d20 que gira e para no resultado do ataque. Quando ele para, aoParar
 * resolve o ataque (vida, registro e número no alvo) e devolve a conta para
 * mostrar. O registro é quem o leitor de tela anuncia, então este quadro
 * fica escondido dele. Cada ataque monta um quadro novo (key pelo id).
 */
export function RolagemDoD20({
  aoParar,
  aoTerminar,
}: {
  /** Resolve o ataque; null se ele não vale mais (por exemplo, o turno acabou). */
  aoParar: () => ContaDoAtaque | null;
  aoTerminar: () => void;
}) {
  const { t } = useTranslation();
  const [face, setFace] = useState(() => sortearFace());
  const [conta, setConta] = useState<ContaDoAtaque | null>(null);
  const dado = useRef<HTMLDivElement>(null);
  const chamadas = useRef({ aoParar, aoTerminar });
  useEffect(() => {
    chamadas.current = { aoParar, aoTerminar };
  });

  useEffect(() => {
    // O jsdom dos testes não tem a Web Animations API.
    const elemento: Partial<Pick<HTMLDivElement, "animate">> | null = dado.current;
    elemento?.animate?.([{ transform: "rotate(0deg)" }, { transform: "rotate(720deg)" }], {
      duration: TEMPO_GIRANDO,
      easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
    });
    const giro = setInterval(() => {
      setFace(sortearFace());
    }, TROCA_DE_FACE);
    let terminar: ReturnType<typeof setTimeout> | undefined;
    const parar = setTimeout(() => {
      clearInterval(giro);
      const resultado = chamadas.current.aoParar();
      if (resultado === null) {
        chamadas.current.aoTerminar();
        return;
      }
      setConta(resultado);
      terminar = setTimeout(() => {
        chamadas.current.aoTerminar();
      }, TEMPO_PARADO);
    }, TEMPO_GIRANDO);
    return () => {
      clearInterval(giro);
      clearTimeout(parar);
      clearTimeout(terminar);
    };
  }, []);

  const parado = conta !== null;
  const final = conta === null ? null : desfecho(conta);
  return (
    <div
      aria-hidden
      data-testid="rolagem-do-d20"
      data-parado={parado ? "sim" : "nao"}
      className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4 rounded-sm border border-ouro-escuro bg-couro/95 px-5 py-3"
    >
      <div ref={dado}>
        <Icone nome="dado" className="size-12 text-ouro" />
      </div>
      <span
        data-sem-traducao
        className={cn(
          "w-12 text-center font-titulo text-3xl font-bold tabular-nums",
          final === null ? "text-pergaminho" : corDoDesfecho[final],
        )}
      >
        {conta === null ? face : conta.natural}
      </span>
      {conta !== null && final !== null && (
        <div className="flex flex-col text-sm">
          <span className="text-pergaminho-suave">
            {t("mesa.rolagem.conta", {
              natural: conta.natural,
              bonus: conta.bonus,
              total: conta.total,
              ca: conta.ca,
            })}
          </span>
          <span className={cn("font-semibold", corDoDesfecho[final])}>
            {t(`mesa.rolagem.${final}`)}
          </span>
        </div>
      )}
    </div>
  );
}

function sortearFace(): number {
  return 1 + Math.floor(Math.random() * 20);
}
