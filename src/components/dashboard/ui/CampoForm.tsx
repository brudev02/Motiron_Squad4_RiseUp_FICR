import { cloneElement, isValidElement, useId, type ReactNode } from "react";

type Props = {
  rotulo: string;
  erro?: string;
  /** Texto de ajuda abaixo do campo. */
  dica?: string;
  className?: string;
  children: ReactNode;
};

// Rótulo + controle + mensagem de erro dos formulários em modal.
// O controle (input/select) vem como filho e usa a classe CONTROLE.
export function CampoForm({ rotulo, erro, dica, className = "", children }: Props) {
  const id = useId();
  const descricao = erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;
  const controle = isValidElement<{ "aria-invalid"?: boolean; "aria-describedby"?: string }>(children)
    ? cloneElement(children, { "aria-invalid": erro ? true : undefined, "aria-describedby": [children.props["aria-describedby"], descricao].filter(Boolean).join(" ") || undefined })
    : children;
  return (
    <label className={`flex flex-col gap-1.5 text-xs font-medium text-ui-secundario ${className}`}>
      {rotulo}
      {controle}
      {dica && !erro && <span id={`${id}-dica`} className="text-[11px] font-normal text-ui-secundario">{dica}</span>}
      {erro && (
        <span id={`${id}-erro`} role="alert" className="text-[11px] font-medium text-ui-perigo">
          {erro}
        </span>
      )}
    </label>
  );
}
