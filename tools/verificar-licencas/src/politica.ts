/**
 * Regras puras da verificação de licenças. Não acessam disco nem rede,
 * para que possam ser testadas isoladamente.
 */

export interface Pacote {
  readonly nome: string;
  readonly versoes: readonly string[];
  readonly licenca: string;
}

export interface Politica {
  readonly permitidas: readonly string[];
  /** Nome do pacote -> motivo da exceção registrada. */
  readonly excecoes: Readonly<Record<string, string>>;
}

export interface Violacao {
  readonly pacote: Pacote;
  readonly motivo: string;
}

const COPYLEFT_FORTE = /\b(A?GPL|SSPL|EUPL|OSL)\b/i;

/** Nossos próprios pacotes são AGPL por decisão do projeto e não entram na verificação. */
export function ehPacoteDoProjeto(nome: string): boolean {
  return nome.startsWith("@vtt/") || nome === "plataforma-rpg-vtt";
}

/**
 * Avalia uma expressão SPDX simples: `A OR B` passa se qualquer parte for permitida,
 * `A AND B` só passa se todas forem. Parênteses são ignorados porque o npm
 * praticamente só publica expressões de um nível.
 */
export function licencaPermitida(expressao: string, permitidas: readonly string[]): boolean {
  const limpa = expressao.replace(/[()]/g, " ").trim();
  if (limpa === "") return false;
  const alternativas = limpa.split(/\s+OR\s+/i);
  return alternativas.some((alternativa) =>
    alternativa
      .split(/\s+AND\s+/i)
      .map((parte) => parte.trim())
      .every((parte) => permitidas.includes(parte)),
  );
}

export function motivoDaRecusa(licenca: string): string {
  if (licenca === "" || /^unknown$/i.test(licenca) || /^unlicensed$/i.test(licenca)) {
    return "licença não declarada";
  }
  if (COPYLEFT_FORTE.test(licenca)) {
    return `licença copyleft (${licenca}) precisa de análise registrada antes de entrar`;
  }
  return `licença ${licenca} não está na lista permitida`;
}

export function verificar(pacotes: readonly Pacote[], politica: Politica): Violacao[] {
  return pacotes
    .filter((pacote) => !ehPacoteDoProjeto(pacote.nome))
    .filter((pacote) => !(pacote.nome in politica.excecoes))
    .filter((pacote) => !licencaPermitida(pacote.licenca, politica.permitidas))
    .map((pacote) => ({ pacote, motivo: motivoDaRecusa(pacote.licenca) }));
}

/** Converte a saída de `pnpm licenses list --json` em uma lista de pacotes. */
export function lerSaidaDoPnpm(saida: string): Pacote[] {
  const texto = saida.trim();
  if (!texto.startsWith("{")) return [];
  const porLicenca = JSON.parse(texto) as Record<
    string,
    { name: string; versions: string[]; license?: string }[]
  >;
  return Object.entries(porLicenca).flatMap(([licenca, itens]) =>
    itens.map((item) => ({
      nome: item.name,
      versoes: item.versions,
      licenca: item.license ?? licenca,
    })),
  );
}
