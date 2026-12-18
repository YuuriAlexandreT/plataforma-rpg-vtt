import { cn } from "@vtt/ui";
import { useEffect, useRef, useState, type Ref } from "react";
import { useTranslation } from "react-i18next";

export interface ContaDoAtaque {
  natural: number;
  bonus: number;
  total: number;
  ca: number;
  acertou: boolean;
}

/** Tempo do d20 girando, em milissegundos. Parado, ele fica na tela até a próxima ação. */
export const TEMPO_GIRANDO = 1300;
const TROCA_DE_FACE = 80;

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
 * mostrar. O resultado fica na tela até o próximo ataque ou o fim do turno.
 * O registro é quem o leitor de tela anuncia, então este quadro fica
 * escondido dele. Cada ataque monta um quadro novo (key pelo id).
 */
export function RolagemDoD20({
  aoParar,
}: {
  /** Resolve o ataque; null se ele não vale mais (por exemplo, o turno acabou). */
  aoParar: () => ContaDoAtaque | null;
}) {
  const { t } = useTranslation();
  const [face, setFace] = useState(() => sortearFace());
  const [conta, setConta] = useState<ContaDoAtaque | null | "descartada">(null);
  const dado = useRef<SVGSVGElement>(null);
  const chamadas = useRef({ aoParar });
  useEffect(() => {
    chamadas.current = { aoParar };
  });

  useEffect(() => {
    // O jsdom dos testes não tem a Web Animations API.
    const elemento: Partial<Pick<SVGSVGElement, "animate">> | null = dado.current;
    elemento?.animate?.([{ transform: "rotate(0deg)" }, { transform: "rotate(720deg)" }], {
      duration: TEMPO_GIRANDO,
      easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
    });
    const giro = setInterval(() => {
      setFace(sortearFace());
    }, TROCA_DE_FACE);
    const parar = setTimeout(() => {
      clearInterval(giro);
      setConta(chamadas.current.aoParar() ?? "descartada");
    }, TEMPO_GIRANDO);
    return () => {
      clearInterval(giro);
      clearTimeout(parar);
    };
  }, []);

  if (conta === "descartada") return null;
  const parado = conta !== null;
  const final = conta === null ? null : desfecho(conta);
  return (
    <div
      aria-hidden
      data-testid="rolagem-do-d20"
      data-parado={parado ? "sim" : "nao"}
      className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4 rounded-sm border border-ouro-escuro bg-couro/95 py-3 pr-6 pl-4"
    >
      <D20
        ref={dado}
        numero={conta === null ? face : conta.natural}
        corDoNumero={final === null ? "fill-pergaminho" : corDoNumeroNoDado[final]}
      />
      {conta !== null && final !== null && (
        <div className="flex flex-col gap-0.5">
          <span className={cn("text-lg font-semibold", corDoDesfecho[final])}>
            {t(`mesa.rolagem.${final}`)}
          </span>
          <span className="text-sm text-pergaminho-suave">
            {t("mesa.rolagem.conta", {
              natural: conta.natural,
              bonus: conta.bonus,
              total: conta.total,
              ca: conta.ca,
            })}
          </span>
        </div>
      )}
    </div>
  );
}

const corDoNumeroNoDado: Record<Desfecho, string> = {
  critico: "fill-ouro-claro",
  falhaCritica: "fill-vida-clara",
  acerto: "fill-cura-clara",
  erro: "fill-pergaminho-suave",
};

/*
 * O d20 visto de frente: o contorno de hexágono, a face do meio em triângulo
 * e as arestas até os cantos. O número sorteado fica na face do meio.
 */
const CONTORNO = "50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5";
const FACE_DO_MEIO = "50,22 76,67 24,67";
const ARESTAS = [
  [50, 22, 50, 3],
  [50, 22, 9, 26.5],
  [50, 22, 91, 26.5],
  [76, 67, 91, 26.5],
  [76, 67, 91, 73.5],
  [76, 67, 50, 97],
  [24, 67, 9, 26.5],
  [24, 67, 9, 73.5],
  [24, 67, 50, 97],
] as const;

function D20({
  ref,
  numero,
  corDoNumero,
}: {
  ref: Ref<SVGSVGElement>;
  numero: number;
  corDoNumero: string;
}) {
  return (
    <svg ref={ref} viewBox="0 0 100 100" className="size-20 shrink-0" data-d20="">
      <polygon points={CONTORNO} className="fill-couro-claro stroke-ouro" strokeWidth={2.5} />
      {ARESTAS.map(([x1, y1, x2, y2]) => (
        <line
          key={`${String(x1)}-${String(y1)}-${String(x2)}-${String(y2)}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          className="stroke-ouro-escuro"
          strokeWidth={1.5}
        />
      ))}
      <polygon points={FACE_DO_MEIO} className="fill-couro stroke-ouro" strokeWidth={2} />
      <text
        data-sem-traducao
        x={50}
        y={55}
        textAnchor="middle"
        dominantBaseline="middle"
        className={cn("font-titulo text-[26px] font-bold tabular-nums", corDoNumero)}
      >
        {numero}
      </text>
    </svg>
  );
}

function sortearFace(): number {
  return 1 + Math.floor(Math.random() * 20);
}
