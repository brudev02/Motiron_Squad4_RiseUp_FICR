import { Icone } from "@/components/ui/Icones";
import type { SituacaoDocumento } from "@/lib/dashboard/tipos";

function CartaoResumo({
  titulo,
  valor,
  legenda,
  icone,
  tom = "normal",
}: {
  titulo: string;
  valor: number;
  legenda: string;
  icone: "documento" | "checkCirculo" | "relogio" | "alerta";
  tom?: "normal" | "ok" | "aviso" | "perigo";
}) {
  const fundos = {
    normal: "bg-ui-destaque-suave text-ui-link",
    ok: "bg-ui-ok-fundo text-ui-ok",
    aviso: "bg-ui-aviso-fundo text-ui-aviso",
    perigo: "bg-ui-perigo-fundo text-ui-perigo",
  };

  return (
    <article className="rounded-2xl border border-ui-borda bg-ui-superficie p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 text-xs text-ui-secundario">
        <span>{titulo}</span>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${fundos[tom]}`}
        >
          <Icone nome={icone} className="h-[18px] w-[18px]" />
        </span>
      </div>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-ui-texto">
        {valor}
      </p>

      <p className="mt-1 text-[11px] text-ui-secundario">{legenda}</p>
    </article>
  );
}

export function ResumoDocumentos({ total, contar }: { total: number; contar: (situacao: SituacaoDocumento) => number }) {
  return (
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Resumo dos documentos"
      >
        <CartaoResumo
          titulo="Documentos"
          valor={total}
          legenda={`${contar("Sem validade")} sem validade · regularizar`}
          icone="documento"
        />

        <CartaoResumo
          titulo="Vigentes"
          valor={contar("Vigente")}
          legenda="Dentro da validade"
          icone="checkCirculo"
          tom="ok"
        />

        <CartaoResumo
          titulo="A vencer"
          valor={contar("A vencer")}
          legenda="Acompanhar renovação"
          icone="relogio"
          tom="aviso"
        />

        <CartaoResumo
          titulo="Vencidos"
          valor={contar("Vencido")}
          legenda="Precisam de atenção"
          icone="alerta"
          tom="perigo"
        />
      </section>
  );
}
