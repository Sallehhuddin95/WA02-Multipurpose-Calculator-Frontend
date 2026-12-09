"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  Home,
  Info,
  Landmark,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type CalculatorCategory =
  | "property"
  | "financing"
  | "investing"
  | "income";

const categoryStyles: Record<
  CalculatorCategory,
  { badgeClass: string; Icon: typeof Home }
> = {
  property: {
    badgeClass: "bg-tint-property text-tint-property-foreground",
    Icon: Home,
  },
  financing: {
    badgeClass: "bg-tint-financing text-tint-financing-foreground",
    Icon: Landmark,
  },
  investing: {
    badgeClass: "bg-tint-investing text-tint-investing-foreground",
    Icon: TrendingUp,
  },
  income: {
    badgeClass: "bg-tint-income text-tint-income-foreground",
    Icon: Wallet,
  },
};

export interface CalculatorPageShellProps {
  readonly category: CalculatorCategory;
  readonly categoryLabel: string;
  readonly kicker: string;
  readonly heading: string;
  readonly intro: string;
  readonly assumptions: string;
  readonly backLabel: string;
  readonly assumptionsLabel: string;
  readonly children: React.ReactNode;
}

export function CalculatorPageShell({
  assumptions,
  assumptionsLabel,
  backLabel,
  category,
  categoryLabel,
  children,
  heading,
  intro,
  kicker,
}: Readonly<CalculatorPageShellProps>) {
  const [showAssumptions, setShowAssumptions] = useState(false);
  const { badgeClass, Icon } = categoryStyles[category];

  return (
    <main className="mx-auto w-[min(1180px,calc(100%_-_2rem))] pb-16 pt-6 md:pb-24 md:pt-8">
      <header className="mb-7 md:mb-9">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              badgeClass,
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
            <span>{categoryLabel}</span>
          </span>

          <span className="text-xs font-medium text-muted-foreground">
            {kicker}
          </span>
        </div>

        <div className="mt-4 max-w-3xl">
          <h1 className="display-heading text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl md:text-[2.25rem]">
            {heading}
          </h1>
          <p className="mt-2.5 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {intro}
          </p>
        </div>

        <div className="mt-4">
          <button
            type="button"
            aria-expanded={showAssumptions}
            onClick={() => setShowAssumptions((open) => !open)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:border-primary/40 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Info className="size-3.5 text-primary" aria-hidden="true" />
            <span>{assumptionsLabel}</span>
            <ChevronDown
              className={cn(
                "size-3.5 text-muted-foreground transition-transform duration-200",
                showAssumptions && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>

          {showAssumptions ? (
            <div className="mt-3 max-w-4xl rounded-2xl border border-primary/15 bg-surface-tint px-4 py-3.5 text-sm leading-6 text-foreground">
              {assumptions}
            </div>
          ) : null}
        </div>
      </header>

      {children}
    </main>
  );
}
