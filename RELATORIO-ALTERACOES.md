# Adgestion — Histórico de alterações

Este arquivo reúne os antigos relatórios `RELATORIO-ALTERACOES.md` e `CORRECOES-REGRAS-DE-NEGOCIO.md` em uma sequência de etapas, sem datas. As etapas anteriores descrevem a evolução do projeto e não devem ser interpretadas como o estado atual quando uma regra tiver sido substituída posteriormente.

**Base da última etapa:** commit `dc857ce` da main. O código-fonte, configuração, dependências e ativos foram reconstruídos a partir dos arquivos disponíveis e comparados com os identificadores Git dessa revisão antes dos ajustes.

## Etapa 1 — Integração do dashboard e persistência real

A primeira documentação descreve a migração da interface original e a organização do fluxo de autenticação. Algumas rotas e arquivos legados foram preservados ou reintroduzidos nas contribuições seguintes; o fluxo ativo usa os componentes de `src/components/auth`, `src/components/ui` e `src/components/dashboard`.

### 1.1. Resumo

- O dashboard HTML/CSS e a gestão de unidades (`localStorage`) foram reimplementados como parte nativa do Next.js (App Router), em React + TypeScript + Tailwind, com os tokens do design system do Adgestion.
- Persistência real com Prisma + SQLite: unidades, documentos, tarefas e histórico de atividades, sempre isolados por usuário.
- Login real (`/login` → `/api/login` → cookie `sessao` → `/dashboard`), com validação do JWT no servidor.
- Etapa 3 do fluxo de acesso implementada (`/login`).
- Mockup do Hero refeito para espelhar o dashboard real.
- Componentes duplicados substituídos no fluxo ativo; arquivos antigos da raiz arquivados em `docs/legado/`.

### 1.2. Problemas encontrados na estrutura original

- `/login` tinha campos soltos (nome, usuário, e-mail, senha) e seleção de perfil sem autenticação; só levava ao cadastro.
- `CardLogin.tsx` chamava `/api/login`, mas não era usado por nenhuma página, e redirecionava para `/` (landing).
- Componentes duplicados: `src/app/components/*` × `src/components/*`; `Campo`, `BotaoPrincipal`, `Etapas`, `PainelIlustracao`, `Icones` e `IconesLanding` (ícones duplicados); `FormCadastro` aninhado em `src/app/cadastro/app/cadastro/`.
- `Etapas.tsx` previa 3 etapas, mas só 1 e 2 eram usadas.
- `/api/login` usava `process.env.JWT_SECRET` sem checagem (sem a variável, o segredo virava a string `"undefined"`), sempre 7 dias, e nada no servidor lia o cookie.
- Dashboard e unidades existiam fora do Next (`index.html`, `style.css`, `unidades`, `unidades css`), com cores azul/roxo; unidades gravava em `localStorage`.
- Prisma só tinha `Usuario`.
- Token CSS `--color-marca` (roxo `#9d8fd0`) sem nenhum uso; `.gitignore` continha linhas de `.env` coladas por engano; README com a marca "Adgestio".
- Nome de arquivo com acento/cedilha (`RecuperaçãoSenha.svg`, `DESCRIÇÃO`) — risco de divergência de normalização Unicode entre sistemas.

### 1.3. Arquivos criados

- **Dashboard (rotas):** `src/app/dashboard/{layout,page}.tsx` e `{unidades,documentos,tarefas,relatorios,usuarios,configuracoes}/page.tsx`.
- **Dashboard (componentes):** `src/components/dashboard/` — `DashboardShell`, `DashboardSidebar`, `DashboardHeader`, `DashboardOverview`, `DashboardStats`, `DashboardCharts`, `DashboardAttention`, `DashboardUnits`, `DashboardDocuments`, `DashboardTasks`, `DashboardReports`, `DashboardUsers`, `DashboardSettings`, `NovoRegistroMenu`, `navegacao.ts`, `estilos.ts`, hooks `useRecurso`/`useEdicao`/`useSair`, `graficos/{BarrasAtividade,Donut}`, `ui/{AcoesLinha,BadgeStatus,BlocosSecao,Busca,CampoForm,ConfirmarAcao,FormularioRegistro,Modal,Toast}`.
- **Autenticação/UI compartilhada:** `src/components/auth/{Etapas,FormCadastro,FormLogin,FormRedefinirSenha,PainelIlustracao,SeletorPerfil}.tsx`; `src/components/ui/{BotaoPrincipal,Campo,Icones}.tsx`.
- **Servidor:** `src/lib/{sessao,api,http}.ts`; `src/lib/validacao/{auth,dashboard}.ts`; `src/lib/dashboard/{tipos,datas,busca,situacao,atividades,unidades,documentos,tarefas,recursos,crud,resumo,csv,demo}.ts`.
- **APIs:** `/api/unidades`, `/api/unidades/[id]`, `/api/documentos`, `/api/documentos/[id]`, `/api/tarefas`, `/api/tarefas/[id]`, `/api/relatorios/[tipo]`, `/api/conta`, `/api/demo`, `/api/logout`.
- **Outros:** `.env.example`, `docs/legado/*` (com `LEIAME.md`), `RELATORIO-ALTERACOES.md`.

### 1.4. Arquivos modificados

`prisma/schema.prisma`, `prisma.config.ts`, `package.json` (apenas scripts), `.gitignore`, `README.md`, `src/app/globals.css`, `src/app/login/page.tsx`, `src/app/cadastro/page.tsx`, `src/app/cadastro/[perfil]/page.tsx`, `src/app/redefinir-senha/page.tsx`, `src/app/api/login/route.ts`, `src/app/api/cadastro/route.ts`, `src/components/landing/{Hero,Recursos,MockupDashboard}.tsx`.

### 1.5. Arquivos substituídos ou arquivados

