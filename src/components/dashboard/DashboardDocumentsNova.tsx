"use client";

import { Icone } from "@/components/ui/Icones";
import type { PropsDocumentos } from "./documentos/tipos";
import { botaoPrimario } from "./documentos/estilos";
import { useListagemDocumentos } from "./documentos/useListagemDocumentos";
import { useGerenciarDocumentos } from "./documentos/useGerenciarDocumentos";
import { ResumoDocumentos } from "./documentos/ResumoDocumentos";
import { TabelaDocumentos } from "./documentos/TabelaDocumentos";
import { FormularioDocumento } from "./documentos/FormularioDocumento";
import { ExcluirDocumento } from "./documentos/ExcluirDocumento";

export function DashboardDocumentsNova({ documentos: dadosDocumentos, unidades, abrirNovo, hoje }: PropsDocumentos) {
  const listagem = useListagemDocumentos(dadosDocumentos, hoje);
  const gestao = useGerenciarDocumentos(unidades, abrirNovo);
  const { abrirCadastro, aviso, erro, modalAberto } = gestao;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-ui-link">
            <Icone nome="documento" /> Gestão documental

            <span className="rounded-full bg-ui-destaque-suave px-2 py-1 text-[10px]">
              Nova versão
            </span>
          </div>

          <h1 className="text-2xl font-semibold text-ui-texto">Documentos</h1>

          <p className="mt-1 text-xs text-ui-secundario">
            Organize licenças, contratos e acompanhe as datas de vencimento.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirCadastro}
          className={botaoPrimario}
        >
          <Icone nome="mais" /> Novo documento
        </button>
      </header>

      {aviso && (
        <div
          role="status"
          className="rounded-xl border border-ui-ok/20 bg-ui-ok-fundo px-4 py-3 text-xs text-ui-ok"
        >
          {aviso}
        </div>
      )}

      {erro && !modalAberto && (
        <div
          role="alert"
          className="rounded-xl border border-ui-perigo/20 bg-ui-perigo-fundo px-4 py-3 text-xs text-ui-perigo"
        >
          {erro}
        </div>
      )}

      <ResumoDocumentos total={listagem.documentos.length} contar={listagem.contar} />
      <TabelaDocumentos
        total={listagem.documentos.length}
        totalVisiveis={listagem.documentosVisiveis.length}
        termo={listagem.termo}
        setTermo={listagem.setTermo}
        filtro={listagem.filtro}
        setFiltro={listagem.setFiltro}
        paginacao={listagem.paginacao}
        abrirCadastro={gestao.abrirCadastro}
        abrirEdicao={gestao.abrirEdicao}
        solicitarExclusao={gestao.solicitarExclusao}
      />
      <FormularioDocumento
        modalAberto={gestao.modalAberto}
        documentoEditando={gestao.documentoEditando}
        fecharFormulario={gestao.fecharFormulario}
        salvando={gestao.salvando}
        removendoArquivo={gestao.removendoArquivo}
        salvar={gestao.salvar}
        formulario={gestao.formulario}
        errosCampos={gestao.errosCampos}
        atualizarCampo={gestao.atualizarCampo}
        unidadesDisponiveis={gestao.unidadesDisponiveis}
        arquivoAtualRemovido={gestao.arquivoAtualRemovido}
        removerArquivo={gestao.removerArquivo}
        selecionarArquivo={gestao.selecionarArquivo}
        arquivoSelecionado={gestao.arquivoSelecionado}
        erro={gestao.erro}
      />
      <ExcluirDocumento
        documentoExcluindo={gestao.documentoExcluindo}
        fecharExclusao={gestao.fecharExclusao}
        excluindo={gestao.excluindo}
        erro={gestao.erro}
        confirmarExclusao={gestao.confirmarExclusao}
      />
    </div>
  );
}
