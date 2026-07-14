import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Bot, LayoutDashboard, Plus, Server } from "lucide-react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/bots/new", label: "Novo Bot", icon: Plus },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex">
      <aside className="w-60 shrink-0 border-r border-border bg-surface flex flex-col">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-border">
          <Server className="text-primary" size={22} />
          <div>
            <div className="font-bold text-white leading-tight">BOTS 24H</div>
            <div className="text-xs text-muted">Painel VPS</div>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                pathname === to
                  ? "bg-primary/10 text-primary"
                  : "text-slate-400 hover:bg-card hover:text-white"
              }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto p-4 text-xs text-muted flex items-center gap-2">
          <Bot size={14} /> rodando 24/7
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}
