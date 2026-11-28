import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { erroGeral } from "@/lib/api";

/** SQLite serializa escritas. Uma transação abortada por concorrência não deve ser tratada como sucesso. */
export async function transacaoDashboard<T>(operacao: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  try {
    return await prisma.$transaction(operacao);
  } catch (erro) {
    const codigo = typeof erro === "object" && erro !== null && "code" in erro ? erro.code : undefined;
    const mensagem = erro instanceof Error ? erro.message : "";
    if (codigo === "P2034" || codigo === "P2028" || codigo === "P1008" || codigo === "SQLITE_BUSY" || /SQLITE_BUSY|SQLITE_LOCKED|database is locked/i.test(mensagem)) {
      throw erroGeral(409, "Outra operação está em andamento. Tente novamente.");
    }
    throw erro;
  }
}
