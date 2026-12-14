import { Checkbox } from "radix-ui";
import { useId } from "react";
import { cn } from "../utilitarios.ts";

export interface CaixaDeMarcacaoProps {
  rotulo: string;
  marcada: boolean;
  aoMudar: (marcada: boolean) => void;
  /** Uma observação curta ao lado do rótulo, como "do antecedente". */
  observacao?: string;
  desativada?: boolean;
  className?: string;
}

/** Caixa de marcação com rótulo clicável, para escolher várias opções de uma lista. */
export function CaixaDeMarcacao({
  rotulo,
  marcada,
  aoMudar,
  observacao,
  desativada = false,
  className,
}: CaixaDeMarcacaoProps) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Checkbox.Root
        id={id}
        checked={marcada}
        disabled={desativada}
        onCheckedChange={(valor) => {
          aoMudar(valor === true);
        }}
        aria-describedby={observacao === undefined ? undefined : `${id}-observacao`}
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-sm border border-ouro-escuro bg-pedra",
          "transition-colors duration-100 hover:border-ouro data-[state=checked]:border-ouro data-[state=checked]:bg-ouro-escuro",
          "disabled:cursor-not-allowed disabled:opacity-70",
        )}
      >
        <Checkbox.Indicator aria-hidden="true" className="text-sm leading-none text-pergaminho">
          ✓
        </Checkbox.Indicator>
      </Checkbox.Root>
      <label
        htmlFor={id}
        className={cn("text-sm", desativada ? "text-pergaminho-suave" : "cursor-pointer")}
      >
        {rotulo}
      </label>
      {observacao !== undefined && (
        <span id={`${id}-observacao`} className="text-xs text-ouro-claro">
          {observacao}
        </span>
      )}
    </div>
  );
}
