import { RadioGroup } from "radix-ui";
import { useId } from "react";
import { cn } from "../utilitarios.ts";

export interface OpcaoDoGrupo<V extends string> {
  valor: V;
  rotulo: string;
}

export interface GrupoDeOpcoesProps<V extends string> {
  rotulo: string;
  opcoes: readonly OpcaoDoGrupo<V>[];
  valor: V;
  aoMudar: (valor: V) => void;
  className?: string;
}

/** Escolha de uma entre poucas opções, todas visíveis (setas do teclado trocam). */
export function GrupoDeOpcoes<V extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  className,
}: GrupoDeOpcoesProps<V>) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span id={id} className="font-semibold">
        {rotulo}
      </span>
      <RadioGroup.Root
        aria-labelledby={id}
        value={valor}
        onValueChange={(novo) => {
          const opcao = opcoes.find((item) => item.valor === novo);
          if (opcao !== undefined) aoMudar(opcao.valor);
        }}
        orientation="horizontal"
        className="flex flex-wrap gap-2"
      >
        {opcoes.map((opcao) => (
          <RadioGroup.Item
            key={opcao.valor}
            value={opcao.valor}
            className={cn(
              "rounded-sm border border-ouro-escuro px-4 py-1.5 text-sm transition-colors duration-100",
              "hover:border-ouro data-[state=checked]:border-ouro data-[state=checked]:bg-ouro-escuro/40",
              "data-[state=checked]:text-ouro-claro",
            )}
          >
            {opcao.rotulo}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
