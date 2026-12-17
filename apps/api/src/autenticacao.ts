import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import type { PrismaClient } from "@vtt/db";
import type { Carteiro } from "./carteiro.js";
import { TAMANHO_MAXIMO_DA_SENHA, TAMANHO_MINIMO_DA_SENHA } from "@vtt/protocol";

/*
 * Better Auth: cadastro, entrada, sessão por cookie e recuperação de senha.
 * Os modelos e campos do banco estão em português; aqui eles são mapeados
 * para os nomes que o Better Auth espera.
 */

const datas = { createdAt: "criadoEm", updatedAt: "atualizadoEm" } as const;

export interface OpcoesDaAutenticacao {
  banco: PrismaClient;
  /** Segredo para assinar os cookies (pelo menos 32 caracteres). */
  segredo: string;
  /** Endereço público da API, como https://api.vintenatural.com.br. */
  urlDaApi: string;
  /** Endereço do web, para montar o link de nova senha e aceitar a origem. */
  urlDoWeb: string;
  carteiro: Carteiro;
  /** Liga o limite de tentativas (ligado em produção). */
  limitarTentativas: boolean;
}

export function criarAutenticacao(opcoes: OpcoesDaAutenticacao) {
  return betterAuth({
    database: prismaAdapter(opcoes.banco, { provider: "postgresql" }),
    secret: opcoes.segredo,
    baseURL: opcoes.urlDaApi,
    basePath: "/autenticacao",
    trustedOrigins: [opcoes.urlDoWeb],
    telemetry: { enabled: false },
    rateLimit: { enabled: opcoes.limitarTentativas },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: TAMANHO_MINIMO_DA_SENHA,
      maxPasswordLength: TAMANHO_MAXIMO_DA_SENHA,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => {
        const link = new URL("/nova-senha", opcoes.urlDoWeb);
        link.searchParams.set("token", token);
        await opcoes.carteiro.enviarRecuperacao({
          para: user.email,
          nome: user.name,
          link: link.toString(),
        });
      },
    },
    user: {
      modelName: "usuario",
      fields: { name: "nome", emailVerified: "emailVerificado", image: "imagem", ...datas },
    },
    session: {
      modelName: "sessao",
      fields: {
        expiresAt: "expiraEm",
        ipAddress: "enderecoIp",
        userAgent: "navegador",
        userId: "usuarioId",
        ...datas,
      },
    },
    account: {
      modelName: "contaDeAcesso",
      fields: {
        accountId: "idNoProvedor",
        providerId: "provedor",
        userId: "usuarioId",
        accessToken: "tokenDeAcesso",
        refreshToken: "tokenDeRenovacao",
        idToken: "tokenDeIdentidade",
        accessTokenExpiresAt: "acessoExpiraEm",
        refreshTokenExpiresAt: "renovacaoExpiraEm",
        scope: "escopo",
        password: "senha",
        ...datas,
      },
    },
    verification: {
      modelName: "verificacao",
      fields: { identifier: "identificador", value: "valor", expiresAt: "expiraEm", ...datas },
    },
  });
}

export type Autenticacao = ReturnType<typeof criarAutenticacao>;
