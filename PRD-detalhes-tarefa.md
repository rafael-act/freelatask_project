# PRD — Drawer de Detalhes da Tarefa

## Metadados

- **Produto:** FreelaTask
- **Data:** 09/06/2026
- **Status:** Rascunho
- **Autor:** rafael.castro@nstech.com.br
- **Versão:** 1.0

---

## 1. Visão Geral

O FreelaTask é um gerenciador de tarefas para freelancers brasileiros que fornece clareza financeira e controle operacional sobre projetos. Atualmente, cada tarefa é representada por um card compacto no grid principal que exibe apenas os campos essenciais: título, cliente, valor, status e prioridade. Não há forma de acessar ou registrar informações complementares de um projeto — como descrição detalhada, prazo de entrega, histórico de mudanças e notas livres.

Esta funcionalidade introduz um **Drawer Lateral de Detalhes da Tarefa**: um painel deslizante que abre à direita da tela ao clicar em um card, exibindo e permitindo editar todos os campos da tarefa — incluindo campos novos — sem interromper o contexto do grid principal.

---

## 2. Problema

### Situação atual

O card de tarefa no grid exibe apenas um subconjunto das informações relevantes para o freelancer acompanhar um projeto. Campos como descrição do escopo, prazo acordado, data de criação e observações não têm lugar na UI atual. O freelancer é forçado a manter essas informações em ferramentas externas (bloco de notas, WhatsApp, e-mail), criando fragmentação de contexto e risco de perda de informação.

### Impacto no usuário

- Sem descrição: o freelancer não registra o escopo combinado com o cliente dentro da ferramenta.
- Sem prazo: não há visibilidade de urgência fora da prioridade qualitativa (alta/média/baixa).
- Sem histórico: mudanças de status ou valor são silenciosas — não há rastro de quando ou o que mudou.
- Sem notas: observações rápidas (ex: "cliente pediu revisão por e-mail em 05/06") precisam ser mantidas fora do sistema.

### Por que agora

O modelo de domínio atual (`titulo`, `cliente`, `valor`, `status`, `prioridade`) já está estável. A próxima camada de valor é profundidade por tarefa, não mais largura de funcionalidades horizontais.

---

## 3. Objetivos

**Objetivo principal (SMART):**
Permitir que o freelancer acesse, edite e registre todas as informações relevantes de uma tarefa específica — incluindo descrição, prazo, notas e histórico de mudanças — por meio de um drawer lateral, sem sair do contexto do grid, até o fim do ciclo de desenvolvimento desta versão.

**Objetivos secundários:**
- Reduzir a dependência de ferramentas externas para registro de informações de projeto.
- Criar rastro auditável de mudanças relevantes (status, valor, prioridade) sem esforço manual do usuário.
- Manter a leveza da interface: o grid principal não deve ser alterado estruturalmente.

---

## 4. Usuários-Alvo

### Persona primária — Freelancer autônomo brasileiro

- Atua em áreas como design, desenvolvimento, redação, consultoria ou marketing digital.
- Gerencia entre 3 e 15 projetos simultâneos de diferentes clientes.
- Precisa de visão financeira clara e controle operacional leve.
- Usa a ferramenta principalmente no desktop/notebook durante o dia de trabalho.
- Valoriza velocidade de acesso à informação sem ter que navegar para outra página.

### Casos de uso primários

1. Abrir o drawer para consultar o escopo e prazo de uma tarefa antes de uma reunião com o cliente.
2. Atualizar o status de uma tarefa diretamente no drawer após concluir uma entrega.
3. Adicionar uma nota livre registrando uma solicitação de revisão do cliente.
4. Verificar o histórico de mudanças para lembrar quando um projeto mudou de "em andamento" para "concluída".

### Casos de uso secundários

1. Corrigir o valor de uma tarefa após negociação com o cliente.
2. Atualizar o prazo de entrega após alinhamento com o cliente.

---

## 5. User Stories

**US-01** — Como freelancer, quero clicar em um card de tarefa e ver todos os seus detalhes em um painel lateral, para não precisar sair do contexto do grid principal.

