"use client";

import { useMemo, useState } from "react";
import { situacaoDocumento } from "@/lib/dashboard/situacao";
import type { DocumentoDTO, SituacaoDocumento } from "@/lib/dashboard/tipos";
import { filtrarDocumentos } from "./filtrarDocumentos";
import { useBusca } from "../ui/Busca";
import { usePaginacao } from "../ui/Paginacao";

export function useListagemDocumentos(dadosDocumentos: DocumentoDTO[], hoje: string) {
  // A regra pura também roda na interface; a referência de data vem do servidor.
  const documentos = useMemo(() => dadosDocumentos.map((d) => ({ ...d, situacao: situacaoDocumento(d.vencimento, hoje) })), [dadosDocumentos, hoje]);
  const { busca: termo, setBusca: setTermo } = useBusca();
  const [filtro, setFiltro] = useState<"" | SituacaoDocumento>("");

  // Conta quantos documentos existem em cada situação.
  const contar = (situacao: SituacaoDocumento) =>
    documentos.filter((documento) => documento.situacao === situacao).length;

  // Filtra os documentos pela pesquisa e pela situação selecionada.
  const documentosVisiveis = useMemo(
    () => filtrarDocumentos(documentos, termo, filtro),
    [documentos, filtro, termo]
  );

  const paginacao = usePaginacao(documentosVisiveis, JSON.stringify([filtro, termo]));

  return { documentos, documentosVisiveis, termo, setTermo, filtro, setFiltro, contar, paginacao };
}
