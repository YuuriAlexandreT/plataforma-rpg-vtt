import { icones, type NomeDoIcone } from "@vtt/ui";
import type { Campanha } from "@vtt/protocol";
import type { CampanhaDemo } from "../demo/campanhas.ts";
import { criarClienteHttp, FalhaDaApi, type Buscar } from "./http.ts";
import { FalhaDeConta, type ErroDeConta, type FonteDeDados } from "./tipos.ts";

/*
 * A fonte de dados da API de verdade. Converte o que vem do protocolo para
 * os tipos que as telas já usam e os erros da API para os erros das telas.
 */

const ICONE_PADRAO: NomeDoIcone = "espada";

function iconeConhecido(nome: string): NomeDoIcone {
  return nome in icones ? (nome as NomeDoIcone) : ICONE_PADRAO;
}

function paraATela(campanha: Campanha): CampanhaDemo {
  return {
    ...campanha,
    icone: iconeConhecido(campanha.icone),
    personagens: campanha.personagens.map((p) => ({ ...p, icone: iconeConhecido(p.icone) })),
  };
}

const ERROS_DE_CONTA: readonly string[] = [
  "credenciais",
  "emailEmUso",
  "tokenInvalido",
  "muitasTentativas",
] satisfies ErroDeConta[];

/** Erros de conta viram FalhaDeConta; o resto segue como está (a tela mostra "rede"). */
async function comErrosDeConta<T>(acao: () => Promise<T>): Promise<T> {
  try {
    return await acao();
  } catch (falha) {
    if (falha instanceof FalhaDaApi && ERROS_DE_CONTA.includes(falha.erro)) {
      throw new FalhaDeConta(falha.erro as ErroDeConta);
    }
    throw falha;
  }
}

export interface OpcoesDaFonteDaApi {
  /** Endereço da API, como /api. */
  base: string;
  buscar?: Buscar;
  /** Liga o atalho da conta de teste (a dos dados de exemplo da API). */
  contaDeTeste?: { email: string; senha: string };
}

export function criarFonteDaApi({ base, buscar, contaDeTeste }: OpcoesDaFonteDaApi): FonteDeDados {
  const chamar = criarClienteHttp(base, buscar);
  return {
    tipo: "api",
    ...(contaDeTeste === undefined ? {} : { contaDeTeste }),
    contas: {
      entrar: (email, senha) => comErrosDeConta(() => chamar("entrar", { email, senha })),
      cadastrar: (nome, email, senha) =>
        comErrosDeConta(() => chamar("cadastrar", { nome, email, senha })),
      sair: async () => {
        await chamar("sair");
      },
      contaAtual: async () => {
        try {
          return await chamar("contaAtual");
        } catch (falha) {
          if (falha instanceof FalhaDaApi && falha.erro === "naoAutenticado") return null;
          throw falha;
        }
      },
      renomear: (nome) => chamar("renomear", { nome }),
      pedirRecuperacao: async (email) => {
        await comErrosDeConta(() => chamar("pedirRecuperacao", { email }));
      },
      definirNovaSenha: async (token, senha) => {
        await comErrosDeConta(() => chamar("definirNovaSenha", { token, senha }));
      },
    },
    campanhas: {
      listar: async () => (await chamar("listarCampanhas")).map(paraATela),
      buscar: async (id) => {
        try {
          return paraATela(await chamar("buscarCampanha", {}, { id }));
        } catch (falha) {
          if (falha instanceof FalhaDaApi && falha.erro === "naoEncontrado") return null;
          throw falha;
        }
      },
      entrarPorConvite: async (codigo) => {
        try {
          return { campanha: paraATela(await chamar("entrarPorConvite", { codigo })) };
        } catch (falha) {
          if (falha instanceof FalhaDaApi) {
            if (falha.erro === "jaParticipa") return { erro: "jaParticipa" };
            if (falha.erro === "codigoInvalido" || falha.erro === "dadosInvalidos") {
              return { erro: "codigoInvalido" };
            }
          }
          throw falha;
        }
      },
    },
  };
}
