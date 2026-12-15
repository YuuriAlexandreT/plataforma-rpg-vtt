import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { NAMESPACE_UI } from "../i18n/recursos.ts";
import { cn } from "../utilitarios.ts";

export interface JanelaProps {
  /** O botão que abre a janela; sem ele, a janela é aberta só por `aberta`. */
  gatilho?: ReactNode;
  titulo: string;
  /** Uma frase curta sob o título, lida por leitores de tela ao abrir. */
  descricao?: string;
  children: ReactNode;
  aberta?: boolean;
  aoMudar?: (aberta: boolean) => void;
  /**
   * Onde o foco cai ao abrir: no primeiro campo (padrão) ou na própria janela,
   * para conteúdos cheios de dicas que abririam sozinhas com o foco.
   */
  focoInicial?: "primeiro" | "janela";
  className?: string;
}

/**
 * Janela sobre a tela (modal). Fecha com Esc, com o botão X ou clicando fora,
 * e devolve o foco ao botão que a abriu.
 */
export function Janela({
  gatilho,
  titulo,
  descricao,
  children,
  aberta,
  aoMudar,
  focoInicial = "primeiro",
  className,
}: JanelaProps) {
  const { t } = useTranslation(NAMESPACE_UI);
  const controle = aberta === undefined ? {} : { open: aberta };
  return (
    <Dialog.Root {...controle} {...(aoMudar === undefined ? {} : { onOpenChange: aoMudar })}>
      {gatilho !== undefined && <Dialog.Trigger asChild>{gatilho}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/70" />
        <Dialog.Content
          {...(focoInicial === "janela"
            ? {
                onOpenAutoFocus: (evento: Event) => {
                  evento.preventDefault();
                  (evento.currentTarget as HTMLElement | null)?.focus();
                },
              }
            : {})}
          {...(descricao === undefined ? { "aria-describedby": undefined } : {})}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2",
            "rounded-sm border border-ouro-escuro bg-couro p-6 text-pergaminho shadow-[0_16px_48px_rgb(0_0_0/0.7)]",
            className,
          )}
        >
          <Dialog.Title className="mb-1 font-titulo text-xl font-semibold tracking-wide text-ouro">
            {titulo}
          </Dialog.Title>
          {descricao !== undefined && (
            <Dialog.Description className="mb-4 text-sm text-pergaminho-suave">
              {descricao}
            </Dialog.Description>
          )}
          {children}
          <Dialog.Close
            aria-label={t("janela.fechar")}
            className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-sm text-pergaminho-suave hover:bg-couro-claro hover:text-ouro-claro"
          >
            <span aria-hidden="true">✕</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
