import campanhas from "./funcionalidades/campanhas/textos.pt-BR.json";
import configuracoes from "./funcionalidades/configuracoes/textos.pt-BR.json";
import conta from "./funcionalidades/conta/textos.pt-BR.json";
import inventario from "./funcionalidades/inventario/textos.pt-BR.json";
import magias from "./funcionalidades/magias/textos.pt-BR.json";
import mesa from "./funcionalidades/mesa/textos.pt-BR.json";
import mestre from "./funcionalidades/mestre/textos.pt-BR.json";
import nucleo from "./funcionalidades/nucleo/textos.pt-BR.json";
import personagem from "./funcionalidades/personagem/textos.pt-BR.json";
import plataforma from "./funcionalidades/plataforma/textos.pt-BR.json";

/*
 * Cada funcionalidade guarda os seus textos em textos.pt-BR.json, com chaves
 * de primeiro nível próprias. Aqui eles se juntam no namespace "web".
 */
export const textosPorFuncionalidade = {
  nucleo,
  conta,
  campanhas,
  personagem,
  inventario,
  magias,
  mesa,
  mestre,
  configuracoes,
  plataforma,
};

export const textosDoWeb = {
  ...nucleo,
  ...conta,
  ...campanhas,
  ...personagem,
  ...inventario,
  ...magias,
  ...mesa,
  ...mestre,
  ...configuracoes,
  ...plataforma,
};

export type TextosDoWeb = typeof textosDoWeb;
