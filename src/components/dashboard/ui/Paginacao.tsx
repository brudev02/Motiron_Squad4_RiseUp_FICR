"use client";

import { useState } from "react";
import { paginar } from "@/lib/dashboard/paginacao";
import { BOTAO_SECUNDARIO } from "../estilos";

/** A busca e os filtros reiniciam a página; exclusões ajustam o limite. */
export function usePaginacao<T>(itens: readonly T[], chaveFiltro: string) {
  const [estado, setEstado] = useState({ chave: chaveFiltro, pagina: 1 });
  const resultado = paginar(itens, estado.chave === chaveFiltro ? estado.pagina : 1);
  // Ajuste condicional do estado durante render, sem efeito nem render extra assíncrono.
  if (estado.chave !== chaveFiltro || estado.pagina !== resultado.paginaAtual) {
    setEstado({ chave: chaveFiltro, pagina: resultado.paginaAtual });
  }
  return { ...resultado, total: itens.length, mudarPagina: (pagina: number) => setEstado({ chave: chaveFiltro, pagina }) };
}

type Props = {
  rotulo: string;
  total: number;
  paginaAtual: number;
  totalPaginas: number;
  inicio: number;
  fim: number;
  mudarPagina: (pagina: number) => void;
};

export function Paginacao({ rotulo, total, paginaAtual, totalPaginas, inicio, fim, mudarPagina }: Props) {
  if (total === 0) return null;
  return (
    <nav aria-label={`Paginação de ${rotulo}`} className="flex flex-col items-center justify-between gap-3 border-t border-ui-borda px-4 py-3 text-xs sm:flex-row">
      <p aria-live="polite">Mostrando {inicio + 1}–{fim} de {total}</p>
      {totalPaginas > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" className={BOTAO_SECUNDARIO} disabled={paginaAtual === 1} onClick={() => mudarPagina(paginaAtual - 1)}>Anterior</button>
          <span aria-current="page">Página {paginaAtual} de {totalPaginas}</span>
          <button type="button" className={BOTAO_SECUNDARIO} disabled={paginaAtual === totalPaginas} onClick={() => mudarPagina(paginaAtual + 1)}>Próxima</button>
        </div>
      )}
    </nav>
  );
}
