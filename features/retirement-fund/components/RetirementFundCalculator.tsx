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
import {
  createRetirementAccumulationFormSchema,
  createRetirementDrawdownFormSchema,
} from "@/features/retirement-fund/schemas/retirement-fund-form";
import { projectRetirementAccumulation } from "@/features/retirement-fund/services/project-retirement-accumulation";
import { projectRetirementDrawdown } from "@/features/retirement-fund/services/project-retirement-drawdown";
import {
  DRAWDOWN_SCENARIOS,
  type DrawdownScenario,
  type RetirementAccumulationFormValues,
  type RetirementAccumulationResult,
  type RetirementDrawdownFormValues,
  type RetirementDrawdownResult,
  type SalaryGrowthMode,
} from "@/features/retirement-fund/types/retirement-fund";
import { formatDepletionLabel } from "@/features/retirement-fund/utils/format-depletion-label";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { createTranslator, type MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";

const salaryGrowthModeLabelKeys: Record<SalaryGrowthMode, MessageKey> = {
  percentage: "retirement.mode.percentage",
  "fixed-amount": "retirement.mode.fixedAmount",
};

type AccumulationErrorMap = Partial<
  Record<keyof RetirementAccumulationFormValues, string>
>;
type DrawdownErrorMap = Partial<
  Record<keyof RetirementDrawdownFormValues, string>
>;

const defaultAccumulationValues: RetirementAccumulationFormValues = {
  initialBalance: 20000,
  yearsToRetirement: 25,
  annualReturnRate: 5.5,
  salaryGrowthMode: "percentage",
  annualSalaryIncrementRate: 3,
  fixedAnnualSalaryIncrement: 200,
  currentMonthlySalary: 6000,
  employeeContributionRate: 11,
  employerContributionRate: 13,
};

function getDefaultDrawdownValues(
  startingBalance: number,
  postRetirementAnnualReturnRate: number,
): RetirementDrawdownFormValues {
  return {
    startingBalance,
    otherInvestments: 0,
    lumpSumWithdrawal: 0,
    monthlyWithdrawal: 3000,
    postRetirementAnnualReturnRate,
  };
}

const scenarioLabelKeys: Record<DrawdownScenario, MessageKey> = {
  "stays-invested": "retirement.scenario.staysInvested.label",
  "fully-withdrawn": "retirement.scenario.fullyWithdrawn.label",
};

const scenarioDescriptionKeys: Record<DrawdownScenario, MessageKey> = {
  "stays-invested": "retirement.scenario.staysInvested.description",
  "fully-withdrawn": "retirement.scenario.fullyWithdrawn.description",
};

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "retirement.metric.finalCapital.term",
    definitionKey: "retirement.metric.finalCapital.definition",
  },
  {
    termKey: "retirement.metric.totalContributions.term",
    definitionKey: "retirement.metric.totalContributions.definition",
  },
  {
    termKey: "retirement.metric.totalGrowth.term",
    definitionKey: "retirement.metric.totalGrowth.definition",
  },
  {
    termKey: "retirement.metric.totalRetirementFund.term",
    definitionKey: "retirement.metric.totalRetirementFund.definition",
  },
  {
    termKey: "retirement.metric.timeToDepletion.term",
    definitionKey: "retirement.metric.timeToDepletion.definition",
  },
];

function getInitialAccumulation(): RetirementAccumulationResult {
  return projectRetirementAccumulation(defaultAccumulationValues);
}

const ACCUMULATION_STORAGE_KEY = "retirement-fund:accumulation:form:v1";
const DRAWDOWN_STORAGE_KEY = "retirement-fund:drawdown:form:v1";

const accumulationFormSchema = createRetirementAccumulationFormSchema(
  createTranslator("en"),
);
const drawdownFormSchema = createRetirementDrawdownFormSchema(
  createTranslator("en"),
);

