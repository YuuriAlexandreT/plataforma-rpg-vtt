import type { RepositorioDeCampanhas, RepositorioDeConvites } from "@vtt/db";
import type { Papel } from "@vtt/protocol";
import { FalhaDaApi, naoEncontrado, semPermissao } from "../falhas.js";
import type { Tratadores } from "../servidor.js";

/*
 * Campanhas e convites. Permissões:
 * - quem não participa recebe 404, para não revelar que a campanha existe;
 * - só o Mestre edita, arquiva e gera convites;
 * - qualquer participante vê a campanha e a lista de participantes.
 */

export interface DependenciasDeCampanhas {
  campanhas: RepositorioDeCampanhas;
  convites: RepositorioDeConvites;
  /** Relógio injetado (os testes fixam a hora). */
  agora: () => Date;
  /** Número em [0, 1), para sortear códigos de convite. */
  sortear: () => number;
  /** Quanto tempo um convite vale. */
  validadeDoConvite: number;
}

/** Palavras dos códigos de convite: curtas, sem acento, fáceis de ditar. */
export const PALAVRAS_DO_CONVITE = [
  "DRAGAO",
  "GRIFO",
  "TORRE",
  "ESPADA",
  "ESCUDO",
  "LOBO",
  "CORVO",
  "RUNA",
  "ELMO",
  "TOCHA",
  "MAPA",
  "PONTE",
  "FORJA",
  "TRONO",
  "MANTO",
  "ADAGA",
] as const;

const TENTATIVAS_DE_CODIGO = 8;

type TratadoresDeCampanhas = Pick<
  Tratadores,
  | "listarCampanhas"
  | "buscarCampanha"
  | "criarCampanha"
  | "editarCampanha"
  | "arquivarCampanha"
  | "listarParticipantes"
  | "gerarConvite"
  | "entrarPorConvite"
>;

export function tratadoresDeCampanhas(dep: DependenciasDeCampanhas): TratadoresDeCampanhas {
  function sortearCodigo(): string {
    const palavra = PALAVRAS_DO_CONVITE[Math.floor(dep.sortear() * PALAVRAS_DO_CONVITE.length)];
    const numero = String(Math.floor(dep.sortear() * 100)).padStart(2, "0");
    return `${palavra ?? "DRAGAO"}-${numero}`;
  }

  async function exigirPapel(campanhaId: string, contaId: string, exigido?: Papel) {
    const papel = await dep.campanhas.papelDe(campanhaId, contaId);
    if (papel === null) throw naoEncontrado();
    if (exigido !== undefined && papel !== exigido) throw semPermissao();
    return papel;
  }

  const id = (parametros: Record<string, string>) => parametros["id"] ?? "";

  return {
    async listarCampanhas({ conta }) {
      return { corpo: await dep.campanhas.listarDoUsuario(conta.id) };
    },

    async buscarCampanha({ conta, parametros }) {
      const campanha = await dep.campanhas.buscarParaUsuario(id(parametros), conta.id);
      if (campanha === null) throw naoEncontrado();
      return { corpo: campanha };
    },

    async criarCampanha({ conta, entrada }) {
      return { corpo: await dep.campanhas.criar(conta.id, entrada), status: 201 };
    },

    async editarCampanha({ conta, entrada, parametros }) {
      await exigirPapel(id(parametros), conta.id, "mestre");
      return { corpo: await dep.campanhas.editar(id(parametros), conta.id, entrada) };
    },

    async arquivarCampanha({ conta, parametros }) {
      await exigirPapel(id(parametros), conta.id, "mestre");
      await dep.campanhas.arquivar(id(parametros));
      return { corpo: null };
    },

    async listarParticipantes({ conta, parametros }) {
      await exigirPapel(id(parametros), conta.id);
      return { corpo: await dep.campanhas.listarParticipantes(id(parametros)) };
    },

    async gerarConvite({ conta, parametros }) {
      const campanhaId = id(parametros);
      await exigirPapel(campanhaId, conta.id, "mestre");
      const expiraEm = new Date(dep.agora().getTime() + dep.validadeDoConvite);
      for (let tentativa = 0; tentativa < TENTATIVAS_DE_CODIGO; tentativa++) {
        const convite = await dep.convites.gravar({
          codigo: sortearCodigo(),
          campanhaId,
          criadoPor: conta.id,
          expiraEm,
        });
        if (convite !== null) return { corpo: convite, status: 201 };
      }
      throw new FalhaDaApi(500, "interno");
    },

    async entrarPorConvite({ conta, entrada }) {
      const resultado = await dep.convites.aceitar(entrada.codigo, conta.id, dep.agora());
      if ("erro" in resultado) {
        throw new FalhaDaApi(resultado.erro === "jaParticipa" ? 409 : 404, resultado.erro);
      }
      const campanha = await dep.campanhas.buscarParaUsuario(resultado.campanhaId, conta.id);
      if (campanha === null) throw naoEncontrado();
      return { corpo: campanha };
    },
  };
}
