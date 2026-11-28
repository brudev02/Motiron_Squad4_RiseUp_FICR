// Executar com: node tests/documentos-interface.cjs (após npm install).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, filename);
};
const { salvarDocumento, enviarPdf, excluirPdf, excluirDocumento, obterIdDocumento, mensagemErro } = require('../src/components/dashboard/documentos/apiDocumentos.ts');
const { validarPdfSelecionado } = require('../src/components/dashboard/documentos/validarPdf.ts');
const { filtrarDocumentos } = require('../src/components/dashboard/documentos/filtrarDocumentos.ts');

async function verificar() {
  const fetchOriginal = global.fetch;
  let chamada;
  let status = 200;
  let corpo = { item: { id: 'doc-1' } };
  global.fetch = async (url, opcoes) => {
    chamada = { url, opcoes };
    return new Response(corpo === null ? '' : JSON.stringify(corpo), { status });
  };
  try {
    const formulario = { nome: 'Alvará', unidadeId: 'u1' };
    const criado = await salvarDocumento(null, formulario);
    assert.equal(chamada.url, '/api/documentos');
    assert.equal(chamada.opcoes.method, 'POST');
    assert.equal(chamada.opcoes.headers['Content-Type'], 'application/json');
    assert.deepEqual(JSON.parse(chamada.opcoes.body), formulario);
    assert.equal(obterIdDocumento(criado.dados), 'doc-1');

    await salvarDocumento('doc-1', formulario);
    assert.equal(chamada.url, '/api/documentos/doc-1');
    assert.equal(chamada.opcoes.method, 'PUT');
    assert.deepEqual(JSON.parse(chamada.opcoes.body), formulario);

    const pdf = new File(['%PDF-1.4'], 'arquivo.pdf', { type: 'application/pdf' });
    await enviarPdf('doc-1', pdf);
    assert.equal(chamada.url, '/api/documentos/doc-1/arquivo');
    assert.equal(chamada.opcoes.method, 'POST');
    assert.equal(chamada.opcoes.body.get('arquivo').name, pdf.name);
    assert.equal(chamada.opcoes.headers, undefined); // FormData define o boundary.

    await excluirPdf('doc-1');
    assert.equal(chamada.url, '/api/documentos/doc-1/arquivo');
    assert.equal(chamada.opcoes.method, 'DELETE');
    await excluirDocumento('doc-1');
    assert.equal(chamada.url, '/api/documentos/doc-1');
    assert.equal(chamada.opcoes.method, 'DELETE');

    status = 401;
    corpo = { erro: 'Sessão expirada.' };
    const sessao = await salvarDocumento(null, formulario);
    assert.equal(sessao.resposta.status, 401);
    assert.equal(sessao.resposta.ok, false);
    assert.equal(mensagemErro(sessao.dados), 'Sessão expirada.');

    status = 400;
    corpo = { erros: { nome: ['Nome obrigatório.'] }, erro: 'Inválido' };
    const invalido = await salvarDocumento(null, formulario);
    assert.equal(mensagemErro(invalido.dados), 'Nome obrigatório.');

    status = 500;
    corpo = null;
    const semJson = await excluirDocumento('doc-1');
    assert.deepEqual(semJson.dados, {});
    assert.equal(obterIdDocumento(semJson.dados), null);
    assert.equal(mensagemErro(semJson.dados), 'Não foi possível concluir a operação. Tente novamente.');

    global.fetch = async () => { throw new Error('offline'); };
    await assert.rejects(() => excluirDocumento('doc-1'), /offline/);
    console.log('9 cenários de contrato HTTP passaram.');
  } finally {
    global.fetch = fetchOriginal;
  }

  assert.equal(validarPdfSelecionado({ name: 'arquivo.PDF', type: 'application/pdf', size: 10 * 1024 * 1024 }), null);
  assert.equal(validarPdfSelecionado({ name: 'arquivo.pdf', type: '', size: 1 }), null);
  assert.equal(validarPdfSelecionado({ name: 'arquivo.txt', type: 'application/pdf', size: 1 }), 'Selecione um arquivo com extensão PDF.');
  assert.equal(validarPdfSelecionado({ name: 'arquivo.pdf', type: 'image/png', size: 1 }), 'O arquivo selecionado não é um PDF válido.');
  assert.equal(validarPdfSelecionado({ name: 'arquivo.pdf', type: 'application/pdf', size: 10 * 1024 * 1024 + 1 }), 'O PDF deve ter no máximo 10 MB.');
  console.log('5 cenários de seleção de PDF passaram.');

  const documentos = [
    { id: '1', nome: 'Alvará', responsavel: 'Maria', unidadeNome: 'Recife', situacao: 'Vigente' },
    { id: '2', nome: 'Contrato', responsavel: 'João', unidadeNome: null, situacao: 'Vencido' },
  ];
  const ids = (lista) => lista.map(d => d.id);
  assert.deepEqual(ids(filtrarDocumentos(documentos, '  RECIFE ', '')), ['1']);
  assert.deepEqual(ids(filtrarDocumentos(documentos, 'joão', 'Vencido')), ['2']);
  assert.deepEqual(ids(filtrarDocumentos(documentos, 'joao', '')), []); // Mantém a comparação original.
  assert.deepEqual(ids(filtrarDocumentos(documentos, '', 'Vencido')), ['2']);
  assert.deepEqual(ids(filtrarDocumentos(documentos, '', '')), ['1', '2']);
  console.log('5 cenários de busca e filtro passaram.');
}
verificar().catch(erro => { console.error(erro); process.exitCode = 1; });
