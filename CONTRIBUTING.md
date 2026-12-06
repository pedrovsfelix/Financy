# Guia de Contribuição — Financy

Este documento define o fluxo de trabalho, padrão de branches, padrão de commits e organização das demandas do projeto **Financy**.

## Estrutura do Repositório

- `backend/` — API GraphQL (TypeScript, GraphQL, Prisma, SQLite)
- `frontend/` — Aplicação Web (TypeScript, React, Vite, GraphQL)

As issues/requisitos iniciais de cada camada estão listados nos respectivos arquivos:
- [Checklist do Back-end](./backend/README.md)
- [Checklist do Front-end](./frontend/README.md)

## Estratégia de Branches

O repositório utiliza três branches permanentes:

| Branch | Finalidade |
| --- | --- |
| `main` | Código estável pronto para produção/entrega. Recebe alterações apenas via Pull Request a partir de `test` (ou `hotfix/*`). |
| `test` | Ambiente de homologação / QA / validação integrada antes de promover para `main`. Recebe PRs de `develop`. |
| `develop` | Branch principal de integração do time de desenvolvimento. Toda nova feature ou correção nasce a partir dela. |

### Fluxo de Trabalho

1. Crie sua branch a partir de `develop`:
   - `feat/<escopo>-<descricao-curta>` (ex: `feat/backend-auth-jwt`)
   - `fix/<escopo>-<descricao-curta>` (ex: `fix/frontend-transaction-modal`)
   - `chore/<escopo>-<descricao-curta>` (ex: `chore/backend-prisma-setup`)
2. Desenvolva e faça commits seguindo **Conventional Commits**.
3. Abra um Pull Request para `develop` vinculando a issue correspondente (`Closes #<numero>`).
4. Após revisão e aprovação em `develop`, promova para `test` para validação e testes integrados.
5. Validado em `test`, abra PR de `test` para `main`.

## Padrão de Commits (Conventional Commits)

Formato:

```text
<tipo>(<escopo opcional>): <descrição curta no imperativo>
```

Tipos principais:
- `feat`: nova funcionalidade
- `fix`: correção de bug
- `chore`: configurações, dependências, tooling, infraestrutura
- `docs`: documentação
- `refactor`: refatoração sem alterar comportamento
- `test`: criação ou ajuste de testes
- `style`: formatação de código (sem alteração lógica)
- `ci`: pipelines e automações

Escopos recomendados: `backend`, `frontend`, `repo`.

Exemplos:
- `chore(backend): configure prisma with sqlite datasource`
- `feat(backend): add user registration and login mutations`
- `feat(frontend): implement dashboard layout and summary cards`
- `fix(frontend): prevent empty category submission`

## Variáveis de Ambiente

Nunca versione arquivos `.env`. Sempre que uma nova variável for adicionada ao projeto, documente-a imediatamente em:
- `backend/.env.example`
- `frontend/.env.example`
