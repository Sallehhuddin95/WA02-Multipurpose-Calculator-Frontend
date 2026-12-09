import React from "react";

import { cn } from "@/lib/utils";

export type ChartColorToken =
  | "chart-1"
  | "chart-2"
  | "chart-3"
  | "chart-4"
  | "chart-5";

const colorVarMap: Record<ChartColorToken, string> = {
  "chart-1": "var(--chart-1)",
  "chart-2": "var(--chart-2)",
  "chart-3": "var(--chart-3)",
  "chart-4": "var(--chart-4)",
  "chart-5": "var(--chart-5)",
};

export interface BreakdownSegment {
  readonly label: string;
  readonly value: number;
  readonly formattedValue: string;
  readonly color: ChartColorToken;
}

export interface VisualBreakdownBarProps {
  readonly title: string;
  readonly segments: readonly BreakdownSegment[];
  readonly className?: string;
}

export function VisualBreakdownBar({
  className,
  segments,
  title,
}: Readonly<VisualBreakdownBarProps>) {
  const positiveSegments = segments.filter((segment) => segment.value > 0);
  const total = positiveSegments.reduce(
    (sum, segment) => sum + segment.value,
    0,
  );

  if (total <= 0) {
    return null;
  }

  const ariaSummary = positiveSegments
    .map((segment) => {
      const pct = ((segment.value / total) * 100).toFixed(1);
      return `${segment.label}: ${segment.formattedValue} (${pct}%)`;
    })
    .join(", ");

  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </p>

      <div
        role="img"
        aria-label={title}
        className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-muted p-0.5 gap-0.5"
      >
        <span className="sr-only">{ariaSummary}</span>
        {positiveSegments.map((segment) => {
          const widthPercent = Math.max((segment.value / total) * 100, 1.5);
          return (
            <div
              key={segment.label}
              style={{
                width: `${widthPercent}%`,
                backgroundColor: colorVarMap[segment.color],
              }}
              className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-300 motion-reduce:transition-none"
            />
          );
        })}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {segments.map((segment) => {
          const share =
            total > 0 ? `${((Math.max(segment.value, 0) / total) * 100).toFixed(1)}%` : "0.0%";

          return (
            <div
              key={segment.label}
              className="flex items-center justify-between gap-2 rounded-xl bg-surface-subtle/60 px-3 py-2 text-xs"
            >
              <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: colorVarMap[segment.color] }}
                  className="size-2.5 shrink-0 rounded-full"
                />
                <span className="truncate font-medium text-foreground">
                  {segment.label}
                </span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-foreground">
                {segment.formattedValue}{" "}
                <span className="font-normal text-muted-foreground">
                  ({share})
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface ComparisonBarItem {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly formattedValue: string;
  readonly rank: number;
  readonly isLeader?: boolean;
}

export interface ComparisonBarChartProps {
  readonly title: string;
  readonly items: readonly ComparisonBarItem[];
}

export function ComparisonBarChart({
  items,
  title,
}: Readonly<ComparisonBarChartProps>) {
  if (items.length === 0) {
    return null;
  }

  const maxAbs = Math.max(...items.map((item) => Math.abs(item.value)), 1);

  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </p>

      <div
        role="img"
        aria-label={title}
        className="mt-3.5 space-y-3"
      >
        {items.map((item) => {
          const widthPercent = Math.max(
            (Math.abs(item.value) / maxAbs) * 100,
            4,
          );
          const isNegative = item.value < 0;

          return (
            <div key={item.id} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="flex min-w-0 items-center gap-2 font-semibold text-foreground">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold",
                      item.isLeader
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-surface-subtle text-muted-foreground",
                    )}
                  >
                    #{item.rank}
                  </span>
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={cn(
                    "font-semibold tabular-nums",
                    isNegative
                      ? "text-destructive-soft-foreground"
                      : item.isLeader
                        ? "text-success-foreground"
                        : "text-foreground",
                  )}
                >
                  {item.formattedValue}
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  style={{
                    width: `${widthPercent}%`,
                    backgroundColor: isNegative
                      ? "var(--destructive)"
                      : item.isLeader
                        ? "var(--chart-2)"
                        : "var(--chart-1)",
                  }}
                  className="h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