**US-02** — Como freelancer, quero visualizar e editar a descrição de uma tarefa no drawer, para registrar o escopo combinado com meu cliente dentro da própria ferramenta.

**US-03** — Como freelancer, quero ver o prazo de entrega de uma tarefa e poder editá-lo, para ter visibilidade de urgência além da prioridade qualitativa.

**US-04** — Como freelancer, quero ver a data de criação da tarefa, para saber há quanto tempo aquele projeto está em aberto.

**US-05** — Como freelancer, quero adicionar notas livres a uma tarefa, para registrar observações rápidas como pedidos do cliente ou lembretes pessoais.

**US-06** — Como freelancer, quero que o histórico de mudanças seja gerado automaticamente quando eu altero status, valor ou prioridade, para ter rastro auditável sem esforço manual.

**US-07** — Como freelancer, quero fechar o drawer pressionando Esc ou clicando fora dele, para voltar ao grid de forma rápida.

**US-08** — Como freelancer, quero editar qualquer campo diretamente no drawer sem precisar clicar em um botão "Editar" separado, para reduzir fricção nas atualizações de rotina.

---

## 6. Requisitos Funcionais

### RF-01 — Abertura do Drawer

- Clicar em qualquer área do card de tarefa (exceto botões de ação existentes como excluir) abre o drawer lateral.
- Apenas um drawer pode estar aberto por vez. Abrir o drawer de outro card fecha o anterior.
- O drawer desliza da borda direita da tela com animação de entrada (slide-in).

### RF-02 — Campos exibidos no Drawer

O drawer exibe todos os campos da tarefa, organizados em seções:

| Campo | Tipo | Editável | Observação |
|---|---|---|---|
| Título | Texto curto | Sim | Campo obrigatório |
| Cliente | Texto curto | Sim | Campo obrigatório |
| Valor | Numérico (BRL) | Sim | Aceita vírgula decimal; formato R$ 1.500,00 |
| Status | Select | Sim | Mesmos 4 status do sistema atual |
| Prioridade | Select | Sim | Baixa / Média / Alta |
| Descrição | Texto longo (textarea) | Sim | Opcional; placeholder: "Descreva o escopo do projeto..." |
| Prazo | Data (date picker) | Sim | Opcional; formato DD/MM/AAAA na exibição |
| Data de criação | Data (somente leitura) | Não | Gerada automaticamente ao criar a tarefa |
| Notas | Texto longo (textarea) | Sim | Campo livre; opcional |
| Histórico de mudanças | Lista cronológica | Não | Gerado automaticamente pelo sistema |

### RF-03 — Edição Inline

- Todos os campos editáveis podem ser alterados diretamente no drawer, sem necessidade de botão "Editar".
- Campos de texto (`titulo`, `cliente`, `descricao`, `notas`) entram em modo de edição ao receber foco (click ou tab).
- Campos `select` (`status`, `prioridade`) são renderizados como `<select>` nativos ou componente equivalente sempre visíveis.
- Campo `valor` é um `<input type="text">` que aceita vírgula decimal, normalizado para ponto ao salvar.
- Campo `prazo` é um `<input type="date">` com exibição formatada em DD/MM/AAAA.

### RF-04 — Persistência das Edições

- As alterações são aplicadas ao estado React (`useState`) imediatamente ao sair do campo (evento `onBlur`) ou ao confirmar (Enter em campos de linha única).
- Não há botão "Salvar" — a edição é contínua e imediata (auto-save no estado local).
- O card no grid reflete as mudanças em tempo real enquanto o drawer está aberto.

### RF-05 — Histórico de Mudanças

- O histórico é uma lista de entradas geradas automaticamente, sem ação manual do usuário.
- Entradas são criadas quando os seguintes campos são alterados: `status`, `valor`, `prioridade`.
- Formato de cada entrada: `[DD/MM/AAAA HH:MM] Campo alterado de "Valor Anterior" para "Novo Valor"`.
- O histórico é exibido em ordem cronológica decrescente (mais recente primeiro).
- O histórico é armazenado no estado da tarefa como um array de objetos `{ campo, de, para, timestamp }`.
- Entradas de histórico não podem ser editadas ou excluídas pelo usuário.

