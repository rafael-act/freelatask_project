export type Status = "pendente" | "em andamento" | "concluido";
export type Prioridade = "baixa" | "media" | "alta";
export type Filtro = Status | "todas";

export interface Tarefa {
  id: number;
  titulo: string;
  cliente: string;
  valor: number;
  status: Status;
  prioridade: Prioridade;
  mes: string;
}

export interface StatusInfo {
  id: Status;
  label: string;
  icon: string;
  badge: string;
}

export interface PrioridadeInfo {
  id: Prioridade;
  label: string;
  icon: string;
  badge: string;
}

export const STATUSES: StatusInfo[] = [
  { id: "pendente", label: "Pendente", icon: "📋", badge: "bg-slate-200 text-slate-700" },
  { id: "em andamento", label: "Em andamento", icon: "⏳", badge: "bg-amber-200 text-amber-800" },
  { id: "concluido", label: "Concluído", icon: "✅", badge: "bg-emerald-200 text-emerald-800" },
];

export const PRIORITIES: PrioridadeInfo[] = [
  { id: "baixa", label: "Baixa", icon: "🟢", badge: "bg-slate-100 text-slate-600" },
  { id: "media", label: "Média", icon: "🟡", badge: "bg-amber-100 text-amber-700" },
  { id: "alta", label: "Alta", icon: "🔴", badge: "bg-red-100 text-red-700" },
];

export const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function statusInfo(id: string): StatusInfo {
  return STATUSES.find((s) => s.id === id) ?? STATUSES[0];
}

export function priorityInfo(id: string): PrioridadeInfo {
  return PRIORITIES.find((p) => p.id === id) ?? PRIORITIES[1];
}
