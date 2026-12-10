import React from "react";
import Link from "next/link";
import { ArrowRight, Info, Lightbulb } from "lucide-react";

export interface CalculatorGuideItem {
  readonly title: string;
  readonly body: string;
  readonly bestWhen?: string;
}

export interface CalculatorGuideContent {
  readonly id: string;
  readonly question: string;
  readonly summary: string;
  readonly items: readonly CalculatorGuideItem[];
  readonly example: string;
  readonly tip: string;
}

export interface CalculatorGuideLabels {
  readonly questionLabel: string;
  readonly exampleLabel: string;
  readonly tipLabel: string;
  readonly bestWhenLabel: string;
  readonly openFullGuideLabel?: string;
}

export interface CalculatorGuideBodyProps {
  readonly guide: CalculatorGuideContent;
  readonly labels: CalculatorGuideLabels;
  readonly fullGuideHref?: string;
}

export function CalculatorGuideBody({
  fullGuideHref,
  guide,
  labels,
}: Readonly<CalculatorGuideBodyProps>) {
  const itemGridClass =
    guide.items.length >= 3 ? "grid gap-3 md:grid-cols-3" : "grid gap-3 sm:grid-cols-2";

  return (
    <div className="space-y-4 text-sm leading-6 text-foreground">
      <div className="rounded-2xl border border-primary/15 bg-surface-tint px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
          {labels.questionLabel}
        </p>
        <p className="mt-1 text-sm font-semibold leading-6 text-foreground sm:text-base">
          {guide.question}
        </p>
      </div>

      <p className="text-sm leading-6 text-muted-foreground">{guide.summary}</p>

      <div className={itemGridClass}>
        {guide.items.map((item) => (
          <div
            key={item.title}
            className="flex flex-col justify-between rounded-2xl border border-border/80 bg-surface-subtle/60 p-4"
          >
            <div>
              <p className="text-sm font-semibold text-foreground">
                {item.title}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {item.body}
              </p>
            </div>

            {item.bestWhen ? (
              <p className="mt-3 border-t border-border/70 pt-2.5 text-xs leading-5 text-foreground">
                <span className="font-semibold text-primary">
                  {labels.bestWhenLabel}{" "}
                </span>
                {item.bestWhen}
              </p>
            ) : null}
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border/80 bg-card p-3.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Lightbulb
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{labels.exampleLabel}</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {guide.example}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-3.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Info
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{labels.tipLabel}</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {guide.tip}
          </p>
        </div>
      </div>

      {fullGuideHref && labels.openFullGuideLabel ? (
        <div className="flex justify-end pt-1">
          <Link
            href={fullGuideHref}
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span>{labels.openFullGuideLabel}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
