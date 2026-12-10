"use client";

import React, { type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ProjectionTableSectionProps {
  readonly eyebrow: string;
  readonly heading: string;
  readonly badge?: string;
  readonly isOpen: boolean;
  readonly onToggle: () => void;
  readonly toggleAriaLabel: string;
  readonly headerActions?: ReactNode;
  readonly children: ReactNode;
}

export function ProjectionTableSection({
  badge,
  children,
  eyebrow,
  headerActions,
  heading,
  isOpen,
  onToggle,
  toggleAriaLabel,
}: Readonly<ProjectionTableSectionProps>) {
  return (
    <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-foreground sm:text-xl">
            {heading}
          </h2>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {badge ? (
            <span className="min-w-0 max-w-full rounded-2xl bg-surface-tint px-3 py-1 text-xs font-semibold leading-snug text-accent-foreground break-words">
              {badge}
            </span>
          ) : null}
          {headerActions}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-expanded={isOpen}
            aria-label={toggleAriaLabel}
            onClick={onToggle}
            className="size-9 rounded-full border border-border bg-surface-subtle text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-200",
                isOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>

      {isOpen ? (
        <div className="mt-4 max-h-[420px] overflow-auto rounded-2xl border border-border/80 bg-surface-subtle/35">
          {children}
        </div>
      ) : null}
    </section>
  );
}
