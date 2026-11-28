// Verificações isoladas: node tests/cadastro-proxy.cjs (após npm install).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, filename);
const { cpfValido, cnpjValido, normalizarCPF, normalizarCNPJ } = require('../src/lib/validacao/documentos-fiscais.ts');
const casos = [
  [cpfValido(normalizarCPF('529.982.247-25')), true],
  [cpfValido(normalizarCPF(' 52998224725 ')), true],
  [cpfValido('52998224726'), false],
  [cpfValido('11111111111'), false],
  [cpfValido('12345678900'), false],
  [cpfValido('5299822472'), false],
  [cpfValido(normalizarCPF('529a98224725')), false],
  [cnpjValido(normalizarCNPJ('11.222.333/0001-81')), true],
  [cnpjValido(normalizarCNPJ('11.222.333/0001-82')), false],
  [cnpjValido('00000000000000'), false],
];
for (const [obtido, esperado] of casos) assert.equal(obtido, esperado);
// Simulação do contrato do proxy: o JWT e o Next são substituídos por stubs.
let chamadas = 0;
const mocks = {
  'next/server': {NextResponse:{redirect: url => ({destino:url.pathname}), next: () => ({continua:true})}},
  '@/lib/token-sessao': {COOKIE_SESSAO:'sessao', verificarToken:async token => {chamadas++;return token === 'valido' ? 'usuario' : null;}},
};
const carregar = Module._load;
Module._load = function(id,...args) {return Object.hasOwn(mocks,id) ? mocks[id] : carregar.call(this,id,...args);};
let proxy, config;
try {({proxy,config} = require('../src/proxy.ts'));} finally {Module._load = carregar;}
async function testarProxy() {
  const req = token => ({url:'http://localhost:3000/dashboard/unidades',cookies:{get: name => name === 'sessao' && token ? {value:token} : undefined}});
  assert.deepEqual(config.matcher,['/dashboard/:path*']);
  assert.deepEqual(await proxy(req(null)),{destino:'/login'});
  assert.equal(chamadas,0);
  assert.deepEqual(await proxy(req('invalido')),{destino:'/login'});
  assert.deepEqual(await proxy(req('valido')),{continua:true});
  console.log('10 verificações de CPF/CNPJ e 5 verificações do contrato simulado do proxy passaram.');
}
testarProxy().catch(e => {console.error(e);process.exitCode=1;});
