"use client";

import React from "react";

import { CalculatorField } from "@/components/calculator/CalculatorField";
import { FormHeaderBar } from "@/components/calculator/CalculatorFormSurface";
import {
  HeroMetricCard,
  MetricCard,
} from "@/components/calculator/MetricCard";
import {
  MetricGlossary,
  type GlossaryEntry,
} from "@/components/calculator/MetricGlossary";
import { ResultsInvalidState } from "@/components/calculator/ResultsInvalidState";
import { ComparisonBarChart } from "@/components/calculator/VisualBreakdownBar";
import { NumericInput } from "@/components/NumericInput";
import { createAsbFinancingFormSchema } from "@/features/asb-financing/schemas/asb-financing-form";
import { projectAsbFinancing } from "@/features/asb-financing/services/project-asb-financing";
import {
  ASB_STRATEGY_IDS,
  type AsbFinancingComparisonResult,
  type AsbFinancingFormValues,
  type AsbStrategyId,
} from "@/features/asb-financing/types/asb-financing";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { createTranslator, type MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";
import { formatPercentage } from "@/utils/format-percentage";

type FieldErrorMap = Partial<Record<keyof AsbFinancingFormValues, string>>;

const STORAGE_KEY = "asb-financing:form:v1";

const defaultValues: AsbFinancingFormValues = {
  financingPrincipal: 50000,
  financingTenureYears: 10,
  annualFinancingRate: 5.0,
  annualDividendRate: 5.5,
  annualSideInvestmentReturnRate: 5.5,
  analysisHorizonYears: 10,
};

const formSchema = createAsbFinancingFormSchema(createTranslator("en"));

function validateAsbFinancingForm(
  value: unknown,
): AsbFinancingFormValues | null {
  const parsed = formSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const strategyLabelKeys: Record<AsbStrategyId, MessageKey> = {
  compounding: "asb.strategy.compounding.label",
  "dividend-offset": "asb.strategy.dividendOffset.label",
  "direct-contribution": "asb.strategy.directContribution.label",
};

const strategyDescriptionKeys: Record<AsbStrategyId, MessageKey> = {
  compounding: "asb.strategy.compounding.description",
  "dividend-offset": "asb.strategy.dividendOffset.description",
  "direct-contribution": "asb.strategy.directContribution.description",
};

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "asb.metric.finalAsbValue.term",
    definitionKey: "asb.metric.finalAsbValue.definition",
  },
  {
    termKey: "asb.metric.cumulativeDividends.term",
    definitionKey: "asb.metric.cumulativeDividends.definition",
  },
  {
    termKey: "asb.metric.sideInvestmentValue.term",
    definitionKey: "asb.metric.sideInvestmentValue.definition",
  },
  {
    termKey: "asb.metric.unspentDividendReserve.term",
    definitionKey: "asb.metric.unspentDividendReserve.definition",
  },
  {
    termKey: "asb.metric.cashPaidByYou.term",
    definitionKey: "asb.metric.cashPaidByYou.definition",
  },
  {
    termKey: "asb.metric.totalCashCommitted.term",
    definitionKey: "asb.metric.totalCashCommitted.definition",
  },
  {
    termKey: "asb.metric.remainingLoanBalance.term",
    definitionKey: "asb.metric.remainingLoanBalance.definition",
  },
  {
    termKey: "asb.metric.surrenderValue.term",
    definitionKey: "asb.metric.surrenderValue.definition",
  },
  {
    termKey: "asb.metric.netPosition.term",
    definitionKey: "asb.metric.netPosition.definition",
  },
  {
    termKey: "asb.metric.netProfit.term",
    definitionKey: "asb.metric.netProfit.definition",
  },
];

