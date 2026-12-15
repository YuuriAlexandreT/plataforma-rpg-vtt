/* Interface pública da funcionalidade inventario: o que as outras podem usar. */

export { Inventario } from "./componentes/Inventario.tsx";
export {
  danoMedio,
  inventarioInicial,
  type ItemDemo,
  useInventarioDo,
} from "./estado/inventario.ts";
export { rotasDoInventario } from "./rotas.tsx";
