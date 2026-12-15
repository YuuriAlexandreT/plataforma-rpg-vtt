import { useTranslation } from "react-i18next";
import { FichaDoPersonagem } from "../componentes/FichaDoPersonagem.tsx";
import { MolduraDoPersonagem } from "../../nucleo/componentes/MolduraDoPersonagem.tsx";
import type { CampanhaDemo, PersonagemDemo } from "../../nucleo/demo/campanhas.ts";

export function Ficha({
  campanha,
  personagem,
}: {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
}) {
  const { t } = useTranslation();
  return (
    <MolduraDoPersonagem campanha={campanha} personagem={personagem} aviso={t("ficha.demo")}>
      <FichaDoPersonagem personagem={personagem} />
    </MolduraDoPersonagem>
  );
}
