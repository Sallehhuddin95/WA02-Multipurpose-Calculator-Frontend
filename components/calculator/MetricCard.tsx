import React from "react";

import { cn } from "@/lib/utils";

export type MetricTone = "default" | "positive" | "negative" | "accent";

export interface MetricCardProps {
  readonly label: string;
  readonly value: string;
  readonly subtitle?: string;
  readonly tone?: MetricTone;
  readonly className?: string;
}

const tileToneClass: Record<MetricTone, string> = {
  default: "border-border/75 bg-surface-subtle/70",
  positive: "border-success/20 bg-success-soft/65",
  negative: "border-destructive/20 bg-destructive-soft/55",
  accent: "border-primary/20 bg-surface-tint",
};

const valueToneClass: Record<MetricTone, string> = {
  default: "text-foreground",
  positive: "text-success-foreground",
  negative: "text-destructive-soft-foreground",
  accent: "text-accent-foreground",
};

export function MetricCard({
  className,
  label,
  subtitle,
  tone = "default",
  value,
}: Readonly<MetricCardProps>) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-2xl border p-4 transition-colors",
        tileToneClass[tone],
        className,
      )}
    >
      <p className="text-xs font-medium leading-4 text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 text-lg font-semibold leading-snug tabular-nums sm:text-xl",
          valueToneClass[tone],
        )}
      >
        {value}
      </p>
      {subtitle ? (
        <p className="mt-1 text-xs leading-4 text-muted-foreground">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export interface HeroHighlight {
  readonly label: string;
  readonly value: string;
}

export interface HeroMetricCardProps {
  readonly eyebrow?: string;
  readonly label: string;
  readonly value: string;
  readonly badge?: string;
  readonly subtitle?: string;
  readonly tone?: "tint" | "positive";
  readonly highlights?: readonly HeroHighlight[];
}

export function HeroMetricCard({
  badge,
  eyebrow,
  highlights,
  label,
  subtitle,
  tone = "tint",
  value,
}: Readonly<HeroMetricCardProps>) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-3xl border p-5 sm:p-6 shadow-card",
        tone === "positive"
          ? "border-success/25 bg-success-soft/80"
          : "border-primary/15 bg-surface-tint",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {eyebrow}
            </p>
          ) : null}
          <p
            className={cn(
              "text-sm font-medium text-muted-foreground",
              eyebrow && "mt-1.5",
            )}
          >
            {label}
          </p>
        </div>

        {badge ? (
          <span
            className={cn(
              "min-w-0 max-w-full rounded-2xl px-3 py-1 text-xs font-semibold leading-snug break-words",
              tone === "positive"
                ? "bg-card text-success-foreground border border-success/20"
                : "bg-card text-accent-foreground border border-primary/15",
            )}
          >
            {badge}
          </span>
        ) : null}
      </div>

      <p className="display-heading mt-2 text-3xl font-semibold leading-tight tracking-tight tabular-nums text-foreground sm:text-4xl">
        {value}
      </p>

      {subtitle ? (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {subtitle}
        </p>
      ) : null}

      {highlights && highlights.length > 0 ? (
        <div className="mt-5 grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
          {highlights.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-0.5 text-base font-semibold tabular-nums text-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
