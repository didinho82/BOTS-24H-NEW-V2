import type { BotStatus } from "../lib/types";

const styles: Record<BotStatus, { label: string; cls: string; dot: string }> = {
  online: { label: "Online", cls: "bg-success/10 text-success", dot: "bg-success" },
  starting: { label: "Iniciando", cls: "bg-warning/10 text-warning", dot: "bg-warning" },
  stopped: { label: "Parado", cls: "bg-muted/10 text-muted", dot: "bg-muted" },
  offline: { label: "Offline", cls: "bg-muted/10 text-muted", dot: "bg-muted" },
  error: { label: "Erro", cls: "bg-danger/10 text-danger", dot: "bg-danger" },
};

export default function StatusBadge({ status }: { status: BotStatus }) {
  const s = styles[status] ?? styles.offline;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${s.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot} ${status === "online" ? "animate-pulse" : ""}`} />
      {s.label}
    </span>
  );
}
