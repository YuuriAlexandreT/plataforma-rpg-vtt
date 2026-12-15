import { useTranslation } from "react-i18next";
import { Inventario } from "../componentes/Inventario.tsx";
import { MolduraDoPersonagem } from "../../nucleo/componentes/MolduraDoPersonagem.tsx";
import type { CampanhaDemo, PersonagemDemo } from "../../nucleo/demo/campanhas.ts";

export function PaginaDoInventario({
  campanha,
  personagem,
}: {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
}) {
  const { t } = useTranslation();
  return (
    <MolduraDoPersonagem campanha={campanha} personagem={personagem} aviso={t("inventario.demo")}>
      <Inventario campanhaId={campanha.id} personagem={personagem} />
    </MolduraDoPersonagem>
  );
}
