import type { PrismaClient } from "./gerado/client.js";

/*
 * Dados de exemplo equivalentes aos da demonstração do web: a conta de teste
 * participa de três campanhas (Mestre numa delas) e o convite DRAGAO-42 leva
 * à Torre do Arquimago. A senha chega já com hash, feito pela API com o mesmo
 * algoritmo do login (o banco não sabe fazer hash).
 */

export const EMAIL_DA_CONTA_DE_TESTE = "mestre@exemplo.com";
export const CODIGO_DO_CONVITE_DE_EXEMPLO = "DRAGAO-42";

interface UsuarioDeExemplo {
  id: string;
  nome: string;
  email: string;
}

const USUARIOS: UsuarioDeExemplo[] = [
  { id: "exemplo-conta-de-teste", nome: "Mestre", email: EMAIL_DA_CONTA_DE_TESTE },
  { id: "exemplo-valdoria", nome: "Aline", email: "aline@exemplo.com" },
  { id: "exemplo-brumaclara", nome: "Bruno", email: "bruno@exemplo.com" },
  { id: "exemplo-arquimago", nome: "Carla", email: "carla@exemplo.com" },
];

const [teste, valdoria, brumaclara, arquimago] = USUARIOS.map((u) => u.id) as [
  string,
  string,
  string,
  string,
];

export interface OpcoesDaSemente {
  /** Hash da senha de todas as contas de exemplo, no formato do login da API. */
  hashDaSenha: string;
  /** Validade do convite de exemplo. */
  conviteValeAte: Date;
}

/** Apaga as contas e campanhas de exemplo e grava de novo. Não mexe em mais nada. */
export async function semearExemplos(
  banco: PrismaClient,
  { hashDaSenha, conviteValeAte }: OpcoesDaSemente,
): Promise<void> {
  const ids = USUARIOS.map((u) => u.id);
  await banco.$transaction(async (tx) => {
    await tx.campanha.deleteMany({ where: { id: { startsWith: "exemplo-" } } });
    await tx.usuario.deleteMany({ where: { id: { in: ids } } });

    for (const usuario of USUARIOS) {
      await tx.usuario.create({
        data: {
          ...usuario,
          emailVerificado: true,
          contasDeAcesso: {
            create: {
              id: `${usuario.id}-senha`,
              idNoProvedor: usuario.id,
              provedor: "credential",
              senha: hashDaSenha,
            },
          },
        },
      });
    }

    const campanhas = [
      {
        id: "exemplo-sombras-de-valdoria",
        nome: "Sombras sobre Valdoria",
        icone: "espada",
        cor: "vida" as const,
        proximaSessao: new Date("2026-12-19T23:00:00Z"),
        mestre: valdoria,
        jogadores: [teste, brumaclara, arquimago],
      },
      {
        id: "exemplo-cripta-do-rei",
        nome: "A Cripta do Rei Esquecido",
        icone: "caido",
        cor: "ouro" as const,
        proximaSessao: new Date("2026-12-21T22:30:00Z"),
        mestre: teste,
        jogadores: [valdoria, brumaclara, arquimago],
      },
      {
        id: "exemplo-farol-de-brumaclara",
        nome: "O Farol de Brumaclara",
        icone: "magia",
        cor: "magia" as const,
        proximaSessao: null,
        mestre: brumaclara,
        jogadores: [teste, valdoria, arquimago],
      },
      {
        id: "exemplo-torre-do-arquimago",
        nome: "A Torre do Arquimago",
        icone: "pergaminho",
        cor: "cura" as const,
        proximaSessao: null,
        mestre: arquimago,
        jogadores: [valdoria],
      },
    ];

    // Datas de criação fixas e em sequência: a lista sai sempre na mesma ordem.
    for (const [indice, { mestre, jogadores, ...campanha }] of campanhas.entries()) {
      await tx.campanha.create({
        data: {
          ...campanha,
          criadoEm: new Date(Date.UTC(2026, 11, 1, 12, indice)),
          participacoes: {
            create: [
              { usuarioId: mestre, papel: "mestre" },
              ...jogadores.map((usuarioId) => ({ usuarioId, papel: "jogador" as const })),
            ],
          },
        },
      });
    }

    await tx.convite.create({
      data: {
        codigo: CODIGO_DO_CONVITE_DE_EXEMPLO,
        campanhaId: "exemplo-torre-do-arquimago",
        criadoPor: arquimago,
        expiraEm: conviteValeAte,
      },
    });
  });
}
