/* Interface pública da funcionalidade personagem: o que as outras podem usar. */

export { comSinal, FichaDoPersonagem, NumeroComOrigem } from "./componentes/FichaDoPersonagem.tsx";
export { modificador } from "./estado/criacao.ts";
export {
  ataqueDeMagia,
  bonusDeProficiencia,
  cdDeMagia,
  classeDeArmadura,
  iniciativa,
} from "./estado/ficha.ts";
export { rotasDoPersonagem } from "./rotas.tsx";
