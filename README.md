# Adgestion - Plataforma de Gestão Corporativa

> **Gestão centralizada. Informações organizadas. Decisões mais eficientes.**

A **Adgestion** é uma plataforma web de gestão corporativa desenvolvida para centralizar o acompanhamento de unidades, documentos, tarefas e indicadores em um único painel.

O projeto busca simular uma aplicação SaaS voltada para diferentes empresas, aplicando boas práticas de desenvolvimento Front-End, Arquitetura de Software e Experiência do usuário(UX/UI).

---

# 🎯 Objetivos

- Centralizar informações de diferentes unidades empresariais.
- Facilitar o acompanhamento de documentos e suas respectivas validades.
- Organizar tarefas, prazos e estados de execução.
- Apresentar indicadores gerais em um dashboard.
- Garantir uma interface intuitiva, responsiva e consistente.
- Aplicar boas práticas de desenvolvimento Front-End e Arquitetura de Software.

# 👥 Público-Alvo

A plataforma foi concebida para atender **diferentes empresas**, independentemente de um segmento empresarial específico, que necessitam centralizar informações e acompanhar suas unidades, documentos e tarefas.

---

# 🧩 Funcionalidades

- **Login:** Autenticação e validação de formulários.
- **Dashboard:** Visão geral de unidades, documentos e tarefas pendentes.
- **Gestão de Unidades:** Listagem, pesquisa, filtros e detalhamento de unidades.
- **Documentos:** Acompanhamento de validade e identificação de vencimentos.
- **Tarefas:** Controle de atividades, prazos e status.
- **Indicadores Dinâmicos:** Atualização das informações realizadas no sistema.
- **Modo escuro:** Alterne pelo botão de lua/sol no cabeçalho do dashboard; a preferência fica salva no navegador.

---

# Estrutura do Projeto

```yaml
Motiron/
├── prisma/       # Configuração do banco de dados
├── public/       # Arquivos estáticos
├── src/          # Código-fonte da aplicação
├── docs/         # Documentação do projeto
├── tests/        # Verificações isoladas das regras e contratos
├── .env.example  # Exemplo de configuração
└── README.md     # Documentação principal
```

---

# ⌨⚙️ Tecnologias

| Tecnologia |  Utilização        |
|------------|--------------------|
| **Next.js**  |  Desenvolvimento de aplicação web  |
| **React**  |  Construção da interface e componentes  |
| **TypeScript**  |  Tipagem e organização do código  |
| **JavaScript**  |  Implementação de funcionalidades |
| **HTML5 e CSS3**  |  Estrutura e estilização das páginas  |
| **Tailwind CSS**  |  Estilização e responsividade  |
| **SQLLite**  |  Armazenamento local dos dados  |

---

# 📜 Bibliotecas Utilizadas

### Usadas na Aplicação:

- Next.js, React e React DOM - **Framework e Interface.**
- Prisma, Prisma Client e @prisma/adapter-better-sqlite3 - **Banco de dados SQLite.**
- bcryptjs - **Processamento seguro de senhas.**
- Jose - **Operadores de tokens.**
- Zod - **Validação de dados.**

### Desenvolvimento e estilos:

- Tailwind CSS e @tailwindcss/postcss.
- TypeScript
- ESLint e eslint-config-next

---

# Como Executar

**Pré-requisitos:** Node.js, npm e Git.

#### Clonar o repositório
> git clone https://github.com/brudev02/Motiron_Squad4_RiseUp_FICR.git

#### Acessar a pasta do projeto
> cd Motiron_Squad4_RiseUp_FICR

#### Instalar as dependências
> npm install

#### Configurar o ambiente
copie `.env.example` para `.env` e defina `JWT_SECRET` (string aleatória com no mínimo 32 caracteres)

#### Criar ou atualizar o banco de dados local (SQLite)
> Faça backup do banco existente antes de atualizar.
> npm run db:push

