import { Modal } from "../ui/Modal";
import type { DocumentoDTO } from "@/lib/dashboard/tipos";
import { botaoSecundario } from "./estilos";

type Props = {
  documentoExcluindo: DocumentoDTO | null;
  fecharExclusao: () => void;
  excluindo: boolean;
  erro: string;
  confirmarExclusao: () => Promise<void>;
};

export function ExcluirDocumento({ documentoExcluindo, fecharExclusao, excluindo, erro, confirmarExclusao }: Props) {
  return (
      <Modal aberto={documentoExcluindo !== null} titulo="Excluir documento?"
        onFechar={fecharExclusao} fechamentoBloqueado={excluindo}>
            <p className="mt-2 text-sm text-ui-secundario">
              Tem certeza que deseja excluir{" "}
              <strong>{documentoExcluindo?.nome}</strong>? Essa ação não pode
              ser desfeita.
            </p>

            {erro && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-ui-perigo-fundo px-3 py-2 text-xs text-ui-perigo"
              >
                {erro}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={fecharExclusao}
                disabled={excluindo}
                className={botaoSecundario}
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarExclusao}
                disabled={excluindo}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-ui-perigo px-4 text-xs font-semibold text-ui-sobre-perigo hover:brightness-110 disabled:opacity-60"
              >
                {excluindo ? "Excluindo..." : "Excluir"}
              </button>
            </div>
      </Modal>
  );
}
