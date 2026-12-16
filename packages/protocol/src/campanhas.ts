import { z } from "zod";
import { CORES_DE_CAMPANHA, PAPEIS } from "./dominio/personagem.js";

/*
 * Comandos de campanha e convite: o que o cliente manda para a API.
 * A campanha devolvida é o `esquemaDeCampanha` do domínio.
 */

export const TAMANHO_MAXIMO_DO_NOME_DA_CAMPANHA = 80;

const nomeDaCampanha = z
  .string()
  .trim()
  .min(1, "obrigatorio")
  .max(TAMANHO_MAXIMO_DO_NOME_DA_CAMPANHA, "nomeLongo");

export const esquemaDeNovaCampanha = z.object({
  nome: nomeDaCampanha,
  icone: z.string().min(1),
  cor: z.enum(CORES_DE_CAMPANHA),
});
export type NovaCampanha = z.output<typeof esquemaDeNovaCampanha>;

/** Só o Mestre edita. Os campos ausentes ficam como estão. */
export const esquemaDeEdicaoDeCampanha = z
  .object({
    nome: nomeDaCampanha,
    icone: z.string().min(1),
    cor: z.enum(CORES_DE_CAMPANHA),
    proximaSessao: z.coerce.date().nullable(),
  })
  .partial();
export type EdicaoDeCampanha = z.output<typeof esquemaDeEdicaoDeCampanha>;

/**
 * Código de convite: duas partes separadas por hífen, como DRAGAO-42.
 * Aceita minúsculas e espaços em volta, e devolve em maiúsculas.
 */
export const esquemaDeCodigoDeConvite = z
  .string()
  .trim()
  .min(1, "obrigatorio")
  .transform((codigo) => codigo.toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9]{2,12}-[A-Z0-9]{2,12}$/, "codigoInvalido"));

export const esquemaDeEntradaPorConvite = z.object({ codigo: esquemaDeCodigoDeConvite });
export type EntradaPorConvite = z.output<typeof esquemaDeEntradaPorConvite>;

/** O convite que o Mestre gera para a campanha. */
export const esquemaDeConvite = z.object({
  codigo: esquemaDeCodigoDeConvite,
  campanhaId: z.string().min(1),
  papel: z.enum(PAPEIS),
  expiraEm: z.coerce.date(),
});
export type Convite = z.output<typeof esquemaDeConvite>;

/** Quem participa de uma campanha, como o Mestre vê na lista. */
export const esquemaDeParticipante = z.object({
  contaId: z.string().min(1),
  nome: z.string(),
  papel: z.enum(PAPEIS),
});
export type Participante = z.output<typeof esquemaDeParticipante>;
