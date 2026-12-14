import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Panel({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cx("rounded-md border border-ink-700 bg-ink-850", className)} {...rest}>
      {children}
    </div>
  );
}

export function PanelHeader({ title, meta, icon }: { title: ReactNode; meta?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-ink-700 px-4 py-3">
      <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-ink-300 uppercase">
        {icon}
        {title}
      </div>
      {meta && <div className="text-xs text-ink-400">{meta}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink-800 pb-5">
      <div className="max-w-3xl">
        {eyebrow && <div className="mb-1.5 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-ink-50 md:text-[28px]">{title}</h1>
        {description && <p className="mt-2 text-sm leading-relaxed text-ink-300">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

type Tone = "neutral" | "red" | "amber" | "green" | "outline";
const toneCls: Record<Tone, string> = {
  neutral: "bg-ink-750 text-ink-200 border-ink-600",
  red: "bg-signal-700/25 text-signal-300 border-signal-700/60",
  amber: "bg-amber-cf/10 text-amber-cf border-amber-cf/30",
  green: "bg-ok/10 text-ok border-ok/30",
  outline: "bg-transparent text-ink-300 border-ink-600",
};

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase", toneCls[tone], className)}>
      {children}
    </span>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const btnCls: Record<BtnVariant, string> = {
  primary: "bg-signal-600 text-white hover:bg-signal-500 border-signal-500",
  secondary: "bg-ink-750 text-ink-100 hover:bg-ink-700 border-ink-600",
  ghost: "bg-transparent text-ink-200 hover:bg-ink-800 border-transparent",
  danger: "bg-transparent text-signal-300 hover:bg-signal-700/20 border-signal-700/60",
};
const btnBase =
  "focus-ring inline-flex items-center justify-center gap-2 rounded-[4px] border px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export function Button({ variant = "secondary", className, ...rest }: ComponentProps<"button"> & { variant?: BtnVariant }) {
  return <button className={cx(btnBase, btnCls[variant], className)} {...rest} />;
}

export function ButtonLink({ variant = "secondary", className, ...rest }: ComponentProps<typeof Link> & { variant?: BtnVariant }) {
  return <Link className={cx(btnBase, btnCls[variant], className)} {...rest} />;
}

export function Stat({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode }) {
  return (
    <Panel className="p-4">
      <div className="flex items-start justify-between gap-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
        <span className="min-w-0 hyphens-auto [overflow-wrap:anywhere]">{label}</span>
        <span className="shrink-0 text-ink-400">{icon}</span>
      </div>
      <div className="tabular mt-2 text-2xl font-semibold text-ink-50">{value}</div>
      {sub && <div className="mt-1 text-xs text-ink-400">{sub}</div>}
    </Panel>
  );
}

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cx("h-1 w-full overflow-hidden rounded-full bg-ink-700", className)}>
      <div className="h-full rounded-full bg-signal-500 transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-ink-700 px-6 py-12 text-center">
      <div className="mb-3 text-ink-400">{icon}</div>
      <div className="text-sm font-medium text-ink-200">{title}</div>
      {children && <div className="mt-1 max-w-md text-sm text-ink-400">{children}</div>}
    </div>
  );
}
