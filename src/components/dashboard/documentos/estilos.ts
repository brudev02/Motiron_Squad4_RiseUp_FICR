import type { SituacaoDocumento } from "@/lib/dashboard/tipos";

export const campo =
  "mt-1 h-10 w-full rounded-lg border border-ui-borda-controle bg-ui-campo px-3 text-sm text-ui-texto outline-none transition placeholder:text-ui-secundario focus:border-destaque focus:ring-2 focus:ring-destaque/30";

export const botaoPrimario =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-ui-primario px-4 text-xs font-semibold text-ui-sobre-primario transition hover:bg-ui-primario-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque disabled:cursor-not-allowed disabled:opacity-60";

export const botaoSecundario =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-ui-borda-controle bg-ui-superficie px-4 text-xs font-semibold text-ui-texto transition hover:bg-ui-hover disabled:cursor-not-allowed disabled:opacity-60";

export const tons: Record<SituacaoDocumento, string> = {
  Vigente: "bg-ui-ok-fundo text-ui-ok",
  "A vencer": "bg-ui-aviso-fundo text-ui-aviso",
  Vencido: "bg-ui-perigo-fundo text-ui-perigo",
  "Sem validade": "bg-ui-hover text-ui-secundario-forte",
};
