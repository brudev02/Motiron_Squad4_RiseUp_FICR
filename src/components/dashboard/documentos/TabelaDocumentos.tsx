import { Icone } from "@/components/ui/Icones";
import { formatarData } from "@/lib/dashboard/datas";
import { SITUACOES_DOCUMENTO, type DocumentoDTO, type SituacaoDocumento } from "@/lib/dashboard/tipos";
import { Paginacao } from "../ui/Paginacao";
import type { usePaginacao } from "../ui/Paginacao";
import { campo, botaoPrimario, tons } from "./estilos";

type Props = {
  termo: string;
  setTermo: (termo: string) => void;
  filtro: "" | SituacaoDocumento;
  setFiltro: (filtro: "" | SituacaoDocumento) => void;
  paginacao: ReturnType<typeof usePaginacao<DocumentoDTO>>;
  total: number;
  totalVisiveis: number;
  abrirCadastro: () => void;
  abrirEdicao: (documento: DocumentoDTO) => void;
  solicitarExclusao: (documento: DocumentoDTO) => void;
};

export function TabelaDocumentos({ termo, setTermo, filtro, setFiltro, paginacao, total, totalVisiveis, abrirCadastro, abrirEdicao, solicitarExclusao }: Props) {
  return (
      <section className="rounded-2xl border border-ui-borda bg-ui-superficie p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Pesquisar documentos</span>

            <Icone
              nome="busca"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ui-secundario"
            />

            <input
              type="search"
              value={termo}
              onChange={(evento) => setTermo(evento.target.value)}
              placeholder="Buscar por documento, unidade ou responsável..."
              className={`${campo} mt-0 pl-9`}
            />
          </label>

          <label className="text-xs font-medium text-ui-secundario md:w-56">
            <span className="sr-only">Filtrar por situação</span>

            <select
              value={filtro}
              onChange={(evento) =>
                setFiltro(evento.target.value as "" | SituacaoDocumento)
              }
              className={`${campo} mt-0`}
            >
              <option value="">Todas as situações</option>

              {SITUACOES_DOCUMENTO.map((situacao) => (
                <option key={situacao} value={situacao}>
                  {situacao}
                </option>
              ))}
            </select>
          </label>
        </div>

        {total === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-ui-destaque-suave text-ui-link">
              <Icone nome="documento" className="h-6 w-6" />
            </span>

            <h2 className="text-sm font-semibold text-ui-texto">
              Nenhum documento cadastrado
            </h2>

            <p className="mt-1 max-w-sm text-xs text-ui-secundario">
              Cadastre o primeiro documento para começar a acompanhar as
              informações.
            </p>

            <button
              type="button"
              onClick={abrirCadastro}
              className={`${botaoPrimario} mt-4`}
            >
              <Icone nome="mais" /> Cadastrar documento
            </button>
          </div>
        ) : totalVisiveis === 0 ? (
          <div className="px-6 py-12 text-center">
            <h2 className="text-sm font-semibold text-ui-texto">
              Nenhum resultado encontrado
            </h2>

            <p className="mt-1 text-xs text-ui-secundario">
              Altere a pesquisa ou o filtro para ver outros documentos.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabela de documentos">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead>
                <tr className="border-b border-ui-borda">
                  {[
                    "Documento",
                    "Unidade",
                    "Responsável",
                    "Vencimento",
                    "Situação",
                    "Arquivo PDF",
                    "Ações",
                  ].map((titulo) => (
                    <th
                      key={titulo}
                      className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wide text-ui-secundario"
                    >
                      {titulo}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-ui-divisor">
                {paginacao.itens.map((documento) => (
                  <tr
                    key={documento.id}
                    className="transition hover:bg-ui-hover-linha"
                  >
                    <td className="px-3 py-4 font-semibold text-ui-texto">
                      {documento.nome}

                      {documento.demo && (
                        <span className="ml-2 rounded bg-ui-hover px-1.5 py-0.5 text-[9px] font-semibold uppercase text-ui-secundario">
                          Exemplo
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-4 text-ui-secundario">
                      {documento.unidadeNome ?? "Sem unidade"}
                    </td>

                    <td className="px-3 py-4 text-ui-secundario">
                      {documento.responsavel}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-ui-secundario">
                      {formatarData(documento.vencimento)}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${tons[documento.situacao]}`}
                      >
                        {documento.situacao}
                      </span>
                    </td>

                    <td className="px-3 py-4">
                      {documento.arquivoNome && documento.arquivoChave ? (
                        <div className="flex items-center gap-2">
                          <a
                            href={`/api/documentos/${documento.id}/arquivo`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-ui-link underline hover:text-ui-texto"
                          >
                            Visualizar
                          </a>

                          <a
                            href={`/api/documentos/${documento.id}/arquivo?download=1`}
                            className="font-medium text-ui-link underline hover:text-ui-texto"
                          >
                            Baixar
                          </a>
                        </div>
                      ) : (
                        <span className="text-ui-secundario">Sem PDF</span>
                      )}
                    </td>

                    <td className="px-3 py-4">
                      {documento.somenteLeitura ? <span>Somente leitura</span> : <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => abrirEdicao(documento)}
                          aria-label={`Editar ${documento.nome}`}
                          title="Editar"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ui-secundario hover:bg-ui-hover hover:text-ui-texto"
                        >
                          <Icone nome="lapis" />
                        </button>

                        <button
                          type="button"
                          onClick={() => solicitarExclusao(documento)}
                          aria-label={`Excluir ${documento.nome}`}
                          title="Excluir"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ui-perigo hover:bg-ui-perigo-fundo"
                        >
                          <Icone nome="lixeira" />
                        </button>
                      </div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Paginacao rotulo="documentos" {...paginacao} />
      </section>
  );
}
