import type { ReactNode } from "react";
import type {
  Prioridade,
  SituacaoDocumento,
  SituacaoUnidade,
  StatusTarefa,
} from "@/lib/dashboard/tipos";

export type TomStatus = "ok" | "aviso" | "perigo" | "neutro" | "info" | "inativa" | "pendente";

const classes: Record<TomStatus, string> = {
  ok: "bg-ui-ok-fundo text-ui-ok",
  aviso: "bg-ui-aviso-fundo text-ui-aviso",
  perigo: "bg-ui-perigo-fundo text-ui-perigo",
  neutro: "bg-ui-hover text-ui-secundario",
  info: "bg-ui-info-fundo text-ui-info",
  inativa: "bg-ui-inativa-fundo text-ui-inativa",
  pendente: "bg-ui-pendente-fundo text-ui-pendente",
};

export const tomDocumento: Record<SituacaoDocumento, TomStatus> = {
  Vigente: "ok",
  "A vencer": "aviso",
  Vencido: "perigo",
  "Sem validade": "neutro",
};

export const tomUnidade: Record<SituacaoUnidade, TomStatus> = {
  Ativa: "ok",
  Inativa: "inativa",
};

export const tomStatusTarefa: Record<StatusTarefa, TomStatus> = {
  Pendente: "pendente",
  "Em andamento": "info",
  Concluída: "ok",
};

export const tomPrioridade: Record<Prioridade, TomStatus> = {
  Baixa: "neutro",
  Média: "aviso",
  Alta: "perigo",
};

type Props = {
  tom: TomStatus;
  children: ReactNode;
  className?: string;
};

// Selo de status. Sem estado nem eventos: também é usado na landing page.
export function BadgeStatus({ tom, children, className = "" }: Props) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${classes[tom]} ${className}`}
    >
      {children}
    </span>
  );
}
