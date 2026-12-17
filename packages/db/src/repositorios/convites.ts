import {
  esquemaDeCodigoDeConvite,
  esquemaDeConvite,
  type Convite,
  type Papel,
} from "@vtt/protocol";
import { Prisma, type PrismaClient } from "../gerado/client.js";

/*
 * Convites para entrar numa campanha. O código é gerado pela API (que tem o
 * sorteio); aqui ele só é gravado e conferido.
 */

export type ResultadoDoConvite =
  { campanhaId: string } | { erro: "codigoInvalido" | "jaParticipa" };

export interface NovoConvite {
  codigo: string;
  campanhaId: string;
  criadoPor: string;
  expiraEm: Date;
  papel?: Papel;
}

export interface RepositorioDeConvites {
  /** Grava o convite. Devolve null se o código já existe (a API sorteia outro). */
  gravar: (convite: NovoConvite) => Promise<Convite | null>;
  /** Faz o usuário entrar na campanha do convite, se ele valer em `agora`. */
  aceitar: (codigo: string, usuarioId: string, agora: Date) => Promise<ResultadoDoConvite>;
}

function codigoRepetido(erro: unknown): boolean {
  return erro instanceof Prisma.PrismaClientKnownRequestError && erro.code === "P2002";
}

export function criarRepositorioDeConvites(banco: PrismaClient): RepositorioDeConvites {
  return {
    async gravar({ codigo, campanhaId, criadoPor, expiraEm, papel = "jogador" }) {
      const valido = esquemaDeCodigoDeConvite.parse(codigo);
      try {
        const convite = await banco.convite.create({
          data: { codigo: valido, campanhaId, criadoPor, expiraEm, papel },
        });
        return esquemaDeConvite.parse(convite);
      } catch (erro) {
        if (codigoRepetido(erro)) return null;
        throw erro;
      }
    },

    async aceitar(codigo, usuarioId, agora) {
      const lido = esquemaDeCodigoDeConvite.safeParse(codigo);
      if (!lido.success) return { erro: "codigoInvalido" };
      const convite = await banco.convite.findFirst({
        where: { codigo: lido.data, expiraEm: { gt: agora }, campanha: { arquivadaEm: null } },
      });
      if (convite === null) return { erro: "codigoInvalido" };
      try {
        await banco.participacao.create({
          data: { campanhaId: convite.campanhaId, usuarioId, papel: convite.papel },
        });
      } catch (erro) {
        if (codigoRepetido(erro)) return { erro: "jaParticipa" };
        throw erro;
      }
      return { campanhaId: convite.campanhaId };
    },
  };
}
