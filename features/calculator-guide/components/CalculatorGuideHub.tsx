import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Car,
  Home,
  Landmark,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { CalculatorGuideBody } from "@/components/calculator/CalculatorGuide";
import type { CalculatorCategory } from "@/components/calculator/CalculatorPageShell";
import {
  getAllCalculatorGuides,
  getCalculatorGuideGroups,
  getCalculatorGuideLabels,
} from "@/features/calculator-guide/services/get-calculator-guide";
import type { CalculatorGuideId } from "@/features/calculator-guide/types/calculator-guide";
import type { Translator } from "@/lib/i18n/messages";

const categoryStyles: Record<
  CalculatorCategory,
  { iconWrapClass: string; pillClass: string }
> = {
  property: {
    iconWrapClass: "bg-tint-property text-tint-property-foreground",
    pillClass: "bg-tint-property text-tint-property-foreground",
  },
  financing: {
    iconWrapClass: "bg-tint-financing text-tint-financing-foreground",
    pillClass: "bg-tint-financing text-tint-financing-foreground",
  },
  investing: {
    iconWrapClass: "bg-tint-investing text-tint-investing-foreground",
    pillClass: "bg-tint-investing text-tint-investing-foreground",
  },
  income: {
    iconWrapClass: "bg-tint-income text-tint-income-foreground",
    pillClass: "bg-tint-income text-tint-income-foreground",
  },
};

const calculatorIcons: Record<CalculatorGuideId, typeof Home> = {
  "rent-vs-buy": Home,
  "property-investment": Building2,
  "car-loan": Car,
  "asb-financing": Landmark,
  "compound-interest": TrendingUp,
  "retirement-fund": ShieldCheck,
  "salary-calculator": Wallet,
};

export interface CalculatorGuideHubProps {
  readonly t: Translator;
}

export function CalculatorGuideHub({
  t,
}: Readonly<CalculatorGuideHubProps>) {
  const allGuides = getAllCalculatorGuides(t);
  const groups = getCalculatorGuideGroups(t);
  const labels = getCalculatorGuideLabels(t);

  return (
    <main className="mx-auto w-[min(1180px,calc(100%_-_2rem))] pb-20 pt-6 md:pb-28 md:pt-8">
      <header className="mb-10 rounded-[2rem] border border-border bg-card px-6 py-7 shadow-card sm:px-9 sm:py-9">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{t("common.backToOverview")}</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tint px-3 py-1 text-xs font-semibold text-accent-foreground">
            <BookOpen className="size-3.5 text-primary" aria-hidden="true" />
            <span>{t("guide.page.kicker")}</span>
          </span>
        </div>

        <div className="mt-4 max-w-3xl">
          <h1 className="display-heading text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl md:text-[2.35rem]">
            {t("guide.page.heading")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {t("guide.page.intro")}
          </p>
        </div>

        <nav
          aria-label={t("guide.jumpToLabel")}
          className="mt-6 border-t border-border/70 pt-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {t("guide.jumpToLabel")}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {allGuides.map((entry) => {
              const Icon = calculatorIcons[entry.id];

              return (
                <a
                  key={entry.id}
                  href={`#${entry.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle/70 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-surface-tint hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Icon className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{entry.title}</span>
                </a>
              );
            })}
          </div>
        </nav>
      </header>

      <div className="space-y-12">
        {groups.map((group) => {
          const style = categoryStyles[group.id];

          return (
            <section
              key={group.id}
              aria-labelledby={`guide-category-${group.id}`}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id={`guide-category-${group.id}`}
                    className="display-heading text-xl font-semibold tracking-tight text-foreground"
                  >
                    {group.title}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.pillClass}`}
                  >
                    {group.calculators.length}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {group.description}
                </p>
              </div>

              <div className="space-y-5">
                {group.calculators.map((entry) => {
                  const Icon = calculatorIcons[entry.id];

                  return (
                    <article
                      key={entry.id}
                      id={entry.id}
                      className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-7"
                    >
                      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${style.iconWrapClass}`}
                          >
                            <Icon className="size-5" aria-hidden="true" />
                          </div>
                          <h3 className="display-heading text-lg font-semibold text-foreground sm:text-xl">
                            {entry.title}
                          </h3>
                        </div>

                        <Link
                          href={entry.href}
                          className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-surface-tint px-3.5 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <span>{t("guide.openCalculator")}</span>
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      <CalculatorGuideBody
                        guide={entry.content}
                        labels={labels}
                      />
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
