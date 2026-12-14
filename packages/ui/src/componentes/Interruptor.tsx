import { Switch } from "radix-ui";
import { useId } from "react";
import { cn } from "../utilitarios.ts";

export interface InterruptorProps {
  rotulo: string;
  /** Explica o efeito da opção, abaixo do rótulo. */
  descricao?: string;
  ligado: boolean;
  aoMudar: (ligado: boolean) => void;
  className?: string;
}

/** Liga ou desliga uma opção na hora, sem botão de salvar. */
export function Interruptor({ rotulo, descricao, ligado, aoMudar, className }: InterruptorProps) {
  const id = useId();
  return (
    <div className={cn("flex items-center justify-between gap-6", className)}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={id} className="font-semibold">
          {rotulo}
        </label>
        {descricao !== undefined && (
          <p id={`${id}-descricao`} className="text-sm text-pergaminho-suave">
            {descricao}
          </p>
        )}
      </div>
      <Switch.Root
        id={id}
        checked={ligado}
        onCheckedChange={aoMudar}
        aria-describedby={descricao === undefined ? undefined : `${id}-descricao`}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full border border-ouro-escuro bg-pedra",
          "transition-colors duration-100 hover:border-ouro data-[state=checked]:bg-ouro-escuro",
        )}
      >
        <Switch.Thumb
          className={cn(
            "block size-4 translate-x-1 rounded-full bg-pergaminho-suave transition-transform duration-100",
            "data-[state=checked]:translate-x-[1.35rem] data-[state=checked]:bg-ouro-claro",
          )}
        />
      </Switch.Root>
    </div>
  );
}
