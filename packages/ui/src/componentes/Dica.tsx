import { Tooltip } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "../utilitarios.ts";

export interface DicaProps {
  /** O que aparece na dica. Pode ser texto ou um bloco com título e descrição. */
  conteudo: ReactNode;
  /** O elemento que mostra a dica ao receber o mouse ou o foco do teclado. */
  children: ReactNode;
  lado?: "top" | "right" | "bottom" | "left";
  className?: string;
}

/**
 * Dica contextual: aparece ao passar o mouse ou ao focar pelo teclado e some com Esc.
 * Precisa de um <ProvedorDeDicas> acima na árvore.
 */
export function Dica({ conteudo, children, lado = "top", className }: DicaProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side={lado}
          sideOffset={6}
          collisionPadding={8}
          className={cn(
            "z-50 max-w-xs rounded-sm border border-ouro-escuro bg-pedra px-3 py-2 text-sm text-pergaminho",
            "shadow-[0_6px_18px_rgb(0_0_0/0.55)]",
            className,
          )}
        >
          {conteudo}
          <Tooltip.Arrow className="fill-ouro-escuro" width={10} height={5} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Configura o atraso das dicas para a aplicação inteira. */
export function ProvedorDeDicas({ children }: { children: ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={300} skipDelayDuration={150}>
      {children}
    </Tooltip.Provider>
  );
}
