"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Status, Tarefa } from "@/app/lib/tarefas";

const MES_ATUAL = new Date().toISOString().slice(0, 7);

const INITIAL_TASKS: Tarefa[] = [
  {
    id: 1,
    titulo: "Landing page institucional",
    cliente: "Padaria Pão Quente Ltda.",
    valor: 2500,
    status: "em andamento",
    prioridade: "alta",
    mes: MES_ATUAL,
  },
  {
    id: 2,
    titulo: "Identidade visual e logotipo",
    cliente: "Studio Aurora Fotografia",
    valor: 1800,
    status: "pendente",
    prioridade: "media",
    mes: MES_ATUAL,
  },
  {
    id: 3,
    titulo: "App de delivery (MVP)",
    cliente: "Mercadinho do Zé",
    valor: 7200,
    status: "concluido",
    prioridade: "baixa",
    mes: MES_ATUAL,
  },
];

interface TarefasContextType {
  tasks: Tarefa[];
  adicionarTarefa: (dados: Omit<Tarefa, "id" | "mes">) => void;
  removerTarefa: (id: number) => void;
  atualizarStatus: (id: number, status: Status) => void;
}

const TarefasContext = createContext<TarefasContextType | null>(null);

export function TarefasProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Tarefa[]>(INITIAL_TASKS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("freelatask-tasks");
      if (saved) setTasks(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("freelatask-tasks", JSON.stringify(tasks));
  }, [tasks, loaded]);

  const adicionarTarefa = useCallback((dados: Omit<Tarefa, "id" | "mes">) => {
    setTasks((prev) => [
      ...prev,
      {
        ...dados,
        id: prev.length ? Math.max(...prev.map((t) => t.id)) + 1 : 1,
        mes: new Date().toISOString().slice(0, 7),
      },
    ]);
  }, []);

  const removerTarefa = useCallback((id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const atualizarStatus = useCallback((id: number, status: Status) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  }, []);

  return (
    <TarefasContext.Provider value={{ tasks, adicionarTarefa, removerTarefa, atualizarStatus }}>
      {children}
    </TarefasContext.Provider>
  );
}

export function useTarefas() {
  const ctx = useContext(TarefasContext);
  if (!ctx) throw new Error("useTarefas deve ser usado dentro de TarefasProvider");
  return ctx;
}