| Arquivo | Destino / justificativa |
|---|---|
| `index.html`, `style.css` | Arquivados em `docs/legado/dashboard-antigo.*` (cópias idênticas, verificadas com `cmp`). Todas as seções e funções foram incorporadas ao Next. Nada os referencia. |
| `unidades`, `unidades css` | Arquivados em `docs/legado/unidades.{tsx,css}.txt`. CRUD, busca, filtro e indicadores migrados para `DashboardUnits`. |
| `src/app/components/{CardLogin,InputSenha,InputTexto,BotaoExtendido}.tsx` | Substituídos no fluxo ativo por `components/auth/FormLogin` e `components/ui/{Campo,BotaoPrincipal}`. `CardLogin` não era usado. |
| `src/components/{BotaoPrincipal,Campo,Etapas,Icones,PainelIlustracao}.tsx` | Duplicados; versões de referência em `components/ui` e `components/auth`. |
| `src/components/landing/IconesLanding.tsx` | Ícones duplicados; landing usa `components/ui/Icones`. |
| `src/app/cadastro/app/cadastro/FormCadastro.tsx` | Substituído por `components/auth/FormCadastro` (agora com perfil). |
| `public/ilustracoes/RecuperaçãoSenha.svg` | Referência atualizada para `RecuperacaoSenha.svg` (nome sem acento). Ambos os arquivos existem na base atual. |
| `DESCRIÇÃO` | Arquivo vazio mantido (só o nome foi preservado). |

### 1.6. Como o dashboard foi integrado

- `src/app/dashboard/layout.tsx` (Server Component) exige sessão e monta `DashboardShell` (sidebar, cabeçalho, toast e busca). Cada página repete a verificação, pois o Next não reexecuta o layout a cada navegação interna.
- Rotas: `/dashboard`, `/unidades`, `/documentos`, `/tarefas`, `/relatorios`, `/usuarios`, `/configuracoes`. Itens do menu vêm de `navegacao.ts`, que também alimenta o mockup da landing.
- Páginas são Server Components que leem do banco via Prisma; só as partes interativas (tabelas com filtro, modais, gráficos com seletor, menu) são Client Components. Após criar/editar/excluir, `router.refresh()` recarrega os dados reais.
- Todas as seções do pedido foram contempladas: sidebar, cabeçalho, navegação, visão geral, indicadores, gráficos (atividades e distribuição de documentos), documentos que exigem atenção, atividade recente, unidades, documentos, tarefas, relatórios, usuários, configurações, modais, filtros/busca, toast e responsividade (sidebar vira gaveta; busca também aparece na seção em telas pequenas).

### 1.7. Login e autenticação

1. "Entrar" na landing → `/login`. Quem já tem sessão válida é enviado direto a `/dashboard`.
2. `FormLogin` valida e-mail/senha (zod, mesmo schema da API), mostra "Entrando..." e trata credenciais incorretas, validação, falha de rede e erro 5xx.
3. `/api/login` confere a senha com **bcryptjs** (com comparação de custo constante mesmo se o e-mail não existir) e emite um JWT **jose** HS256 no cookie `sessao` (httpOnly, sameSite=lax, secure em produção). "Lembrar de mim" = 7 dias; sem marcar = 12 h e cookie de sessão.
4. Sucesso → `/dashboard`.
5. `lib/sessao.ts` valida o JWT **no servidor** (assinatura, validade, conta ainda existente no banco). Sem sessão → `redirect("/login")`. Todas as APIs do dashboard respondem 401 sem sessão.
6. `JWT_SECRET`: nunca há valor padrão. Se estiver ausente, a sessão não é emitida/validada (falha fechada) e o login devolve mensagem clara; em produção exige ≥ 32 caracteres e rejeita o valor de exemplo.
7. `POST /api/logout` apaga o cookie (botão "Sair").

### 1.8. Terceira etapa

`Etapas`: 1 = Criação de Conta (`/cadastro`, escolha do perfil) → 2 = Cadastro (`/cadastro/[perfil]`) → 3 = Entrada no sistema (`/login`). A etapa 3 só fica ativa em `/login`; as anteriores aparecem em tom suave quando já percorridas. O cadastro termina em `/login?conta=criada` (mensagem de sucesso), e o login não passa pelo cadastro. O perfil agora é gravado na conta (campo `Usuario.perfil`), e o login deixou de pedir perfil.

### 1.9. Hero

`MockupDashboard` foi refeito reutilizando a navegação (`ITENS_MENU`), `BarrasAtividade`, `Donut` e `BadgeStatus` do dashboard real: sidebar com os mesmos grupos, cabeçalho "Workspace / Visão geral", 4 indicadores, gráfico de atividades, rosca de documentos, "Documentos que exigem atenção" e "Atividade recente". É estático e usa números do conjunto de dados de exemplo (nenhum dado de conta real).

### 1.10. Identidade visual

Tokens únicos em `globals.css` (`escuro`, `painel`, `campo`, `destaque`, `fundo-claro`) + estados `ok`, `aviso`, `ambar`, `perigo` (e fundos). Removido o roxo `--color-marca` (não usado). Poppins mantida. Nesta etapa, os estilos foram implementados em classes Tailwind; marca grafada "Adgestion" em todo o código e no README.

### 1.11. Funcionalidades implementadas (por código; ver item 13 sobre testes)

Login/logout/proteção de rotas; CRUD de unidades, documentos e tarefas com validação (client e server) e toast; pesquisa (unidades: nome/responsável/cidade) e filtros por situação/status; indicadores calculados dos registros; situação do documento conforme a regra então vigente (Vigente / Em análise / A vencer ≤ 30 dias / Vencido; substituída na etapa 3); tarefa atrasada; atalho "Concluir" tarefa; notificações (sino) com documentos vencidos/a vencer e tarefas atrasadas; exportação CSV (`;`, UTF-8 com BOM, proteção contra injeção de fórmulas); edição do nome da conta; carregar/remover dados de exemplo.

### 1.12. Dados reais × demonstrativos

- **Persistidos (SQLite):** usuários, unidades, documentos, tarefas, atividades. Cada consulta filtra por `usuarioId`; editar/excluir/vincular unidade de outra conta devolve 404/400.
- **Demonstrativos:** (a) mockup da landing (estático, ilustrativo); (b) "dados de exemplo" — **só** são criados quando a pessoa clica em Configurações, com `demo=true` e selo "Exemplo", e removíveis sem tocar nos registros próprios. Uma conta nova começa **vazia**, com estados vazios explicativos.
- **Não implementado (de propósito):** convite de usuários/permissões (não há modelo de empresa/equipe; a tela Usuários mostra só a conta logada e diz isso) e, nesta etapa, upload de arquivos de documentos (adicionado na etapa seguinte).

### 1.13. Lint, build e testes

