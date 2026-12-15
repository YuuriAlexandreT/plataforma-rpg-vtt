import { useTranslation } from "react-i18next";
import { LivroDeMagias } from "../componentes/LivroDeMagias.tsx";
import { MolduraDoPersonagem } from "../../nucleo/componentes/MolduraDoPersonagem.tsx";
import type { CampanhaDemo, PersonagemDemo } from "../../nucleo/demo/campanhas.ts";

export function PaginaDasMagias({
  campanha,
  personagem,
}: {
  campanha: CampanhaDemo;
  personagem: PersonagemDemo;
}) {
  const { t } = useTranslation();
  return (
    <MolduraDoPersonagem campanha={campanha} personagem={personagem} aviso={t("magias.demo")}>
      <LivroDeMagias personagem={personagem} />
    </MolduraDoPersonagem>
  );
}
