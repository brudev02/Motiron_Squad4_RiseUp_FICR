import { Modal } from "../ui/Modal";
import type { FormEvent } from "react";
import type { DocumentoDTO } from "@/lib/dashboard/tipos";
import type { FormularioDocumento as DadosFormulario, UnidadeOpcao } from "./tipos";
import { campo, botaoPrimario, botaoSecundario } from "./estilos";

type Props = {
  modalAberto: boolean;
  documentoEditando: DocumentoDTO | null;
  fecharFormulario: () => void;
  salvando: boolean;
  removendoArquivo: boolean;
  salvar: (evento: FormEvent<HTMLFormElement>) => Promise<void>;
  formulario: DadosFormulario;
  errosCampos: Record<string, string>;
  atualizarCampo: <K extends keyof DadosFormulario>(chave: K, valor: DadosFormulario[K]) => void;
  unidadesDisponiveis: UnidadeOpcao[];
  arquivoAtualRemovido: boolean;
  removerArquivo: () => Promise<void>;
  selecionarArquivo: (arquivo: File | null) => void;
  arquivoSelecionado: File | null;
  erro: string;
};

export function FormularioDocumento({ modalAberto, documentoEditando, fecharFormulario, salvando, removendoArquivo, salvar, formulario, errosCampos, atualizarCampo, unidadesDisponiveis, arquivoAtualRemovido, removerArquivo, selecionarArquivo, arquivoSelecionado, erro }: Props) {
  return (
      <Modal aberto={modalAberto} titulo={documentoEditando ? "Editar documento" : "Novo documento"}
        descricao="Preencha os dados e, se desejar, anexe o arquivo PDF."
        onFechar={fecharFormulario} fechamentoBloqueado={salvando || removendoArquivo}>
            <form onSubmit={salvar} noValidate className="grid gap-4">
              <label className="text-xs font-medium text-ui-secundario">
                Nome do documento

                <input
                  required
                  minLength={2}
                  maxLength={150}
                  value={formulario.nome}
                  aria-invalid={Boolean(errosCampos.nome)}
                  aria-describedby={errosCampos.nome ? "erro-documento-nome" : undefined}
                  onChange={(evento) =>
                    atualizarCampo("nome", evento.target.value)
                  }
                  placeholder="Ex.: Alvará de funcionamento"
                  className={campo}
                />
                {errosCampos.nome && <span id="erro-documento-nome" role="alert" className="mt-1 block text-ui-perigo">{errosCampos.nome}</span>}
              </label>

              <label className="text-xs font-medium text-ui-secundario">
                Responsável

                <input
                  required
                  minLength={2}
                  value={formulario.responsavel}
                  aria-invalid={Boolean(errosCampos.responsavel)}
                  aria-describedby={errosCampos.responsavel ? "erro-documento-responsavel" : undefined}
                  onChange={(evento) =>
                    atualizarCampo("responsavel", evento.target.value)
                  }
                  placeholder="Nome do responsável"
                  className={campo}
                />
                {errosCampos.responsavel && <span id="erro-documento-responsavel" role="alert" className="mt-1 block text-ui-perigo">{errosCampos.responsavel}</span>}
              </label>

              <label className="text-xs font-medium text-ui-secundario">
                Unidade

                <select
                  value={formulario.unidadeId}
                  aria-invalid={Boolean(errosCampos.unidadeId)}
                  aria-describedby={errosCampos.unidadeId ? "erro-documento-unidadeId" : undefined}
                  onChange={(evento) =>
                    atualizarCampo("unidadeId", evento.target.value)
                  }
                  className={campo}
                >
                  <option value="">Sem unidade vinculada</option>

                  {unidadesDisponiveis.map((unidade) => (
                    <option key={unidade.id} value={unidade.id}>
                      {unidade.nome} ({unidade.situacao})
                    </option>
                  ))}
                </select>
                {errosCampos.unidadeId && <span id="erro-documento-unidadeId" role="alert" className="mt-1 block text-ui-perigo">{errosCampos.unidadeId}</span>}
              </label>

              <label className="text-xs font-medium text-ui-secundario">
                Data de vencimento

                <input
                  type="date"
                  required
                  value={formulario.vencimento}
                  aria-invalid={Boolean(errosCampos.vencimento)}
                  aria-describedby={errosCampos.vencimento ? "erro-documento-vencimento" : undefined}
                  onChange={(evento) =>
                    atualizarCampo("vencimento", evento.target.value)
                  }
                  className={campo}
                />
                {errosCampos.vencimento && <span id="erro-documento-vencimento" role="alert" className="mt-1 block text-ui-perigo">{errosCampos.vencimento}</span>}
              </label>

              <label className="flex items-center gap-2 text-xs text-ui-secundario">
                <input
                  type="checkbox"
                  checked={formulario.emAnalise}
                  onChange={(evento) =>
                    atualizarCampo("emAnalise", evento.target.checked)
                  }
                  className="h-4 w-4 accent-ui-primario"
                />
                Renovação protocolada (não altera o status de validade)
              </label>

              {/* Área de seleção e gerenciamento do PDF. */}
              <div className="rounded-xl border border-ui-borda bg-ui-caixa p-4">
                <h3 className="text-xs font-semibold text-ui-texto">
                  Arquivo PDF
                </h3>

                {documentoEditando?.arquivoNome &&
                  documentoEditando.arquivoChave &&
                  !arquivoAtualRemovido && (
                    <div className="mt-3 rounded-lg bg-ui-superficie p-3">
                      <p className="break-all text-xs text-ui-secundario">
                        PDF atual:{" "}
                        <strong>{documentoEditando.arquivoNome}</strong>
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs">
                        <a
                          href={`/api/documentos/${documentoEditando.id}/arquivo`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-ui-link underline"
                        >
                          Visualizar PDF
                        </a>

                        <a
                          href={`/api/documentos/${documentoEditando.id}/arquivo?download=1`}
                          className="font-medium text-ui-link underline"
                        >
                          Baixar PDF
                        </a>

                        <button
                          type="button"
                          onClick={removerArquivo}
                          disabled={removendoArquivo || salvando}
                          className="font-medium text-ui-perigo underline disabled:opacity-50"
                        >
                          {removendoArquivo ? "Removendo..." : "Remover PDF"}
                        </button>
                      </div>
                    </div>
                  )}

                <label className="mt-3 block text-xs font-medium text-ui-secundario">
                  {documentoEditando?.arquivoNome &&
                  documentoEditando.arquivoChave &&
                  !arquivoAtualRemovido
                    ? "Escolher outro PDF para substituir"
                    : "Selecionar PDF"}

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(evento) =>
                      selecionarArquivo(evento.target.files?.[0] ?? null)
                    }
                    className="mt-2 block w-full text-xs text-ui-secundario file:mr-3 file:rounded-lg file:border-0 file:bg-ui-primario file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ui-sobre-primario hover:file:bg-ui-primario-hover"
                  />
                </label>

                {arquivoSelecionado && (
                  <p className="mt-2 break-all text-xs text-ui-ok">
                    PDF selecionado: {arquivoSelecionado.name}
                  </p>
                )}

                <p className="mt-2 text-[11px] text-ui-secundario">
                  Formato permitido: PDF. Tamanho máximo: 10 MB.
                </p>
              </div>

              {erro && (
                <p
                  role="alert"
                  className="rounded-lg bg-ui-perigo-fundo px-3 py-2 text-xs text-ui-perigo"
                >
                  {erro}
                </p>
              )}

              <div className="mt-2 flex flex-col-reverse justify-end gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={fecharFormulario}
                  disabled={salvando || removendoArquivo}
                  className={botaoSecundario}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={salvando || removendoArquivo}
                  className={botaoPrimario}
                >
                  {salvando
                    ? "Salvando..."
                    : documentoEditando
                      ? "Salvar alterações"
                      : "Cadastrar documento"}
                </button>
              </div>
            </form>
      </Modal>
  );
}
