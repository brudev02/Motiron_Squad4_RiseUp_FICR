import { diasEntre, dataValida } from "./datas";
import {
  JANELA_VENCIMENTO_DIAS,
  type SituacaoDocumento,
  type StatusTarefa,
} from "./tipos";

/**
 * Situação de um documento.
 * - Sem validade informada ou inválida: registro a regularizar.
 * - Com validade: vencido (data passada), a vencer (até 15 dias) ou vigente.
 */
export function situacaoDocumento(
  vencimento: string | null,
  hoje: string
): SituacaoDocumento {
  if (!vencimento || !dataValida(vencimento)) return "Sem validade";

  const dias = diasEntre(hoje, vencimento);

  if (dias < 0) return "Vencido";
  if (dias <= JANELA_VENCIMENTO_DIAS) return "A vencer";
  return "Vigente";
}

/** Tarefa atrasada: não concluída e com prazo anterior a hoje. */
export function tarefaAtrasada(
  status: StatusTarefa,
  prazo: string | null,
  hoje: string
): boolean {
  return status !== "Concluída" && prazo !== null && prazo < hoje;
}
