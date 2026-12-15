import { cn } from "@vtt/ui";
import type { TipoDeCartao } from "../demo/roteiro.ts";

/** Cada tipo tem cor E forma próprias: a cor nunca é o único sinal. */
export const estiloDoTipo: Record<TipoDeCartao, { borda: string; texto: string; marca: string }> = {
  local: { borda: "border-cura", texto: "text-cura-clara", marca: "size-2.5 rounded-full bg-cura" },
  cena: { borda: "border-ouro", texto: "text-ouro-claro", marca: "size-2.5 bg-ouro" },
  npc: { borda: "border-magia", texto: "text-magia-clara", marca: "size-2.5 rotate-45 bg-magia" },
  pista: {
    borda: "border-pergaminho-suave",
    texto: "text-pergaminho",
    marca: "size-2.5 border-2 border-pergaminho",
  },
  encontro: {
    borda: "border-vida-clara",
    texto: "text-vida-clara",
    marca: "size-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-vida-clara",
  },
};

export function MarcaDoTipo({ tipo }: { tipo: TipoDeCartao }) {
  return (
    <span aria-hidden="true" className={cn("inline-block shrink-0", estiloDoTipo[tipo].marca)} />
  );
}
