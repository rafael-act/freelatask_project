# CLAUDE.md

Este arquivo fornece orientações ao Claude Code (claude.ai/code) ao trabalhar com o código deste repositório.

## Projeto

FreelaTask — um gerenciador de tarefas para freelancers brasileiros. Cada tarefa possui título (`titulo`), cliente (`cliente`), valor em BRL (`valor`) e um status. O dashboard exibe um resumo financeiro (total em projetos, a receber, recebido). A interface está em português do Brasil (`pt-BR`).

## Comandos

```bash
npm run dev      # servidor de desenvolvimento (Turbopack) em http://localhost:3000
npm run build    # build de produção
npm run start    # serve o build de produção
npm run lint     # next lint
```

Não há testes neste repositório.

## Arquitetura

Next.js 16 (App Router) + React 19 + Tailwind CSS v4. Apenas JavaScript — sem TypeScript.

Toda a aplicação está em [app/page.js](app/page.js) — um único componente `"use client"`. Não há backend, banco de dados ou persistência: as tarefas são mantidas em `useState` do React e resetadas para `INITIAL_TASKS` a cada recarga de página. Layout e metadados globais estão em [app/layout.js](app/layout.js); o Tailwind é importado via `@import "tailwindcss"` em [app/globals.css](app/globals.css).

Convenções principais em [app/page.js](app/page.js):
- **Status é o modelo central.** Os quatro status (`a_fazer`, `em_andamento`, `concluida`, `paga`) são definidos uma única vez no array `STATUSES`, cada um com seu `label`, `icon` e classes Tailwind para `badge`. Os botões de status, o badge e o `<select>` de nova tarefa são renderizados a partir desse array — adicione ou altere um status lá e ele se propaga por todo o sistema.
- **Totais financeiros** são derivados (não armazenados) no `useMemo` de `totais`: uma tarefa é contada como "recebida" (`recebido`) apenas quando seu status é `paga`; todo o restante é "a receber" (`aReceber`).
- **Dinheiro** é formatado pelo `Intl.NumberFormat` de nível de módulo chamado `BRL`. O campo de valor aceita vírgula decimal e é normalizado via `replace(",", ".")` em `handleAdd`.
- Exclusão passa por um modal de confirmação (estado `taskParaExcluir`), fechável com `Esc`.

O Tailwind v4 não possui `tailwind.config.js` — a configuração é feita diretamente no CSS. O alias de importação `@/*` aponta para a raiz do projeto (veja [jsconfig.json](jsconfig.json)).


## Produto
Gerenciador de tarefas para freelancers brasileiros.
Foco em simplicidade e clareza financeira.

## Regras
 - Textos sempre em português
 - Valores monetários no formato R$1.500,00
 - Componentes com tipagem explícita via interface
 - Estilo via Tailwind, sem CSS customizado
 - Não usar bibliotecas externas sem perguntar antes

### Modelo de domínio (definido em `app/page.tsx`)

- `Tarefa` — tarefa com `id`, `titulo`, `cliente`, `valor` (BRL), `status`, `prioridade`
- `Status` — `"pendente" | "em andamento" | "concluido"`
- `Prioridade` — `"baixa" | "média" | "alta"`
- `Filtro` — `Status | "todas"`

### Estrutura da UI

- Header fixo com botão "Nova Tarefa"
- Cards de resumo: valor total, recebido (concluído), a receber (em andamento)
- Barra de filtros por status com contadores
- Grid responsivo de cards de tarefas (1+2+3 colunas)
- Modal para criação de tarefa, diálogo de confirmação para exclusão

