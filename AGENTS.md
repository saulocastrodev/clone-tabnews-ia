# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia** — projeto do curso de IA do Filipe Deschamps (ver `README.md`).

## Stack

- Next.js com App Router
- JavaScript puro (sem TypeScript), CSS global sem framework

## Convenções

- Interface e textos em português (pt-BR)
- Mensagens de commit em português

## Testes

- Toda rota (página ou API) precisa de um teste E2E em `tests/`. O teste sobe o servidor de produção e acessa o banco de verdade, sem mocks.
- `npm test` roda tudo (Vitest). O servidor e o build são preparados em `tests/global-setup.js`.
- O banco local vem do `docker-compose.yml`; as credenciais ficam no `.env.development`, que não vai para o git.
