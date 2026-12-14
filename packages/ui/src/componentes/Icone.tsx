import type { ComponentProps } from "react";
import { icones, type NomeDoIcone } from "../icones/gerados.ts";
import { cn } from "../utilitarios.ts";

export type CategoriaDoIcone = "ataque" | "magia" | "item" | "neutro";

const corDaCategoria: Record<CategoriaDoIcone, string> = {
  ataque: "text-vida-clara",
  magia: "text-magia-clara",
  item: "text-cura-clara",
  neutro: "text-current",
};

export interface IconeProps extends Omit<ComponentProps<"svg">, "children"> {
  nome: NomeDoIcone;
  /** Colore o ícone pelo significado (seção 9 do plano): ataque, magia ou item. */
  categoria?: CategoriaDoIcone;
  /**
   * Texto para leitores de tela quando o ícone aparece sozinho.
   * Sem ele, o ícone é decorativo e fica escondido.
   */
  rotulo?: string;
}

/** Ícone do game-icons.net desenhado com a cor do texto. Créditos em <Creditos>. */
export function Icone({ nome, categoria = "neutro", rotulo, className, ...props }: IconeProps) {
  const dados = icones[nome];
  const acessibilidade =
    rotulo === undefined
      ? { "aria-hidden": true as const }
      : { role: "img" as const, "aria-label": rotulo };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="currentColor"
      focusable="false"
      data-icone={nome}
      className={cn("size-5 shrink-0", corDaCategoria[categoria], className)}
      {...acessibilidade}
      {...props}
    >
      {dados.caminhos.map((caminho, indice) => (
        <path key={indice} d={caminho} />
      ))}
    </svg>
  );
}

export const nomesDosIcones = Object.keys(icones) as NomeDoIcone[];
