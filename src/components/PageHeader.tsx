import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 pb-4 pt-6">
      <div className="min-w-0">
        <h1 className="truncate text-3xl font-semibold">{title}</h1>
        {subtitle && <p className="text-sm font-semibold text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border-2 border-border bg-card p-4 ${className}`}>
      {children}
    </section>
  );
}

export function ProgressBar({
  value,
  max,
  label,
  tone = "primary",
}: {
  value: number;
  max: number;
  label: string;
  tone?: "primary" | "success" | "sun";
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const fill = tone === "success" ? "bg-success" : tone === "sun" ? "bg-sun" : "bg-primary";
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className="h-4 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${fill}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
