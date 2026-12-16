import { z } from "zod";

/*
 * Configuração da API, lida das variáveis de ambiente. Falta de variável
 * obrigatória para a API na partida, com a lista do que falta.
 */

const esquemaDaConfiguracao = z.object({
  DATABASE_URL: z.string().min(1),
  SEGREDO_DA_SESSAO: z.string().min(32),
  URL_DA_API: z.url().default("http://localhost:3000"),
  URL_DO_WEB: z.url().default("http://localhost:5173"),
  PORTA: z.coerce.number().int().min(1).max(65535).default(3000),
  NODE_ENV: z.string().default("development"),
});

export interface Configuracao {
  urlDoBanco: string;
  segredo: string;
  urlDaApi: string;
  urlDoWeb: string;
  porta: number;
  producao: boolean;
}

export function lerConfiguracao(ambiente: Record<string, string | undefined>): Configuracao {
  const lido = esquemaDaConfiguracao.safeParse(ambiente);
  if (!lido.success) {
    const faltando = lido.error.issues.map((problema) => problema.path.join(".")).join(", ");
    throw new Error(`Configuração inválida ou ausente: ${faltando}. Veja apps/api/.env.example.`);
  }
  const c = lido.data;
  return {
    urlDoBanco: c.DATABASE_URL,
    segredo: c.SEGREDO_DA_SESSAO,
    urlDaApi: c.URL_DA_API,
    urlDoWeb: c.URL_DO_WEB,
    porta: c.PORTA,
    producao: c.NODE_ENV === "production",
  };
}
