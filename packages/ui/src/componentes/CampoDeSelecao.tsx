import { useId, type ComponentProps } from "react";
import { cn } from "../utilitarios.ts";

export interface CampoDeSelecaoProps extends Omit<ComponentProps<"select">, "id"> {
  rotulo: string;
  erro?: string | undefined;
}

/** Lista suspensa nativa com rótulo, no estilo do tema (boa no teclado e no celular). */
export function CampoDeSelecao({
  rotulo,
  erro,
  className,
  children,
  ...props
}: CampoDeSelecaoProps) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-titulo text-sm font-semibold tracking-wide text-ouro">
        {rotulo}
      </label>
      <select
        id={id}
        aria-invalid={erro !== undefined || undefined}
        aria-describedby={erro === undefined ? undefined : `${id}-erro`}
        className={cn(
          "h-10 rounded-sm border bg-pedra px-2 text-pergaminho transition-colors duration-100 hover:border-ouro",
          erro === undefined ? "border-ouro-escuro" : "border-vida-clara",
        )}
        {...props}
      >
        {children}
      </select>
      {erro !== undefined && (
        <p id={`${id}-erro`} className="text-sm text-vida-clara">
          {erro}
        </p>
      )}
    </div>
  );
}
