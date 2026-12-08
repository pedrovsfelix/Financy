<p align="center">
  <img src="./.github/assets/cover.png" alt="Financy — Desafio de pós-graduação Tech Developer 360" width="100%" />
</p>

<h1 align="center">Financy</h1>

<p align="center">
  Aplicação full-stack para organização de finanças pessoais, desenvolvida com <strong>TypeScript</strong>, <strong>GraphQL</strong>, <strong>Prisma + SQLite</strong>, <strong>React + Vite</strong> e <strong>Tailwind CSS + Shadcn/UI</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&logo=graphql&logoColor=white" alt="GraphQL" />
  <img src="https://img.shields.io/badge/Apollo%20GraphQL-311C87?style=for-the-badge&logo=apollographql&logoColor=white" alt="Apollo GraphQL" />
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
</p>

---

## Sobre o Projeto

O **Financy** é um gerenciador financeiro completo que permite ao usuário criar sua conta, autenticar-se com segurança via JWT e controlar suas **transações** (receitas e despesas) e **categorias** personalizadas de forma isolada, acompanhando saldo total, movimentações do mês e resumos por categoria em tempo real.

---

## Funcionalidades Implementadas

- **Autenticação & Sessão:** cadastro de conta (`register`), login (`login`), validação de sessão (`me`), proteção de rotas privadas e logout com limpeza automática do cache GraphQL (`UNAUTHENTICATED` interceptor).
- **Isolamento por Usuário:** cada usuário visualiza e gerencia apenas as próprias transações e categorias (validação de ownership / proteção contra IDOR em todas as queries e mutations).
- **Dashboard Financeiro (`/`):** cards de **Saldo total**, **Receitas do mês** e **Despesas do mês**, listagem de transações recentes e resumo por categorias.
- **Gestão de Transações (`/transactions`):** criação e edição via modal (tipo Receita/Despesa, descrição, data com DatePicker, valor com máscara `BRL` e seleção dinâmica de categoria), exclusão com diálogo de confirmação, busca por descrição, filtros por tipo, categoria e período, além de tabela paginada.
- **Gestão de Categorias (`/categories`):** criação e edição via modal (título, descrição opcional, seletor de 16 ícones e 7 cores do Style Guide), exclusão com confirmação preservando o histórico financeiro (`onDelete: SetNull`) e cards de resumo (total de categorias, total de transações e categoria mais utilizada).
- **Perfil (`/profile`):** visualização dos dados do usuário autenticado e encerramento seguro da sessão.

---

## Tecnologias Utilizadas

| Camada | Tecnologias |
| --- | --- |
| **Back-end** (`backend/`) | Node.js, TypeScript, Express 5, Apollo Server 5, TypeGraphQL, Prisma 7, SQLite (`@prisma/adapter-libsql`), JWT, bcryptjs, CORS |
| **Front-end** (`frontend/`) | React 19, TypeScript, Vite, Apollo Client v4, React Router, Zustand, Tailwind CSS 3, Shadcn/UI, React Hook Form, Zod, Lucide Icons, Sonner |

---

## Estrutura do Repositório

```text
Financy/
├── .github/
│   ├── assets/cover.png               # Capa do projeto
│   ├── ISSUE_TEMPLATE/                # Templates de Feature e Bug
│   └── PULL_REQUEST_TEMPLATE.md       # Template padrão de Pull Request
├── backend/                           # API GraphQL (TypeScript + Prisma + SQLite)
│   ├── prisma/                        # Schema, migrations e seed
│   ├── src/                           # Config, GraphQL context/auth, models, DTOs, services e resolvers
│   ├── .env.example                   # Variáveis obrigatórias do back-end
│   └── README.md                      # Checklist e guia detalhado do back-end
├── frontend/                          # Aplicação Web (React + Vite + GraphQL)
│   ├── src/                           # Componentes do Style Guide, rotas, stores, GraphQL e páginas
│   ├── .env.example                   # Variáveis obrigatórias do front-end
│   └── README.md                      # Checklist e guia detalhado do front-end
├── CONTRIBUTING.md                    # Fluxo de branches (main/test/develop) e Conventional Commits
└── README.md
```

---

## Como Executar Localmente

### Pré-requisitos

- **Node.js 20+** e **npm**

### 1. Clonar o repositório

```bash
git clone https://github.com/pedrovsfelix/Financy.git
cd Financy
```

### 2. Configurar e iniciar o Back-end

```bash
cd backend
npm install
cp .env.example .env
```

Preencha `JWT_SECRET` no arquivo `backend/.env` (exemplo):

```env
PORT=4000
CORS_ORIGIN=http://localhost:5173
JWT_SECRET="sua-chave-secreta-jwt"
DATABASE_URL="file:./dev.db"
```

Execute as migrations, gere o Prisma Client e inicie a API:

```bash
npm run prisma:migrate
npm run prisma:generate
npm run prisma:seed   # opcional: cria admin@financy.com / admin123
npm run dev
```

A API GraphQL (com Apollo Sandbox) estará disponível em `http://localhost:4000/graphql`.

### 3. Configurar e iniciar o Front-end

Em outro terminal, a partir da raiz do repositório:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Certifique-se de que `frontend/.env` aponta para o back-end local:

```env
VITE_BACKEND_URL=http://localhost:4000/graphql
```

A aplicação web estará disponível em `http://localhost:5173`.

---

## Fluxo de Trabalho e Roadmap

O repositório adota **Conventional Commits** e três branches permanentes documentadas em [CONTRIBUTING.md](./CONTRIBUTING.md):

- `main` — versão estável / entrega de produção
- `test` — homologação e QA
- `develop` — integração contínua de novas features

### Status das Entregas

- [x] **Back-end (10/10 requisitos obrigatórios)** — ver [backend/README.md](./backend/README.md)
- [x] **Front-end (12/12 requisitos obrigatórios)** — ver [frontend/README.md](./frontend/README.md)
- [ ] **Testes Automatizados (QA), Integração Fullstack e DevOps (CI/CD & Docker)** — planejados para a próxima fase do time
