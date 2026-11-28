// Testes isolados, sem banco ou navegador. Execute após npm install:
// node tests/entregas-obrigatorias.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
require.extensions['.ts'] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText, filename);
};
const { paginar } = require('../src/lib/dashboard/paginacao.ts');
const { errosDeCampo, primeiraMensagem } = require('../src/lib/http.ts');
let testes = 0;
function verificar(nome, fn) { fn(); testes++; console.log('OK:', nome); }
const lista = Array.from({ length: 19 }, (_, i) => i + 1);
verificar('primeira página de 8 itens', () => assert.deepEqual(paginar(lista, 1).itens, [1,2,3,4,5,6,7,8]));
verificar('segunda página sem repetir registros', () => assert.deepEqual(paginar(lista, 2).itens, [9,10,11,12,13,14,15,16]));
verificar('última página parcial', () => assert.deepEqual(paginar(lista, 3).itens, [17,18,19]));
verificar('total e intervalo corretos', () => { const p = paginar(lista, 3); assert.deepEqual([p.totalPaginas,p.inicio,p.fim], [3,16,19]); });
verificar('página inválida por exclusão volta à última existente', () => assert.equal(paginar(lista.slice(0,8),3).paginaAtual,1));
verificar('lista vazia não gera página negativa', () => assert.deepEqual(paginar([],3), {totalPaginas:1,paginaAtual:1,inicio:0,fim:0,itens:[]}));
verificar('limite inferior de página', () => assert.equal(paginar(lista,0).paginaAtual,1));
verificar('lista original não é modificada', () => assert.equal(lista.length,19));
verificar('erros por campo sem perda de informação', () => assert.deepEqual(errosDeCampo({erros:{email:['inválido'],cpf:['já cadastrado'],geral:['falha']}}), {email:'inválido',cpf:'já cadastrado',geral:'falha'}));
verificar('resposta de erro genérica continua compatível', () => assert.equal(primeiraMensagem({erro:'Sessão expirada'},'Erro'),'Sessão expirada'));
verificar('resposta sem JSON não causa exceção', () => assert.deepEqual(errosDeCampo(null),{}));

// Simula o contrato da API de senha: os stubs substituem banco, bcrypt,
// validação e sessão. Não é um teste real do JWT/Prisma/Next.
class ErroApi extends Error { constructor(status, erros) { super('erro'); this.status=status; this.erros=erros; } }
let sessao, senhaCorreta, conflito, escritas, consultas;
const api = {
  exigirUsuarioApi: async () => { if (!sessao) throw new ErroApi(401, {geral:['Sessão inválida']}); return sessao; },
  lerEValidar: async (req) => req.json(),
  responderErro: (e) => ({status:e.status ?? 500, body:{erros:e.erros}}),
  ErroApi,
};
const prisma = {usuario:{
  findUnique: async (q) => { consultas.push(q); return {senhaHash:'hash-antigo'}; },
  updateMany: async (q) => { escritas.push(q); return {count:conflito ? 0 : 1}; },
}};
const mocks = {
  'next/server': {NextResponse:{json:(body, init) => ({body,status:init?.status ?? 200})}},
  'bcryptjs': {compare:async () => senhaCorreta,hash:async () => 'hash-novo'},
  '@/lib/prisma': {prisma},
  '@/lib/api': api,
  '@/lib/validacao/auth': {alterarSenhaSchema:{}},
};
const carregarOriginal = Module._load;
Module._load = function(id, ...args) { return Object.hasOwn(mocks,id) ? mocks[id] : carregarOriginal.call(this,id,...args); };
let POST;
try { ({POST}=require('../src/app/api/redefinir-senha/route.ts')); }
finally { Module._load=carregarOriginal; }
async function testarSenha() {
  function preparar() { sessao={id:'conta-autenticada'}; senhaCorreta=true; conflito=false; escritas=[]; consultas=[]; }
  const req={json:async()=>({email:'outra-conta@example.invalid',senhaAtual:'atual',novaSenha:'nova-senha',confirmarNovaSenha:'nova-senha'})};
  preparar(); sessao=null; let r=await POST(req);
  verificar('sem sessão: HTTP 401, sem consulta ou escrita',()=>{assert.equal(r.status,401);assert.equal(escritas.length,0);assert.equal(consultas.length,0);});
  preparar(); senhaCorreta=false; r=await POST(req);
  verificar('senha atual incorreta: HTTP 403, sem escrita',()=>{assert.equal(r.status,403);assert.equal(escritas.length,0);});
  preparar(); r=await POST(req);
  verificar('alteração sem consulta de senhas de terceiros',()=>{assert.equal(r.status,200);assert.equal(consultas.length,1);assert.equal(escritas.length,1);});
  preparar(); r=await POST(req);
  verificar('alteração só afeta usuário da sessão, ignora e-mail externo',()=>{assert.equal(r.status,200);assert.equal(consultas[0].where.id,'conta-autenticada');assert.deepEqual(escritas[0].where,{id:'conta-autenticada',senhaHash:'hash-antigo'});assert.equal(escritas[0].data.senhaHash,'hash-novo');});
  preparar(); conflito=true; r=await POST(req);
  verificar('mudança concorrente não é sobrescrita: HTTP 409',()=>assert.equal(r.status,409));
  console.log(`${testes} verificações isoladas passaram.`);
}
testarSenha().catch(e=>{console.error(e);process.exitCode=1;});
