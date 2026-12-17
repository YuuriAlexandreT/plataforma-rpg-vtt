import { isAPIError } from "better-auth/api";
import { esquemaDeConta, type Conta } from "@vtt/protocol";
import type { Autenticacao } from "../autenticacao.js";
import { FalhaDaApi } from "../falhas.js";
import type { Tratadores } from "../servidor.js";

/*
 * Contas e sessão, sobre o Better Auth. Os erros dele viram os códigos do
 * protocolo; nenhum texto em inglês chega ao cliente.
 */

function traduzirErro(erro: unknown): never {
  if (isAPIError(erro)) {
    const bruto = (erro.body as { code?: unknown } | undefined)?.code;
    const codigo = typeof bruto === "string" ? bruto : "";
    if (codigo.startsWith("USER_ALREADY_EXISTS")) throw new FalhaDaApi(409, "emailEmUso");
    if (codigo === "INVALID_EMAIL_OR_PASSWORD") throw new FalhaDaApi(401, "credenciais");
    if (codigo === "INVALID_TOKEN") throw new FalhaDaApi(400, "tokenInvalido");
    if (erro.statusCode === 429) throw new FalhaDaApi(429, "muitasTentativas");
  }
  throw erro;
}

function contaDe(usuario: { id: string; name: string; email: string }): Conta {
  return esquemaDeConta.parse({ id: usuario.id, nome: usuario.name, email: usuario.email });
}

type TratadoresDeContas = Pick<
  Tratadores,
  | "cadastrar"
  | "entrar"
  | "sair"
  | "contaAtual"
  | "renomear"
  | "pedirRecuperacao"
  | "definirNovaSenha"
>;

export function tratadoresDeContas(autenticacao: Autenticacao): TratadoresDeContas {
  return {
    async cadastrar({ entrada, cabecalhos }) {
      try {
        const { headers, response } = await autenticacao.api.signUpEmail({
          body: { name: entrada.nome, email: entrada.email, password: entrada.senha },
          headers: cabecalhos,
          returnHeaders: true,
        });
        return { corpo: contaDe(response.user), status: 201, cookies: headers.getSetCookie() };
      } catch (erro) {
        return traduzirErro(erro);
      }
    },

    async entrar({ entrada, cabecalhos }) {
      try {
        const { headers, response } = await autenticacao.api.signInEmail({
          body: { email: entrada.email, password: entrada.senha },
          headers: cabecalhos,
          returnHeaders: true,
        });
        return { corpo: contaDe(response.user), cookies: headers.getSetCookie() };
      } catch (erro) {
        return traduzirErro(erro);
      }
    },

    async sair({ cabecalhos }) {
      const { headers } = await autenticacao.api.signOut({
        headers: cabecalhos,
        returnHeaders: true,
      });
      return { corpo: null, cookies: headers.getSetCookie() };
    },

    contaAtual({ conta }) {
      return Promise.resolve({ corpo: conta });
    },

    async renomear({ entrada, conta, cabecalhos }) {
      await autenticacao.api.updateUser({ body: { name: entrada.nome }, headers: cabecalhos });
      return { corpo: { ...conta, nome: entrada.nome } };
    },

    async pedirRecuperacao({ entrada, cabecalhos }) {
      try {
        await autenticacao.api.requestPasswordReset({
          body: { email: entrada.email },
          headers: cabecalhos,
        });
      } catch (erro) {
        traduzirErro(erro);
      }
      return { corpo: null };
    },

    async definirNovaSenha({ entrada, cabecalhos }) {
      try {
        await autenticacao.api.resetPassword({
          body: { token: entrada.token, newPassword: entrada.senha },
          headers: cabecalhos,
        });
      } catch (erro) {
        traduzirErro(erro);
      }
      return { corpo: null };
    },
  };
}
