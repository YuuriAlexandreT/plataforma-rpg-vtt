import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Ensina ao tailwind-merge as fontes do tema, para não confundir
// "font-titulo" com um peso de fonte como "font-semibold".
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-family": [{ font: ["titulo", "narrativa", "interface"] }],
    },
  },
});

/** Junta classes do Tailwind, deixando a última vencer quando houver conflito. */
export function cn(...classes: ClassValue[]): string {
  return twMerge(clsx(classes));
}
