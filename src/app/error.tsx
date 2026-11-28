"use client";

import Link from "next/link";

// Também cobre falhas do layout do dashboard (sessão/consulta de alertas).
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-escuro p-6 text-white">
      <section className="w-full max-w-lg rounded-xl bg-painel p-6">
        <h1 role="alert" className="text-xl font-semibold">Não foi possível carregar a página.</h1>
        <p className="mt-2 text-sm">Tente novamente ou volte à página inicial.</p>
        <div className="mt-5 flex flex-wrap gap-4">
          <button type="button" onClick={reset} className="rounded-lg bg-campo px-4 py-2 text-sm font-semibold text-escuro">Tentar novamente</button>
          <Link className="self-center text-sm underline" href="/">Página inicial</Link>
        </div>
      </section>
    </main>
  );
}
