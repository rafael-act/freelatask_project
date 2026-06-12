import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { BRL } from "@/app/lib/tarefas";
import type { Tarefa } from "@/app/lib/tarefas";

const anthropic = new Anthropic();

const TOOLS: Anthropic.Tool[] = [
  {
    name: "criar_tarefa",
    description: "Cria uma nova tarefa de freela para o usuário",
    input_schema: {
      type: "object",
      properties: {
        titulo: { type: "string", description: "Título da tarefa" },
        cliente: { type: "string", description: "Nome do cliente" },
        valor: { type: "number", description: "Valor em reais (número, ex: 1500)" },
        status: {
          type: "string",
          enum: ["pendente", "em andamento", "concluido"],
          description: "Status inicial (padrão: pendente)",
        },
        prioridade: {
          type: "string",
          enum: ["baixa", "media", "alta"],
          description: "Prioridade (padrão: media)",
        },
      },
      required: ["titulo", "cliente", "valor"],
    },
  },
  {
    name: "buscar_tarefas",
    description: "Busca e filtra as tarefas existentes do usuário",
    input_schema: {
      type: "object",
      properties: {
        cliente: { type: "string", description: "Filtrar por nome do cliente (busca parcial)" },
        status: {
          type: "string",
          enum: ["pendente", "em andamento", "concluido"],
          description: "Filtrar por status",
        },
        prioridade: {
          type: "string",
          enum: ["baixa", "media", "alta"],
          description: "Filtrar por prioridade",
        },
      },
    },
  },
  {
    name: "obter_resumo_financeiro",
    description: "Retorna o resumo financeiro: total em projetos, a receber e recebido",
    input_schema: { type: "object", properties: {} },
  },
  {
    name: "atualizar_status",
    description: "Atualiza o status de uma tarefa existente pelo ID",
    input_schema: {
      type: "object",
      properties: {
        id: { type: "number", description: "ID numérico da tarefa" },
        novo_status: {
          type: "string",
          enum: ["pendente", "em andamento", "concluido"],
          description: "Novo status",
        },
      },
      required: ["id", "novo_status"],
    },
  },
];

type ToolInput = Record<string, unknown>;

function executarFerramenta(nome: string, input: ToolInput, tarefas: Tarefa[]) {
  if (nome === "buscar_tarefas") {
    let resultado = [...tarefas];
    if (input.cliente)
      resultado = resultado.filter((t) =>
        t.cliente.toLowerCase().includes((input.cliente as string).toLowerCase())
      );
    if (input.status) resultado = resultado.filter((t) => t.status === input.status);
    if (input.prioridade) resultado = resultado.filter((t) => t.prioridade === input.prioridade);
    return { tarefas: resultado, total: resultado.length };
  }

  if (nome === "obter_resumo_financeiro") {
    const total = tarefas.reduce((acc, t) => acc + t.valor, 0);
    const aReceber = tarefas
      .filter((t) => t.status !== "concluido")
      .reduce((acc, t) => acc + t.valor, 0);
    return {
      totalEmProjetos: BRL.format(total),
      aReceber: BRL.format(aReceber),
      recebido: BRL.format(total - aReceber),
      quantidadeDeTarefas: tarefas.length,
    };
  }

  return null;
}

interface ApiMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { erro: "ANTHROPIC_API_KEY não configurada. Adicione-a ao arquivo .env.local" },
      { status: 500 }
    );
  }

  try {
    const { messages, tarefas } = (await request.json()) as {
      messages: ApiMessage[];
      tarefas: Tarefa[];
    };

    const systemPrompt = `Você é um assistente pessoal de gerenciamento de projetos para freelancers brasileiros no FreelaTask.

Você pode ajudar o usuário a:
- Criar novas tarefas de freela
- Buscar e filtrar tarefas existentes
- Verificar o resumo financeiro (total, a receber, recebido)
- Atualizar o status de uma tarefa

Seja direto, amigável e responda sempre em português do Brasil. Confirme as ações realizadas com clareza, incluindo valores formatados em R$.

Estado atual das tarefas (${tarefas.length} no total):
${JSON.stringify(tarefas, null, 2)}`;

    const acoes: Array<{ tipo: string; dados: ToolInput }> = [];
    let loopMessages: Anthropic.MessageParam[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    let resposta = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      tools: TOOLS,
      messages: loopMessages,
    });

    let iteracoes = 0;
    while (resposta.stop_reason === "tool_use" && iteracoes < 5) {
      iteracoes++;
      const toolUseBlocks = resposta.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === "tool_use"
      );

      loopMessages = [...loopMessages, { role: "assistant", content: resposta.content }];

      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const tool of toolUseBlocks) {
        const input = tool.input as ToolInput;

        if (tool.name === "criar_tarefa" || tool.name === "atualizar_status") {
          acoes.push({ tipo: tool.name, dados: input });
          const confirmacao =
            tool.name === "criar_tarefa"
              ? {
                  sucesso: true,
                  mensagem: `Tarefa "${input.titulo}" para ${input.cliente} (${BRL.format(input.valor as number)}) criada com sucesso.`,
                }
              : { sucesso: true, mensagem: `Status da tarefa #${input.id} atualizado para "${input.novo_status}".` };
          toolResults.push({
            type: "tool_result",
            tool_use_id: tool.id,
            content: JSON.stringify(confirmacao),
          });
        } else {
          const resultado = executarFerramenta(tool.name, input, tarefas);
          toolResults.push({
            type: "tool_result",
            tool_use_id: tool.id,
            content: JSON.stringify(resultado),
          });
        }
      }

      loopMessages.push({ role: "user", content: toolResults });

      resposta = await anthropic.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system: systemPrompt,
        tools: TOOLS,
        messages: loopMessages,
      });
    }

    const texto = resposta.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    return NextResponse.json({ texto, acoes });
  } catch (error) {
    console.error("Erro na rota de chat:", error);
    return NextResponse.json({ erro: "Erro interno do servidor. Tente novamente." }, { status: 500 });
  }
}
