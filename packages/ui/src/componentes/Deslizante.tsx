import { Slider } from "radix-ui";
import { useId } from "react";
import { cn } from "../utilitarios.ts";

export interface DeslizanteProps {
  rotulo: string;
  valor: number;
  aoMudar: (valor: number) => void;
  minimo?: number;
  maximo?: number;
  passo?: number;
  /** Como o valor aparece e é lido por leitores de tela, como "80%". */
  formatar?: (valor: number) => string;
  className?: string;
}

/** Escolhe um número numa faixa, com mouse ou setas do teclado. */
export function Deslizante({
  rotulo,
  valor,
  aoMudar,
  minimo = 0,
  maximo = 100,
  passo = 1,
  formatar = String,
  className,
}: DeslizanteProps) {
  const id = useId();
  const texto = formatar(valor);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <span id={id} className="font-semibold">
          {rotulo}
        </span>
        <span aria-hidden="true" className="text-sm tabular-nums text-pergaminho-suave">
          {texto}
        </span>
      </div>
      <Slider.Root
        value={[valor]}
        onValueChange={([novo]) => {
          if (novo !== undefined) aoMudar(novo);
        }}
        min={minimo}
        max={maximo}
        step={passo}
        className="relative flex h-5 touch-none items-center select-none"
      >
        <Slider.Track className="relative h-1.5 grow rounded-full border border-ouro-escuro bg-pedra">
          <Slider.Range className="absolute h-full rounded-full bg-ouro-escuro" />
        </Slider.Track>
        <Slider.Thumb
          aria-labelledby={id}
          aria-valuetext={texto}
          className="block size-4 rounded-full border-2 border-ouro bg-ouro-claro hover:bg-pergaminho"
        />
      </Slider.Root>
    </div>
  );
}