- **`npm run lint` — NÃO executado nesta etapa.** **`npm run build` — NÃO executado nesta etapa.** **Login, CRUD e telas — NÃO testados em execução.**
- Motivo: `npm install` falhou no ambiente (acesso a `registry.npmjs.org` bloqueado pelo proxy, HTTP 403), logo não havia Next, Prisma, Tailwind nem ESLint.
- O que foi feito no lugar: leitura integral dos arquivos; checagem de imports; checagem de tipos com TypeScript 6 + zod v4 e *stubs* para React/Next/Prisma/jose/bcryptjs — sem erros no código novo (restaram apenas erros de `any` implícito causados pelos próprios stubs). Isso **não** substitui `build`/`lint`.
- **Rode, nesta ordem:**
  ```bash
  npm install
  cp .env.example .env      # defina JWT_SECRET (>= 32 caracteres)
  npm run db:push           # cria o banco SQLite com as novas tabelas
  npm run lint
  npm run build
  npm run dev
  ```
- Roteiro manual sugerido: cadastrar conta → entrar → ver `/dashboard` vazio → Configurações → carregar dados de exemplo → criar/editar/excluir em cada seção → exportar CSV → sair → abrir `/dashboard` sem sessão (deve ir a `/login`) → ver a landing.

### 1.14. Pendências registradas naquela etapa (históricas)

- Executar e corrigir o que o lint/build apontarem (item 13). Possíveis pontos de atenção: regras novas do `react-hooks` no ESLint e a compatibilidade do `prisma-client-js` com o Prisma 7 (o schema/uso seguem o que o projeto já tinha).
- `prisma db push` não gera migrações; para produção, usar `prisma migrate`.
- Já existente e mantido: o cadastro/redefinição **recusam senha igual à de outra conta** (`senhaEmUsoPorOutraConta`). Isso revela informação sobre outras contas e deveria ser revisto.
- Redefinição de senha só pede e-mail + nova senha (sem confirmação por e-mail): qualquer pessoa pode trocar a senha de uma conta. Essa falha foi corrigida na etapa 5, restringindo a alteração à conta autenticada; recuperação por e-mail permanece pendente.
- Sem limite de tentativas no login (implementado na etapa 4).
- Convites/permissões de usuários; anexos de documentos (adicionados posteriormente).
- Bloquear exclusão de unidade com documentos/tarefas em aberto (item do roadmap do README).

## Etapa 2 — Evolução da gestão documental e das unidades

- A nova tela de documentos passou a ser a rota ativa `/dashboard/documentos-nova`, com cadastro, edição, anexos PDF, consulta, download e remoção de arquivo. A versão anterior do componente permanece no repositório como referência; não foi removida nesta etapa final.
- Lukas Angell adicionou paginação de oito unidades por página, tela individual de unidade, componente `DetalheUnidade`, exibição de documentos e tarefas relacionados e pesquisa de tarefas pelo nome da unidade.
- Também introduziu a vinculação opcional entre tarefa e unidade e os bloqueios iniciais de cadastro em unidades inativas, com dados demonstrativos associados.

## Etapa 3 — Integração das regras de negócio obrigatórias

As contribuições de Kauã César e Lukas Angell foram integradas, preservando a paginação, a pesquisa por unidade, o detalhamento, a consulta `buscarUnidade` e os dados demonstrativos. O vínculo opcional de tarefas foi mantido para compatibilidade com registros antigos.

### 3.1. Alterações

1. **Documentos em unidades inativas:** `src/lib/dashboard/unidade-regras.ts` valida a existência, titularidade e situação da unidade. `documentos.ts` usa a regra ao criar/editar. A interface exclui opções inativas do seletor. A API retorna erro 409 quando a unidade está inativa.
2. **Tarefas em unidades inativas:** `prisma/schema.prisma` completa a relação Unidade–Tarefa que faltava no schema da main, embora já fosse utilizada no código de Lukas. `tarefas.ts`, `tipos.ts`, `validacao/dashboard.ts` e a tela de tarefas passam a receber a unidade. Preservado o vínculo opcional da main; quando uma unidade é selecionada, ela deve estar ativa. Tarefas sem unidade continuam editáveis e podem ser concluídas com confirmação.
3. **Vencimento:** `JANELA_VENCIMENTO_DIAS` passa de 30 para 15. Data anterior a hoje = Vencido; hoje até 15 dias inclusive = A vencer; acima de 15 dias = Vigente. Documentos antigos sem data mantêm o comportamento anterior (Vigente).
4. **Status:** `situacaoDocumento()` calcula exclusivamente a partir da data. O campo existente `emAnalise` é preservado como metadado de renovação, sem interferir na validade. Filtros, gráficos e selos usam os três estados calculados.
5. **Confirmação:** tanto o atalho de conclusão quanto o formulário solicitam confirmação. A API exige `confirmarConclusao` na transição para Concluída, inclusive na criação. O cancelamento não envia a alteração.
6. **Indicadores:** `resumo.ts` soma documentos a vencer/vencidos e tarefas pendentes/em andamento. `DashboardStats.tsx` apresenta o total e sua composição. As rotas CRUD invalidam o layout do dashboard com `revalidatePath`, e as telas mantêm `router.refresh()` após alterações, sem F5. Isso é atualização após mutações na aplicação, não sincronização instantânea entre vários navegadores.
7. **Somente leitura:** registros vinculados a unidades inativas não podem ser editados, excluídos ou concluídos pelas telas e APIs. Upload e remoção de PDF também são bloqueados; leitura/download continuam disponíveis. A exclusão de unidade inativa com registros vinculados é bloqueada. A página `/dashboard/unidades/[id]` lista documentos e tarefas da unidade, com aviso e sem ações de gestão quando inativa. Unidades ativas têm links para as telas de gestão. Dados de exemplo são carregados como registros históricos antes da desativação simulada.

### 3.2. Banco de dados

Faça backup do SQLite antes da atualização. Execute `npm install`, `npm run db:push` e `npm run db:generate`. A nova coluna de relacionamento é opcional no banco para preservar tarefas antigas. Não use `--force-reset` ou `--accept-data-loss` sem avaliar os efeitos. Se não tiver `.env`, copie `.env.example` e configure JWT_SECRET.

### 3.3. Verificação realizada e limites

