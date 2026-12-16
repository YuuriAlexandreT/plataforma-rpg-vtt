import { esquemaDeEmail, esquemaDeNome, esquemaDeSenha, type ErroDeValidacao } from "@vtt/protocol";
import { z } from "zod";

/*
 * Validação dos formulários, sobre os esquemas do protocolo (os mesmos que a
 * API usa). As mensagens são chaves de tradução (formularios.erros.*),
 * traduzidas na hora de mostrar.
 */

export type ChaveDeErro = ErroDeValidacao | "senhasDiferentes";

export const esquemaDeEntrada = z.object({
  email: esquemaDeEmail,
  senha: z.string().min(1, "obrigatorio"),
});

const confirmacao = z.string().min(1, "obrigatorio");

/** A confirmação precisa ser igual à senha; o erro aparece no campo da confirmação. */
function senhasIguais(dados: { senha: string; confirmacao: string }) {
  return dados.senha === dados.confirmacao;
}
const erroDeConfirmacao = { error: "senhasDiferentes", path: ["confirmacao"] };

export const esquemaDeCadastro = z
  .object({ nome: esquemaDeNome, email: esquemaDeEmail, senha: esquemaDeSenha, confirmacao })
  .refine(senhasIguais, erroDeConfirmacao);

export const esquemaDeNovaSenha = z
  .object({ senha: esquemaDeSenha, confirmacao })
  .refine(senhasIguais, erroDeConfirmacao);

export const esquemaDeRecuperacao = z.object({ email: esquemaDeEmail });

export const esquemaDoNome = z.object({ nome: esquemaDeNome });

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
