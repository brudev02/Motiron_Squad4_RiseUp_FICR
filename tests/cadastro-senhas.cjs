// Contrato do cadastro com dependências simuladas (não testa bcrypt/SQLite reais).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
require.extensions['.ts'] = (m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const contas=[];let hashes=0;
const mocks={
 'next/server':{NextResponse:{json:(body,init)=>({body,status:init?.status??200})}},
 'bcryptjs':{hash:async(s,rounds)=>{assert.equal(rounds,12);assert.equal(s,'senha-de-teste');return `hash-simulado-${++hashes}`;}},
 '@/lib/prisma':{prisma:{usuario:{findUnique:async({where})=>contas.find(c=>Object.entries(where).every(([k,v])=>c[k]===v))??null,create:async({data})=>{contas.push(data);return data;}}}},
 '@/lib/validacao/auth':{cadastroSchema:{safeParse:data=>({success:true,data})}},
 '@/lib/validacao/dashboard':{errosPorCampo:()=>({})},
};
const load=Module._load;Module._load=function(id,...args){return Object.hasOwn(mocks,id)?mocks[id]:load.call(this,id,...args);};
let POST;try{({POST}=require('../src/app/api/cadastro/route.ts'));}finally{Module._load=load;}
(async()=>{for(const [email,cpf] of [['a@example.invalid','cpf-a'],['b@example.invalid','cpf-b']]){const r=await POST({json:async()=>({nome:'Conta teste',email,cpf,perfil:'funcionario',senha:'senha-de-teste'})});assert.equal(r.status,201);}assert.equal(contas.length,2);assert.notEqual(contas[0].senhaHash,contas[1].senhaHash);console.log('1 contrato simulado de cadastro: duas contas com a mesma senha são aceitas.');})().catch(e=>{console.error(e);process.exitCode=1;});
