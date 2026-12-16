/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "api" usa a API de verdade; qualquer outro valor, a demonstração. */
  readonly VITE_FONTE_DE_DADOS?: string;
  /** Endereço da API (padrão /api, repassado pelo Vite em desenvolvimento). */
  readonly VITE_URL_DA_API?: string;
  /** "sim" mostra o atalho da conta de teste com a API. */
  readonly VITE_CONTA_DE_TESTE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
