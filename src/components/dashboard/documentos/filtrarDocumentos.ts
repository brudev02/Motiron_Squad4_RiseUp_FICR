import type { DocumentoDTO, SituacaoDocumento } from "@/lib/dashboard/tipos";

// Pesquisa conserva o comportamento da tela: comparação em pt-BR e filtro de situação.
export function filtrarDocumentos(documentos: DocumentoDTO[], termo: string, filtro: "" | SituacaoDocumento) {
  const busca = termo.trim().toLocaleLowerCase("pt-BR");

  return documentos.filter((documento) => {
    const correspondeSituacao = !filtro || documento.situacao === filtro;

    const texto = [
      documento.nome,
      documento.responsavel,
      documento.unidadeNome ?? "",
    ]
      .join(" ")
      .toLocaleLowerCase("pt-BR");

    return correspondeSituacao && (!busca || texto.includes(busca));
  });
}
