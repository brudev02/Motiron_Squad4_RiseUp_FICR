import { transacaoDashboard } from "./transacao";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { erroGeral } from "@/lib/api";
import type { UnidadeEntrada } from "@/lib/validacao/dashboard";
import { registrarAtividade } from "./atividades";
import type { UnidadeDTO } from "./tipos";

// Todas as consultas filtram por usuarioId: uma conta nunca acessa
// unidades de outra.

type LinhaUnidade = {
  id: string;
  nome: string;
  responsavel: string;
  cidade: string;
  situacao: string;
  demo: boolean;
  _count: { documentos: number };
};

const contarDocumentos = { _count: { select: { documentos: true } } } as const;

function paraDTO(linha: LinhaUnidade): UnidadeDTO {
  return {
    id: linha.id,
    nome: linha.nome,
    responsavel: linha.responsavel,
    cidade: linha.cidade,
    situacao: linha.situacao === "Inativa" ? "Inativa" : "Ativa",
    qtdDocumentos: linha._count.documentos,
    demo: linha.demo,
  };
}

export const listarUnidades = cache(
  async (usuarioId: string): Promise<UnidadeDTO[]> => {
    const linhas = await prisma.unidade.findMany({
      where: { usuarioId },
      orderBy: { nome: "asc" },
      include: contarDocumentos,
    });

    return linhas.map(paraDTO);
  }
);

export async function criarUnidade(
  usuarioId: string,
  dados: UnidadeEntrada
): Promise<UnidadeDTO> {
  return transacaoDashboard(async (tx) => {
    const linha = await tx.unidade.create({
      data: { ...dados, usuarioId },
      include: contarDocumentos,
    });

    await registrarAtividade(usuarioId, "unidade", `Unidade “${linha.nome}” cadastrada`, tx);
    return paraDTO(linha);
  });
}

export async function atualizarUnidade(
  usuarioId: string,
  id: string,
  dados: UnidadeEntrada
): Promise<UnidadeDTO> {
  return transacaoDashboard(async (tx) => {
    const existente = await tx.unidade.findFirst({
      where: { id, usuarioId },
      select: { id: true },
    });
    if (!existente) throw erroGeral(404, "Unidade não encontrada.");

    const linha = await tx.unidade.update({
      where: { id },
      data: dados,
      include: contarDocumentos,
    });

    await registrarAtividade(usuarioId, "unidade", `Unidade “${linha.nome}” atualizada`, tx);
    return paraDTO(linha);
  });
}

export async function removerUnidade(usuarioId: string, id: string): Promise<void> {
  return transacaoDashboard(async (tx) => {
    const existente = await tx.unidade.findFirst({
      where: { id, usuarioId },
      select: { nome: true, situacao: true, _count: { select: { documentos: true, tarefas: true } } },
    });
    if (!existente) throw erroGeral(404, "Unidade não encontrada.");

    if (existente.situacao === "Inativa" && (existente._count.documentos || existente._count.tarefas)) {
      throw erroGeral(409, "Reative a unidade antes de excluir registros vinculados.");
    }

    if (existente._count.tarefas) throw erroGeral(409, "Transfira ou exclua as tarefas vinculadas antes de excluir a unidade.");
    // Documentos podem permanecer sem unidade (onDelete: SetNull).
    await tx.unidade.delete({ where: { id } });
    await registrarAtividade(usuarioId, "unidade", `Unidade “${existente.nome}” excluída`, tx);
  });
}
/** Busca uma unidade da conta; devolve null se não existir ou for de outra conta. */
export const buscarUnidade = cache(
  async (usuarioId: string, id: string): Promise<UnidadeDTO | null> => {
    const linha = await prisma.unidade.findFirst({
      where: { id, usuarioId },
      include: contarDocumentos,
    });

    return linha ? paraDTO(linha) : null;
  }
);