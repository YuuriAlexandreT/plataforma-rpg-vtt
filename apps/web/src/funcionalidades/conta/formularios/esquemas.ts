import { z } from "zod";

/*
 * Validação dos formulários. As mensagens são chaves de tradução
 * (formularios.erros.*), traduzidas na hora de mostrar.
 */

export type ChaveDeErro =
  "emailInvalido" | "obrigatorio" | "senhaCurta" | "senhasDiferentes" | "nomeCurto";

const email = z.string().trim().min(1, "obrigatorio").pipe(z.email("emailInvalido"));

export const esquemaDeEntrada = z.object({
  email,
  senha: z.string().min(1, "obrigatorio"),
});

const nome = z.string().trim().min(1, "obrigatorio").min(2, "nomeCurto");

export const esquemaDeCadastro = z
  .object({
    nome,
    email,
    senha: z.string().min(1, "obrigatorio").min(8, "senhaCurta"),
    confirmacao: z.string().min(1, "obrigatorio"),
  })
  .refine((dados) => dados.senha === dados.confirmacao, {
    error: "senhasDiferentes",
    path: ["confirmacao"],
  });

export const esquemaDeRecuperacao = z.object({ email });

export const esquemaDoNome = z.object({ nome });

/** Primeiro erro de cada campo, como chave de tradução. */
export function errosPorCampo(
  resultado: z.ZodSafeParseResult<unknown>,
): Partial<Record<string, ChaveDeErro>> {
  if (resultado.success) return {};
  const erros: Partial<Record<string, ChaveDeErro>> = {};
  for (const problema of resultado.error.issues) {
    const campo = String(problema.path[0] ?? "");
    erros[campo] ??= problema.message as ChaveDeErro;
  }
  return erros;
}

/** Lê os campos de um formulário como texto. */
export function lerFormulario(formulario: HTMLFormElement): Record<string, string> {
  const dados: Record<string, string> = {};
  for (const [chave, valor] of new FormData(formulario)) {
    if (typeof valor === "string") dados[chave] = valor;
  }
  return dados;
}
