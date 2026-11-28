"use client";

import Link from "next/link";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CARTAO } from "@/components/dashboard/estilos";

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className={`${CARTAO} p-6 text-ui-texto`}>
      <h2 role="alert" className="text-lg font-semibold text-ui-perigo">Não foi possível carregar esta seção.</h2>
      <p className="mt-2 text-sm">Tente novamente. Se estava salvando um registro, confira os dados antes de repetir a operação.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className={BOTAO_PRIMARIO}>Tentar novamente</button>
        <Link href="/dashboard" className={BOTAO_SECUNDARIO}>Visão geral</Link>
      </div>
    </section>
  );
}
