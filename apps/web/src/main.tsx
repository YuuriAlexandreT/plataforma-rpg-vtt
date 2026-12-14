import { ProvedorDeDicas } from "@vtt/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Catalogo } from "./paginas/Catalogo.tsx";
import "./estilos.css";

const raiz = document.getElementById("raiz");
if (raiz === null) throw new Error("Elemento #raiz não encontrado em index.html");

createRoot(raiz).render(
  <StrictMode>
    <ProvedorDeDicas>
      <Catalogo />
    </ProvedorDeDicas>
  </StrictMode>,
);
