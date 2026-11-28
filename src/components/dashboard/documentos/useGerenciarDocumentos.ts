"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { documentoSchema, errosPorCampo } from "@/lib/validacao/dashboard";
import { errosDeCampo } from "@/lib/http";
import type { DocumentoDTO } from "@/lib/dashboard/tipos";
import type { FormularioDocumento, UnidadeOpcao } from "./tipos";
import { validarPdfSelecionado } from "./validarPdf";
import { mensagemErro, obterIdDocumento, salvarDocumento, enviarPdf, excluirPdf, excluirDocumento } from "./apiDocumentos";

const FORMULARIO_VAZIO: FormularioDocumento = {
  nome: "",
  responsavel: "",
  unidadeId: "",
  vencimento: "",
  emAnalise: false,
};


export function useGerenciarDocumentos(unidades: UnidadeOpcao[], abrirNovo: boolean) {
  const router = useRouter();
  const [modalAberto, setModalAberto] = useState(abrirNovo);
  const [documentoEditando, setDocumentoEditando] =
    useState<DocumentoDTO | null>(null);
  const [documentoExcluindo, setDocumentoExcluindo] =
    useState<DocumentoDTO | null>(null);
  const [formulario, setFormulario] =
    useState<FormularioDocumento>(FORMULARIO_VAZIO);

  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [removendoArquivo, setRemovendoArquivo] = useState(false);

  const [erro, setErro] = useState("");
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState("");

  // Guarda o PDF selecionado no formulário.
  const [arquivoSelecionado, setArquivoSelecionado] = useState<File | null>(
    null
  );

  // Guarda o ID caso o cadastro seja salvo, mas o envio do PDF falhe.
  const [documentoIdSalvo, setDocumentoIdSalvo] = useState<string | null>(
    null
  );

  // Controla a exibição do PDF atual depois de removê-lo.
  const [arquivoAtualRemovido, setArquivoAtualRemovido] = useState(false);

  // Abre o formulário quando a página recebe o parâmetro novo=1.
  const [atalhoAnterior, setAtalhoAnterior] = useState(abrirNovo);
  if (atalhoAnterior !== abrirNovo) {
    setAtalhoAnterior(abrirNovo);
    if (abrirNovo) abrirCadastro();
  }

  function fecharFormulario() {
    setModalAberto(false);
    if (abrirNovo) router.replace("/dashboard/documentos-nova");
  }

  const unidadesDisponiveis = unidades.filter((unidade) => unidade.situacao === "Ativa");

  // Limpa os dados temporários ao abrir um novo cadastro.
  function abrirCadastro() {
    setDocumentoEditando(null);
    setFormulario(FORMULARIO_VAZIO);
    setArquivoSelecionado(null);
    setDocumentoIdSalvo(null);
    setArquivoAtualRemovido(false);
    setErro("");
    setErrosCampos({});
    setAviso("");
    setModalAberto(true);
  }

  // Preenche o formulário com os dados do documento escolhido.
  function abrirEdicao(documento: DocumentoDTO) {
    setDocumentoEditando(documento);

    setFormulario({
      nome: documento.nome,
      responsavel: documento.responsavel,
      unidadeId: documento.unidadeId ?? "",
      vencimento: documento.vencimento ?? "",
      emAnalise: documento.emAnalise,
    });

    setArquivoSelecionado(null);
    setDocumentoIdSalvo(null);
    setArquivoAtualRemovido(false);
    setErro("");
    setErrosCampos({});
    setAviso("");
    setModalAberto(true);
  }

  // Atualiza um campo específico do formulário.
  function atualizarCampo<K extends keyof FormularioDocumento>(
    chave: K,
    valor: FormularioDocumento[K]
  ) {
    setFormulario((atual) => ({ ...atual, [chave]: valor }));
    setErrosCampos((atual) => ({ ...atual, [chave]: "" }));
  }

  // Confere o formato e o tamanho antes de aceitar o arquivo.
  function selecionarArquivo(arquivo: File | null) {
    setErro("");

    if (!arquivo) {
      setArquivoSelecionado(null);
      return;
    }

    const mensagem = validarPdfSelecionado(arquivo);
    if (mensagem) {
      setErro(mensagem);
      setArquivoSelecionado(null);
      return;
    }

    setArquivoSelecionado(arquivo);
  }

  // Envia o PDF para a rota específica do documento.
  async function enviarArquivo(documentoId: string, arquivo: File) {
    const { resposta, dados: retorno } = await enviarPdf(documentoId, arquivo);
    if (resposta.status === 401) router.replace("/login");

    if (!resposta.ok) {
      throw new Error(mensagemErro(retorno));
    }
  }

  // Salva os dados do documento e, depois, envia o PDF selecionado.
  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (salvando || removendoArquivo) return;
    setErro("");
    setErrosCampos({});
    setAviso("");

    const validacao = documentoSchema.safeParse(formulario);
    if (!validacao.success) {
      setErrosCampos(Object.fromEntries(Object.entries(errosPorCampo(validacao.error.issues)).map(([chave, mensagens]) => [chave, mensagens[0]])));
      return;
    }
    if (unidades.some(u => u.id === formulario.unidadeId && u.situacao === "Inativa")) {
      setErrosCampos({ unidadeId: "Unidades inativas não podem receber novos documentos." });
      return;
    }
    setSalvando(true);

    try {
      let idDocumento = documentoEditando?.id ?? documentoIdSalvo;

      const { resposta, dados } = await salvarDocumento(idDocumento, validacao.data);
      if (resposta.status === 401) { router.replace("/login"); return; }

      if (!resposta.ok) {
        const campos = errosDeCampo(dados && typeof dados === "object" ? dados as Record<string, unknown> : null);
        setErrosCampos(campos);
        if (Object.keys(campos).length === 0 || campos.geral) setErro(mensagemErro(dados));
        return;
      }

      if (!idDocumento) {
        idDocumento = obterIdDocumento(dados);

        if (!idDocumento) {
          setErro(
            "O documento foi salvo, mas não foi possível identificar seu cadastro para anexar o PDF."
          );
          return;
        }

        setDocumentoIdSalvo(idDocumento);
      }

      // O cadastro já foi persistido, mesmo se o envio do PDF falhar.
      router.refresh();
      if (arquivoSelecionado) {
        try {
          await enviarArquivo(idDocumento, arquivoSelecionado);
        } catch (erroUpload) {
          setErro(
            erroUpload instanceof Error
              ? `Os dados foram salvos, mas o PDF não foi enviado: ${erroUpload.message}`
              : "Os dados foram salvos, mas ocorreu um erro ao enviar o PDF. Tente novamente."
          );
          return;
        }
      }

      fecharFormulario();
      setDocumentoIdSalvo(null);
      setArquivoSelecionado(null);

      setAviso(
        documentoEditando
          ? "Documento atualizado com sucesso."
          : "Documento cadastrado com sucesso."
      );

      router.refresh();
    } catch {
      setErro(
        "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
      );
    } finally {
      setSalvando(false);
    }
  }

  // Remove o PDF associado sem excluir o cadastro do documento.
  async function removerArquivo() {
    if (!documentoEditando?.id || removendoArquivo || salvando) return;

    setRemovendoArquivo(true);
    setErro("");

    try {
      const { resposta, dados } = await excluirPdf(documentoEditando.id);
      if (resposta.status === 401) { router.replace("/login"); return; }

      if (!resposta.ok) {
        setErro(mensagemErro(dados));
        return;
      }

      setArquivoAtualRemovido(true);
      setArquivoSelecionado(null);
      setAviso("PDF removido com sucesso.");

      router.refresh();
    } catch {
      setErro("Não foi possível remover o PDF. Tente novamente.");
    } finally {
      setRemovendoArquivo(false);
    }
  }

  // Exclui o cadastro do documento.
  async function confirmarExclusao() {
    if (!documentoExcluindo || excluindo) return;

    setExcluindo(true);
    setErro("");

    try {
      const { resposta, dados } = await excluirDocumento(documentoExcluindo.id);
      if (resposta.status === 401) { router.replace("/login"); return; }

      if (!resposta.ok) {
        setErro(mensagemErro(dados));
        return;
      }

      setDocumentoExcluindo(null);
      setAviso("Documento excluído com sucesso.");

      router.refresh();
    } catch {
      setErro("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setExcluindo(false);
    }
  }

  function solicitarExclusao(documento: DocumentoDTO) {
    setErro("");
    setDocumentoExcluindo(documento);
  }

  function fecharExclusao() {
    setDocumentoExcluindo(null);
  }

  return {
    modalAberto, documentoEditando, documentoExcluindo, formulario,
    salvando, excluindo, removendoArquivo, erro, errosCampos, aviso,
    arquivoSelecionado, arquivoAtualRemovido, unidadesDisponiveis,
    fecharFormulario, abrirCadastro, abrirEdicao, atualizarCampo,
    selecionarArquivo, salvar, removerArquivo, confirmarExclusao,
    solicitarExclusao, fecharExclusao,
  };
}
