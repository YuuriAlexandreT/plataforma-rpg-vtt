import { criarFonteDaApi } from "./fonteDaApi.ts";
import { fonteDaDemo } from "./fonteDaDemo.ts";
import type { FonteDeDados } from "./tipos.ts";

/*
 * Qual fonte de dados o web usa. Por padrão, a demonstração (o protótipo
 * publicado não tem servidor). Com VITE_FONTE_DE_DADOS=api, a API de verdade,
 * no endereço VITE_URL_DA_API (padrão /api, repassado pelo Vite).
 */

function escolher(): FonteDeDados {
  const ambiente = import.meta.env;
  if (ambiente.VITE_FONTE_DE_DADOS === "api") {
    return criarFonteDaApi({
      base: ambiente.VITE_URL_DA_API ?? "/api",
      // A conta de exemplo da API (pnpm --filter @vtt/api semear).
      ...(ambiente.VITE_CONTA_DE_TESTE === "sim"
        ? { contaDeTeste: { email: "mestre@exemplo.com", senha: "demo1234" } }
        : {}),
    });
  }
  return fonteDaDemo;
}

let fonteAtual: FonteDeDados = escolher();

/** A fonte de dados em uso. */
export function dados(): FonteDeDados {
  return fonteAtual;
}

/** Os testes trocam a fonte (por exemplo, por uma API com fetch falso). */
export function definirFonteDeDados(fonte: FonteDeDados): void {
  fonteAtual = fonte;
}
