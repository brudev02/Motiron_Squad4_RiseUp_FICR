// Validação de seleção no navegador. A API mantém sua validação independente.
const TAMANHO_MAXIMO_PDF = 10 * 1024 * 1024;

export function validarPdfSelecionado(arquivo: Pick<File, "name" | "type" | "size">): string | null {
  if (!arquivo.name.toLowerCase().endsWith(".pdf")) {
    return "Selecione um arquivo com extensão PDF.";
  }
  if (arquivo.type && arquivo.type !== "application/pdf") {
    return "O arquivo selecionado não é um PDF válido.";
  }
  if (arquivo.size > TAMANHO_MAXIMO_PDF) {
    return "O PDF deve ter no máximo 10 MB.";
  }
  return null;
}
