import { ContextMenu, DropdownMenu } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "../utilitarios.ts";

export interface ItemDeMenu {
  /** Identificador estável, usado como chave. */
  id: string;
  rotulo: string;
  icone?: ReactNode;
  /** Texto curto à direita, como um atalho de teclado ou um custo ("1 ação"). */
  detalhe?: string;
  desabilitado?: boolean;
  /** Explica por que o item está desabilitado, por exemplo "Sem espaços de magia". */
  motivo?: string;
  /** Ações destrutivas ou hostis aparecem em vermelho. */
  perigo?: boolean;
  aoSelecionar: () => void;
}

export interface GrupoDeMenu {
  id: string;
  titulo?: string;
  itens: readonly ItemDeMenu[];
}

const estiloDoConteudo = cn(
  "z-50 min-w-56 rounded-sm border border-ouro-escuro bg-couro p-1 text-sm text-pergaminho",
  "shadow-[0_10px_28px_rgb(0_0_0/0.6)]",
);
const estiloDoTitulo =
  "px-2 pt-2 pb-1 font-titulo text-xs font-semibold tracking-wider text-ouro uppercase";
const estiloDoSeparador = "my-1 h-px bg-ouro-escuro/50";
const estiloDoItem = cn(
  "flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 outline-none select-none",
  "data-highlighted:bg-couro-claro data-highlighted:text-ouro-claro",
  "data-disabled:cursor-not-allowed data-disabled:text-pergaminho-suave/70",
);

type Primitivos = typeof DropdownMenu | typeof ContextMenu;

function Itens({ grupos, P }: { grupos: readonly GrupoDeMenu[]; P: Primitivos }) {
  return grupos.map((grupo, indice) => (
    <P.Group key={grupo.id}>
      {indice > 0 && <P.Separator className={estiloDoSeparador} />}
      {grupo.titulo !== undefined && <P.Label className={estiloDoTitulo}>{grupo.titulo}</P.Label>}
      {grupo.itens.map((item) => (
        <P.Item
          key={item.id}
          disabled={item.desabilitado === true}
          onSelect={item.aoSelecionar}
          className={cn(estiloDoItem, item.perigo === true && "text-vida-clara")}
        >
          {item.icone !== undefined && (
            <span aria-hidden="true" className="flex size-4 items-center justify-center">
              {item.icone}
            </span>
          )}
          <span className="flex flex-1 flex-col">
            <span>{item.rotulo}</span>
            {item.desabilitado === true && item.motivo !== undefined && (
              <span className="text-xs text-pergaminho-suave">{item.motivo}</span>
            )}
          </span>
          {item.detalhe !== undefined && (
            <span className="text-xs text-pergaminho-suave">{item.detalhe}</span>
          )}
        </P.Item>
      ))}
    </P.Group>
  ));
}

export interface MenuDeAcoesProps {
  /** O botão ou elemento que abre o menu ao ser clicado. */
  children: ReactNode;
  grupos: readonly GrupoDeMenu[];
  /** Nome acessível do menu, por exemplo "Ações para Goblin". */
  rotulo: string;
}

/** Menu que abre com um clique, como as ações ao selecionar uma criatura. */
export function MenuDeAcoes({ children, grupos, rotulo }: MenuDeAcoesProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          aria-label={rotulo}
          // O Radix nomeia o menu pelo botão; o rótulo explícito é mais claro ("Ações para Goblin").
          aria-labelledby={undefined}
          sideOffset={6}
          collisionPadding={8}
          className={estiloDoConteudo}
        >
          <Itens grupos={grupos} P={DropdownMenu} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export interface MenuContextualProps {
  /** A área que abre o menu com o botão direito ou com a tecla de menu. */
  children: ReactNode;
  grupos: readonly GrupoDeMenu[];
  rotulo: string;
}

/** Menu do botão direito, para objetos do cenário e atalhos. */
export function MenuContextual({ children, grupos, rotulo }: MenuContextualProps) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content aria-label={rotulo} collisionPadding={8} className={estiloDoConteudo}>
          <Itens grupos={grupos} P={ContextMenu} />
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
