import "./globals.css";
import "@fontsource/inter";
import { TarefasProvider } from "@/app/context/tarefas-context";

export const metadata = {
  title: "FreelaTask — Gerenciador de tarefas para freelancers",
  description: "Organize suas tarefas, clientes e valores em R$ em um só lugar.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <TarefasProvider>{children}</TarefasProvider>
      </body>
    </html>
  );
}
