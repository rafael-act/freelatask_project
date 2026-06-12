"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useTarefas } from "@/app/context/tarefas-context";
import {
  BRL,
  PRIORITIES,
  STATUSES,
  priorityInfo,
  statusInfo,
} from "@/app/lib/tarefas";
import type { Prioridade, Status, Tarefa } from "@/app/lib/tarefas";

const MES_ATUAL = new Date().toISOString().slice(0, 7);

export default function Home() {
  const { tasks, adicionarTarefa, removerTarefa, atualizarStatus } = useTarefas();
  const [titulo, setTitulo] = useState("");
  const [cliente, setCliente] = useState("");
  const [valor, setValor] = useState("");
  const [status, setStatus] = useState<Status>(STATUSES[0].id);
  const [prioridade, setPrioridade] = useState<Prioridade>(PRIORITIES[1].id);
  const [taskParaExcluir, setTaskParaExcluir] = useState<Tarefa | null>(null);
  const [taskDetalhes, setTaskDetalhes] = useState<Tarefa | null>(null);
  const [mesSelecionado, setMesSelecionado] = useState(MES_ATUAL);

  const totais = useMemo(() => {
    const total = tasks.reduce((acc, t) => acc + t.valor, 0);
    const aReceber = tasks
      .filter((t) => t.status !== "concluido")
      .reduce((acc, t) => acc + t.valor, 0);
    const recebido = total - aReceber;
    return { total, aReceber, recebido };
  }, [tasks]);

  const resumoMensal = useMemo(() => {
    const tasksMes = tasks.filter((t) => t.mes === mesSelecionado);
    const totalMes = tasksMes.reduce((acc, t) => acc + t.valor, 0);
    const ticketMedio = tasksMes.length ? totalMes / tasksMes.length : 0;
    const meses = [...new Set(tasks.map((t) => t.mes))].sort().reverse();
    return { totalMes, ticketMedio, quantidade: tasksMes.length, meses };
  }, [tasks, mesSelecionado]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo.trim() || !cliente.trim()) return;
    const valorNum = Number(String(valor).replace(",", ".")) || 0;
    adicionarTarefa({
      titulo: titulo.trim(),
      cliente: cliente.trim(),
      valor: valorNum,
      status,
      prioridade,
    });
    setTitulo("");
    setCliente("");
    setValor("");
    setStatus(STATUSES[0].id);
    setPrioridade(PRIORITIES[1].id);
  }

  function confirmarExclusao() {
    if (!taskParaExcluir) return;
    removerTarefa(taskParaExcluir.id);
    setTaskParaExcluir(null);
  }

  useEffect(() => {
    if (!taskParaExcluir) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setTaskParaExcluir(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [taskParaExcluir]);

  function gerarRelatorio() {
    const linhas = [
      ["Título", "Cliente", "Valor (R$)", "Status", "Prioridade"],
      ...tasks.map((t) => [
        t.titulo,
        t.cliente,
        t.valor.toFixed(2).replace(".", ","),
        statusInfo(t.status).label,
        priorityInfo(t.prioridade).label,
      ]),
    ];
    const csv = linhas
      .map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "freelatask-relatorio.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Freela<span className="text-emerald-600">Task</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Gerenciador de tarefas para freelancers — controle seus projetos,
            clientes e valores em R$.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/chat"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            💬 Assistente
          </Link>
          <button
            type="button"
            onClick={gerarRelatorio}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            📄 Relatório
          </button>
        </div>
      </header>

      {/* Resumo financeiro */}
      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Total em projetos
          </p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {BRL.format(totais.total)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            A receber
          </p>
          <p className="mt-1 text-xl font-semibold text-amber-600">
            {BRL.format(totais.aReceber)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            Recebido
          </p>
          <p className="mt-1 text-xl font-semibold text-emerald-600">
            {BRL.format(totais.recebido)}
          </p>
        </div>
      </section>

      {/* Resumo mensal */}
      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-700">Resumo mensal</h2>
          <select
            value={mesSelecionado}
            onChange={(e) => setMesSelecionado(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          >
            {resumoMensal.meses.map((m) => (
              <option key={m} value={m}>
                {new Date(m + "-02").toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Total faturado
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {BRL.format(resumoMensal.totalMes)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Ticket médio
            </p>
            <p className="mt-1 text-xl font-semibold text-emerald-600">
              {BRL.format(resumoMensal.ticketMedio)}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Projetos no mês
            </p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {resumoMensal.quantidade}
            </p>
          </div>
        </div>
      </section>

      {/* Formulário de nova tarefa */}
      <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-700">Nova tarefa</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Título da tarefa"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
          <input
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            placeholder="Cliente"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
          <input
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            inputMode="decimal"
            placeholder="Valor (R$)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          >
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.label}
              </option>
            ))}
          </select>
          <select
            value={prioridade}
            onChange={(e) => setPrioridade(e.target.value as Prioridade)}
            aria-label="Prioridade"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 sm:col-span-2"
          >
            {PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.icon} Prioridade {p.label.toLowerCase()}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 sm:col-span-2"
          >
            Adicionar tarefa
          </button>
        </form>
      </section>

      {/* Lista de tarefas */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700">
          Tarefas ({tasks.length})
        </h2>
        {tasks.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
            Nenhuma tarefa ainda. Adicione a primeira acima ou use o{" "}
            <Link href="/chat" className="text-emerald-600 underline">
              Assistente
            </Link>
            .
          </p>
        )}
        {tasks.map((task) => {
          const info = statusInfo(task.status);
          const prio = priorityInfo(task.prioridade);
          return (
            <article
              key={task.id}
              className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-medium text-slate-900">{task.titulo}</h3>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${info.badge}`}
                  >
                    <span aria-hidden="true">{info.icon}</span>
                    {info.label}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${prio.badge}`}
                    title={`Prioridade ${prio.label.toLowerCase()}`}
                  >
                    <span aria-hidden="true">{prio.icon}</span>
                    {prio.label}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm text-slate-500">{task.cliente}</p>
                <button
                  type="button"
                  onClick={() => setTaskDetalhes(task)}
                  className="mt-2 rounded-lg border border-emerald-600 px-3 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                >
                  Ver mais
                </button>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end">
                <div className="flex items-center gap-3 self-stretch sm:self-auto">
                  <span className="font-semibold text-slate-900">
                    {BRL.format(task.valor)}
                  </span>
                  <button
                    onClick={() => setTaskParaExcluir(task)}
                    aria-label="Remover tarefa"
                    className="ml-auto rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
                <div
                  role="group"
                  aria-label="Alterar status"
                  className="flex flex-wrap gap-1.5"
                >
                  {STATUSES.map((s) => {
                    const ativo = s.id === task.status;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => atualizarStatus(task.id, s.id)}
                        aria-pressed={ativo}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                          ativo
                            ? `${s.badge} ring-2 ring-offset-1 ring-slate-300`
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                        }`}
                      >
                        <span aria-hidden="true">{s.icon}</span>
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <footer className="mt-10 text-center text-xs text-slate-400">
        FreelaTask · feito para freelancers brasileiros 🇧🇷
      </footer>

      {/* Modal de detalhes */}
      {taskDetalhes &&
        (() => {
          const info = statusInfo(taskDetalhes.status);
          const prio = priorityInfo(taskDetalhes.prioridade);
          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
              onClick={() => setTaskDetalhes(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="detalhes-titulo"
                className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h2
                  id="detalhes-titulo"
                  className="text-lg font-semibold text-slate-900"
                >
                  {taskDetalhes.titulo}
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Cliente</dt>
                    <dd className="font-medium text-slate-800">{taskDetalhes.cliente}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Valor</dt>
                    <dd className="font-medium text-slate-800">
                      {BRL.format(taskDetalhes.valor)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Status</dt>
                    <dd
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${info.badge}`}
                    >
                      {info.icon} {info.label}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Prioridade</dt>
                    <dd
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${prio.badge}`}
                    >
                      {prio.icon} {prio.label}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-500">Mês</dt>
                    <dd className="font-medium text-slate-800">
                      {new Date(taskDetalhes.mes + "-02").toLocaleDateString("pt-BR", {
                        month: "long",
                        year: "numeric",
                      })}
                    </dd>
                  </div>
                </dl>
                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setTaskDetalhes(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Modal de confirmação de exclusão */}
      {taskParaExcluir && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setTaskParaExcluir(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-xl">
              🗑️
            </div>
            <h2 id="modal-titulo" className="text-lg font-semibold text-slate-900">
              Excluir tarefa?
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Tem certeza que deseja excluir{" "}
              <span className="font-medium text-slate-700">
                &quot;{taskParaExcluir.titulo}&quot;
              </span>
              ? Essa ação não pode ser desfeita.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setTaskParaExcluir(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarExclusao}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
