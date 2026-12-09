"use client";

import React, { useState, type ReactNode } from "react";
import { ChevronDown, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

interface FormHeaderBarProps {
  readonly title?: string;
  readonly badge?: string;
  readonly onReset: () => void;
  readonly resetLabel?: string;
  readonly isCustomised?: boolean;
}

export function FormHeaderBar({
  badge,
  isCustomised = false,
  onReset,
  resetLabel,
  title,
}: Readonly<FormHeaderBarProps>) {
  const t = useTranslations();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4">
      <div className="flex flex-wrap items-center gap-2">
        {title ? (
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            {title}
          </h2>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-success"
            />
            {t("common.liveUpdates")}
          </span>
        )}
        {badge ? (
          <span className="rounded-full bg-surface-tint px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
            {badge}
          </span>
        ) : null}
        {isCustomised ? (
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            {t("common.customised")}
          </span>
        ) : null}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onReset}
        className="h-8 gap-1.5 rounded-full px-3 text-xs font-semibold text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        <span>{resetLabel ?? t("common.reset")}</span>
      </Button>
    </div>
  );
}

interface FormSectionProps {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

export function FormSection({
  children,
  className,
  description,
  title,
}: Readonly<FormSectionProps>) {
  return (
    <fieldset
      className={cn("min-w-0 border-t border-border/70 pt-5 first:border-t-0 first:pt-0", className)}
    >
      <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </legend>
      {description ? (
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div className="mt-3.5 grid gap-4">{children}</div>
    </fieldset>
  );
}

interface FormCollapsibleSectionProps {
  readonly title: string;
  readonly description?: string;
  readonly summaryBadge?: string;
  readonly defaultOpen?: boolean;
  readonly hasErrors?: boolean;
  readonly children: ReactNode;
}

export function FormCollapsibleSection({
  children,
  defaultOpen = false,
  description,
  hasErrors = false,
  summaryBadge,
  title,
}: Readonly<FormCollapsibleSectionProps>) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const expanded = isOpen || hasErrors;

  return (
    <div className="rounded-2xl border border-border bg-surface-subtle/55 p-4">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setIsOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {title}
            </span>
            {summaryBadge ? (
              <span className="rounded-full bg-card px-2.5 py-0.5 text-xs font-semibold tabular-nums text-accent-foreground border border-border/80">
                {summaryBadge}
              </span>
            ) : null}
          </div>
          {description ? (
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            expanded && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {expanded ? (
        <div className="mt-4 border-t border-border/70 pt-4">{children}</div>
      ) : null}
    </div>
  );
}
