import { useId, type ComponentProps } from "react";
import { cn } from "../utilitarios.ts";

export interface AreaDeTextoProps extends Omit<ComponentProps<"textarea">, "id"> {
  rotulo: string;
  ajuda?: string | undefined;
}

/** Campo de texto de várias linhas, para descrições e histórias. */
export function AreaDeTexto({ rotulo, ajuda, className, ...props }: AreaDeTextoProps) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-titulo text-sm font-semibold tracking-wide text-ouro">
        {rotulo}
      </label>
      <textarea
        id={id}
        aria-describedby={ajuda === undefined ? undefined : `${id}-ajuda`}
        className="min-h-24 rounded-sm border border-ouro-escuro bg-pedra px-3 py-2 text-pergaminho transition-colors duration-100 placeholder:text-pergaminho-suave/70 hover:border-ouro"
        {...props}
      />
      {ajuda !== undefined && (
        <p id={`${id}-ajuda`} className="text-xs text-pergaminho-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}