### RF-06 — Campo "Data de Criação"

- Gerada automaticamente com `new Date()` no momento em que `handleAdd` cria a tarefa.
- Exibida em formato `DD/MM/AAAA` no drawer.
- Somente leitura — sem interação.

### RF-07 — Fechamento do Drawer

- O drawer fecha ao: pressionar `Esc`, clicar no botão "X" no cabeçalho do drawer, ou clicar no overlay semitransparente à esquerda do drawer.
- O foco retorna ao card que originou a abertura (acessibilidade).

### RF-08 — Comportamento do Grid com Drawer Aberto

- O grid principal permanece visível e funcional enquanto o drawer está aberto.
- O overlay semitransparente cobre o grid para indicar foco no drawer, mas não bloqueia scroll.
- A largura do drawer não empurra o grid — ele sobrepõe o conteúdo via posição `fixed`.

---

## 7. Especificação de UI/UX

### 7.1 Layout Geral do Drawer

```
┌─────────────────────────────────────────────────────────────────┐
│  [Grid Principal — visível, coberto por overlay semitransparente]│
│                                          ┌──────────────────────┐│
│                                          │  [Header do Drawer]  ││
│                                          │  Título da Tarefa  X ││
│                                          │──────────────────────││
│                                          │  [Seção: Informações]││
│                                          │  Cliente             ││
│                                          │  Valor               ││
│                                          │  Status              ││
│                                          │  Prioridade          ││
│                                          │  Prazo               ││
│                                          │  Data de Criação     ││
│                                          │──────────────────────││
│                                          │  [Seção: Descrição]  ││
│                                          │  textarea            ││
│                                          │──────────────────────││
│                                          │  [Seção: Notas]      ││
│                                          │  textarea            ││
│                                          │──────────────────────││
│                                          │  [Seção: Histórico]  ││
│                                          │  entrada mais recente││
│                                          │  entrada anterior    ││
│                                          └──────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 Dimensões e Posicionamento

- Largura do drawer: `w-96` (384px) em desktop; `w-full` em mobile (< 640px).
- Posição: `fixed`, `top-0`, `right-0`, `h-full` — altura total da viewport.
- Z-index: acima do overlay, abaixo de outros modais (ex: modal de confirmação de exclusão).
- Scroll interno independente quando o conteúdo ultrapassar a altura da viewport.

### 7.3 Animação

- Entrada: `translate-x-full` → `translate-x-0` com `transition-transform duration-300 ease-out`.
- Saída: `translate-x-0` → `translate-x-full` com `transition-transform duration-200 ease-in`.

### 7.4 Overlay

- `fixed inset-0` com `bg-black/40` (Tailwind v4: `bg-black/40`).
- `z-index` menor que o drawer.
- Clicável para fechar o drawer.

### 7.5 Cabeçalho do Drawer

- Exibe o título da tarefa como heading (`<h2>`).
- Botão "X" (`aria-label="Fechar detalhes"`) alinhado à direita.
- Sticky dentro do drawer durante o scroll.

### 7.6 Seções Internas

O conteúdo do drawer é dividido em 4 seções com separadores visuais (`border-t`):

1. **Informações** — campos estruturados: Cliente, Valor, Status, Prioridade, Prazo, Data de Criação.
2. **Descrição** — textarea de altura auto-expansiva com label "Descrição do projeto".
3. **Notas** — textarea de altura auto-expansiva com label "Notas e observações".
4. **Histórico de Mudanças** — lista de entradas em ordem decrescente; se vazio, exibe "Nenhuma alteração registrada ainda."

### 7.7 Estados Visuais dos Campos Editáveis

- Estado padrão (não focado): texto simples com underline sutil ou borda `border-transparent`.
- Estado focado: borda `border-blue-500` (ou cor primária do sistema) com anel de foco para acessibilidade.
- Hover: fundo levemente destacado para indicar que o campo é editável.

---

## 8. Requisitos Não-Funcionais

### RNF-01 — Performance

- A abertura do drawer deve ocorrer em menos de 100ms após o clique no card (sem chamadas externas).
- A re-renderização do grid ao editar um campo no drawer não deve causar jank visual perceptível.

### RNF-02 — Acessibilidade

- O drawer deve ser acessível via teclado: Tab navega entre campos, Esc fecha o drawer.
- Uso de `role="dialog"`, `aria-modal="true"`, `aria-label="Detalhes da tarefa"` no elemento raiz do drawer.
- Foco deve ser capturado dentro do drawer enquanto ele estiver aberto (focus trap).
- Ao fechar, o foco retorna ao card que originou a abertura.

### RNF-03 — Responsividade

- Em viewports menores que 640px (`sm`), o drawer ocupa 100% da largura da tela.
- Em viewports maiores, o drawer ocupa 384px fixos na borda direita.

### RNF-04 — Consistência Visual

- O drawer deve seguir a paleta de cores, tipografia e espaçamentos já definidos via Tailwind CSS v4 no projeto.
- Sem CSS customizado fora do Tailwind.
- Sem novas bibliotecas externas (ex: date pickers de terceiros) — usar `<input type="date">` nativo com formatação manual para exibição.

### RNF-05 — Persistência

- Nenhuma persistência em backend — todas as mudanças ficam no `useState` do React e são perdidas ao recarregar a página. Comportamento consistente com o restante da aplicação.

---

## 9. Fora do Escopo

- **Persistência em localStorage ou backend:** esta versão mantém o comportamento atual — dados em memória apenas.
- **Comentários ou threads de discussão por tarefa:** notas é um campo de texto livre, não um sistema de comentários.
- **Anexos ou upload de arquivos:** sem suporte a imagens, PDFs ou outros arquivos nesta versão.
- **Notificações de prazo:** o prazo é apenas um campo informativo; sem alertas automáticos.
- **Edição do histórico de mudanças:** o histórico é imutável pelo usuário.
- **Drawer em dispositivos mobile com gestos de swipe:** interação via tap/click apenas.
- **Pesquisa ou filtro por conteúdo de descrição/notas:** a busca não faz parte desta versão.
- **Múltiplos drawers abertos simultaneamente:** apenas um drawer por vez.

---

## 10. Critérios de Aceite

**CA-01 — Abertura do Drawer**
DADO que o freelancer está na tela principal com o grid de tarefas
QUANDO ele clica no corpo de um card de tarefa
ENTÃO o drawer lateral desliza da borda direita da tela, exibindo todos os campos da tarefa selecionada.

**CA-02 — Campos Completos no Drawer**
DADO que o drawer está aberto para uma tarefa
QUANDO o freelancer visualiza o painel
ENTÃO ele vê os campos: título, cliente, valor (formatado como R$ X.XXX,XX), status, prioridade, prazo, data de criação, descrição, notas e histórico de mudanças.

**CA-03 — Edição do Título**
DADO que o drawer está aberto
QUANDO o freelancer clica no campo título, altera o texto e sai do campo (blur)
ENTÃO o card correspondente no grid reflete o novo título imediatamente.

**CA-04 — Edição do Status e Geração de Histórico**
DADO que o drawer está aberto e o status atual é "Em andamento"
QUANDO o freelancer altera o status para "Concluída"
ENTÃO o badge do card no grid é atualizado E uma nova entrada é adicionada ao histórico com o formato "[DD/MM/AAAA HH:MM] Status alterado de 'Em andamento' para 'Concluída'".

**CA-05 — Edição do Valor e Geração de Histórico**
DADO que o drawer está aberto e o valor atual é R$ 2.000,00
QUANDO o freelancer altera o valor para "2500" e sai do campo
ENTÃO o valor exibido no card e no drawer é R$ 2.500,00 E uma entrada de histórico é gerada.

**CA-06 — Campo Prazo**
DADO que o drawer está aberto e o prazo está vazio
QUANDO o freelancer preenche o campo de prazo com uma data válida
ENTÃO a data é salva na tarefa e exibida no formato DD/MM/AAAA no drawer.

**CA-07 — Campo Notas**
DADO que o drawer está aberto
QUANDO o freelancer digita texto no campo "Notas e observações" e sai do campo
ENTÃO o texto é salvo na tarefa (estado React) sem gerar entrada de histórico.

**CA-08 — Data de Criação Somente Leitura**
DADO que o drawer está aberto
QUANDO o freelancer tenta editar o campo "Data de criação"
ENTÃO o campo não responde a interações de edição — é somente exibição.

**CA-09 — Histórico Vazio**
DADO que uma tarefa foi criada agora e nenhum campo rastreado foi alterado
QUANDO o freelancer abre o drawer dessa tarefa
ENTÃO a seção "Histórico de Mudanças" exibe "Nenhuma alteração registrada ainda."

**CA-10 — Fechamento com Esc**
DADO que o drawer está aberto
QUANDO o freelancer pressiona a tecla Esc
ENTÃO o drawer fecha com animação de saída e o foco retorna ao card que estava selecionado.

**CA-11 — Fechamento com Overlay**
DADO que o drawer está aberto
QUANDO o freelancer clica no overlay semitransparente fora do drawer
ENTÃO o drawer fecha.

**CA-12 — Um Drawer por Vez**
DADO que o drawer da Tarefa A está aberto
QUANDO o freelancer clica no card da Tarefa B
ENTÃO o drawer fecha para a Tarefa A e abre imediatamente para a Tarefa B.

**CA-13 — Responsividade Mobile**
DADO que o freelancer acessa a aplicação em uma viewport menor que 640px
QUANDO ele abre o drawer de uma tarefa
ENTÃO o drawer ocupa 100% da largura da tela.

**CA-14 — Botões de Ação do Card Não Abrem o Drawer**
DADO que o card possui um botão de exclusão
QUANDO o freelancer clica no botão de exclusão
ENTÃO o modal de confirmação de exclusão é exibido E o drawer NÃO é aberto.

---

## 11. Dependências

### 11.1 Dependências Técnicas

- **`app/page.js`** — arquivo único que concentra toda a lógica. As seguintes partes serão afetadas:
  - `INITIAL_TASKS`: adicionar os campos `descricao`, `prazo`, `dataCriacao`, `notas`, `historico` ao modelo de tarefa.
  - `handleAdd`: preencher `dataCriacao: new Date().toISOString()` e inicializar `historico: []`, `notas: ""`, `descricao: ""`, `prazo: ""`.
  - Novo handler `handleUpdateTask(id, campo, novoValor)`: atualiza um campo específico da tarefa e, se o campo for `status`, `valor` ou `prioridade`, appenda uma entrada ao array `historico` da tarefa.
  - Novo estado `tarefaAberta` (tipo: `id | null`): controla qual drawer está aberto.
  - Novo componente interno `DrawerDetalhes({ tarefa, onClose, onUpdate })`.
  - Evento `onClick` nos cards deve diferenciar clique no corpo (abre drawer) vs. clique em botões de ação (não abre drawer) via `stopPropagation`.

- **`app/globals.css`** — sem alterações previstas.
- **`app/layout.js`** — sem alterações previstas.

### 11.2 Dependências de Produto

- A funcionalidade de exclusão de tarefa (modal de confirmação existente) deve continuar funcionando independentemente do drawer.
- Os totais financeiros do dashboard devem reagir em tempo real a mudanças de status/valor feitas no drawer.

---

## 12. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Adição de campos novos ao modelo quebra renderização dos cards existentes | Média | Alto | Inicializar todos os novos campos com valores padrão em `INITIAL_TASKS` e no `handleAdd`; garantir que campos opcionais renderizem com fallback |
| Focus trap no drawer impede acesso ao restante da página por usuários de teclado | Baixa | Médio | Implementar focus trap com escape via Esc; testar navegação por teclado antes de concluir |
| Re-renderização do grid ao editar campos no drawer causa performance degradada | Baixa | Médio | Usar `useCallback` no handler de atualização e garantir que o grid não re-renderize desnecessariamente via `React.memo` nos cards se necessário |
| Campo `prazo` com `<input type="date">` tem aparência inconsistente entre navegadores | Alta | Baixo | Aceitar inconsistência visual nesta versão; documentar como evolução futura a adoção de um date picker customizado |
| Histórico crescendo indefinidamente em sessões longas sem persistência | Baixa | Baixo | Sem impacto prático dado que o estado é resetado a cada recarga; documentar como consideração para versão com persistência |

---

## 13. Métricas de Sucesso

Como o FreelaTask não possui backend nem telemetria nesta versão, as métricas são observacionais e qualitativas para o ciclo atual:

- **Adoção funcional:** o drawer é aberto ao menos uma vez por sessão de uso (observável via feedback do usuário).
- **Completude de informação:** ao menos 50% das tarefas criadas em uma sessão possuem descrição preenchida (observável via inspeção manual do estado em dev).
- **Redução de fricção:** o freelancer consegue atualizar status, valor e prazo de uma tarefa em menos de 10 segundos após abrir o drawer.
- **Ausência de regressão:** todas as funcionalidades existentes (adicionar tarefa, excluir tarefa, filtrar por status, dashboard financeiro) continuam funcionando após a implementação.

Para versões futuras com persistência, métricas quantitativas sugeridas:
- Taxa de abertura de drawer por sessão.
- Percentual de tarefas com descrição preenchida.
- Tempo médio entre criação da tarefa e primeira edição via drawer.

---

## 14. Considerações Técnicas

### Alinhamento com a arquitetura atual

- **Sem backend:** todas as alterações persistem apenas no `useState` — comportamento intencional e consistente.
- **Componente único:** o drawer será implementado como componente interno em `app/page.js`, mantendo a convenção do projeto. Caso o arquivo ultrapasse ~400 linhas com adição de lógica, avaliar extração para `app/components/DrawerDetalhes.js` (sem alterar o `"use client"` no topo).
- **Tailwind CSS v4:** sem `tailwind.config.js`; usar classes utilitárias diretamente. Animações de slide via `transition-transform`.
- **Formatação de datas:** usar `Intl.DateTimeFormat` com locale `pt-BR` para exibição, consistente com o `Intl.NumberFormat` já usado para valores monetários.
- **Sem TypeScript:** sem interfaces ou tipos explícitos — usar comentários JSDoc se necessário para documentar a forma do objeto `historico`.

### Estrutura sugerida para o modelo estendido de Tarefa

```js
// Estrutura de um objeto tarefa após esta funcionalidade
{
  id: Date.now(),
  titulo: "",
  cliente: "",
  valor: 0,
  status: "a_fazer",
  prioridade: "media",
  // Campos novos:
  descricao: "",
  prazo: "",            // string ISO date "YYYY-MM-DD" ou ""
  dataCriacao: "",      // string ISO datetime, gerada em handleAdd
  notas: "",
  historico: [
    // { campo: "status", de: "a_fazer", para: "em_andamento", timestamp: "2026-06-09T14:30:00" }
  ]
}
```

### Handler sugerido para atualização com histórico

```js
const handleUpdateTask = useCallback((id, campo, novoValor) => {
  const CAMPOS_COM_HISTORICO = ["status", "valor", "prioridade"];
  setTarefas(prev => prev.map(t => {
    if (t.id !== id) return t;
    const entrada = CAMPOS_COM_HISTORICO.includes(campo)
      ? [{ campo, de: t[campo], para: novoValor, timestamp: new Date().toISOString() }]
      : [];
    return { ...t, [campo]: novoValor, historico: [...t.historico, ...entrada] };
  }));
}, []);
```

---

## 15. Glossário

| Termo | Definição |
|---|---|
| Drawer | Painel lateral deslizante que aparece sobre o conteúdo principal sem navegar para outra página |
| Histórico de mudanças | Registro automático e cronológico de alterações em campos rastreados de uma tarefa |
| Notas | Campo de texto livre para observações informais do freelancer sobre a tarefa |
| Prazo | Data-limite de entrega acordada com o cliente, registrada pelo freelancer |
| Data de criação | Data e hora em que a tarefa foi adicionada ao sistema na sessão atual |
| Auto-save | Salvamento automático ao sair de um campo, sem necessidade de botão "Salvar" explícito |
| Focus trap | Comportamento de acessibilidade que mantém o foco do teclado dentro de um componente modal/drawer enquanto este está aberto |
| BRL | Real Brasileiro — moeda utilizada para todos os valores monetários no sistema |
