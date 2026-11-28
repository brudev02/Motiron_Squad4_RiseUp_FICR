// Extrai a mensagem enviada pela API quando ocorre algum erro.
export function mensagemErro(dados: unknown): string {
  if (dados && typeof dados === "object" && "erros" in dados) {
    const erros = (dados as { erros?: Record<string, string[]> }).erros;

    if (erros) {
      const primeira = Object.values(erros).flat()[0];
      if (primeira) return primeira;
    }
  }

  if (dados && typeof dados === "object" && "erro" in dados && typeof dados.erro === "string") return dados.erro;

  if (dados && typeof dados === "object" && "mensagem" in dados) {
    const mensagem = (dados as { mensagem?: string }).mensagem;
    if (mensagem) return mensagem;
  }

  return "Não foi possível concluir a operação. Tente novamente.";
}

// Obtém o ID do documento retornado pela API.
export function obterIdDocumento(dados: unknown): string | null {
  if (
    dados &&
    typeof dados === "object" &&
    "item" in dados &&
    dados.item &&
    typeof dados.item === "object" &&
    "id" in dados.item &&
    typeof dados.item.id === "string"
  ) {
    return dados.item.id;
  }

  return null;
}

async function requisitar(url: string, opcoes: RequestInit) {
  const resposta = await fetch(url, opcoes);
  const dados: unknown = await resposta.json().catch(() => ({}));
  return { resposta, dados };
}

export function salvarDocumento(id: string | null, dados: unknown) {
  return requisitar(id ? `/api/documentos/${id}` : "/api/documentos", {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
}

export function enviarPdf(id: string, arquivo: File) {
  const dados = new FormData();
  dados.append("arquivo", arquivo);
  return requisitar(`/api/documentos/${id}/arquivo`, { method: "POST", body: dados });
}

export function excluirPdf(id: string) {
  return requisitar(`/api/documentos/${id}/arquivo`, { method: "DELETE" });
}

export function excluirDocumento(id: string) {
  return requisitar(`/api/documentos/${id}`, { method: "DELETE" });
}