- Análise sintática de 108 arquivos TS/TSX em src: sem erros de parsing.
- Teste isolado de nove casos de datas/status: passou novamente na versão integrada usando TypeScript disponível no ambiente.
- A instalação offline (npm ci) falhou por dependência zod-validation-error ausente do cache. Prisma generate, lint, build e testes de integração não foram executados nesta versão integrada. Não considerar validado para merge antes desses testes.
- A validação de situação é realizada antes da escrita; concorrência simultânea entre desativação e mutação ainda merece teste específico e eventual reforço transacional.

### 3.4. Roteiro de teste manual (antes do merge)

1. Execute `npm run lint`, `npm run build`, `node tests/regras-negocio.cjs` e `npm run dev`.
2. Entre, carregue dados de exemplo e abra Unidades. Clique na unidade inativa. Confira documentos/tarefas e aviso de somente leitura.
3. Tente cadastrar documento e tarefa para unidade inativa; opção indisponível. Verifique também POST/PUT via API autenticada: tentativa deve ser recusada com 409. Verifique que unidade de outra conta é rejeitada.
4. Em unidade ativa, crie documento com data de ontem, hoje, +15 e +16 dias. Confira Vencido/A vencer/A vencer/Vigente, inclusive se renovação protocolada estiver marcada.
5. Crie tarefa ligada à unidade ativa. Tente concluir pelo botão e formulário: cancele, verifique que nada mudou; confirme e verifique mudança. API sem confirmação deve rejeitar a transição.
6. Volte à visão geral sem F5 após cada alteração; confira total de pendências (documentos vencidos/a vencer + tarefas abertas). Confira também alertas e gráficos.
7. Desative uma unidade com registros. Verifique bloqueio de edição, exclusão, conclusão e alteração de PDF, mas acesso para leitura. Reative e teste novamente.
8. Confira cadastro, login, relatórios, anexos e dados de exemplo para detectar regressões.

## Etapa 4 — Consolidação da documentação e autenticação

- A atualização do README feita por Raquel acrescentou a estrutura do projeto, a lista de integrantes, tecnologias e informações para execução; foi preservada na integração.
- Foram acrescentados CPF para funcionário e CNPJ para empresa, validação dos dígitos verificadores e restrições de unicidade no banco. A validação é matemática, não uma consulta à Receita Federal.
- A tabela `TentativaLogin` passou a registrar falhas por e-mail normalizado (chave derivada por hash), com cinco tentativas em uma janela de 15 minutos e bloqueio por 15 minutos. A contagem é limpa após login bem-sucedido.
- Foram preservadas as versões de Next.js, Prisma e demais dependências da main. O perfil padrão de cadastro é empresa e a restrição de unicidade também é tratada em cadastros concorrentes.
- A integração de CPF/CNPJ e controle de login já faz parte da base da etapa seguinte. O controle por e-mail reduz tentativas repetidas, mas ainda merece proteção complementar contra bloqueios abusivos de contas e limitação global em produção.

## Etapa 5 — Complementação das entregas obrigatórias

### 5.1. Alterações implementadas

| Requisito | Implementação e arquivos principais |
|---|---|
| Paginação e performance | `src/lib/dashboard/paginacao.ts` e `src/components/dashboard/ui/Paginacao.tsx` centralizam o recorte de oito itens por página. Unidades, tarefas, documentos (inclusive o componente legado) e listas do detalhamento usam o mesmo padrão. Mudança de pesquisa ou filtro reinicia a página; exclusão ajusta páginas fora do limite. O filtro e os indicadores continuam considerando a lista completa. |
| Feedback de carregamento e erros | `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/dashboard/loading.tsx` e `src/app/dashboard/error.tsx` cobrem o carregamento e erros inesperados de renderização. Há opção de tentar novamente e navegação de retorno. A conclusão rápida de tarefas também informa erros da API. |
| Formulários com schema | `DashboardDocumentsNova.tsx` passou a usar `documentoSchema` no cliente e a apresentar erros de cada campo devolvidos pela API; preserva o fluxo de upload, inclusive tentativa novamente após o cadastro já persistido. `FormCadastro`, `FormLogin` e `FormRedefinirSenha` usam schemas compartilhados e mensagens específicas, sem substituir falhas de rede e credenciais por mensagens enganosas. |
| Status de documentos | A listagem ativa também calcula a situação pela função pura `situacaoDocumento`, com a mesma referência de data enviada pelo servidor. Mantidas as regras de até 15 dias, status derivados da validade e `emAnalise` como metadado. |
| Acessibilidade | `Campo` e `CampoForm` ligam erros aos controles com `aria-describedby` e `aria-invalid`. O modal nativo compartilhado fornece foco contido e fechamento por Escape, com bloqueio durante operações de PDF. As tabelas largas podem receber foco e rolar horizontalmente pelo teclado. Textos secundários e botões receberam contraste melhor, preservando a identidade visual. |
| Responsividade | Ajustes na largura da busca do cabeçalho, rolagem horizontal das tabelas e altura/largura dos modais em telas pequenas. Validação visual em celular/tablet/desktop continua necessária. |
| Segurança da autenticação | A rota de redefinição antes aceitava e-mail e nova senha sem prova de identidade. Agora exige sessão válida e senha atual, altera exclusivamente a conta da sessão e evita sobrescrever uma mudança concorrente. Em Configurações, o usuário encontra o link Alterar senha. A recuperação anônima por e-mail é exibida como indisponível até existir um mecanismo seguro de confirmação de titularidade. |
| Documentação | O README foi corrigido (nome da pasta, arquitetura, comandos e link do histórico); os dois relatórios foram reunidos neste arquivo, sem alterar o README como documento de entrada do repositório. |

### 5.2. Compatibilidade e limites

- Nenhuma dependência nova; `package.json`, `package-lock.json`, `prisma/schema.prisma` e arquivos de configuração do banco permanecem idênticos aos da base. Não há mudança de schema nesta etapa; não é preciso migrar o banco por causa destes ajustes se ele já estava atualizado.
- Não foram alterados os módulos de CRUD de unidades/documentos/tarefas, regras de unidade inativa, confirmação de conclusão no backend, indicadores, anexos PDF nem isolamento dos dados. A busca compartilhada do cabeçalho agora também filtra a tela de documentos.
- As listas paginam no cliente após consultar os dados completos. Isso reduz as linhas renderizadas, mas não é paginação do banco; volumes muito grandes ainda podem exigir consulta paginada no servidor.
- O vínculo de tarefa com unidade permanece opcional, preservando decisão anterior e compatibilidade; documentos sem data conservam a classificação histórica de Vigente. Caso a avaliação interprete esses campos como obrigatórios para todo novo cadastro, será necessário alinhar a regra e o tratamento de registros antigos.
- A alteração de senha autenticada corrige o acesso anônimo indevido, mas não implementa envio de e-mail, revogação de todas as sessões JWT após troca de senha ou recuperação para quem não sabe a senha atual. A regra prévia que recusa senha de outra conta foi mantida; por privacidade e desempenho, é recomendável revisá-la antes de produção.
- A atualização após mutações usa `router.refresh()` e `revalidatePath`, sem exigir F5; não é sincronização em tempo real entre múltiplos navegadores.
- A validação de contraste foi realizada em pares principais de cores. Não equivale a uma auditoria WCAG completa. O comportamento de foco e navegação ainda deve ser conferido no navegador.

