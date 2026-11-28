// Testes de contrato isolados. Não substituem testes reais com Prisma/SQLite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
class ErroApi extends Error { constructor(status, erros) { super(Object.values(erros).flat()[0]); this.status=status; this.erros=erros; } }
let ativa, titular, unidadeAtual, chamadas, falha, existente, transacoes;
const tx = {
  unidade: {findFirst:async q=>{chamadas.push(['unidade',q]);return titular===q.where.usuarioId?{situacao:ativa?'Ativa':'Inativa',nome:'Unidade',_count:{tarefas:1,documentos:0}}:null;},deleteMany:async q=>{chamadas.push(['unidade.deleteMany',q]);}},
  tarefa: {findFirst:async q=>{chamadas.push(['tarefa.findFirst',q]);return existente?{status:'Pendente',titulo:'Tarefa',unidade:unidadeAtual}:null;},create:async q=>{chamadas.push(['tarefa.create',q]);return {id:'t',...q.data,unidade:{nome:'Unidade',situacao:'Ativa'},demo:false};},update:async q=>{chamadas.push(['tarefa.update',q]);return {id:'t',...q.data,unidade:{nome:'Unidade',situacao:'Ativa'},demo:false};},delete:async q=>{chamadas.push(['tarefa.delete',q]);},deleteMany:async q=>{chamadas.push(['tarefa.deleteMany',q]);}},
  documento:{findMany:async q=>{chamadas.push(['documento.findMany',q]);return [{arquivoChave:'demo.pdf'}];},findFirst:async q=>{chamadas.push(['documento.findFirst',q]);return existente?{id:'d',nome:'Doc',arquivoChave:null,unidade:unidadeAtual}:null;},create:async q=>{chamadas.push(['documento.create',q]);return {id:'d',...q.data,unidade:null,demo:false};},update:async q=>{chamadas.push(['documento.update',q]);return {id:'d',...q.data,unidade:null,demo:false};},delete:async q=>{chamadas.push(['documento.delete',q]);},deleteMany:async q=>{chamadas.push(['documento.deleteMany',q]);}},
  atividade:{create:async q=>{chamadas.push(['atividade',q]);}},
};
const prisma={$transaction:async fn=>{transacoes++;if(falha)throw falha;return fn(tx);}};
const mocks={'react':{cache:f=>f},'@/lib/prisma':{prisma},'@/lib/api':{ErroApi,erroGeral:(status,m)=>new ErroApi(status,{geral:[m]})},'@/lib/arquivos-documentos':{excluirArquivoDocumento:async chave=>{chamadas.push(['arquivo',chave]);}}};
const load=Module._load;Module._load=function(id,...args){return Object.hasOwn(mocks,id)?mocks[id]:load.call(this,id,...args);};
let tarefas,docs,demo,unidades,transacao,situacao;
try {tarefas=require('../src/lib/dashboard/tarefas.ts');docs=require('../src/lib/dashboard/documentos.ts');demo=require('../src/lib/dashboard/demo.ts');unidades=require('../src/lib/dashboard/unidades.ts');transacao=require('../src/lib/dashboard/transacao.ts');situacao=require('../src/lib/dashboard/situacao.ts');} finally{Module._load=load;}
const t={titulo:'Tarefa',responsavel:'Pessoa',unidadeId:'u',prazo:null,prioridade:'Alta',status:'Pendente',confirmarConclusao:false};
const d={nome:'Doc',responsavel:'Pessoa',unidadeId:'u',vencimento:'2027-01-01',emAnalise:false};
function reset(){ativa=true;titular='a';unidadeAtual=null;chamadas=[];falha=null;existente=true;transacoes=0;}
let n=0;async function test(nome,fn){reset();await fn();n++;console.log('OK:',nome);}
const status=s=>e=>e.status===s;
(async()=>{
 await test('tarefa sem unidade: rejeita antes de escrever',async()=>{await assert.rejects(tarefas.criarTarefa('a',{...t,unidadeId:null}),status(400));assert.equal(chamadas.length,0);});
 await test('tarefa em unidade inativa',async()=>{ativa=false;await assert.rejects(tarefas.criarTarefa('a',t),status(409));assert.equal(chamadas.length,1);});
 await test('unidade de outra conta',async()=>{titular='b';await assert.rejects(tarefas.criarTarefa('a',t),status(400));assert.equal(chamadas.length,1);});
 await test('tarefa válida, consulta e gravação no mesmo tx',async()=>{await tarefas.criarTarefa('a',t);assert.equal(transacoes,1);assert.deepEqual(chamadas.map(x=>x[0]),['unidade','tarefa.create','atividade']);});
 await test('regularizar tarefa antiga',async()=>{await tarefas.atualizarTarefa('a','t',t);assert.equal(chamadas.find(x=>x[0]==='tarefa.update')[1].data.unidadeId,'u');});
 await test('tarefa inativa não edita',async()=>{unidadeAtual={situacao:'Inativa'};await assert.rejects(tarefas.atualizarTarefa('a','t',t),status(409));assert.equal(chamadas.length,1);});
 await test('tarefa inativa não exclui',async()=>{unidadeAtual={situacao:'Inativa'};await assert.rejects(tarefas.removerTarefa('a','t'),status(409));assert.equal(chamadas.length,1);});
 await test('conclusão exige confirmação',async()=>{await assert.rejects(tarefas.atualizarTarefa('a','t',{...t,status:'Concluída'}),status(409));assert.equal(chamadas.some(x=>x[0]==='tarefa.update'),false);});
 await test('documento sem validade',async()=>{await assert.rejects(docs.criarDocumento('a',{...d,vencimento:null}),status(400));assert.equal(chamadas.length,0);});
 await test('documento com data impossível',async()=>{await assert.rejects(docs.criarDocumento('a',{...d,vencimento:'2027-02-30'}),status(400));});
 await test('documento em unidade inativa',async()=>{ativa=false;await assert.rejects(docs.criarDocumento('a',d),status(409));});
 await test('regularização de documento legado',async()=>{await docs.atualizarDocumento('a','d',d);assert.equal(chamadas.find(x=>x[0]==='documento.update')[1].data.vencimento.toISOString(),'2027-01-01T00:00:00.000Z');});
 await test('documento inativo não exclui',async()=>{unidadeAtual={situacao:'Inativa'};await assert.rejects(docs.removerDocumento('a','d'),status(409));assert.equal(chamadas.length,1);});
 await test('documento legado não é vigente',async()=>{assert.equal(situacao.situacaoDocumento(null,'2026-11-28'),'Sem validade');assert.equal(situacao.situacaoDocumento('2027-02-30','2026-11-28'),'Sem validade');});
 await test('excluir unidade não gera tarefas órfãs',async()=>{await assert.rejects(unidades.removerUnidade('a','u'),status(409));assert.equal(chamadas.length,1);});
 await test('limpeza demo limitada à conta e sem vínculos remanescentes',async()=>{await demo.removerDadosExemplo('a');for(const k of ['documento.deleteMany','tarefa.deleteMany','unidade.deleteMany']){const q=chamadas.find(x=>x[0]===k)[1];assert.equal(q.where.usuarioId,'a');assert.equal(q.where.demo,true);}assert.deepEqual(chamadas.find(x=>x[0]==='unidade.deleteMany')[1].where.documentos,{none:{}});assert.deepEqual(chamadas.find(x=>x[0]==='unidade.deleteMany')[1].where.tarefas,{none:{}});assert.equal(transacoes,1);assert.equal(chamadas.at(-1)[0],'arquivo');});
 await test('conflito de transação convertido em 409',async()=>{falha=Object.assign(new Error('conflito'),{code:'P2034'});await assert.rejects(transacao.transacaoDashboard(async()=>{}),status(409));});
 await test('SQLite ocupado convertido em 409',async()=>{falha=new Error('SQLITE_BUSY');await assert.rejects(transacao.transacaoDashboard(async()=>{}),status(409));});
 console.log(`${n} verificações isoladas de regras e contratos passaram.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
