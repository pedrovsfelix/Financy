# Back-end

## Use este checklist para ajudar a organizar a sua entrega

- [x] O usuário pode criar uma conta e fazer login
- [x] O usuário pode ver e gerenciar apenas as transações e categorias criadas por ele
- [x] Deve ser possível criar uma transação
- [x] Deve ser possível deletar uma transação
- [x] Deve ser possível editar uma transação
- [x] Deve ser possível listar todas as transações
- [x] Deve ser possível criar uma categoria
- [x] Deve ser possível deletar uma categoria
- [x] Deve ser possível editar uma categoria
- [x] Deve ser possível listar todas as categorias

---

## Como executar localmente

### Pré-requisitos

- Node.js 20+ e npm

### 1. Instalar dependências

```bash
cd backend
npm install
```

### 2. Configurar variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e preencha o segredo JWT (`JWT_SECRET`):

```bash
cp .env.example .env
```

Variáveis disponíveis:

| Variável | Obrigatória | Descrição |
| --- | :---: | --- |
| `DATABASE_URL` | Sim | URL do banco SQLite (padrão: `file:./dev.db`) |
| `JWT_SECRET` | Sim | Segredo usado para assinar e validar tokens JWT |
| `PORT` | Não | Porta HTTP do servidor (padrão: `4000`) |
| `CORS_ORIGIN` | Não | Origem permitida no CORS (padrão: `http://localhost:5173`) |

### 3. Executar migrations e gerar o Prisma Client

```bash
npm run prisma:migrate
npm run prisma:generate
```

*(Opcional)* Popular usuário inicial de desenvolvimento (`admin@financy.com` / `admin123`):

```bash
npm run prisma:seed
```

### 4. Iniciar o servidor

Modo desenvolvimento (hot-reload):

```bash
npm run dev
```

Build e execução de produção:

```bash
npm run build
npm start
```

A API GraphQL (com Apollo Sandbox em desenvolvimento) estará disponível em:

```text
http://localhost:4000/graphql
```
