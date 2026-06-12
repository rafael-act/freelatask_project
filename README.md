# FreelaTask

Gerenciador de tarefas para freelancers brasileiros, feito com **Next.js** (App Router) e **Tailwind CSS v4**.

Cada tarefa tem: **título**, **cliente**, **valor em R$** e **status** (A fazer, Em andamento, Concluída, Paga). O painel ainda mostra um resumo financeiro (total em projetos, a receber e recebido).

## Como rodar

```bash
npm install
npm run dev
```

Abra http://localhost:3000

## Build de produção

```bash
npm run build
npm run start
```

## Stack

- Next.js 15 (App Router)
- React 19
- Tailwind CSS v4

> Os dados ficam em memória (estado React). Recarregar a página restaura as 3 tarefas de exemplo.
