export default function DashboardLoading() {
  return (
    <section role="status" aria-live="polite" aria-busy="true" className="space-y-5 text-ui-texto">
      <h2 className="text-lg font-semibold">Carregando informações…</h2>
      <p className="text-sm">Aguarde enquanto buscamos os dados da sua conta.</p>
      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 motion-safe:animate-pulse">
        {[0, 1, 2, 3].map((n) => <div key={n} className="h-28 rounded-2xl border border-ui-borda bg-ui-superficie" />)}
      </div>
      <div aria-hidden="true" className="h-52 rounded-2xl border border-ui-borda bg-ui-superficie motion-safe:animate-pulse" />
    </section>
  );
}
