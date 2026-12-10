import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Car,
  CheckCircle2,
  Home,
  Landmark,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";

import { SavedCalculatorBadge } from "@/components/home/SavedCalculatorBadge";
import { Button } from "@/components/ui/button";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";
import type { MessageKey } from "@/lib/i18n/messages";

type CategoryId = "property" | "financing" | "investing" | "income";

interface CalculatorEntry {
  readonly href: string;
  readonly nameKey: MessageKey;
  readonly summaryKey: MessageKey;
  readonly storageKeys: readonly string[];
  readonly Icon: typeof Home;
}

interface CategoryGroup {
  readonly id: CategoryId;
  readonly titleKey: MessageKey;
  readonly descKey: MessageKey;
  readonly iconWrapClass: string;
  readonly pillClass: string;
  readonly calculators: readonly CalculatorEntry[];
}

const categoryGroups: readonly CategoryGroup[] = [
  {
    id: "property",
    titleKey: "home.category.property",
    descKey: "home.category.propertyDesc",
    iconWrapClass: "bg-tint-property text-tint-property-foreground",
    pillClass: "bg-tint-property text-tint-property-foreground",
    calculators: [
      {
        href: "/rent-vs-buy",
        nameKey: "home.rentVsBuy.name",
        summaryKey: "home.rentVsBuy.summary",
        storageKeys: ["rent-vs-buy:form:v1"],
        Icon: Home,
      },
      {
        href: "/property-investment",
        nameKey: "home.propertyInvestment.name",
        summaryKey: "home.propertyInvestment.summary",
        storageKeys: ["property-investment:form:v1"],
        Icon: Building2,
      },
    ],
  },
  {
    id: "financing",
    titleKey: "home.category.financing",
    descKey: "home.category.financingDesc",
    iconWrapClass: "bg-tint-financing text-tint-financing-foreground",
    pillClass: "bg-tint-financing text-tint-financing-foreground",
    calculators: [
      {
        href: "/car-loan",
        nameKey: "home.carLoan.name",
        summaryKey: "home.carLoan.summary",
        storageKeys: ["car-loan:form:v1"],
        Icon: Car,
      },
      {
        href: "/asb-financing",
        nameKey: "home.asbFinancing.name",
        summaryKey: "home.asbFinancing.summary",
        storageKeys: ["asb-financing:form:v1"],
        Icon: Landmark,
      },
    ],
  },
  {
    id: "investing",
    titleKey: "home.category.investing",
    descKey: "home.category.investingDesc",
    iconWrapClass: "bg-tint-investing text-tint-investing-foreground",
    pillClass: "bg-tint-investing text-tint-investing-foreground",
    calculators: [
      {
        href: "/compound-interest",
        nameKey: "home.compoundInterest.name",
        summaryKey: "home.compoundInterest.summary",
        storageKeys: ["compound-interest:form:v1"],
        Icon: TrendingUp,
      },
      {
        href: "/retirement-fund",
        nameKey: "home.retirementFund.name",
        summaryKey: "home.retirementFund.summary",
        storageKeys: [
          "retirement-fund:accumulation:form:v1",
          "retirement-fund:drawdown:form:v1",
        ],
        Icon: ShieldCheck,
      },
    ],
  },
  {
    id: "income",
    titleKey: "home.category.income",
    descKey: "home.category.incomeDesc",
    iconWrapClass: "bg-tint-income text-tint-income-foreground",
    pillClass: "bg-tint-income text-tint-income-foreground",
    calculators: [
      {
        href: "/salary-calculator",
        nameKey: "home.salaryCalculator.name",
        summaryKey: "home.salaryCalculator.summary",
        storageKeys: [
          "salary-calculator:breakdown:form:v1",
          "salary-calculator:projection:form:v1",
        ],
        Icon: Wallet,
      },
    ],
  },
];

export default async function HomePage() {
  const { t } = await getServerTranslations();

  const trustNotes = [
    { title: t("home.about.note1.title"), body: t("home.about.note1.body") },
    { title: t("home.about.note2.title"), body: t("home.about.note2.body") },
    { title: t("home.about.note3.title"), body: t("home.about.note3.body") },
  ];

  return (
    <main className="mx-auto w-[min(1180px,calc(100%_-_2rem))] pb-20 pt-8 md:pb-28 md:pt-12">
      <section className="relative overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-8 shadow-card sm:px-10 sm:py-11">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-surface-tint px-3.5 py-1 text-xs font-semibold text-accent-foreground">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            <span>{t("home.allShipped")}</span>
          </div>

          <h1 className="display-heading mt-4 text-3xl font-semibold leading-[1.15] tracking-tight text-foreground sm:text-4xl md:text-[2.75rem]">
            {t("home.hero")}
          </h1>

          <p className="mt-3.5 max-w-2xl text-base leading-7 text-muted-foreground">
            {t("home.allShippedParagraph")}
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-medium text-foreground">
              <CheckCircle2
                className="size-3.5 text-primary"
                aria-hidden="true"
              />
              {t("home.badge.calculatorsCount")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-medium text-foreground">
              <Zap className="size-3.5 text-success" aria-hidden="true" />
              {t("home.badge.live")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-medium text-foreground">
              <Lock className="size-3.5 text-muted-foreground" aria-hidden="true" />
              {t("home.badge.private")}
            </span>
            <Link
              href="/guide"
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-surface-tint px-3.5 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <BookOpen className="size-3.5" aria-hidden="true" />
              <span>{t("home.guideCta")}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-10 space-y-10 md:mt-12 md:space-y-12">
        {categoryGroups.map((group) => (
          <section key={group.id} aria-labelledby={`category-${group.id}`}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2
                  id={`category-${group.id}`}
                  className="display-heading text-xl font-semibold tracking-tight text-foreground"
                >
                  {t(group.titleKey)}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${group.pillClass}`}
                >
                  {group.calculators.length}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {t(group.descKey)}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {group.calculators.map((calculator) => {
                const CardIcon = calculator.Icon;

                return (
                  <Link
                    key={calculator.href}
                    href={calculator.href}
                    className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-card transition hover:border-primary/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:hover:-translate-y-0.5 motion-reduce:transform-none"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${group.iconWrapClass}`}
                        >
                          <CardIcon className="size-5" aria-hidden="true" />
                        </div>
                        <SavedCalculatorBadge
                          storageKeys={calculator.storageKeys}
                        />
                      </div>

                      <h3 className="mt-4 text-lg font-semibold text-foreground">
                        {t(calculator.nameKey)}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                        {t(calculator.summaryKey)}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <span>{t("home.card.open")}</span>
                      <ArrowRight
                        className="size-3.5 transition-transform motion-safe:group-hover:translate-x-0.5 motion-reduce:transform-none"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section
        aria-labelledby="about-heading"
        className="mt-14 rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-5">
          <h2
            id="about-heading"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-primary"
          >
            {t("home.about.heading")}
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              disabled
              className="rounded-full"
            >
              {t("home.about.feedback")}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t("home.about.feedbackNote")}
            </p>
          </div>
        </div>

        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {trustNotes.map((note) => (
            <li
              key={note.title}
              className="rounded-2xl bg-surface-subtle/70 p-4"
            >
              <p className="text-sm font-semibold text-foreground">
                {note.title}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {note.body}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
