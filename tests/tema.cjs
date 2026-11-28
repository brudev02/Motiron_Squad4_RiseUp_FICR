// Testes isolados da preferência de tema. Executar: node tests/tema.cjs
// O DOM e o armazenamento são simulados; não substitui um teste de hidratação React.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const path = require('node:path');
const origem = fs.readFileSync(path.join(__dirname, '../src/lib/tema.ts'), 'utf8');
const codigo = ts.transpileModule(origem, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function criarAmbiente(inicial, bloquear = false) {
  const eventos = new EventTarget();
  const dados = new Map(inicial === undefined ? [] : [['adgestion:tema', inicial]]);
  const storage = {
    getItem(chave) { if (bloquear) throw Error('Bloqueado'); return dados.get(chave) ?? null; },
    setItem(chave, valor) { if (bloquear) throw Error('Bloqueado'); dados.set(chave, valor); },
  };
  const document = { documentElement: { dataset: {} } };
  const window = { localStorage: storage, addEventListener: eventos.addEventListener.bind(eventos), removeEventListener: eventos.removeEventListener.bind(eventos), dispatchEvent: eventos.dispatchEvent.bind(eventos) };
  const contexto = vm.createContext({ exports: {}, document, window, localStorage: storage, Event });
  vm.runInContext(codigo, contexto);
  const tema = contexto.exports;
  vm.runInContext(tema.INICIALIZAR_TEMA, contexto);
  function eventoStorage(key, newValue, storageArea = storage) {
    const e = new Event('storage');
    Object.assign(e, { key, newValue, storageArea });
    window.dispatchEvent(e);
  }
  return { tema, dados, eventoStorage };
}
let total = 0;
function teste(nome, fn) { fn(); total++; console.log('OK: ' + nome); }
teste('tema claro por padrão', () => assert.equal(criarAmbiente().tema.temaAtual(), 'light'));
teste('tema escuro restaurado antes da hidratação', () => assert.equal(criarAmbiente('dark').tema.temaAtual(), 'dark'));
teste('preferência inválida volta ao claro', () => assert.equal(criarAmbiente('inválido').tema.temaAtual(), 'light'));
teste('snapshot do servidor permanece determinístico', () => assert.equal(criarAmbiente('dark').tema.temaServidor(), 'light'));
teste('alternância persiste o tema e notifica observador', () => {
  const { tema, dados } = criarAmbiente(); let chamadas = 0;
  const remover = tema.observarTema(() => chamadas++);
  tema.definirTema('dark'); assert.equal(tema.temaAtual(), 'dark'); assert.equal(dados.get(tema.CHAVE_TEMA), 'dark');
  tema.definirTema('light'); assert.equal(tema.temaAtual(), 'light'); assert.equal(dados.get(tema.CHAVE_TEMA), 'light');
  assert.equal(chamadas, 2); remover();
});
teste('armazenamento indisponível não impede alternância', () => {
  const { tema } = criarAmbiente('dark', true); assert.equal(tema.temaAtual(), 'light');
  tema.definirTema('dark'); assert.equal(tema.temaAtual(), 'dark');
});
teste('sincroniza alteração de outra aba', () => {
  const { tema, eventoStorage } = criarAmbiente(); let chamadas = 0;
  const remover = tema.observarTema(() => chamadas++);
  eventoStorage(tema.CHAVE_TEMA, 'dark'); assert.equal(tema.temaAtual(), 'dark'); assert.equal(chamadas, 1); remover();
});
teste('limpeza de armazenamento restaura padrão', () => {
  const { tema, eventoStorage } = criarAmbiente('dark'); const remover = tema.observarTema(() => {});
  eventoStorage(null, null); assert.equal(tema.temaAtual(), 'light'); remover();
});
teste('ignora outras chaves e sessionStorage', () => {
  const { tema, eventoStorage } = criarAmbiente('dark'); let chamadas = 0; const remover = tema.observarTema(() => chamadas++);
  eventoStorage('outra', 'light'); eventoStorage(tema.CHAVE_TEMA, 'light', {});
  assert.equal(tema.temaAtual(), 'dark'); assert.equal(chamadas, 0); remover();
});
teste('desinscrição remove observadores', () => {
  const { tema, eventoStorage } = criarAmbiente(); let chamadas = 0;
  const remover = tema.observarTema(() => chamadas++); remover(); tema.definirTema('dark'); eventoStorage(tema.CHAVE_TEMA, 'light');
  assert.equal(chamadas, 0); assert.equal(tema.temaAtual(), 'dark');
});
console.log(`${total} verificações isoladas de tema passaram.`);
