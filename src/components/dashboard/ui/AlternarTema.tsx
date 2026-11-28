"use client";

import { useSyncExternalStore } from "react";
import { definirTema, observarTema, temaAtual, temaServidor } from "@/lib/tema";
import { Icone } from "@/components/ui/Icones";
import { BOTAO_ICONE } from "../estilos";

export function AlternarTema() {
  const tema = useSyncExternalStore(observarTema, temaAtual, temaServidor);

  return (
    <button
      type="button"
      aria-label="Modo escuro"
      aria-pressed={tema === "dark"}
      title="Alternar modo claro/escuro"
      onClick={() => definirTema(temaAtual() === "dark" ? "light" : "dark")}
      className={`${BOTAO_ICONE} h-10 w-10 shrink-0 border border-ui-borda-controle`}
    >
      <span className="adg-theme-moon" aria-hidden="true"><Icone nome="lua" className="h-[18px] w-[18px]" /></span>
      <span className="adg-theme-sun" aria-hidden="true"><Icone nome="sol" className="h-[18px] w-[18px]" /></span>
    </button>
  );
}