### 5.3. Verificações da última etapa

- 114 arquivos TypeScript/TSX analisados pelo parser do TypeScript: sem erros sintáticos.
- Imports locais analisados: nenhum caminho local ausente.
- `node tests/regras-negocio.cjs`: nove verificações isoladas de validade e status aprovadas.
- `node tests/entregas-obrigatorias.cjs`: 16 verificações isoladas aprovadas (paginação, mensagens HTTP e contrato simulado da alteração de senha). As verificações de senha usam mocks de Next/Prisma/bcrypt/sessão/validação e não comprovam funcionamento integrado.
- Contraste das cores principais: texto escuro sobre destaque 4,69:1; status de sucesso 4,72:1; aviso 5,24:1; perigo 5,55:1; branco sobre painel 7,52:1. Valores calculados com luminância relativa sRGB.
- `npm ci --offline --ignore-scripts`: falhou porque a dependência `zod-validation-error` não estava no cache e o ambiente não possui acesso ao registro npm. **Build, lint completo, verificação integral de tipos, integração com SQLite e testes visuais não foram executados.** Não se deve considerar a entrega validada em execução antes dessas verificações.

### 5.4. Roteiro de validação final

Com dependências instaladas e ambiente configurado, execute:

```bash
npm run lint
npm run build
node tests/regras-negocio.cjs
node tests/entregas-obrigatorias.cjs
npm run dev
```

1. Cadastre funcionário e empresa com identificadores válidos; confira os erros de campos inválidos e cadastros duplicados. Entre e saia; confirme o redirecionamento sem sessão e o bloqueio de tentativas de login.
2. Abra Configurações, carregue dados demonstrativos e verifique todos os estados. Crie registros adicionais para passar de oito itens nas listas, alterne páginas, pesquise, filtre e exclua o último item de uma página. Confira que indicadores e totais consideram o conjunto completo.
3. Verifique vencimento de ontem, hoje, +15 e +16 dias. Confirme e cancele a conclusão de tarefas; tente cadastrar/editar/excluir registros em unidade inativa e confira o bloqueio na interface e API.
4. Cadastre documento com PDF, edite, visualize, baixe e remova o anexo. Simule falha de upload e confirme que repetir o envio não cria outro cadastro.
5. Navegue em celular, tablet e desktop; use Tab, Shift+Tab e Escape nos formulários, modais e tabelas. Simule rede lenta/erro de servidor e confira mensagens e tentativa novamente.
6. Abra recuperação de senha sem sessão: o formulário de troca não deve aparecer e a API deve responder 401. Em Configurações, altere a própria senha com confirmação da senha atual; senha incorreta deve ser rejeitada. Entre com a nova senha.
7. Confira relatórios CSV, anexos e dados de exemplo para detectar regressões. Se alguma alteração for necessária, corrija antes do merge.

## Pendências opcionais e melhorias futuras

Não foram adicionados dark mode, TanStack Query, auditoria por unidade, bloqueio avançado de exclusão de unidade ativa com pendências ou deploy/pipeline. A API própria e a revalidação nativa já existem; o histórico de atividades permanece geral. Os testes foram complementados para esta alteração, mas ainda faltam testes integrados de bloqueio de unidades inativas. A recuperação segura por e-mail, a revisão da regra de senhas duplicadas e testes de concorrência de desativação/mutação também ficam como pontos de evolução. Essas melhorias não substituem as verificações obrigatórias de execução e acessibilidade.

## Etapa 6 — Revisão do cadastro e proxy local

- O formulário de cadastro agora limpa a mensagem do campo alterado e direciona o foco ao primeiro campo inválido ao reenviar. O CPF usa teclado numérico quando disponível. A validação matemática de CPF/CNPJ continua obrigatória no cliente e na API; não foi removida nem substituída por validação apenas de comprimento. As funções de normalização e dígitos verificadores foram separadas em `src/lib/validacao/documentos-fiscais.ts`, permitindo testes isolados. O log de carregamento da página não demonstrava falha no algoritmo.
- O layout principal declara `data-scroll-behavior="smooth"`, conforme a convenção do Next.js para a rolagem suave já configurada no CSS. Esse aviso não era a causa da validação de CPF.
- O `src/proxy.ts` protege antecipadamente `/dashboard` e suas subrotas, inclusive no servidor de desenvolvimento local. Ausência de sessão, token inválido ou expirado redirecionam para `/login`. O proxy verifica o JWT por meio de `src/lib/token-sessao.ts`, sem consultar o SQLite. Layouts, páginas e APIs conservam a validação da conta e a autorização no servidor; as APIs mantêm suas respostas JSON e não são interceptadas pelo proxy. Não se trata de um servidor proxy reverso externo.
- O banco continua relacional SQLite (`file:./dev.db` por padrão), acessado por Prisma ORM e adaptador better-sqlite3. O schema, as dependências e os dados existentes não foram alterados. Não há migração nova nesta etapa.
- Verificação: 10 casos isolados de CPF/CNPJ e 5 verificações simuladas do contrato do proxy aprovados; 25 verificações isoladas anteriores também aprovadas. 117 arquivos TS/TSX sem erros de parsing. Ainda é necessário executar build e verificar no navegador o cadastro com documento válido, a correção de um campo inválido, a navegação com e sem JWT e o acesso às APIs. O teste do proxy substitui Next e a verificação JWT por stubs e não comprova a integração real.

## Etapa 7 — Refinamento das regras de negócio, segurança e integridade dos dados

### 7.1. Problemas e decisões

