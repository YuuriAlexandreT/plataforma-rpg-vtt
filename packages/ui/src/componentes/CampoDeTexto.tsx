import { useId, type ComponentProps } from "react";
import { cn } from "../utilitarios.ts";

export interface CampoDeTextoProps extends Omit<ComponentProps<"input">, "id"> {
  rotulo: string;
  /** Mensagem de erro, mostrada abaixo do campo e anunciada por leitores de tela. */
  erro?: string | undefined;
  /** Texto de ajuda abaixo do campo, como "Pelo menos 8 caracteres". */
  ajuda?: string | undefined;
}

export function CampoDeTexto({ rotulo, erro, ajuda, className, ...props }: CampoDeTextoProps) {
  const id = useId();
  const idDaAjuda = `${id}-ajuda`;
  const idDoErro = `${id}-erro`;
  const descricoes = [ajuda !== undefined ? idDaAjuda : null, erro !== undefined ? idDoErro : null]
    .filter((valor) => valor !== null)
    .join(" ");

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-titulo text-sm font-semibold tracking-wide text-ouro">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={erro !== undefined || undefined}
        aria-describedby={descricoes === "" ? undefined : descricoes}
        className={cn(
          "h-10 rounded-sm border bg-pedra px-3 text-pergaminho placeholder:text-pergaminho-suave/70",
          "transition-colors duration-100 hover:border-ouro",
          erro === undefined ? "border-ouro-escuro" : "border-vida-clara",
        )}
        {...props}
      />
      {ajuda !== undefined && (
        <p id={idDaAjuda} className="text-xs text-pergaminho-suave">
          {ajuda}
        </p>
      )}
      {erro !== undefined && (
        <p id={idDoErro} className="text-sm text-vida-clara">
          {erro}
        </p>
      )}
    </div>
  );
}
