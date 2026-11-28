// Preferência visual local; nenhuma informação de sessão ou de conta é armazenada.
export type Tema = "light" | "dark";
export const CHAVE_TEMA = "adgestion:tema";
const EVENTO_TEMA = "adgestion:tema-alterado";

export function normalizarTema(valor: unknown): Tema {
  return valor === "dark" ? "dark" : "light";
}

// Executado no head antes de renderizar o conteúdo; somente uma chave constante.
export const INICIALIZAR_TEMA = `(()=>{try{document.documentElement.dataset.theme=localStorage.getItem(${JSON.stringify(CHAVE_TEMA)})==="dark"?"dark":"light";}catch{document.documentElement.dataset.theme="light";}})();`;

export function temaAtual(): Tema {
  return typeof document === "undefined" ? "light" : normalizarTema(document.documentElement.dataset.theme);
}

export function temaServidor(): Tema {
  return "light";
}

export function definirTema(tema: Tema): void {
  document.documentElement.dataset.theme = normalizarTema(tema);
  try { window.localStorage.setItem(CHAVE_TEMA, tema); } catch { /* armazenamento indisponível: o tema vale nesta página */ }
  window.dispatchEvent(new Event(EVENTO_TEMA));
}

export function observarTema(notificar: () => void): () => void {
  function sincronizar(evento: StorageEvent) {
    if (evento.key !== CHAVE_TEMA && evento.key !== null) return;
    // Ignora mudanças de sessionStorage; um evento de limpeza do localStorage volta ao claro.
    try { if (evento.storageArea !== window.localStorage) return; } catch { return; }
    document.documentElement.dataset.theme = normalizarTema(evento.newValue);
    notificar();
  }
  window.addEventListener(EVENTO_TEMA, notificar);
  window.addEventListener("storage", sincronizar);
  return () => {
    window.removeEventListener(EVENTO_TEMA, notificar);
    window.removeEventListener("storage", sincronizar);
  };
}