#### Iniciar o ambiente de desenvolvimento
> npm run dev

Acesse `http://localhost:3000`, crie uma conta em **Começar agora** e entre pelo **Entrar**. O dashboard fica em `/dashboard` e só abre com sessão válida. Em **Configurações** é possível carregar (e remover) dados de exemplo.

Verificações: `npm run lint`, `npm run build`, `node tests/regras-negocio.cjs` e `node tests/entregas-obrigatorias.cjs`.

### Arquitetura

App Router (Next.js) com páginas de servidor para consultas e componentes React para a interface. Rotas REST autenticadas validam os dados com Zod e usam Prisma/SQLite. A sessão JWT é conferida no servidor; os registros são isolados por usuário. Após operações CRUD, `revalidatePath` e `router.refresh()` atualizam os dados sem F5.

#### Organização e responsabilidades

- `src/app/`: páginas, layouts e rotas de API do Next.js.
- `src/components/auth/`, `landing/`, `dashboard/` e `ui/`: componentes por contexto e componentes reutilizáveis.
- `src/components/dashboard/documentos/`: resumo, tabela e formulários, hooks de listagem e gestão, validação de seleção de PDF e cliente HTTP. `DashboardDocumentsNova.tsx` coordena esses elementos sem concentrar toda a implementação.
- `src/lib/`: sessão, validação, regras de negócio e acesso aos dados; `src/lib/dashboard/` concentra os serviços de gestão.
- `tests/`: testes isolados. Para o fluxo de documentos, execute também `node tests/documentos-interface.cjs`.

A reorganização da Etapa 9 aplica principalmente responsabilidade única e interfaces pequenas, aproveitando os serviços e componentes já compartilhados. Não altera os contratos das APIs nem requer migração do banco.

### Histórico de desenvolvimento

Consulte [RELATORIO-ALTERACOES.md](RELATORIO-ALTERACOES.md) para a linha do tempo, decisões técnicas, cobertura de requisitos e validações pendentes. A recuperação de senha sem sessão ainda não está disponível; usuários autenticados podem alterar a senha nas Configurações com confirmação da senha atual.

---

# Status do Projeto

## Funcionalidades implementadas — validação final pendente

O Adgestion foi desenvolvido em equipe, em parceria com a Motiron e a FICR, como uma solução web voltada à gestão corporativa centralizada.

O projeto representa a aplicação prática de conhecimentos em desenvolvimento web, arquitetura de software, organização de código e boas práticas de engenharia de software, além de proporcionar experiência em colaboração e desenvolvimento de soluções tecnológicas.

## Equipe de desenvolvimento

Conheça os integrantes responsáveis pelo desenvolvimento do projeto:

|  Integrantes  |  GitHub  |
|---------------|----------|
|  Bruna Melo  |  [@brudev02](https://github.com/brudev02)  | 
|  Gabriel Macedo  |  [@GabrielMacedo0974](https://github.com/GabrielMacedo0974)  |
|  Henrique Figueira  |  [@Henriquefigueira1](https://github.com/Henriquefigueira1)  |
|  Lukas Angell  |  [@lukasangell12](https://github.com/lukasangell12)  |
|  José Carlos  |  [@JCcarlos-dev](https://github.com/JCcarlos-dev)  |
|  Kauã César  |  [@DonKaua](https://github.com/DonKaua)  |
|  Raquel vitoria  |  [@Raquelvitoriaa](https://github.com/Raquelvitoriaa)  |

### Proxy e banco local

O `src/proxy.ts` (Next.js 16) intercepta as páginas de `/dashboard` também em localhost e verifica a assinatura e a validade do JWT antes de renderizar a rota. A confirmação da conta e a autorização continuam no servidor e nas APIs. Não exige servidor ou porta adicional. Banco relacional SQLite via Prisma (`DATABASE_URL=file:./dev.db` por padrão), sem alterações de schema nesta etapa.
