import { hashPassword } from "better-auth/crypto";
import { criarCliente, semearExemplos } from "@vtt/db";

/*
 * Grava as contas e campanhas de exemplo (`pnpm --filter @vtt/api semear`).
 * Todas as contas usam a senha da demonstração. Fora da cobertura: só chama
 * o semearExemplos, que tem teste no @vtt/db.
 */

export const SENHA_DOS_EXEMPLOS = "demo1234";

const url = process.env["DATABASE_URL"];
if (url === undefined) throw new Error("Defina DATABASE_URL. Veja apps/api/.env.example.");

const banco = criarCliente({ url });
await semearExemplos(banco, {
  hashDaSenha: await hashPassword(SENHA_DOS_EXEMPLOS),
  conviteValeAte: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
});
await banco.$disconnect();
console.info("Exemplos gravados. Entre com mestre@exemplo.com e a senha demo1234.");
