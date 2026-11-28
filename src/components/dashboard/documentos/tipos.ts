import type { DocumentoDTO } from "@/lib/dashboard/tipos";

export type UnidadeOpcao = {
  id: string;
  nome: string;
  situacao: "Ativa" | "Inativa";
};

export type PropsDocumentos = {
  documentos: DocumentoDTO[];
  unidades: UnidadeOpcao[];
  abrirNovo: boolean;
  hoje: string;
};

export type FormularioDocumento = {
  nome: string;
  responsavel: string;
  unidadeId: string;
  vencimento: string;
  emAnalise: boolean;
};
