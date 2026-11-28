/** Paginação de listas já filtradas, sem alterar a coleção original. */
export function paginar<T>(itens: readonly T[], pagina: number, porPagina = 8) {
  const totalPaginas = Math.max(1, Math.ceil(itens.length / porPagina));
  const paginaAtual = Math.max(1, Math.min(pagina, totalPaginas));
  const inicio = (paginaAtual - 1) * porPagina;
  return { totalPaginas, paginaAtual, inicio, fim: Math.min(inicio + porPagina, itens.length), itens: itens.slice(inicio, inicio + porPagina) };
}
