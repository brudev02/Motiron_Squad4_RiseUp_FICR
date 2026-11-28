// Classes reutilizadas pelo dashboard. Usam apenas os tokens do design system
// (globals.css): tokens ui-* com valores claros e escuros, além do destaque
// da identidade visual.

export const CARTAO = "rounded-2xl border border-ui-borda bg-ui-superficie shadow-sm";

const BOTAO_BASE =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque disabled:cursor-not-allowed disabled:opacity-60";

export const BOTAO_PRIMARIO = `${BOTAO_BASE} bg-ui-primario text-ui-sobre-primario hover:bg-ui-primario-hover`;
export const BOTAO_SECUNDARIO = `${BOTAO_BASE} border border-ui-borda-controle bg-ui-superficie text-ui-texto hover:bg-ui-hover`;
export const BOTAO_PERIGO = `${BOTAO_BASE} bg-ui-perigo text-ui-sobre-perigo hover:brightness-110`;

export const BOTAO_ICONE =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-ui-secundario transition hover:bg-ui-hover hover:text-ui-texto focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-destaque disabled:opacity-50";

export const CONTROLE =
  "h-10 w-full rounded-lg border border-ui-borda-controle bg-ui-campo px-3 text-sm text-ui-texto outline-none transition placeholder:text-ui-secundario focus:border-destaque focus:ring-2 focus:ring-destaque/30";

export const TH =
  "whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-ui-secundario";
export const TD = "px-3 py-3.5 align-middle";
