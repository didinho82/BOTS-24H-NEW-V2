import { Bot } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 shadow-glow">
        <Bot className="h-5 w-5 text-white" />
      </div>
      <span className="text-lg font-extrabold tracking-tight text-white">
        Bot<span className="text-brand-400">Forge</span>
      </span>
    </div>
  );
}
