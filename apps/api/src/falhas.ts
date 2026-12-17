import type { ErroDaApi } from "@vtt/protocol";

/** Erro que vira resposta HTTP com o código do protocolo. */
export class FalhaDaApi extends Error {
  constructor(
    readonly status: number,
    readonly erro: ErroDaApi,
    readonly campos?: Record<string, string>,
  ) {
    super(erro);
    this.name = "FalhaDaApi";
  }
}

export const naoEncontrado = () => new FalhaDaApi(404, "naoEncontrado");
export const semPermissao = () => new FalhaDaApi(403, "semPermissao");
