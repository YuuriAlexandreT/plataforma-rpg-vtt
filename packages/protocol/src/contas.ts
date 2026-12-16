import { z } from "zod";

/*
 * Contas: o que o cliente manda para cadastrar, entrar e recuperar a senha, e
 * o que a API devolve. As mensagens de erro são chaves de tradução
 * (formularios.erros.* no web), traduzidas só na hora de mostrar.
 */

/** Chaves das mensagens de validação dos esquemas de conta. */
export const ERROS_DE_VALIDACAO = [
  "obrigatorio",
  "emailInvalido",
  "senhaCurta",
  "senhaLonga",
  "nomeCurto",
  "nomeLongo",
  "codigoInvalido",
] as const;
export type ErroDeValidacao = (typeof ERROS_DE_VALIDACAO)[number];

export const TAMANHO_MINIMO_DA_SENHA = 8;
export const TAMANHO_MAXIMO_DA_SENHA = 128;
export const TAMANHO_MAXIMO_DO_NOME = 60;

export const esquemaDeEmail = z
  .string()
  .trim()
  .min(1, "obrigatorio")
  .pipe(z.email("emailInvalido"))
  .transform((email) => email.toLowerCase());

export const esquemaDeNome = z
  .string()
  .trim()
  .min(1, "obrigatorio")
  .min(2, "nomeCurto")
  .max(TAMANHO_MAXIMO_DO_NOME, "nomeLongo");

export const esquemaDeSenha = z
  .string()
  .min(1, "obrigatorio")
  .min(TAMANHO_MINIMO_DA_SENHA, "senhaCurta")
  .max(TAMANHO_MAXIMO_DA_SENHA, "senhaLonga");

export const esquemaDeEntrada = z.object({
  email: esquemaDeEmail,
  // Na entrada não se cobra tamanho: uma senha antiga mais curta ainda entra.
  senha: z.string().min(1, "obrigatorio"),
});
export type Entrada = z.output<typeof esquemaDeEntrada>;

export const esquemaDeCadastro = z.object({
  nome: esquemaDeNome,
  email: esquemaDeEmail,
  senha: esquemaDeSenha,
});
export type Cadastro = z.output<typeof esquemaDeCadastro>;

export const esquemaDePedidoDeRecuperacao = z.object({ email: esquemaDeEmail });
export type PedidoDeRecuperacao = z.output<typeof esquemaDePedidoDeRecuperacao>;

/** A nova senha, com o código que chegou por e-mail. */
export const esquemaDeNovaSenha = z.object({
  token: z.string().min(1, "obrigatorio"),
  senha: esquemaDeSenha,
});
export type NovaSenha = z.output<typeof esquemaDeNovaSenha>;

export const esquemaDeRenomeacao = z.object({ nome: esquemaDeNome });
export type Renomeacao = z.output<typeof esquemaDeRenomeacao>;

/** A conta como a API devolve: nunca traz a senha. */
export const esquemaDeConta = z.object({
  id: z.string().min(1),
  nome: z.string(),
  email: z.email(),
});
export type Conta = z.output<typeof esquemaDeConta>;
