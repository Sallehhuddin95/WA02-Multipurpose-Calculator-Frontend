"use client";

import React, { useState } from "react";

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
import { ProjectionTableSection } from "@/components/calculator/ProjectionTable";
import { ResultsInvalidState } from "@/components/calculator/ResultsInvalidState";
import { TrendLineChart } from "@/components/calculator/TrendLineChart";
import { VisualBreakdownBar } from "@/components/calculator/VisualBreakdownBar";
import { NumericInput } from "@/components/NumericInput";
import { SegmentedControl } from "@/components/SegmentedControl";
import { createCompoundInterestFormSchema } from "@/features/compound-interest/schemas/compound-interest-form";
import { projectCompoundInterest } from "@/features/compound-interest/services/project-compound-interest";
import {
  COMPOUNDING_FREQUENCIES,
  type CompoundingFrequency,
  type CompoundInterestFormValues,
  type CompoundInterestSummary,
} from "@/features/compound-interest/types/compound-interest";
import { formatPeriodLabel } from "@/features/compound-interest/utils/format-period-label";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { createTranslator, type MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";
import { formatPercentage } from "@/utils/format-percentage";

type FieldErrorMap = Partial<Record<keyof CompoundInterestFormValues, string>>;

const STORAGE_KEY = "compound-interest:form:v1";

const defaultValues: CompoundInterestFormValues = {
  startingPrincipal: 10000,
  annualRate: 6,
  durationYears: 10,
  compoundingFrequency: "monthly",
  monthlyContribution: 250,
};

const formSchema = createCompoundInterestFormSchema(createTranslator("en"));

function validateCompoundInterestForm(
  value: unknown,
): CompoundInterestFormValues | null {
  const parsed = formSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const frequencyLabelKeys: Record<CompoundingFrequency, MessageKey> = {
  annually: "compound.frequency.annually",
  quarterly: "compound.frequency.quarterly",
  monthly: "compound.frequency.monthly",
};

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "compound.metric.projectedBalance",
    definitionKey: "compound.metric.projectedBalance.definition",
  },
  {
    termKey: "compound.metric.totalContributions",
    definitionKey: "compound.metric.totalContributions.definition",
  },
  {
    termKey: "compound.metric.totalGrowth",
    definitionKey: "compound.metric.totalGrowth.definition",
  },
];

function getPeriodsPerYear(frequency: CompoundingFrequency): number {
  if (frequency === "monthly") return 12;
  if (frequency === "quarterly") return 4;
  return 1;
}

