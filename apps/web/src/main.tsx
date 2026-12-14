import { ProvedorDeDicas } from "@vtt/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider } from "react-i18next";
import { App } from "./App.tsx";
import { criarI18n } from "./i18n/configurar.ts";
import "./estilos.css";

const raiz = document.getElementById("raiz");
if (raiz === null) throw new Error("Elemento #raiz não encontrado em index.html");

const i18n = await criarI18n();

createRoot(raiz).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <ProvedorDeDicas>
        <App />
      </ProvedorDeDicas>
    </I18nextProvider>
  </StrictMode>,
);
