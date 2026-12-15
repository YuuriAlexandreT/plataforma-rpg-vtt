import { Tabs } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "../utilitarios.ts";

export interface Aba<V extends string> {
  valor: V;
  rotulo: string;
  conteudo: ReactNode;
}

export interface AbasProps<V extends string> {
  /** Nome do conjunto de abas, para leitores de tela. */
  rotulo: string;
  abas: readonly Aba<V>[];
  valor: V;
  aoMudar: (valor: V) => void;
  className?: string;
  /** Algo ao lado das abas, na mesma linha (ex.: um botão de recolher). Fica fora da lista de abas. */
  extra?: ReactNode;
}

/** Abas no estilo do tema; as setas do teclado passam de uma aba para outra. */
export function Abas<V extends string>({
  rotulo,
  abas,
  valor,
  aoMudar,
  className,
  extra,
}: AbasProps<V>) {
  return (
    <Tabs.Root
      value={valor}
      onValueChange={(novo) => {
        const aba = abas.find((item) => item.valor === novo);
        if (aba !== undefined) aoMudar(aba.valor);
      }}
      className={cn("flex min-h-0 flex-col", className)}
    >
      <div className="flex items-end border-b border-ouro-escuro">
        <Tabs.List aria-label={rotulo} className="flex gap-1">
          {abas.map((aba) => (
            <Tabs.Trigger
              key={aba.valor}
              value={aba.valor}
              className={cn(
                "-mb-px rounded-t-sm border border-transparent px-4 py-2 font-titulo text-sm tracking-wide text-pergaminho-suave",
                "hover:text-ouro-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro-claro",
                "data-[state=active]:border-ouro-escuro data-[state=active]:border-b-couro data-[state=active]:bg-couro data-[state=active]:text-ouro",
              )}
            >
              {aba.rotulo}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {extra}
      </div>
      {abas.map((aba) => (
        <Tabs.Content
          key={aba.valor}
          value={aba.valor}
          className="min-h-0 flex-1 focus-visible:outline-2 focus-visible:outline-ouro-claro"
        >
          {aba.conteudo}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
