import { RouterProvider } from "@tanstack/react-router";
import { ProvedorDeDicas } from "@vtt/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { criarI18n } from "./funcionalidades/nucleo/i18n/configurar.ts";
import { criarRoteador } from "./rotas.tsx";
import { textosDoWeb } from "./textos.ts";
import "./estilos.css";

const raiz = document.getElementById("raiz");
if (raiz === null) throw new Error("Elemento #raiz não encontrado em index.html");

const i18n = await criarI18n(textosDoWeb);
const roteador = criarRoteador();

createRoot(raiz).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <ProvedorDeDicas>
        <RouterProvider router={roteador} />
      </ProvedorDeDicas>
    </I18nextProvider>
  </StrictMode>,
);
