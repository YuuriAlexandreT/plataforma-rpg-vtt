import { RadioGroup } from "radix-ui";
import { useId } from "react";
import type { NomeDoIcone } from "../icones/gerados.ts";
import { cn } from "../utilitarios.ts";
import { Icone } from "./Icone.tsx";

export interface CartaoDeOpcao<V extends string> {
  valor: V;
  titulo: string;
  /** Uma linha que resume a opção, lida também por leitores de tela. */
  resumo: string;
  icone: NomeDoIcone;
}

export interface GrupoDeCartoesProps<V extends string> {
  /** Nome do grupo para leitores de tela, como "Espécies". */
  rotulo: string;
  opcoes: readonly CartaoDeOpcao<V>[];
  valor: V | undefined;
  aoMudar: (valor: V) => void;
  className?: string;
}

/**
 * Escolha de uma opção entre cartões com ícone, como na criação de personagem.
 * É um grupo de rádio: Tab entra no grupo e as setas trocam a escolha.
 */
export function GrupoDeCartoes<V extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  className,
}: GrupoDeCartoesProps<V>) {
  const id = useId();
  return (
    <RadioGroup.Root
      aria-label={rotulo}
      value={valor ?? ""}
      onValueChange={(novo) => {
        const opcao = opcoes.find((item) => item.valor === novo);
        if (opcao !== undefined) aoMudar(opcao.valor);
      }}
      className={cn("grid gap-3 sm:grid-cols-2 xl:grid-cols-3", className)}
    >
      {opcoes.map((opcao) => (
        <RadioGroup.Item
          key={opcao.valor}
          value={opcao.valor}
          aria-labelledby={`${id}-${opcao.valor}`}
          aria-describedby={`${id}-${opcao.valor}-resumo`}
          className={cn(
            "group flex items-start gap-3 rounded-sm border border-ouro-escuro bg-couro p-3 text-left",
            "transition-colors duration-100 hover:border-ouro",
            "data-[state=checked]:border-ouro-claro data-[state=checked]:bg-couro-claro",
            "data-[state=checked]:shadow-[0_0_0_1px_var(--color-ouro-claro)]",
          )}
        >
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-sm border border-ouro-escuro bg-pedra group-data-[state=checked]:border-ouro"
          >
            <Icone
              nome={opcao.icone}
              className="size-8 text-pergaminho-suave group-data-[state=checked]:text-ouro-claro"
            />
          </span>
          <span className="flex flex-col gap-0.5">
            <span
              id={`${id}-${opcao.valor}`}
              className="font-titulo font-semibold text-ouro group-data-[state=checked]:text-ouro-claro"
            >
              {opcao.titulo}
            </span>
            <span id={`${id}-${opcao.valor}-resumo`} className="text-sm text-pergaminho-suave">
              {opcao.resumo}
            </span>
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
