import {
  esquemaDeCampanha,
  esquemaDeEdicaoDeCampanha,
  esquemaDeNovaCampanha,
  esquemaDeParticipante,
  type Campanha,
  type EdicaoDeCampanha,
  type NovaCampanha,
  type Papel,
  type Participante,
} from "@vtt/protocol";
import type { PrismaClient } from "../gerado/client.js";

/*
 * Campanhas vistas por um usuário. Toda leitura passa pelo usuário: quem não
 * participa da campanha não a encontra (isolamento entre campanhas). O que
 * entra é validado com os esquemas do protocol, e o que sai também.
 */

const comParticipacoes = { participacoes: { select: { usuarioId: true, papel: true } } } as const;

interface CampanhaDoBanco {
  id: string;
  nome: string;
  icone: string;
  cor: Campanha["cor"];
  proximaSessao: Date | null;
  participacoes: { usuarioId: string; papel: Papel }[];
}

function paraOProtocolo(campanha: CampanhaDoBanco, usuarioId: string): Campanha {
  const minha = campanha.participacoes.find((p) => p.usuarioId === usuarioId);
  if (minha === undefined) throw new Error("O usuário não participa desta campanha.");
  return esquemaDeCampanha.parse({
    id: campanha.id,
    nome: campanha.nome,
    papel: minha.papel,
    jogadores: campanha.participacoes.filter((p) => p.papel === "jogador").length,
    proximaSessao: campanha.proximaSessao,
    icone: campanha.icone,
    cor: campanha.cor,
    // Os personagens chegam com o M6 v2.
    personagens: [],
  });
}

export interface RepositorioDeCampanhas {
  /** Campanhas não arquivadas de que o usuário participa, na ordem em que foram criadas (como na demonstração). */
  listarDoUsuario: (usuarioId: string) => Promise<Campanha[]>;
  /** A campanha, se o usuário participa dela e ela não está arquivada. */
  buscarParaUsuario: (campanhaId: string, usuarioId: string) => Promise<Campanha | null>;
  /** Cria a campanha com quem criou como Mestre. */
  criar: (usuarioId: string, dados: NovaCampanha) => Promise<Campanha>;
  /** Edita e devolve como o usuário vê. Não confere permissão: isso é da API. */
  editar: (campanhaId: string, usuarioId: string, dados: EdicaoDeCampanha) => Promise<Campanha>;
  arquivar: (campanhaId: string) => Promise<void>;
  /** Papel do usuário na campanha, ou null se não participa (ou ela está arquivada). */
  papelDe: (campanhaId: string, usuarioId: string) => Promise<Papel | null>;
  listarParticipantes: (campanhaId: string) => Promise<Participante[]>;
}

export function criarRepositorioDeCampanhas(banco: PrismaClient): RepositorioDeCampanhas {
  return {
    async listarDoUsuario(usuarioId) {
      const campanhas = await banco.campanha.findMany({
        where: { arquivadaEm: null, participacoes: { some: { usuarioId } } },
        include: comParticipacoes,
        orderBy: [{ criadoEm: "asc" }, { id: "asc" }],
      });
      return campanhas.map((campanha) => paraOProtocolo(campanha, usuarioId));
    },

    async buscarParaUsuario(campanhaId, usuarioId) {
      const campanha = await banco.campanha.findFirst({
        where: { id: campanhaId, arquivadaEm: null, participacoes: { some: { usuarioId } } },
        include: comParticipacoes,
      });
      return campanha === null ? null : paraOProtocolo(campanha, usuarioId);
    },

    async criar(usuarioId, dados) {
      const { nome, icone, cor } = esquemaDeNovaCampanha.parse(dados);
      const campanha = await banco.campanha.create({
        data: { nome, icone, cor, participacoes: { create: { usuarioId, papel: "mestre" } } },
        include: comParticipacoes,
      });
      return paraOProtocolo(campanha, usuarioId);
    },

    async editar(campanhaId, usuarioId, dados) {
      const edicao = esquemaDeEdicaoDeCampanha.parse(dados);
      const campanha = await banco.campanha.update({
        where: { id: campanhaId },
        data: {
          ...(edicao.nome === undefined ? {} : { nome: edicao.nome }),
          ...(edicao.icone === undefined ? {} : { icone: edicao.icone }),
          ...(edicao.cor === undefined ? {} : { cor: edicao.cor }),
          ...(edicao.proximaSessao === undefined ? {} : { proximaSessao: edicao.proximaSessao }),
        },
        include: comParticipacoes,
      });
      return paraOProtocolo(campanha, usuarioId);
    },

    async arquivar(campanhaId) {
      await banco.campanha.update({ where: { id: campanhaId }, data: { arquivadaEm: new Date() } });
    },

    async papelDe(campanhaId, usuarioId) {
      const participacao = await banco.participacao.findFirst({
        where: { campanhaId, usuarioId, campanha: { arquivadaEm: null } },
        select: { papel: true },
      });
      return participacao?.papel ?? null;
    },

    async listarParticipantes(campanhaId) {
      const participacoes = await banco.participacao.findMany({
        where: { campanhaId },
        include: { usuario: { select: { nome: true } } },
        orderBy: { entrouEm: "asc" },
      });
      return participacoes.map((p) =>
        esquemaDeParticipante.parse({ contaId: p.usuarioId, nome: p.usuario.nome, papel: p.papel }),
      );
    },
  };
}
