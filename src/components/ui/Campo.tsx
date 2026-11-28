"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Icone, type NomeIcone } from "./Icones";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  /** Texto acima do campo (usado nos formulários de cadastro e senha). */
  rotulo?: string;
  icone?: NomeIcone;
  divisor?: boolean;
  /** Campo de senha, com botão de mostrar/ocultar. */
  senha?: boolean;
  olho?: boolean;
  erro?: string;
};

// Campo de formulário das telas de acesso (login, cadastro, redefinição).
export function Campo({
  rotulo,
  icone,
  divisor = false,
  senha = false,
  olho = true,
  className = "",
  id,
  erro,
  ...resto
}: Props) {
  const [visivel, setVisivel] = useState(false);
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idErro = `${idCampo}-erro`;
  const descricao = [resto["aria-describedby"], erro ? idErro : undefined].filter(Boolean).join(" ") || undefined;

  const tipo = senha
    ? visivel
      ? "text"
      : "password"
    : (resto.type ?? "text");

  // O rótulo e o botão de senha não devem ser controles aninhados.

  const controle = (
    <div
      className={`flex h-10 items-center overflow-hidden rounded-xl bg-campo text-escuro shadow-[0_4px_6px_rgba(0,0,0,0.35)] focus-within:ring-2 focus-within:ring-white ${className}`}
    >
      {icone && (
        <span
          className={`flex h-full w-12 shrink-0 items-center justify-center text-escuro/70 ${divisor ? "border-r border-escuro/20" : ""}`}
        >
          <Icone nome={icone} />
        </span>
      )}

      <input
        {...resto}
        id={idCampo}
        type={tipo}
        aria-invalid={erro ? true : resto["aria-invalid"]}
        aria-describedby={descricao}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-xs outline-none placeholder:text-escuro/70"
      />

      {senha && olho && (
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
          className="px-3 text-escuro/70 hover:text-escuro"
        >
          <Icone nome={visivel ? "olhoFechado" : "olho"} />
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-2">
      {rotulo && <label htmlFor={idCampo} className="text-xs text-white">{rotulo}</label>}
      {controle}
      {erro && <span id={idErro} role="alert" className="text-xs text-red-200">{erro}</span>}
    </div>
  );
}
