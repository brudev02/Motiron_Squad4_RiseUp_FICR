"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icone } from "@/components/ui/Icones";
import { BOTAO_ICONE } from "../estilos";

type Props = {
  aberto: boolean;
  titulo: string;
  descricao?: string;
  onFechar: () => void;
  children: ReactNode;
  fechamentoBloqueado?: boolean;
};

// Modal baseado no elemento nativo <dialog>: o navegador cuida do foco
// preso dentro do modal, da tecla Esc e do fundo escurecido.
// O conteúdo só é montado enquanto está aberto, então os formulários
// começam sempre limpos.
export function Modal({ aberto, titulo, descricao, onFechar, children, fechamentoBloqueado = false }: Props) {
  const referencia = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = referencia.current;
    if (!dialogo) return;

    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={referencia}
      aria-labelledby={idTitulo}
      onCancel={(evento) => { if (fechamentoBloqueado) evento.preventDefault(); }}
      onClose={() => { if (aberto) onFechar(); }}
      onClick={(evento) => {
        // Clique no fundo escurecido (o próprio <dialog>) fecha o modal.
        if (evento.target === evento.currentTarget && !fechamentoBloqueado) onFechar();
      }}
      className="m-auto w-[calc(100%_-_2rem)] max-w-[34rem] max-h-[calc(100dvh_-_2rem)] overflow-y-auto rounded-2xl bg-ui-superficie p-0 text-ui-texto shadow-2xl backdrop:bg-ui-overlay"
    >
      {aberto && (
        <div className="p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id={idTitulo} className="text-lg font-semibold">
                {titulo}
              </h2>
              {descricao && <p className="mt-1 text-xs text-ui-secundario">{descricao}</p>}
            </div>
            <button
              type="button"
              onClick={onFechar}
              disabled={fechamentoBloqueado}
              aria-label="Fechar"
              className={BOTAO_ICONE}
            >
              <Icone nome="fechar" />
            </button>
          </div>

          {children}
        </div>
      )}
    </dialog>
  );
}