1. **Tarefas sem unidade:** o formulário, Zod e a camada de serviço passam a exigir unidade ativa da conta autenticada na criação e edição. Registros legados sem unidade são identificados como “Regularizar unidade”; a edição permite vinculá-los a uma unidade ativa, e a conclusão exige regularização prévia. A exclusão de unidade com tarefas vinculadas é recusada até que essas tarefas sejam transferidas ou excluídas, evitando novos vínculos nulos por `onDelete: SetNull`. A exclusão de tarefas legadas sem unidade continua possível. O vínculo de documentos permanece opcional, como antes.
2. **Documentos sem validade:** criação e edição exigem uma data de validade existente e válida. A ausência ou invalidade de data em registros legados é exibida como “Sem validade”, uma categoria de inconsistência cadastral, não uma situação normal de validade. Os três estados normais (Vigente, A vencer até 15 dias inclusive e Vencido) permanecem inalterados. Filtros, selos, gráficos, relatórios, alertas e totais tratam a inconsistência separadamente; ela entra nas pendências, mas não na contagem de documentos ativos. Não foram atribuídas datas fictícias. Unidades inativas continuam somente leitura; reative-as antes de regularizar seus registros.
3. **Limpeza de dados demonstrativos:** exceção explícita à regra de somente leitura, autorizada apenas pela operação de limpeza de exemplo da conta autenticada. Documentos e tarefas são excluídos somente com `usuarioId` correspondente e `demo = true`. Unidades de exemplo são excluídas apenas se não restarem documentos ou tarefas vinculados, preservando integralmente os vínculos de registros reais. As operações no banco são executadas numa transação; anexos dos documentos de exemplo excluídos são limpos depois do commit. A regra normal de unidade inativa não é desativada nas rotas CRUD.
4. **Senhas entre contas:** removida a consulta/comparação de senhas de outros usuários no cadastro e na alteração de senha. Contas diferentes podem possuir a mesma senha; os hashes bcrypt continuam gerados individualmente. Mantidos os requisitos de senha, verificação da senha atual, sessão, JWT, proxy, CPF/CNPJ e limitação de tentativas de login. A recuperação por e-mail continua sem implementação segura, conforme a etapa anterior.
5. **Concorrência:** criação, alteração e exclusão de unidades, documentos e tarefas, inclusive conclusão, executam as verificações de propriedade/situação e as escritas na mesma transação interativa Prisma/SQLite. O histórico de atividades do CRUD também é gravado na transação. Conflitos de transação e bloqueios conhecidos do SQLite são convertidos em HTTP 409 com orientação para tentar novamente. O upload de PDF grava o novo arquivo antes da transação, verifica novamente a unidade dentro dela e atualiza o vínculo; em caso de falha no banco, remove o novo arquivo. O PDF anterior é removido depois do commit; na remoção de anexo, a chave também é obtida na transação. Operações de arquivo ficam fora das transações para reduzir tempo de bloqueio. SQLite e sistema de arquivos não compartilham uma transação: falhas de disco ou interrupções abruptas ainda exigem eventual limpeza de arquivos órfãos. É necessário validar concorrência real com o adaptador instalado.

### 7.2. Arquivos alterados

- Regras e persistência: `src/lib/validacao/dashboard.ts`, `src/lib/dashboard/{situacao,tipos,resumo,unidade-regras,unidades,documentos,tarefas,atividades,demo}.ts`.
- Interface: `src/components/dashboard/{DashboardTasks,DashboardUnits,DashboardDocuments,DashboardDocumentsNova,DashboardStats,DashboardAttention,DashboardReports,DetalheUnidade}.tsx`, `src/components/dashboard/ui/BadgeStatus.tsx` e `src/components/dashboard/graficos/Donut.tsx`.
- APIs: `src/app/api/cadastro/route.ts`, `src/app/api/redefinir-senha/route.ts`, `src/app/api/documentos/[id]/arquivo/route.ts`, `src/app/api/relatorios/[tipo]/route.ts` (CSV de tarefas inclui unidade e sinalização de vínculo legado).
- Criados: `src/lib/dashboard/transacao.ts`, `tests/refinamento-regras.cjs` e `tests/cadastro-senhas.cjs`.
- Removido: `src/lib/password.ts`, que verificava senhas de terceiros.
- Atualizados: `tests/regras-negocio.cjs`, `tests/entregas-obrigatorias.cjs` (expectativas substituídas apenas nas regras que mudaram), `.gitignore` (arquivos auxiliares SQLite e PDFs locais), este relatório.

### 7.3. Banco de dados e compatibilidade

O schema Prisma e as dependências permanecem idênticos à etapa 6. As colunas `Tarefa.unidadeId` e `Documento.vencimento` continuam anuláveis exclusivamente para preservar registros antigos; a validação de novos cadastros e edições ocorre na aplicação. Não há nova migração, reset ou alteração automática de dados nesta etapa. O arquivo `.env` deve ser criado localmente com base no `.env.example` se não existir. Preserve o banco e os anexos locais. Não publique credenciais, `node_modules`, `.next`, `private_uploads` ou arquivos de banco. Modo escuro e demais extras não fazem parte desta etapa.

### 7.4. Verificações efetivamente realizadas

- 117 arquivos TS/TSX verificados por transpileModule do TypeScript: sem erros sintáticos; nenhum caminho de importação local ausente. Isso não equivale a uma verificação completa de tipos.
- `node tests/regras-negocio.cjs`: 9 verificações aprovadas, incluindo a expectativa corrigida para documento legado sem validade.
- `node tests/entregas-obrigatorias.cjs`: 16 verificações aprovadas, incluindo contrato simulado de alteração de senha sem consulta a terceiros.
- `node tests/cadastro-proxy.cjs`: 15 verificações aprovadas (10 de CPF/CNPJ e 5 do contrato simulado do proxy).
- `node tests/refinamento-regras.cjs`: 18 verificações aprovadas de regras de serviço e contratos simulados, incluindo vínculo obrigatório, validade, regularização, confirmação, titularidade, unidade inativa, limpeza de exemplo, prevenção de tarefas órfãs e resposta a conflitos de transação.
- `node tests/cadastro-senhas.cjs`: 1 verificação de contrato simulado de cadastro de duas contas com a mesma senha, com bcrypt e banco substituídos por stubs.
- Total: 59 verificações isoladas aprovadas. Testes de contrato não comprovam integração real com Zod, bcrypt, Prisma, SQLite, Next.js ou navegador.
- `git diff --check`: sem erros. `package.json`, `package-lock.json` e `prisma/schema.prisma` permanecem sem mudanças.
- `npm ci --offline --ignore-scripts --no-audit --no-fund`: falhou devido ao pacote `zod-validation-error` ausente do cache. Não foram executados build, lint completo, verificação integral de tipos, validação do Prisma ou testes reais de concorrência/integração. Não considerar estes itens aprovados.

