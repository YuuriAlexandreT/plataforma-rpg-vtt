import { useRouter } from "@tanstack/react-router";
import { Botao } from "@vtt/ui";
import { useTranslation } from "react-i18next";
import { Fundo } from "./Fundo.tsx";

/** Mostrado enquanto uma tela busca os dados. */
export function Carregando({ mensagem }: { mensagem: string }) {
  return (
    <Fundo>
      <main className="flex flex-1 items-center justify-center p-6">
        <h1 className="sr-only">{mensagem}</h1>
        <p role="status" className="flex items-center gap-3 text-lg text-pergaminho-suave">
          <span
            aria-hidden="true"
            className="size-5 animate-spin rounded-full border-2 border-ouro border-t-transparent"
          />
          {mensagem}
        </p>
      </main>
    </Fundo>
  );
}

/** Mostrado quando a busca falha, com a opção de tentar de novo. */
export function ErroDeCarga({ mensagem }: { mensagem: string }) {
  const { t } = useTranslation();
  const roteador = useRouter();
  return (
    <Fundo>
      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
        <h1 className="font-titulo text-2xl text-ouro">{mensagem}</h1>
        <Botao variante="secundario" onClick={() => void roteador.invalidate()}>
          {t("campanhas.tentarDeNovo")}
        </Botao>
      </main>
    </Fundo>
  );
}
