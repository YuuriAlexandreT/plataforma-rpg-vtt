import { useTranslation } from "react-i18next";
import { NAMESPACE_UI } from "../i18n/recursos.ts";
import { cn } from "../utilitarios.ts";

export interface BarraDeVidaProps {
  atual: number;
  maximo: number;
  /** Pontos de vida temporários, mostrados em azul depois da vida atual. */
  temporarios?: number;
  /** Nome de quem tem a vida, para leitores de tela: "Vida de Thorin". */
  rotulo: string;
  tamanho?: "pequeno" | "medio";
  /** Esconde os números, por exemplo para criaturas cuja vida o Mestre não revela. */
  ocultarNumeros?: boolean;
  className?: string;
}

export type FaixaDeVida = "saudavel" | "ferido" | "critico" | "caido";

/** Classifica a vida para cor e texto: acima de 50%, até 50%, até 25% e zero. */
export function faixaDeVida(atual: number, maximo: number): FaixaDeVida {
  if (maximo <= 0 || atual <= 0) return "caido";
  const fracao = atual / maximo;
  if (fracao <= 0.25) return "critico";
  if (fracao <= 0.5) return "ferido";
  return "saudavel";
}

const corDaFaixa: Record<FaixaDeVida, string> = {
  saudavel: "bg-cura",
  ferido: "bg-raridade-lendario",
  critico: "bg-vida",
  caido: "bg-vida",
};

function limitar(valor: number, minimo: number, maximo: number): number {
  return Math.min(Math.max(valor, minimo), maximo);
}

export function BarraDeVida({
  atual,
  maximo,
  temporarios = 0,
  rotulo,
  tamanho = "medio",
  ocultarNumeros = false,
  className,
}: BarraDeVidaProps) {
  const { t } = useTranslation(NAMESPACE_UI);
  const maximoSeguro = Math.max(0, Math.floor(maximo));
  const atualSeguro = limitar(Math.floor(atual), 0, maximoSeguro);
  const temporariosSeguros = Math.max(0, Math.floor(temporarios));
  const faixa = faixaDeVida(atualSeguro, maximoSeguro);
  // A barra cresce para caber os temporários, como nos RPGs táticos.
  const escala = Math.max(maximoSeguro, atualSeguro + temporariosSeguros, 1);
  const larguraVida = (atualSeguro / escala) * 100;
  const larguraTemporarios = (temporariosSeguros / escala) * 100;

  const valores = {
    atual: atualSeguro,
    maximo: maximoSeguro,
    temporarios: temporariosSeguros,
    faixa: t(`barraDeVida.faixa.${faixa}`),
  };
  const comTemporarios = temporariosSeguros > 0;
  const textoVisivel = comTemporarios
    ? t("barraDeVida.valorComTemporarios", valores)
    : t("barraDeVida.valor", valores);
  let textoAcessivel = valores.faixa;
  if (!ocultarNumeros) {
    textoAcessivel = comTemporarios
      ? t("barraDeVida.descricaoComTemporarios", valores)
      : t("barraDeVida.descricao", valores);
  }

  return (
    <div
      role="meter"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={maximoSeguro}
      aria-valuenow={atualSeguro}
      aria-valuetext={textoAcessivel}
      data-faixa={faixa}
      className={cn(
        "relative w-full overflow-hidden rounded-sm border border-ouro-escuro bg-pedra",
        tamanho === "pequeno" ? "h-2" : "h-5",
        className,
      )}
    >
      <div
        data-parte="vida"
        className={cn(
          "absolute inset-y-0 left-0 transition-[width] duration-300",
          corDaFaixa[faixa],
        )}
        style={{ width: `${String(larguraVida)}%` }}
      />
      {temporariosSeguros > 0 && (
        <div
          data-parte="temporarios"
          className="absolute inset-y-0 bg-magia transition-[width] duration-300"
          style={{ left: `${String(larguraVida)}%`, width: `${String(larguraTemporarios)}%` }}
        />
      )}
      {tamanho === "medio" && !ocultarNumeros && (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          {/* Fundo escuro atrás do número: garante contraste sobre qualquer cor da barra. */}
          <span className="rounded-sm bg-pedra/80 px-1.5 text-xs leading-4 font-semibold text-white">
            {textoVisivel}
          </span>
        </span>
      )}
    </div>
  );
}
