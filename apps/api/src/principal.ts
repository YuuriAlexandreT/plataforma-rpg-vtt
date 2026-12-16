import { randomInt } from "node:crypto";
import { criarCliente } from "@vtt/db";
import { criarApi } from "./aplicacao.js";
import { criarCarteiroDeRegistro } from "./carteiro.js";
import { lerConfiguracao } from "./configuracao.js";

/*
 * Partida da API: `pnpm --filter @vtt/api iniciar`. Lê a configuração do
 * ambiente, abre o banco e escuta na porta. Fica fora da cobertura: só liga
 * as peças, que são testadas separadamente.
 */

const configuracao = lerConfiguracao(process.env);
const banco = criarCliente({ url: configuracao.urlDoBanco });
const { servidor } = criarApi({
  banco,
  segredo: configuracao.segredo,
  urlDaApi: configuracao.urlDaApi,
  urlDoWeb: configuracao.urlDoWeb,
  carteiro: criarCarteiroDeRegistro((texto) => {
    console.info(texto);
  }),
  agora: () => new Date(),
  sortear: () => randomInt(0, 1_000_000) / 1_000_000,
  limitarTentativas: configuracao.producao,
  registrarErro: (erro) => {
    console.error(erro);
  },
});

await servidor.listen({ port: configuracao.porta, host: "0.0.0.0" });
console.info(`API ouvindo na porta ${String(configuracao.porta)}.`);
