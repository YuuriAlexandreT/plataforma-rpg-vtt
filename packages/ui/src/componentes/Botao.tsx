import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../utilitarios.ts";

export const estilosDoBotao = cva(
  [
    "inline-flex items-center justify-center gap-2 rounded-sm border font-titulo font-semibold tracking-wide",
    "transition-[background-color,border-color,box-shadow,transform] duration-100",
    "active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
    "aria-busy:cursor-progress",
  ],
  {
    variants: {
      variante: {
        primario:
          "border-ouro-claro bg-ouro text-pedra shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] hover:bg-ouro-claro",
        secundario:
          "border-ouro-escuro bg-couro text-pergaminho hover:border-ouro hover:bg-couro-claro",
        perigo: "border-vida-clara bg-vida text-white hover:bg-vida-intensa",
        fantasma:
          "border-transparent bg-transparent text-pergaminho hover:border-ouro-escuro hover:bg-couro",
      },
      tamanho: {
        pequeno: "h-8 px-3 text-xs",
        medio: "h-10 px-4 text-sm",
        grande: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variante: "primario", tamanho: "medio" },
  },
);

export interface BotaoProps extends ComponentProps<"button">, VariantProps<typeof estilosDoBotao> {
  /** Mostra um indicador e bloqueia novos cliques enquanto a ação acontece. */
  carregando?: boolean;
  /** Renderiza o filho (por exemplo, um link) com a aparência de botão. */
  comoFilho?: boolean;
}

export function Botao({
  className,
  variante,
  tamanho,
  carregando = false,
  comoFilho = false,
  disabled,
  children,
  type,
  ...props
}: BotaoProps) {
  const classes = cn(estilosDoBotao({ variante, tamanho }), className);

  if (comoFilho) {
    return (
      // Um link não aceita "disabled"; usamos os atributos ARIA equivalentes.
      <Slot.Root
        className={classes}
        aria-busy={carregando || undefined}
        aria-disabled={disabled === true || carregando || undefined}
        {...props}
      >
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      type={type ?? "button"}
      className={classes}
      disabled={disabled === true || carregando}
      aria-busy={carregando || undefined}
      {...props}
    >
      {carregando && (
        <span
          aria-hidden="true"
          data-testid="indicador-carregando"
          className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
