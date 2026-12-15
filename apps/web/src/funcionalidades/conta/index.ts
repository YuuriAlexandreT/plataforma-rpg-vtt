/* Interface pública da funcionalidade conta: o que as outras podem usar. */

export {
  type ChaveDeErro,
  errosPorCampo,
  esquemaDoNome,
  lerFormulario,
} from "./formularios/esquemas.ts";
export { rotasDaConta } from "./rotas.tsx";
