import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";

function cx(...parts: (string | false | undefined | null)[]): string {
  return parts.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-600 hover:bg-brand-500 text-white shadow-glow disabled:opacity-50",
  secondary:
    "bg-white/5 hover:bg-white/10 text-white border border-white/10 disabled:opacity-50",
  ghost: "hover:bg-white/5 text-slate-300 disabled:opacity-50",
  danger:
    "bg-rose-600/90 hover:bg-rose-500 text-white disabled:opacity-50",
  success:
    "bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({
  variant = "primary",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/60 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface FieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, hint, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-300">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cx(
        "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cx(
        "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500",
        className
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur",
        className
      )}
    >
      {children}
    </div>
  );
}

const statusStyles: Record<string, string> = {
  running: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  stopped: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
  error: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
};

const statusLabels: Record<string, string> = {
  running: "Rodando",
  stopped: "Parado",
  error: "Erro",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        statusStyles[status] ?? statusStyles.stopped
      )}
    >
      <span
        className={cx(
          "h-1.5 w-1.5 rounded-full",
          status === "running" && "animate-pulse bg-emerald-400",
          status === "stopped" && "bg-slate-400",
          status === "error" && "bg-rose-400"
        )}
      />
      {statusLabels[status] ?? status}
    </span>
  );
}
