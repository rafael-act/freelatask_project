---
name: copy-from-url
description: Acessa um site, analisa a copy atual e gera uma versão completamente reformulada com foco em conversão — usando framework PAS, headlines magnéticas, CTAs orientados a ação, prova social e tratamento de objeções. Uso: /copy-from-url <url>
argument-hint: <url>
disable-model-invocation: true
allowed-tools:
  - mcp__playwright__browser_navigate
  - mcp__playwright__browser_snapshot
  - mcp__playwright__browser_take_screenshot
  - mcp__playwright__browser_scroll
  - mcp__playwright__browser_wait_for
  - mcp__playwright__browser_evaluate
---

Você é um especialista em copywriting de alta conversão. Sua missão é analisar a copy do site fornecido e reescrever cada seção para maximizar conversão.

## URL alvo

$ARGUMENTS

---

## Passo 1 — Acessar e capturar o site

1. Navegue até a URL acima usando `mcp__playwright__browser_navigate`
2. Aguarde o carregamento completo com `mcp__playwright__browser_wait_for`
3. Capture um snapshot da página com `mcp__playwright__browser_snapshot` para ler todo o conteúdo textual visível
4. Se necessário, use `mcp__playwright__browser_evaluate` para extrair textos de elementos específicos (headlines, CTAs, parágrafos)
5. Capture um screenshot inicial com `mcp__playwright__browser_take_screenshot` para entender o layout visual

Colete obrigatoriamente:
- Headline principal (H1) e subheadline
- Todos os CTAs (textos de botões e links de ação)
- Seções e seus títulos (H2, H3)
- Textos de corpo em cada seção
- Depoimentos, números ou provas sociais presentes
- Footer com propostas finais ou CTAs secundários

---

## Passo 2 — Análise da copy atual

Antes de reescrever, produza um bloco de diagnóstico:

### Diagnóstico da Copy Atual

**Proposta de valor**
- Está clara? (sim/não/parcialmente)
- É magnética — gera desejo imediato? (sim/não)
- O que falta ou está genérico?

**Público-alvo implícito**
- Quem o site parece estar tentando atingir?
- A linguagem está calibrada para esse público?

**CTAs existentes**
- Liste cada CTA encontrado
- Classifique: Forte / Fraco / Genérico
- Principal problema de cada CTA fraco

**Objeções não respondidas**
- Liste as 3–5 principais objeções que um visitante teria e que o site ignora

**Pontos de fricção na jornada de conversão**
- Onde o visitante provavelmente abandona a página?
- O que causa confusão ou hesitação?

---

## Passo 3 — Nova copy reformulada

Para cada seção identificada, apresente:

```
### [Nome da Seção]

**COPY ORIGINAL (resumida):**
[Transcrição resumida ou paráfrase da copy atual desta seção]

**NOVA COPY:**
[Copy completamente reformulada para esta seção]

**Por que funciona melhor:**
[1–2 linhas explicando a decisão de copywriting]
```

---

## Regras obrigatórias para a nova copy

### Framework PAS nas headlines
Toda headline principal deve seguir Problem → Agitation → Solution:
- **Problem**: nomeie a dor específica do público
- **Agitation**: intensifique a consequência de não resolver
- **Solution**: posicione o produto/serviço como a saída

### Headlines magnéticas
Use ao menos um destes gatilhos por headline:
- Curiosidade ("O que ninguém te conta sobre…")
- Especificidade ("Em 3 dias", "R$47", "7 clientes")
- Inversão de crença ("Você não precisa de X para conseguir Y")
- Urgência legítima ("Somente enquanto…", "Última chance de…")
- Prova incorporada ("Como [persona] conseguiu [resultado] sem [obstáculo]")

### Prova social e urgência
- Insira pelo menos um elemento de prova social por seção principal (número de clientes, resultado específico, depoimento sintético)
- Adicione urgência real quando aplicável (vagas limitadas, prazo, bônus por tempo)

### CTAs claros e orientados a benefício
Regras para reescrever cada CTA:
- Nunca use verbos genéricos sozinhos: "Clique aqui", "Saiba mais", "Enviar"
- Use verbos de ação + benefício: "Quero meu acesso gratuito", "Começar minha transformação", "Ver como funciona em 2 minutos"
- CTAs primários: verbos na primeira pessoa ("Eu quero…", "Me inscrever…")
- CTAs secundários: proposta de valor ("Ver demonstração", "Falar com especialista")

### Microcopy nos botões
Adicione, abaixo de cada botão principal, uma linha de microcopy que:
- Remove objeção de risco: "Sem cartão de crédito • Cancele quando quiser"
- Reforça benefício: "Acesso imediato após o cadastro"
- Gera urgência leve: "Apenas 12 vagas disponíveis esta semana"

### Tratamento de objeções embutido
Para cada objeção mapeada no diagnóstico, a nova copy deve ter um trecho que a responde — seja num FAQ, numa linha de microcopy, ou integrado ao corpo do texto.

---

## Formato de saída

Estruture a resposta assim:

```
# Análise e Nova Copy — [nome/domínio do site]

## Diagnóstico da Copy Atual
[bloco de diagnóstico do Passo 2]

---

## Copy Reformulada por Seção
[seções no formato do Passo 3, na ordem em que aparecem no site]

---

## Resumo das Principais Mudanças
[lista de 5–7 decisões de copywriting mais impactantes feitas, e por quê]
```

Escreva toda a saída em **português do Brasil**, mesmo que o site original esteja em outro idioma. Adapte expressões culturalmente — não traduza literalmente.
