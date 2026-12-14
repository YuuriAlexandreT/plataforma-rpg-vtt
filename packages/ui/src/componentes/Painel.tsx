import type { ComponentProps, ReactNode } from "react";
import { cn } from "../utilitarios.ts";

export interface PainelProps extends Omit<ComponentProps<"section">, "title"> {
  /** Título gravado na moldura, em Cinzel. */
  titulo?: ReactNode;
  /** "couro" para janelas e cartões; "pergaminho" para textos longos de narrativa. */
  superficie?: "couro" | "pergaminho";
  /** Nível do título. Use 1 quando o painel é o conteúdo principal da tela. */
  nivelDoTitulo?: 1 | 2 | 3;
}

/** Janela com moldura dourada fina e cantos ornamentados. */
export function Painel({
  titulo,
  superficie = "couro",
  nivelDoTitulo = 2,
  className,
  children,
  ...props
}: PainelProps) {
  const pergaminho = superficie === "pergaminho";
  const Titulo = `h${String(nivelDoTitulo)}` as "h1" | "h2" | "h3";
  return (
    <section
      data-superficie={superficie}
      className={cn(
        "relative rounded-sm border p-5 shadow-[0_8px_24px_rgb(0_0_0/0.45)]",
        pergaminho
          ? "border-ouro-escuro bg-pergaminho font-narrativa text-lg leading-relaxed text-pedra"
          : "border-ouro-escuro bg-couro text-pergaminho",
        className,
      )}
      {...props}
    >
      <Cantos />
      {titulo !== undefined && (
        <Titulo
          className={cn(
            "mb-3 border-b pb-2 font-titulo text-lg font-semibold tracking-wide",
            pergaminho ? "border-ouro-escuro/50 text-pedra" : "border-ouro-escuro/60 text-ouro",
          )}
        >
          {titulo}
        </Titulo>
      )}
      {children}
    </section>
  );
}

const canto = "pointer-events-none absolute size-2.5 border-ouro";

function Cantos() {
  return (
    <span aria-hidden="true">
      <span className={cn(canto, "-top-px -left-px border-t-2 border-l-2")} />
      <span className={cn(canto, "-top-px -right-px border-t-2 border-r-2")} />
      <span className={cn(canto, "-bottom-px -left-px border-b-2 border-l-2")} />
      <span className={cn(canto, "-right-px -bottom-px border-r-2 border-b-2")} />
    </span>
  );
}
