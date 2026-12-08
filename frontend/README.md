# Front-end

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
- [x] É obrigatória a criação de uma aplicação React usando GraphQL para consultas na API e Vite como bundler
- [x] Siga o mais fielmente possível o layout do Figma

---

## Como executar localmente

### Pré-requisitos

- Node.js 20+ e npm
- API do `backend/` rodando localmente (padrão: `http://localhost:4000/graphql`)

### 1. Instalar dependências

```bash
cd frontend
npm install
```

### 2. Configurar variáveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

Variáveis disponíveis:

| Variável | Obrigatória | Descrição |
| --- | :---: | --- |
| `VITE_BACKEND_URL` | Sim | URL da API GraphQL do back-end (padrão: `http://localhost:4000/graphql`) |

### 3. Iniciar a aplicação

Modo desenvolvimento (Vite):

```bash
npm run dev
```

Verificação de tipos e build de produção:

```bash
npm run typecheck
npm run build
npm run preview
```

A aplicação estará disponível em:

```text
http://localhost:5173
```
