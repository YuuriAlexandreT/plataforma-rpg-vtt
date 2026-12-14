/*
 * Contas de DEMONSTRAÇÃO. Não há servidor nesta etapa: estas funções só simulam
 * respostas e atrasos de rede para o protótipo mostrar carregamento e erro.
 * A autenticação de verdade (Better Auth) chega na Etapa 3.
 */

export const SENHA_DEMO = "demo1234";
export const EMAIL_JA_CADASTRADO = "mestre@exemplo.com";

export interface ContaDemo {
  nome: string;
  email: string;
}

export type ErroDeConta = "credenciais" | "emailEmUso";

export class FalhaDeConta extends Error {
  constructor(readonly codigo: ErroDeConta) {
    super(codigo);
    this.name = "FalhaDeConta";
  }
}

let atrasoEmMs = 600;

/** Os testes zeram o atraso para não esperar. */
export function definirAtrasoDaDemo(ms: number): void {
  atrasoEmMs = ms;
}

function esperar(): Promise<void> {
  return new Promise((resolver) => setTimeout(resolver, atrasoEmMs));
}

function nomeDoEmail(email: string): string {
  const [usuario = ""] = email.split("@");
  return usuario.charAt(0).toUpperCase() + usuario.slice(1);
}

export async function entrarDemo(email: string, senha: string): Promise<ContaDemo> {
  await esperar();
  if (senha !== SENHA_DEMO) throw new FalhaDeConta("credenciais");
  return { nome: nomeDoEmail(email), email };
}

export async function cadastrarDemo(nome: string, email: string): Promise<ContaDemo> {
  await esperar();
  if (email.toLowerCase() === EMAIL_JA_CADASTRADO) throw new FalhaDeConta("emailEmUso");
  return { nome, email };
}

/** Recebe o e-mail para ter a mesma forma da API de verdade, mas não faz nada com ele. */
export async function recuperarSenhaDemo(_email: string): Promise<void> {
  await esperar();
}
