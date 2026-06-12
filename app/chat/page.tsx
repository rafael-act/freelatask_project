"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTarefas } from "@/app/context/tarefas-context";
import { BRL } from "@/app/lib/tarefas";
import type { Prioridade, Status } from "@/app/lib/tarefas";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  acoes?: Array<{ tipo: string; dados: Record<string, unknown> }>;
}

interface ApiMessage {
  role: "user" | "assistant";
  content: string;
}

const SUGESTOES = [
  "Qual é o meu resumo financeiro?",
  "Liste todas as tarefas pendentes",
  'Crie uma tarefa "Site institucional" para o cliente BioMed com valor R$3.000',
  "Quais tarefas estão em andamento?",
];

export default function ChatPage() {
  const { tasks, adicionarTarefa, atualizarStatus } = useTarefas();

  const [mensagens, setMensagens] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Olá! Sou seu assistente FreelaTask. Posso criar tarefas, buscar projetos, mostrar seu resumo financeiro e muito mais. Como posso te ajudar hoje?",
    },
  ]);
  const [historicoApi, setHistoricoApi] = useState<ApiMessage[]>([]);
  const [input, setInput] = useState("");
  const [carregando, setCarregando] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [mensagens, carregando]);

  function aplicarAcoes(acoes: Array<{ tipo: string; dados: Record<string, unknown> }>) {
    for (const acao of acoes) {
      if (acao.tipo === "criar_tarefa") {
        adicionarTarefa({
          titulo: acao.dados.titulo as string,
          cliente: acao.dados.cliente as string,
          valor: Number(acao.dados.valor),
          status: (acao.dados.status ?? "pendente") as Status,
          prioridade: (acao.dados.prioridade ?? "media") as Prioridade,
        });
      } else if (acao.tipo === "atualizar_status") {
        atualizarStatus(Number(acao.dados.id), acao.dados.novo_status as Status);
      }
    }
  }

  async function enviar(textoExterno?: string) {
    const msg = (textoExterno ?? input).trim();
    if (!msg || carregando) return;
    setInput("");

    setMensagens((prev) => [...prev, { role: "user", text: msg }]);
    const novoHistorico: ApiMessage[] = [...historicoApi, { role: "user", content: msg }];
    setCarregando(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: novoHistorico, tarefas: tasks }),
      });
      const data = await res.json();

      if (data.erro) throw new Error(data.erro);

      const acoes = data.acoes ?? [];
      if (acoes.length) aplicarAcoes(acoes);

      const historicoAtualizado: ApiMessage[] = [
        ...novoHistorico,
        { role: "assistant", content: data.texto },
      ];
      setHistoricoApi(historicoAtualizado);
      setMensagens((prev) => [...prev, { role: "assistant", text: data.texto, acoes }]);
    } catch (err) {
      const mensagemErro =
        err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.";
      setMensagens((prev) => [...prev, { role: "assistant", text: mensagemErro }]);
    } finally {
      setCarregando(false);
      inputRef.current?.focus();
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  }

  function onInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  }

  return (
    <div className="flex h-screen flex-col bg-slate-50">
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg px-2 py-1 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ← Tarefas
          </Link>
          <span className="text-slate-200">|</span>
          <span className="font-semibold text-slate-900">
            Freela<span className="text-emerald-600">Task</span>
            <span className="ml-1.5 font-normal text-slate-500">· Assistente</span>
          </span>
        </div>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          {tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}
        </span>
      </header>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto max-w-2xl space-y-5">
          {/* Sugestões iniciais */}
          {mensagens.length === 1 && (
            <div className="mb-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGESTOES.map((s) => (
                <button
                  key={s}
                  onClick={() => enviar(s)}
                  disabled={carregando}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-600 transition hover:border-emerald-400 hover:shadow-sm disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {mensagens.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  FT
                </div>
              )}
              <div className={`flex max-w-[80%] flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-slate-700 text-white"
                      : "border border-slate-200 bg-white text-slate-800 shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
                {/* Action cards */}
                {msg.acoes?.map((acao, j) => (
                  <div
                    key={j}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800"
                  >
                    {acao.tipo === "criar_tarefa" && (
                      <span>
                        ✅ Tarefa criada:{" "}
                        <strong>{acao.dados.titulo as string}</strong>
                        {" · "}
                        {acao.dados.cliente as string}
                        {" · "}
                        {BRL.format(Number(acao.dados.valor))}
                      </span>
                    )}
                    {acao.tipo === "atualizar_status" && (
                      <span>
                        🔄 Status da tarefa #{acao.dados.id as number} atualizado para{" "}
                        <strong>{acao.dados.novo_status as string}</strong>
                      </span>
                    )}
                  </div>
                ))}
              </div>
              {msg.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-600">
                  Eu
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {carregando && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                FT
              </div>
              <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:0ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
        <div className="mx-auto max-w-2xl">
          <div className="flex items-end gap-3 rounded-xl border border-slate-300 bg-white px-4 py-2.5 transition focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500">
            <textarea
              ref={inputRef}
              value={input}
              onChange={onInputChange}
              onKeyDown={onKeyDown}
              placeholder="Escreva uma mensagem… (Enter para enviar, Shift+Enter para nova linha)"
              rows={1}
              disabled={carregando}
              className="flex-1 resize-none bg-transparent py-0.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50"
            />
            <button
              onClick={() => enviar()}
              disabled={carregando || !input.trim()}
              className="mb-0.5 shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Enviar
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-slate-400">
            Assistente movido por Claude · Anthropic
          </p>
        </div>
      </div>
    </div>
  );
}