### 7.5. Validação local ainda necessária

Após instalar dependências e configurar o ambiente, executar `npm run db:generate`, `npx prisma validate`, `npx tsc --noEmit`, `npm run lint`, `npm run build` e os cinco arquivos de teste listados acima. Na aplicação, testar novos cadastros e regularização de registros antigos, bloqueio de unidade inativa, exclusão de unidade com tarefas, limpeza de exemplo com dados reais vinculados, contas com senhas iguais e alteração de senha autenticada. Testar requisições concorrentes de desativação e criação/edição/exclusão/conclusão/anexo usando um banco descartável, verificando que a ordem de commits respeita a situação da unidade. Conferir anexos, exportação CSV e indicadores após mutações. A validação de concorrência real e a verificação visual permanecem pendentes.

## Etapa 8 — Implementação do modo escuro

### 8.1. Implementação e decisões

- Adicionada alternância de tema no cabeçalho da área autenticada (`AlternarTema.tsx`), com ícones de lua e sol, nome acessível, `aria-pressed` e foco de teclado. O tema inicial é claro; a escolha é armazenada na chave `adgestion:tema` do `localStorage`, por navegador/origem, sem incluir dados pessoais. Ela permanece após recarregar ou sair da conta. A troca entre abas com o dashboard aberto é sincronizada por eventos de armazenamento. Se o armazenamento estiver indisponível, a troca ainda funciona na página atual.
- `src/lib/tema.ts` centraliza a preferência e os eventos. O layout raiz executa um script estático de inicialização no `head` para aplicar a preferência antes de exibir o conteúdo. A árvore de ícones é estável, com visibilidade definida pelo CSS; `useSyncExternalStore` usa snapshot determinístico no servidor. A supressão de aviso de hidratação é limitada ao elemento `html`, cuja propriedade `data-theme` é inicializada pelo script. Não foram adicionadas dependências de tema.
- O `globals.css` define tokens semânticos com valores claros equivalentes aos originais e valores escuros delimitados a `.adg-dashboard`. Fundo `#0B1E23`, menu lateral `#03303A`, superfícies `#142F35`, campos `#1C3D43`, divisórias `#29474D`, destaque `#4AA396`, texto principal `#E8F3F0` e secundário `#9DB8B5`. Bordas de controles usam `#749998`, links e foco `#77C6B8`, e botões preenchidos usam texto escuro para elevar o contraste. As telas públicas (landing, login, cadastro e redefinição) conservam a aparência anterior. A escolha fica armazenada mesmo fora do dashboard.
- Os estados visuais foram adaptados: vigente/ativa/concluída `#4ADE80`, a vencer/pendente `#FBBF24`, vencido/inativa `#F87171`, em andamento `#60A5FA`, e sem validade usa tom secundário neutro. Os fundos dos selos foram ajustados para contraste, e as legendas e segmentos dos gráficos usam os mesmos tokens. A listagem de detalhe mantém o texto de status simples no modo claro.
- Foram adaptados cabeçalho, menu lateral, cards, tabelas, listas, filtros, gráficos, formulários, anexos, modais nativos, mensagens de erro, skeletons e toasts. O escopo de tema envolve também os provedores, de forma que as notificações herdem os tokens. O menu de notificações recebe posicionamento responsivo em telas estreitas para acomodar o novo botão. Não foram modificadas regras de negócio, autenticação, proxy, rotas de API, dados, Prisma, dependências ou estrutura funcional das telas. Não é necessário migrar ou recriar o banco.

### 8.2. Arquivos

- Criados: `src/lib/tema.ts`, `src/components/dashboard/ui/AlternarTema.tsx`, `tests/tema.cjs`.
- Atualizados: `src/app/{globals.css,layout.tsx}`, `src/app/dashboard/{loading,error}.tsx`, `src/components/ui/Icones.tsx`, estilos e componentes visuais em `src/components/dashboard/` (incluindo `ui/` e `graficos/`), `README.md` e este relatório. Não houve remoção de arquivos.

### 8.3. Verificações realizadas e limites

- Os 59 testes isolados anteriores foram executados novamente e passaram; `node tests/tema.cjs` adicionou 10 verificações de tema (padrão, restauração, persistência, armazenamento indisponível, sincronização e desinscrição), totalizando 69 verificações isoladas aprovadas. Os testes de tema simulam DOM e armazenamento; não comprovam a hidratação React real.
- 119 arquivos TS/TSX analisados com transpileModule: sem erros sintáticos e sem importações locais ausentes. Não equivale a verificação integral de tipos.
- CSS compilado com Tailwind 4.1.10 disponível no ambiente: nenhuma classe semântica de tema identificada sem regra gerada. O lockfile permanece com sua versão original (4.3.3), não testada neste ambiente.
- Em uma página de teste isolada com o CSS compilado e a lógica de tema transpilada, Chromium verificou a paleta clara/escura, alternância e ícones, isolamento do estilo público, superfícies, campos, gráficos, toasts, sete combinações de status com contraste de pelo menos 4,5:1, contraste de textos/botões e borda de campo, seletor de arquivo, modal nativo e foco por teclado. A navegação ao servidor local de teste foi bloqueada pelo ambiente; a página de teste foi carregada como HTML estático, sem Next.js. Persistência e sincronização foram verificadas nos testes simulados, não em sessões reais da aplicação.
- Dependências, lockfile, schema Prisma, proxy e APIs comparados com a etapa anterior: sem alterações. O build completo, ESLint, verificação integral de tipos, teste de hidratação e testes reais de integração/concorrência continuam pendentes. A instalação offline anterior falhou por falta de `zod-validation-error` no cache; não houve nova instalação nesta etapa.

### 8.4. Validação local recomendada

