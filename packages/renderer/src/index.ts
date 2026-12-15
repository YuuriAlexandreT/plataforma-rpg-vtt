import type { DescricaoDoModulo } from "./modulo.js";

export type { DescricaoDoModulo } from "./modulo.js";

export const modulo: DescricaoDoModulo = {
  nome: "@vtt/renderer",
  descricao: "Camada de renderização PixiJS",
  estado: "demonstrativo",
};

export {
  quadradoNoPonto,
  TAMANHO_DO_QUADRADO,
  type CaminhosDoIcone,
  type CriarEditor,
  type CriarMesa,
  type CriarMotor,
  type MotorDeEditor,
  type MotorDeMesa,
  type OpcoesDaMesa,
  type OpcoesDoEditor,
} from "./contratos.js";