export function AsbFinancingCalculator() {
  const t = useTranslations();
  const [values, setValues, { reset }] = usePersistedState(
    STORAGE_KEY,
    defaultValues,
    validateAsbFinancingForm,
  );

  function handleValueChange<K extends keyof AsbFinancingFormValues>(
    key: K,
    nextValue: AsbFinancingFormValues[K],
  ) {
    setValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  const parsed = createAsbFinancingFormSchema(t).safeParse(values);
  const errors: FieldErrorMap = {};
  if (!parsed.success) {
    parsed.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as
        | keyof AsbFinancingFormValues
        | undefined;
      if (fieldName && !errors[fieldName]) {
        errors[fieldName] = issue.message;
      }
    });
  }

  const comparison: AsbFinancingComparisonResult | null = parsed.success
    ? projectAsbFinancing(parsed.data)
    : null;

  const isCustomised =
    values.financingPrincipal !== defaultValues.financingPrincipal ||
    values.financingTenureYears !== defaultValues.financingTenureYears ||
    values.annualFinancingRate !== defaultValues.annualFinancingRate ||
    values.annualDividendRate !== defaultValues.annualDividendRate ||
    values.annualSideInvestmentReturnRate !==
      defaultValues.annualSideInvestmentReturnRate ||
    values.analysisHorizonYears !== defaultValues.analysisHorizonYears;

  const rankedStrategies = comparison
    ? ASB_STRATEGY_IDS.map((strategyId) => ({
        strategyId,
        netPosition: comparison.strategies[strategyId].netPosition,
        netProfit: comparison.strategies[strategyId].netProfit,
      })).sort((a, b) => b.netProfit - a.netProfit)
    : [];

  const leader = rankedStrategies[0];
  const runnerUp = rankedStrategies[1];
  const leadGap =
    leader && runnerUp ? leader.netProfit - runnerUp.netProfit : 0;

  const horizonPresets = Array.from(
    new Set([5, 10, values.financingTenureYears].filter((y) => y <= values.financingTenureYears && y >= 1)),
  ).map((year) => ({
    label:
      year === values.financingTenureYears
        ? `${year} ${t("common.unit.years")} (${t("common.presetMatchTenure")})`
        : `${year} ${t("common.unit.years")}`,
    value: year,
  }));

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
      >
        <FormHeaderBar isCustomised={isCustomised} onReset={reset} />

        <div className="grid gap-4 sm:grid-cols-2">
          <CalculatorField
            errorMessage={errors.financingPrincipal}
            helperText={t("asb.field.financingPrincipal.helper")}
            inputId="financingPrincipal"
            label={t("asb.field.financingPrincipal.label")}
          >
            <NumericInput
              id="financingPrincipal"
              name="financingPrincipal"
              prefix={t("common.unit.rm")}
              formatThousands
              min="0"
              step="1000"
              hasError={Boolean(errors.financingPrincipal)}
              value={values.financingPrincipal}
              onValueChange={(next) =>
                handleValueChange("financingPrincipal", next)
              }
              presets={[
                { label: "RM 50k", value: 50000 },
                { label: "RM 100k", value: 100000 },
                { label: "RM 200k", value: 200000 },
              ]}
            />
          </CalculatorField>

          <CalculatorField
            errorMessage={errors.financingTenureYears}
            helperText={t("asb.field.financingTenureYears.helper")}
            inputId="financingTenureYears"
            label={t("asb.field.financingTenureYears.label")}
          >
            <NumericInput
              id="financingTenureYears"
              name="financingTenureYears"
              suffix={t("common.unit.years")}
              min="1"
              step="1"
              hasError={Boolean(errors.financingTenureYears)}
              value={values.financingTenureYears}
              onValueChange={(next) =>
                handleValueChange("financingTenureYears", next)
              }
              presets={[
                { label: `10 ${t("common.unit.years")}`, value: 10 },
                { label: `20 ${t("common.unit.years")}`, value: 20 },
                { label: `30 ${t("common.unit.years")}`, value: 30 },
                { label: `35 ${t("common.unit.years")}`, value: 35 },
              ]}
            />
          </CalculatorField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <CalculatorField
            errorMessage={errors.annualFinancingRate}
            helperText={t("asb.field.annualFinancingRate.helper")}
            inputId="annualFinancingRate"
            label={t("asb.field.annualFinancingRate.label")}
          >
            <NumericInput
              id="annualFinancingRate"
              name="annualFinancingRate"
              suffix={t("common.unit.percent")}
              min="0"
              step="0.1"
              hasError={Boolean(errors.annualFinancingRate)}
              value={values.annualFinancingRate}
              onValueChange={(next) =>
                handleValueChange("annualFinancingRate", next)
              }
              presets={[
                { label: "4.5%", value: 4.5 },
                { label: "5.0%", value: 5 },
                { label: "5.5%", value: 5.5 },
              ]}
            />
          </CalculatorField>

          <CalculatorField
            errorMessage={errors.annualDividendRate}
            helperText={t("asb.field.annualDividendRate.helper")}
            inputId="annualDividendRate"
            label={t("asb.field.annualDividendRate.label")}
          >
            <NumericInput
              id="annualDividendRate"
              name="annualDividendRate"
              suffix={t("common.unit.percent")}
              min="0"
              step="0.1"
              hasError={Boolean(errors.annualDividendRate)}
              value={values.annualDividendRate}
              onValueChange={(next) =>
                handleValueChange("annualDividendRate", next)
              }
              presets={[
                { label: "5.0%", value: 5 },
                { label: "5.5%", value: 5.5 },
                { label: "6.0%", value: 6 },
              ]}
            />
          </CalculatorField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <CalculatorField
            errorMessage={errors.annualSideInvestmentReturnRate}
            helperText={t("asb.field.annualSideInvestmentReturnRate.helper")}
            inputId="annualSideInvestmentReturnRate"
            label={t("asb.field.annualSideInvestmentReturnRate.label")}
          >
            <NumericInput
              id="annualSideInvestmentReturnRate"
              name="annualSideInvestmentReturnRate"
              suffix={t("common.unit.percent")}
              min="0"
              step="0.1"
              hasError={Boolean(errors.annualSideInvestmentReturnRate)}
              value={values.annualSideInvestmentReturnRate}
              onValueChange={(next) =>
                handleValueChange("annualSideInvestmentReturnRate", next)
              }
              presets={[
                { label: "4.0%", value: 4 },
                { label: "5.5%", value: 5.5 },
                { label: "7.0%", value: 7 },
              ]}
            />
          </CalculatorField>

          <CalculatorField
            errorMessage={errors.analysisHorizonYears}
            helperText={t("asb.field.analysisHorizonYears.helper")}
            inputId="analysisHorizonYears"
            label={t("asb.field.analysisHorizonYears.label")}
          >
            <NumericInput
              id="analysisHorizonYears"
              name="analysisHorizonYears"
              suffix={t("common.unit.years")}
              min="1"
              step="1"
              hasError={Boolean(errors.analysisHorizonYears)}
              value={values.analysisHorizonYears}
              onValueChange={(next) =>
                handleValueChange("analysisHorizonYears", next)
              }
              presets={horizonPresets}
            />
          </CalculatorField>
        </div>
      </form>

      <div className="grid min-w-0 gap-5">
        {comparison && leader ? (
          <>
            <HeroMetricCard
              tone={leader.netProfit < 0 ? "tint" : "positive"}
              eyebrow={t("asb.hero.winnerTitle").replace(
                "{years}",
                String(values.analysisHorizonYears),
              )}
              label={`${t(strategyLabelKeys[leader.strategyId])} - ${t("asb.metric.netProfit.term")}`}
              value={formatCurrency(leader.netProfit)}
              badge={t("asb.leading")}
              subtitle={
                leadGap > 0
                  ? t("asb.hero.aheadBy").replace(
                      "{amount}",
                      formatCurrency(leadGap),
                    )
                  : t("asb.overview.basis")
                      .replace(
                        "{rate}",
                        formatPercentage(values.annualFinancingRate),
                      )
                      .replace(
                        "{dividend}",
                        formatPercentage(values.annualDividendRate),
                      )
              }
              highlights={[
                {
                  label: t("asb.metric.netPosition.term"),
                  value: formatCurrency(leader.netPosition),
                },
                {
                  label: t("asb.overview.monthlyInstalment"),
                  value: formatCurrency(comparison.monthlyInstalment),
                },
              ]}
            />

            <section className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {t("asb.ranking.heading")}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {t("asb.ranking.description")}
                </p>
              </div>

              <ComparisonBarChart
                title={t("asb.chart.title")}
                items={rankedStrategies.map((item, index) => ({
                  id: item.strategyId,
                  label: t(strategyLabelKeys[item.strategyId]),
                  value: item.netProfit,
                  formattedValue: formatCurrency(item.netProfit),
                  rank: index + 1,
                  isLeader: index === 0,
                }))}
              />

              <p className="border-t border-border/70 pt-4 text-xs leading-5 text-muted-foreground">
                {t("asb.overview.basis")
                  .replace(
                    "{rate}",
                    formatPercentage(values.annualFinancingRate),
                  )
                  .replace(
                    "{dividend}",
                    formatPercentage(values.annualDividendRate),
                  )}
              </p>
            </section>

            {ASB_STRATEGY_IDS.map((strategyId) => {
              const summary = comparison.strategies[strategyId];
              const isLeading = comparison.leadingStrategyId === strategyId;

              return (
                <section
                  key={strategyId}
                  className={`min-w-0 rounded-3xl border p-5 shadow-card sm:p-6 ${
                    isLeading
                      ? "border-success/30 bg-card"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        {t(strategyLabelKeys[strategyId])}
                      </p>
                      <p className="mt-1.5 max-w-lg text-xs leading-5 text-muted-foreground">
                        {t(strategyDescriptionKeys[strategyId])}
                      </p>
                    </div>
                    {isLeading ? (
                      <span className="min-w-0 max-w-full rounded-2xl bg-success-soft px-3 py-1 text-xs font-semibold leading-snug text-success-foreground break-words">
                        {t("asb.leading")}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <MetricCard
                      label={t("asb.metric.netProfit.term")}
                      value={formatCurrency(summary.netProfit)}
                      tone={
                        summary.netProfit < 0
                          ? "negative"
                          : isLeading
                            ? "positive"
                            : "accent"
                      }
                    />
                    <MetricCard
                      label={t("asb.metric.netPosition.term")}
                      value={formatCurrency(summary.netPosition)}
                      tone="accent"
                    />
                    <MetricCard
                      label={t("asb.metric.finalAsbValue.term")}
                      value={formatCurrency(summary.finalAsbValue)}
                    />
                    <MetricCard
                      label={t("asb.metric.cumulativeDividends.term")}
                      value={formatCurrency(summary.cumulativeDividends)}
                    />
                    <MetricCard
                      label={t("asb.metric.sideInvestmentValue.term")}
                      value={formatCurrency(summary.finalSideInvestmentValue)}
                    />
                    {summary.unspentDividendReserve > 0 ? (
                      <MetricCard
                        label={t("asb.metric.unspentDividendReserve.term")}
                        value={formatCurrency(summary.unspentDividendReserve)}
                      />
                    ) : null}
                    <MetricCard
                      label={t("asb.metric.cashPaidByYou.term")}
                      value={formatCurrency(summary.cumulativeUserCashOutflow)}
                    />
                    <MetricCard
                      label={t("asb.metric.totalCashCommitted.term")}
                      value={formatCurrency(summary.totalCashCommitted)}
                    />
                    <MetricCard
                      label={t("asb.metric.remainingLoanBalance.term")}
                      value={formatCurrency(summary.remainingLoanBalance)}
                    />
                    <MetricCard
                      label={t("asb.metric.surrenderValue.term")}
                      value={
                        strategyId === "direct-contribution"
                          ? t("common.notApplicable")
                          : formatCurrency(summary.surrenderValue)
                      }
                    />
                  </div>
                </section>
              );
            })}

            <p className="px-1 text-xs leading-5 text-muted-foreground">
              {t("asb.disclaimer")}
            </p>

            <MetricGlossary entries={metricDefinitionKeys} />
          </>
        ) : (
          <ResultsInvalidState />
        )}
      </div>
    </div>
  );
}