export function CompoundInterestCalculator() {
  const t = useTranslations();
  const [values, setValues, { reset }] = usePersistedState(
    STORAGE_KEY,
    defaultValues,
    validateCompoundInterestForm,
  );
  const [isTableOpen, setIsTableOpen] = useState(false);
  const [tableView, setTableView] = useState<"yearly" | "all">("yearly");

  function handleValueChange<K extends keyof CompoundInterestFormValues>(
    key: K,
    nextValue: CompoundInterestFormValues[K],
  ) {
    setValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  const parsed = createCompoundInterestFormSchema(t).safeParse(values);
  const errors: FieldErrorMap = {};
  if (!parsed.success) {
    parsed.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as
        | keyof CompoundInterestFormValues
        | undefined;
      if (fieldName && !errors[fieldName]) {
        errors[fieldName] = issue.message;
      }
    });
  }

  const summary: CompoundInterestSummary | null = parsed.success
    ? projectCompoundInterest(parsed.data)
    : null;

  const isCustomised =
    values.startingPrincipal !== defaultValues.startingPrincipal ||
    values.annualRate !== defaultValues.annualRate ||
    values.durationYears !== defaultValues.durationYears ||
    values.compoundingFrequency !== defaultValues.compoundingFrequency ||
    values.monthlyContribution !== defaultValues.monthlyContribution;

  const lastProjectionPoint = summary?.projection.at(-1);
  const periodsPerYear = getPeriodsPerYear(values.compoundingFrequency);
  const canFilterYearly = periodsPerYear > 1;

  const yearlyPoints = summary
    ? summary.projection.filter(
        (point, index) =>
          point.period === 0 ||
          point.period % periodsPerYear === 0 ||
          index === summary.projection.length - 1,
      )
    : [];

  const visibleTablePoints =
    summary && canFilterYearly && tableView === "yearly"
      ? yearlyPoints
      : (summary?.projection ?? []);

  const chartPoints = yearlyPoints.length >= 2 ? yearlyPoints : (summary?.projection ?? []);
  const growthShareText =
    summary && summary.finalProjectedBalance > 0
      ? formatPercentage(
          (summary.totalGrowth / summary.finalProjectedBalance) * 100,
        )
      : "0.0%";

  const addedContributions = summary
    ? Math.max(summary.totalContributions - values.startingPrincipal, 0)
    : 0;

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
      >
        <FormHeaderBar isCustomised={isCustomised} onReset={reset} />

        <CalculatorField
          errorMessage={errors.startingPrincipal}
          helperText={t("compound.field.startingPrincipal.helper")}
          inputId="startingPrincipal"
          label={t("compound.field.startingPrincipal.label")}
        >
          <NumericInput
            id="startingPrincipal"
            name="startingPrincipal"
            prefix={t("common.unit.rm")}
            formatThousands
            min="0"
            step="100"
            hasError={Boolean(errors.startingPrincipal)}
            value={values.startingPrincipal}
            onValueChange={(next) =>
              handleValueChange("startingPrincipal", next)
            }
            presets={[
              { label: "RM 5k", value: 5000 },
              { label: "RM 10k", value: 10000 },
              { label: "RM 50k", value: 50000 },
              { label: "RM 100k", value: 100000 },
            ]}
          />
        </CalculatorField>

        <div className="grid gap-5 sm:grid-cols-2">
          <CalculatorField
            errorMessage={errors.annualRate}
            helperText={t("compound.field.annualRate.helper")}
            inputId="annualRate"
            label={t("compound.field.annualRate.label")}
          >
            <NumericInput
              id="annualRate"
              name="annualRate"
              suffix={t("common.unit.percent")}
              min="0"
              step="0.1"
              hasError={Boolean(errors.annualRate)}
              value={values.annualRate}
              onValueChange={(next) => handleValueChange("annualRate", next)}
              presets={[
                { label: "4%", value: 4 },
                { label: "6%", value: 6 },
                { label: "8%", value: 8 },
              ]}
            />
          </CalculatorField>

          <CalculatorField
            errorMessage={errors.durationYears}
            helperText={t("compound.field.durationYears.helper")}
            inputId="durationYears"
            label={t("compound.field.durationYears.label")}
          >
            <NumericInput
              id="durationYears"
              name="durationYears"
              suffix={t("common.unit.years")}
              min="1"
              step="1"
              hasError={Boolean(errors.durationYears)}
              value={values.durationYears}
              onValueChange={(next) => handleValueChange("durationYears", next)}
              presets={[
                { label: `5 ${t("common.unit.years")}`, value: 5 },
                { label: `10 ${t("common.unit.years")}`, value: 10 },
                { label: `20 ${t("common.unit.years")}`, value: 20 },
                { label: `30 ${t("common.unit.years")}`, value: 30 },
              ]}
            />
          </CalculatorField>
        </div>

        <CalculatorField
          errorMessage={errors.monthlyContribution}
          helperText={t("compound.field.monthlyContribution.helper")}
          inputId="monthlyContribution"
          label={t("compound.field.monthlyContribution.label")}
        >
          <NumericInput
            id="monthlyContribution"
            name="monthlyContribution"
            prefix={t("common.unit.rm")}
            formatThousands
            min="0"
            step="50"
            hasError={Boolean(errors.monthlyContribution)}
            value={values.monthlyContribution}
            onValueChange={(next) =>
              handleValueChange("monthlyContribution", next)
            }
            presets={[
              { label: "RM 0", value: 0 },
              { label: "RM 250", value: 250 },
              { label: "RM 500", value: 500 },
              { label: "RM 1,000", value: 1000 },
            ]}
          />
        </CalculatorField>

        <SegmentedControl
          label={t("compound.field.compoundingFrequency.label")}
          onValueChange={(nextValue) =>
            handleValueChange(
              "compoundingFrequency",
              nextValue as CompoundingFrequency,
            )
          }
          options={COMPOUNDING_FREQUENCIES.map((freq) => ({
            label: t(frequencyLabelKeys[freq]),
            value: freq,
          }))}
          value={values.compoundingFrequency}
        />
      </form>

      <div className="grid min-w-0 gap-5">
        {summary ? (
          <>
            <HeroMetricCard
              eyebrow={t("compound.summary.heading")}
              label={t("compound.metric.projectedBalance")}
              value={formatCurrency(summary.finalProjectedBalance)}
              badge={`${t("compound.growthShare")} ${growthShareText}`}
              subtitle={t("compound.summary.basis")
                .replace("{rate}", formatPercentage(values.annualRate))
                .replace(
                  "{frequency}",
                  t(
                    frequencyLabelKeys[values.compoundingFrequency],
                  ).toLowerCase(),
                )
                .replace(
                  "{contribution}",
                  formatCurrency(values.monthlyContribution),
                )}
            />

            <section className="min-w-0 space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <MetricCard
                  label={t("compound.metric.totalContributions")}
                  value={formatCurrency(summary.totalContributions)}
                />
                <MetricCard
                  label={t("compound.metric.totalGrowth")}
                  value={formatCurrency(summary.totalGrowth)}
                  tone={summary.totalGrowth > 0 ? "positive" : "default"}
                />
              </div>

              <VisualBreakdownBar
                title={t("compound.chart.composition")}
                segments={[
                  {
                    label: t("compound.chart.principal"),
                    value: values.startingPrincipal,
                    formattedValue: formatCurrency(values.startingPrincipal),
                    color: "chart-1",
                  },
                  ...(addedContributions > 0
                    ? [
                        {
                          label: t("compound.chart.contributions"),
                          value: addedContributions,
                          formattedValue: formatCurrency(addedContributions),
                          color: "chart-3" as const,
                        },
                      ]
                    : []),
                  {
                    label: t("compound.chart.growth"),
                    value: summary.totalGrowth,
                    formattedValue: formatCurrency(summary.totalGrowth),
                    color: "chart-2",
                  },
                ]}
              />

              {chartPoints.length >= 2 ? (
                <div className="border-t border-border/70 pt-5">
                  <TrendLineChart
                    title={t("compound.chart.title")}
                    labels={chartPoints.map((point) =>
                      formatPeriodLabel(
                        point.period,
                        values.compoundingFrequency,
                        t,
                      ),
                    )}
                    series={[
                      {
                        id: "balance",
                        label: t("compound.table.endingBalance"),
                        color: "chart-1",
                        values: chartPoints.map((point) => point.endingBalance),
                        fillArea: true,
                      },
                      {
                        id: "contributions",
                        label: t("compound.table.contributedCapital"),
                        color: "chart-3",
                        values: chartPoints.map(
                          (point) => point.totalContributions,
                        ),
                        dashed: true,
                      },
                    ]}
                  />
                </div>
              ) : null}
            </section>

            <ProjectionTableSection
              eyebrow={t("compound.latestProjectionPoint")}
              heading={formatPeriodLabel(
                lastProjectionPoint?.period ?? 0,
                values.compoundingFrequency,
                t,
              )}
              isOpen={isTableOpen}
              onToggle={() => setIsTableOpen((prev) => !prev)}
              toggleAriaLabel={
                isTableOpen
                  ? t("common.hideProjectionTable")
                  : t("common.showProjectionTable")
              }
              headerActions={
                canFilterYearly && isTableOpen ? (
                  <div
                    role="group"
                    aria-label={t("compound.latestProjectionPoint")}
                    className="inline-flex rounded-full border border-border bg-surface-subtle p-0.5 text-xs"
                  >
                    <button
                      type="button"
                      aria-pressed={tableView === "yearly"}
                      onClick={() => setTableView("yearly")}
                      className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                        tableView === "yearly"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t("common.view.yearly")}
                    </button>
                    <button
                      type="button"
                      aria-pressed={tableView === "all"}
                      onClick={() => setTableView("all")}
                      className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                        tableView === "all"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t("common.view.allPeriods")}
                    </button>
                  </div>
                ) : null
              }
            >
              <table className="min-w-full border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm">
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <th className="px-4 py-3">{t("compound.table.period")}</th>
                    <th className="px-4 py-3 text-right">
                      {t("compound.table.endingBalance")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("compound.table.contributedCapital")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("compound.table.growth")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {visibleTablePoints.map((projectionPoint) => (
                    <tr
                      key={projectionPoint.period}
                      className="bg-card/80 transition-colors hover:bg-surface-subtle/60"
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                        {formatPeriodLabel(
                          projectionPoint.period,
                          values.compoundingFrequency,
                          t,
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-foreground">
                        {formatCurrency(projectionPoint.endingBalance)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                        {formatCurrency(projectionPoint.totalContributions)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-success-foreground">
                        {formatCurrency(projectionPoint.totalGrowth)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ProjectionTableSection>

            <MetricGlossary entries={metricDefinitionKeys} />
          </>
        ) : (
          <ResultsInvalidState />
        )}
      </div>
    </div>
  );
}