function validateRetirementAccumulationForm(
  value: unknown,
): RetirementAccumulationFormValues | null {
  const parsed = accumulationFormSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

function validateRetirementDrawdownForm(
  value: unknown,
): RetirementDrawdownFormValues | null {
  const parsed = drawdownFormSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const defaultDrawdownValues: RetirementDrawdownFormValues =
  getDefaultDrawdownValues(
    getInitialAccumulation().finalCapital,
    defaultAccumulationValues.annualReturnRate,
  );

export function RetirementFundCalculator() {
  const t = useTranslations();
  const [
    accumulationValues,
    setAccumulationValues,
    { reset: resetAccumulation },
  ] = usePersistedState(
    ACCUMULATION_STORAGE_KEY,
    defaultAccumulationValues,
    validateRetirementAccumulationForm,
  );
  const [isAccumulationTableOpen, setIsAccumulationTableOpen] = useState(false);

  const [
    drawdownValues,
    setDrawdownValues,
    { reset: resetDrawdown, restored: restoredDrawdown },
  ] = usePersistedState(
    DRAWDOWN_STORAGE_KEY,
    defaultDrawdownValues,
    validateRetirementDrawdownForm,
  );
  const [hasEditedStartingBalance, setHasEditedStartingBalance] =
    useState(false);
  const [openDrawdownTables, setOpenDrawdownTables] = useState<
    Record<DrawdownScenario, boolean>
  >({
    "stays-invested": false,
    "fully-withdrawn": false,
  });
  const [drawdownTableViews, setDrawdownTableViews] = useState<
    Record<DrawdownScenario, "yearly" | "all">
  >({
    "stays-invested": "yearly",
    "fully-withdrawn": "yearly",
  });

  function handleAccumulationChange<
    K extends keyof RetirementAccumulationFormValues,
  >(key: K, nextValue: RetirementAccumulationFormValues[K]) {
    setAccumulationValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  function handleDrawdownChange<K extends keyof RetirementDrawdownFormValues>(
    key: K,
    nextValue: RetirementDrawdownFormValues[K],
  ) {
    if (key === "startingBalance") {
      setHasEditedStartingBalance(true);
    }

    setDrawdownValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  function handleDrawdownReset() {
    resetDrawdown();
    setHasEditedStartingBalance(false);
  }

  function toggleDrawdownTable(scenarioId: DrawdownScenario) {
    setOpenDrawdownTables((current) => ({
      ...current,
      [scenarioId]: !current[scenarioId],
    }));
  }

  const parsedAccumulation =
    createRetirementAccumulationFormSchema(t).safeParse(accumulationValues);
  const accumulationErrors: AccumulationErrorMap = {};
  if (!parsedAccumulation.success) {
    parsedAccumulation.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as
        | keyof RetirementAccumulationFormValues
        | undefined;
      if (fieldName && !accumulationErrors[fieldName]) {
        accumulationErrors[fieldName] = issue.message;
      }
    });
  }

  const accumulation: RetirementAccumulationResult | null =
    parsedAccumulation.success
      ? projectRetirementAccumulation(parsedAccumulation.data)
      : null;

  const isSyncedWithStage1 = !hasEditedStartingBalance && !restoredDrawdown;

  const effectiveDrawdownValues: RetirementDrawdownFormValues =
    isSyncedWithStage1 && accumulation
      ? {
          ...drawdownValues,
          startingBalance: accumulation.finalCapital,
          postRetirementAnnualReturnRate: accumulationValues.annualReturnRate,
        }
      : drawdownValues;

  const parsedDrawdown = createRetirementDrawdownFormSchema(t).safeParse(
    effectiveDrawdownValues,
  );
  const drawdownErrors: DrawdownErrorMap = {};
  if (!parsedDrawdown.success) {
    parsedDrawdown.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as
        | keyof RetirementDrawdownFormValues
        | undefined;
      if (fieldName && !drawdownErrors[fieldName]) {
        drawdownErrors[fieldName] = issue.message;
      }
    });
  }

  const drawdown: RetirementDrawdownResult | null = parsedDrawdown.success
    ? projectRetirementDrawdown(parsedDrawdown.data)
    : null;

  const otherInvestmentsAmount = Math.max(
    effectiveDrawdownValues.otherInvestments ?? 0,
    0,
  );
  const totalRetirementFund =
    Math.max(effectiveDrawdownValues.startingBalance, 0) +
    otherInvestmentsAmount;

  const isAccumulationCustomised =
    JSON.stringify(accumulationValues) !==
    JSON.stringify(defaultAccumulationValues);
  const isDrawdownCustomised =
    JSON.stringify(drawdownValues) !== JSON.stringify(defaultDrawdownValues);

  // Sample drawdown curves yearly so the chart stays crisp even over 100-year horizons.
  const drawdownChartData = (() => {
    if (!drawdown) return null;
    const investedRows = drawdown.staysInvested.monthlyRows;
    const withdrawnRows = drawdown.fullyWithdrawn.monthlyRows;
    const maxMonths = Math.max(investedRows.length, withdrawnRows.length);
    const maxYears = Math.max(Math.ceil(maxMonths / 12), 1);
    const stepYears = maxYears > 40 ? Math.ceil(maxYears / 30) : 1;

    const labels: string[] = [t("period.start")];
    const investedValues: number[] = [drawdown.totalStartingFund];
    const withdrawnValues: number[] = [drawdown.totalStartingFund];

    for (let year = stepYears; year <= maxYears; year += stepYears) {
      const monthIdx = year * 12 - 1;
      labels.push(t("period.year").replace("{n}", String(year)));
      investedValues.push(
        investedRows[Math.min(monthIdx, investedRows.length - 1)]
          ?.closingBalance ?? 0,
      );
      withdrawnValues.push(
        withdrawnRows[Math.min(monthIdx, withdrawnRows.length - 1)]
          ?.closingBalance ?? 0,
      );
    }

    return { labels, investedValues, withdrawnValues };
  })();

  return (
    <div className="grid gap-10">
      <section className="grid gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        <form
          noValidate
          onSubmit={(event) => event.preventDefault()}
          className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
        >
          <FormHeaderBar
            title={t("retirement.sectionA")}
            badge={t("retirement.sectionA.badge")}
            isCustomised={isAccumulationCustomised}
            onReset={resetAccumulation}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={accumulationErrors.initialBalance}
              helperText={t("retirement.field.initialBalance.helper")}
              inputId="initialBalance"
              label={t("retirement.field.initialBalance.label")}
            >
              <NumericInput
                id="initialBalance"
                name="initialBalance"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="1000"
                hasError={Boolean(accumulationErrors.initialBalance)}
                value={accumulationValues.initialBalance}
                onValueChange={(next) =>
                  handleAccumulationChange("initialBalance", next)
                }
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={accumulationErrors.yearsToRetirement}
              helperText={t("retirement.field.yearsToRetirement.helper")}
              inputId="yearsToRetirement"
              label={t("retirement.field.yearsToRetirement.label")}
            >
              <NumericInput
                id="yearsToRetirement"
                name="yearsToRetirement"
                suffix={t("common.unit.years")}
                min="1"
                step="1"
                hasError={Boolean(accumulationErrors.yearsToRetirement)}
                value={accumulationValues.yearsToRetirement}
                onValueChange={(next) =>
                  handleAccumulationChange("yearsToRetirement", next)
                }
                presets={[
                  { label: `15 ${t("common.unit.years")}`, value: 15 },
                  { label: `20 ${t("common.unit.years")}`, value: 20 },
                  { label: `25 ${t("common.unit.years")}`, value: 25 },
                  { label: `30 ${t("common.unit.years")}`, value: 30 },
                ]}
              />
            </CalculatorField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={accumulationErrors.annualReturnRate}
              helperText={t("retirement.field.annualReturnRate.helper")}
              inputId="annualReturnRate"
              label={t("retirement.field.annualReturnRate.label")}
            >
              <NumericInput
                id="annualReturnRate"
                name="annualReturnRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(accumulationErrors.annualReturnRate)}
                value={accumulationValues.annualReturnRate}
                onValueChange={(next) =>
                  handleAccumulationChange("annualReturnRate", next)
                }
                presets={[
                  { label: "5.0%", value: 5 },
                  { label: "5.5%", value: 5.5 },
                  { label: "6.0%", value: 6 },
                ]}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={accumulationErrors.currentMonthlySalary}
              helperText={t("retirement.field.currentMonthlySalary.helper")}
              inputId="currentMonthlySalary"
              label={t("retirement.field.currentMonthlySalary.label")}
            >
              <NumericInput
                id="currentMonthlySalary"
                name="currentMonthlySalary"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="100"
                hasError={Boolean(accumulationErrors.currentMonthlySalary)}
                value={accumulationValues.currentMonthlySalary}
                onValueChange={(next) =>
                  handleAccumulationChange("currentMonthlySalary", next)
                }
              />
            </CalculatorField>
          </div>

          <SegmentedControl
            label={t("retirement.salaryGrowthMode")}
            onValueChange={(next) =>
              handleAccumulationChange(
                "salaryGrowthMode",
                next as typeof accumulationValues.salaryGrowthMode,
              )
            }
            options={[
              {
                label: t(salaryGrowthModeLabelKeys.percentage),
                value: "percentage",
              },
              {
                label: t(salaryGrowthModeLabelKeys["fixed-amount"]),
                value: "fixed-amount",
              },
            ]}
            value={accumulationValues.salaryGrowthMode}
          />

          {accumulationValues.salaryGrowthMode === "percentage" ? (
            <CalculatorField
              errorMessage={accumulationErrors.annualSalaryIncrementRate}
              helperText={t("retirement.field.annualSalaryIncrementRate.helper")}
              inputId="annualSalaryIncrementRate"
              label={t("retirement.field.annualSalaryIncrementRate.label")}
            >
              <NumericInput
                id="annualSalaryIncrementRate"
                name="annualSalaryIncrementRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(accumulationErrors.annualSalaryIncrementRate)}
                value={accumulationValues.annualSalaryIncrementRate}
                onValueChange={(next) =>
                  handleAccumulationChange("annualSalaryIncrementRate", next)
                }
                presets={[
                  { label: "2%", value: 2 },
                  { label: "3%", value: 3 },
                  { label: "5%", value: 5 },
                ]}
              />
            </CalculatorField>
          ) : (
            <CalculatorField
              errorMessage={accumulationErrors.fixedAnnualSalaryIncrement}
              helperText={t(
                "retirement.field.fixedAnnualSalaryIncrement.helper",
              )}
              inputId="fixedAnnualSalaryIncrement"
              label={t("retirement.field.fixedAnnualSalaryIncrement.label")}
            >
              <NumericInput
                id="fixedAnnualSalaryIncrement"
                name="fixedAnnualSalaryIncrement"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="50"
                hasError={Boolean(
                  accumulationErrors.fixedAnnualSalaryIncrement,
                )}
                value={accumulationValues.fixedAnnualSalaryIncrement}
                onValueChange={(next) =>
                  handleAccumulationChange("fixedAnnualSalaryIncrement", next)
                }
              />
            </CalculatorField>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={accumulationErrors.employeeContributionRate}
              helperText={t("retirement.field.employeeContributionRate.helper")}
              inputId="employeeContributionRate"
              label={t("retirement.field.employeeContributionRate.label")}
            >
              <NumericInput
                id="employeeContributionRate"
                name="employeeContributionRate"
                suffix={t("common.unit.percent")}
                min="0"
                max="100"
                step="0.5"
                hasError={Boolean(accumulationErrors.employeeContributionRate)}
                value={accumulationValues.employeeContributionRate}
                onValueChange={(next) =>
                  handleAccumulationChange("employeeContributionRate", next)
                }
                presets={[
                  { label: "9%", value: 9 },
                  { label: "11%", value: 11 },
                ]}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={accumulationErrors.employerContributionRate}
              helperText={t("retirement.field.employerContributionRate.helper")}
              inputId="employerContributionRate"
              label={t("retirement.field.employerContributionRate.label")}
            >
              <NumericInput
                id="employerContributionRate"
                name="employerContributionRate"
                suffix={t("common.unit.percent")}
                min="0"
                max="100"
                step="0.5"
                hasError={Boolean(accumulationErrors.employerContributionRate)}
                value={accumulationValues.employerContributionRate}
                onValueChange={(next) =>
                  handleAccumulationChange("employerContributionRate", next)
                }
                presets={[
                  { label: "12%", value: 12 },
                  { label: "13%", value: 13 },
                ]}
              />
            </CalculatorField>
          </div>
        </form>

        <div className="grid min-w-0 gap-5">
          {accumulation ? (
            <>
              <HeroMetricCard
                eyebrow={t("retirement.summary.heading")}
                label={t("retirement.metric.finalCapital.term")}
                value={formatCurrency(accumulation.finalCapital)}
                subtitle={t("retirement.summary.note")}
                highlights={[
                  {
                    label: t("retirement.metric.totalContributions.term"),
                    value: formatCurrency(accumulation.totalContributions),
                  },
                  {
                    label: t("retirement.metric.totalGrowth.term"),
                    value: formatCurrency(accumulation.totalGrowth),
                  },
                ]}
              />

              <section className="min-w-0 space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                <VisualBreakdownBar
                  title={t("retirement.chart.composition")}
                  segments={[
                    {
                      label: t("retirement.metric.totalContributions.term"),
                      value: accumulation.totalContributions,
                      formattedValue: formatCurrency(
                        accumulation.totalContributions,
                      ),
                      color: "chart-1",
                    },
                    {
                      label: t("retirement.metric.totalGrowth.term"),
                      value: accumulation.totalGrowth,
                      formattedValue: formatCurrency(accumulation.totalGrowth),
                      color: "chart-2",
                    },
                  ]}
                />

                {accumulation.yearlyProjection.length >= 2 ? (
                  <div className="border-t border-border/70 pt-5">
                    <TrendLineChart
                      title={t("retirement.chart.accumulationTitle")}
                      labels={accumulation.yearlyProjection.map((row) =>
                        t("period.year").replace("{n}", String(row.year)),
                      )}
                      series={[
                        {
                          id: "endingBalance",
                          label: t("retirement.table.endingBalance"),
                          color: "chart-2",
                          values: accumulation.yearlyProjection.map(
                            (row) => row.endingBalance,
                          ),
                          fillArea: true,
                        },
                      ]}
                    />
                  </div>
                ) : null}
              </section>

              <ProjectionTableSection
                eyebrow={t("retirement.sectionA.badge")}
                heading={t("retirement.summary.heading")}
                isOpen={isAccumulationTableOpen}
                onToggle={() => setIsAccumulationTableOpen((prev) => !prev)}
                toggleAriaLabel={
                  isAccumulationTableOpen
                    ? t("common.hideProjectionTable")
                    : t("common.showProjectionTable")
                }
              >
                <table className="min-w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm">
                    <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      <th className="px-4 py-3">
                        {t("retirement.table.year")}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {t("retirement.table.monthlySalary")}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {t("retirement.table.monthlyContribution")}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {t("retirement.table.endingBalance")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {accumulation.yearlyProjection.map((row) => (
                      <tr
                        key={row.year}
                        className="bg-card/80 transition-colors hover:bg-surface-subtle/60"
                      >
                        <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                          {row.year}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                          {formatCurrency(row.monthlySalary)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                          {formatCurrency(row.monthlyContribution)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-foreground">
                          {formatCurrency(row.endingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ProjectionTableSection>
            </>
          ) : (
            <ResultsInvalidState />
          )}
        </div>
      </section>

      <section className="grid gap-7 border-t border-border pt-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        <form
          noValidate
          onSubmit={(event) => event.preventDefault()}
          className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
        >
          <FormHeaderBar
            title={t("retirement.sectionB")}
            badge={t("retirement.sectionB.badge")}
            isCustomised={isDrawdownCustomised}
            onReset={handleDrawdownReset}
          />

          <CalculatorField
            derivedHint={
              isSyncedWithStage1 ? t("retirement.syncFromStage1") : undefined
            }
            errorMessage={drawdownErrors.startingBalance}
            helperText={t("retirement.field.startingBalance.helper")}
            inputId="startingBalance"
            label={t("retirement.field.startingBalance.label")}
          >
            <NumericInput
              id="startingBalance"
              name="startingBalance"
              prefix={t("common.unit.rm")}
              formatThousands
              min="0"
              step="1000"
              hasError={Boolean(drawdownErrors.startingBalance)}
              value={effectiveDrawdownValues.startingBalance}
              onValueChange={(next) =>
                handleDrawdownChange("startingBalance", next)
              }
              presets={
                !isSyncedWithStage1 && accumulation
                  ? [
                      {
                        label: t("retirement.resyncButton"),
                        value: accumulation.finalCapital,
                      },
                    ]
                  : undefined
              }
            />
          </CalculatorField>

          <CalculatorField
            errorMessage={drawdownErrors.otherInvestments}
            helperText={t("retirement.field.otherInvestments.helper")}
            inputId="otherInvestments"
            label={t("retirement.field.otherInvestments.label")}
          >
            <NumericInput
              id="otherInvestments"
              name="otherInvestments"
              prefix={t("common.unit.rm")}
              formatThousands
              min="0"
              step="1000"
              hasError={Boolean(drawdownErrors.otherInvestments)}
              value={effectiveDrawdownValues.otherInvestments ?? 0}
              onValueChange={(next) =>
                handleDrawdownChange("otherInvestments", next)
              }
              presets={[
                { label: "RM 0", value: 0 },
                { label: "RM 100k", value: 100000 },
                { label: "RM 250k", value: 250000 },
                { label: "RM 500k", value: 500000 },
              ]}
            />
          </CalculatorField>

          <div className="rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3">
            <label
              htmlFor="totalRetirementFund"
              className="block text-xs font-medium text-muted-foreground"
            >
              {t("retirement.derived.totalFund.label")}
            </label>
            <output
              id="totalRetirementFund"
              htmlFor="startingBalance otherInvestments"
              className="mt-1 block text-lg font-semibold tabular-nums text-primary"
            >
              {formatCurrency(totalRetirementFund)}
            </output>
            <p className="mt-0.5 text-xs leading-4 text-muted-foreground">
              {otherInvestmentsAmount > 0
                ? t("retirement.derived.totalFund.breakdown")
                    .replace(
                      "{epf}",
                      formatCurrency(
                        Math.max(effectiveDrawdownValues.startingBalance, 0),
                      ),
                    )
                    .replace("{other}", formatCurrency(otherInvestmentsAmount))
                : t("retirement.derived.totalFund.epfOnly")}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={drawdownErrors.lumpSumWithdrawal}
              helperText={t("retirement.field.lumpSumWithdrawal.helper")}
              inputId="lumpSumWithdrawal"
              label={t("retirement.field.lumpSumWithdrawal.label")}
            >
              <NumericInput
                id="lumpSumWithdrawal"
                name="lumpSumWithdrawal"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="1000"
                hasError={Boolean(drawdownErrors.lumpSumWithdrawal)}
                value={effectiveDrawdownValues.lumpSumWithdrawal}
                onValueChange={(next) =>
                  handleDrawdownChange("lumpSumWithdrawal", next)
                }
                presets={[
                  { label: "RM 0", value: 0 },
                  { label: "RM 50k", value: 50000 },
                  { label: "RM 100k", value: 100000 },
                ]}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={drawdownErrors.monthlyWithdrawal}
              helperText={t("retirement.field.monthlyWithdrawal.helper")}
              inputId="monthlyWithdrawal"
              label={t("retirement.field.monthlyWithdrawal.label")}
            >
              <NumericInput
                id="monthlyWithdrawal"
                name="monthlyWithdrawal"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="100"
                hasError={Boolean(drawdownErrors.monthlyWithdrawal)}
                value={effectiveDrawdownValues.monthlyWithdrawal}
                onValueChange={(next) =>
                  handleDrawdownChange("monthlyWithdrawal", next)
                }
                presets={[
                  { label: "RM 2,000", value: 2000 },
                  { label: "RM 3,000", value: 3000 },
                  { label: "RM 5,000", value: 5000 },
                ]}
              />
            </CalculatorField>
          </div>

          <CalculatorField
            errorMessage={drawdownErrors.postRetirementAnnualReturnRate}
            helperText={t(
              "retirement.field.postRetirementAnnualReturnRate.helper",
            )}
            inputId="postRetirementAnnualReturnRate"
            label={t("retirement.field.postRetirementAnnualReturnRate.label")}
          >
            <NumericInput
              id="postRetirementAnnualReturnRate"
              name="postRetirementAnnualReturnRate"
              suffix={t("common.unit.percent")}
              min="0"
              step="0.1"
              hasError={Boolean(drawdownErrors.postRetirementAnnualReturnRate)}
              value={effectiveDrawdownValues.postRetirementAnnualReturnRate}
              onValueChange={(next) =>
                handleDrawdownChange("postRetirementAnnualReturnRate", next)
              }
              presets={[
                { label: "4.0%", value: 4 },
                { label: "5.0%", value: 5 },
                { label: "5.5%", value: 5.5 },
              ]}
            />
          </CalculatorField>
        </form>

        <div className="grid min-w-0 gap-5">
          {drawdown ? (
            <>
              {otherInvestmentsAmount > 0 ? (
                <section className="min-w-0 rounded-3xl border border-primary/15 bg-surface-tint p-5 shadow-card sm:p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                    {t("retirement.sectionB.badge")}
                  </p>
                  <p className="mt-1 text-sm font-medium text-muted-foreground">
                    {t("retirement.metric.totalRetirementFund.term")}
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-foreground sm:text-3xl">
                    {formatCurrency(drawdown.totalStartingFund)}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {t("retirement.derived.totalFund.breakdown")
                      .replace(
                        "{epf}",
                        formatCurrency(
                          Math.max(effectiveDrawdownValues.startingBalance, 0),
                        ),
                      )
                      .replace("{other}", formatCurrency(otherInvestmentsAmount))}
                  </p>
                </section>
              ) : null}

              {drawdownChartData && drawdownChartData.labels.length >= 2 ? (
                <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                  <TrendLineChart
                    title={t("retirement.chart.drawdownTitle")}
                    labels={drawdownChartData.labels}
                    series={[
                      {
                        id: "stays-invested",
                        label: t(scenarioLabelKeys["stays-invested"]),
                        color: "chart-2",
                        values: drawdownChartData.investedValues,
                        fillArea: true,
                      },
                      {
                        id: "fully-withdrawn",
                        label: t(scenarioLabelKeys["fully-withdrawn"]),
                        color: "chart-4",
                        values: drawdownChartData.withdrawnValues,
                        dashed: true,
                      },
                    ]}
                  />
                </section>
              ) : null}

              {DRAWDOWN_SCENARIOS.map((scenarioId) => {
                const scenario =
                  drawdown[
                    scenarioId === "stays-invested"
                      ? "staysInvested"
                      : "fullyWithdrawn"
                  ];
                const isTableOpen = openDrawdownTables[scenarioId];
                const viewMode = drawdownTableViews[scenarioId];
                const visibleRows =
                  viewMode === "yearly"
                    ? scenario.monthlyRows.filter(
                        (row, index) =>
                          row.month === 1 ||
                          row.month % 12 === 0 ||
                          index === scenario.monthlyRows.length - 1,
                      )
                    : scenario.monthlyRows;

                return (
                  <div key={scenarioId} className="space-y-4">
                    <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                        {t(scenarioLabelKeys[scenarioId])}
                      </p>
                      <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                        {t(scenarioDescriptionKeys[scenarioId])}
                      </p>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <MetricCard
                          label={t("retirement.metric.timeToDepletion.term")}
                          value={formatDepletionLabel(scenario, t)}
                          tone={
                            scenarioId === "stays-invested"
                              ? "positive"
                              : "default"
                          }
                        />
                        <MetricCard
                          label={t("retirement.metric.balanceAtCap")}
                          value={formatCurrency(
                            scenario.monthlyRows.at(-1)?.closingBalance ?? 0,
                          )}
                        />
                      </div>
                    </section>

                    <ProjectionTableSection
                      eyebrow={t(scenarioLabelKeys[scenarioId])}
                      heading={formatDepletionLabel(scenario, t)}
                      isOpen={isTableOpen}
                      onToggle={() => toggleDrawdownTable(scenarioId)}
                      toggleAriaLabel={
                        isTableOpen
                          ? t("common.hideProjectionTable")
                          : t("common.showProjectionTable")
                      }
                      headerActions={
                        isTableOpen && scenario.monthlyRows.length > 12 ? (
                          <div className="inline-flex rounded-full border border-border bg-surface-subtle p-0.5 text-xs">
                            <button
                              type="button"
                              aria-pressed={viewMode === "yearly"}
                              onClick={() =>
                                setDrawdownTableViews((prev) => ({
                                  ...prev,
                                  [scenarioId]: "yearly",
                                }))
                              }
                              className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                                viewMode === "yearly"
                                  ? "bg-card text-foreground shadow-sm"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {t("common.view.yearly")}
                            </button>
                            <button
                              type="button"
                              aria-pressed={viewMode === "all"}
                              onClick={() =>
                                setDrawdownTableViews((prev) => ({
                                  ...prev,
                                  [scenarioId]: "all",
                                }))
                              }
                              className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                                viewMode === "all"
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
                            <th className="px-4 py-3">
                              {t("retirement.table.month")}
                            </th>
                            <th className="px-4 py-3 text-right">
                              {t("retirement.table.lumpSum")}
                            </th>
                            <th className="px-4 py-3 text-right">
                              {t("retirement.table.recurring")}
                            </th>
                            <th className="px-4 py-3 text-right">
                              {t("retirement.table.returnCredited")}
                            </th>
                            <th className="px-4 py-3 text-right">
                              {t("retirement.table.closingBalance")}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/70">
                          {visibleRows.map((row) => (
                            <tr
                              key={row.month}
                              className="bg-card/80 transition-colors hover:bg-surface-subtle/60"
                            >
                              <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                                {row.month}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                                {formatCurrency(row.lumpSumWithdrawal)}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                                {formatCurrency(row.recurringWithdrawal)}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-success-foreground">
                                {formatCurrency(row.returnCredited)}
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-foreground">
                                {formatCurrency(row.closingBalance)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </ProjectionTableSection>
                  </div>
                );
              })}
            </>
          ) : (
            <ResultsInvalidState />
          )}
        </div>
      </section>

      <MetricGlossary entries={metricDefinitionKeys} />
    </div>
  );
}