Com as dependências e o `.env` existentes, iniciar `npm run dev` e entrar no dashboard. Alternar tema, navegar entre todas as seções, abrir formulários e modais, observar os gráficos e notificações, recarregar, sair e entrar novamente. Verificar também a preferência em outra aba, dispositivos móveis, foco de teclado e ausência de avisos de hidratação. Executar `node tests/tema.cjs`, os testes anteriores, `npx tsc --noEmit`, `npm run lint` e `npm run build`. Não publicar o `.env` ou o banco local. As entregas opcionais restantes não foram incluídas nesta etapa.


## Etapa 9 — Refatoração orientada a SOLID e limpeza de código sem uso

### 9.1. Organização e escopo

A maior concentração de responsabilidades estava em `DashboardDocumentsNova.tsx` (990 linhas). O componente foi reduzido a 103 linhas, preservando a rota `/dashboard/documentos-nova`, as propriedades recebidas da página, as mensagens, as classes de estilo, a ordem visual dos blocos e o fluxo de cadastro/edição/exclusão. O código foi distribuído por responsabilidade em `src/components/dashboard/documentos/`:

- `ResumoDocumentos.tsx`, `TabelaDocumentos.tsx`, `FormularioDocumento.tsx` e `ExcluirDocumento.tsx`: apresentação e eventos recebidos por propriedades tipadas, sem acesso direto às APIs.
- `useListagemDocumentos.ts` e `filtrarDocumentos.ts`: cálculo de situação a partir da data, busca, filtro e paginação, preservando os critérios anteriores de comparação.
- `useGerenciarDocumentos.ts`: coordenação do formulário, estado temporário, validação, salvamento, exclusão, atualização e tratamento de falhas do upload (incluindo a reutilização do ID já salvo para evitar um novo cadastro em caso de falha do PDF).
- `apiDocumentos.ts`: requisições HTTP do cliente, com os mesmos endpoints, métodos, conteúdo JSON e FormData; `validarPdf.ts`: validação local da seleção de PDF, sem substituir a validação do servidor.
- `tipos.ts` e `estilos.ts`: tipos do fluxo e classes específicas da tela, mantendo os tokens de tema do `globals.css`.

Princípios aplicados: responsabilidade única (separação de interface, controle de estado, comunicação e funções puras); segregação de interfaces (cada componente recebe apenas as propriedades de que necessita); reutilização dos contratos existentes. A abstração da comunicação permite alterar sua implementação sem alterar a apresentação, mas não foi criada uma arquitetura de classes ou injeção de dependência artificial. Unidades e tarefas já utilizam `useRecurso`, `useEdicao` e componentes compartilhados; serviços e APIs já estão separados em `src/lib/` e `src/app/api/`. Essas áreas foram preservadas para reduzir o risco de regressão. A etapa não declara conformidade integral com todos os princípios SOLID.

### 9.2. Código sem referência removido

Análise estática das importações a partir das páginas, layouts, rotas, componentes de erro/carregamento e proxy, incluindo importações e reexportações literais, identificou 12 módulos não alcançados:

- `src/app/cadastro/app/cadastro/FormCadastro.tsx` (formulário de cadastro legado).
- `src/app/components/{BotaoExtendido,CardLogin,InputSenha,InputTexto}.tsx` (componentes antigos de acesso).
- `src/components/{BotaoPrincipal,Campo,Etapas,Icones,PainelIlustracao}.tsx` (duplicatas de versões em `ui/` e `auth/`).
- `src/components/dashboard/DashboardDocuments.tsx` (listagem substituída pela rota atual).
- `src/components/landing/IconesLanding.tsx` (sem importações alcançáveis).

Após conferência de referências, foram removidos os cinco SVGs genéricos do template Next.js (`file`, `globe`, `next`, `vercel`, `window`) e a cópia da ilustração de recuperação de senha com nome codificado (`Recupera#U00e7#U00e3oSenha.svg`), idêntica em bytes à versão ativa `RecuperacaoSenha.svg`. As URLs públicas desses arquivos removidos deixam de existir; nenhuma referência interna ativa foi localizada. A ilustração personalizada `empresaArt.svg`, embora não referenciada pelo código atual, foi mantida como recurso visual reaproveitável. Os arquivos em `docs/legado/` também foram mantidos como documentação histórica, e não fazem parte das rotas atuais. A dependência `@google/generative-ai` não possui importação identificada em `src/`, mas não foi removida para evitar alterações não validadas no manifesto e lockfile. A análise estática não garante detectar usos dinâmicos ou externos.

### 9.3. Compatibilidade e testes

- `package.json`, `package-lock.json`, schema Prisma, configurações, proxy, autenticação, rotas de API, serviços do servidor e CSS global não foram modificados. Nenhum ajuste de banco, dependência ou layout foi necessário.
- As 69 verificações isoladas das etapas anteriores passaram novamente. Adicionado `tests/documentos-interface.cjs`: 9 cenários de contrato HTTP simulado (criação, edição, upload, remoções, respostas de erro e rede), 5 de validação local de PDF e 5 de busca e filtro; total de 88 cenários/verificações isolados aprovados.
- 118 arquivos TS/TSX em `src/` analisados por transpileModule: sem erros de sintaxe ou caminhos locais ausentes. Todos são alcançáveis a partir dos 34 pontos de entrada do Next.js identificados. Checagem de tipos isolada dos módulos HTTP e validação de PDF com o TypeScript disponível: aprovada.
- Comparação simulada da árvore JSX (sem React real) antes/depois em cinco cenários: lista vazia, documentos com PDF e somente leitura, atalho de criação, busca vazia de resultados e filtro Sem validade. As árvores normalizadas foram equivalentes. Isso não substitui a renderização, os eventos reais ou testes de navegador.
- `npm ci --offline --ignore-scripts --no-audit --no-fund` falhou por indisponibilidade no cache de `zod-validation-error`. Build, lint integral, checagem completa de tipos, integração com banco, hidratação e testes de navegador real não foram comprovados. Nenhum teste anterior foi excluído ou alterado.

### 9.4. Validação local antes de integrar

Em uma branch separada, com dependências instaladas e o `.env` original preservado, execute `npm run db:generate`, `npx tsc --noEmit`, `npm run lint`, `npm run build` e os sete arquivos de teste. Inicie `npm run dev` e confira cadastro/edição/exclusão de documentos, anexar/substituir/remover/baixar PDF, erro de upload e nova tentativa, filtro, pesquisa, paginação, unidade inativa, atualização dos indicadores, tema claro/escuro e demais telas. Não é preciso executar reset ou migração do banco para esta refatoração.
