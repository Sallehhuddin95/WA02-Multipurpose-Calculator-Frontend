"use client";

import React, { useState } from "react";

import { CalculatorField } from "@/components/calculator/CalculatorField";
import {
  FormCollapsibleSection,
  FormHeaderBar,
  FormSection,
} from "@/components/calculator/CalculatorFormSurface";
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
import { ComparisonBarChart } from "@/components/calculator/VisualBreakdownBar";
import {
  NumericInput,
  OptionalNumericInput,
} from "@/components/NumericInput";
import { SegmentedControl } from "@/components/SegmentedControl";
import { createPropertyInvestmentFormSchema } from "@/features/property-investment/schemas/property-investment-form";
import {
  calculateMalaysiaMotStampDuty,
  projectPropertyInvestment,
} from "@/features/property-investment/services/project-property-investment";
import type {
  PropertyInvestmentComparisonResult,
  PropertyInvestmentFormValues,
  PropertyInvestmentStrategyId,
} from "@/features/property-investment/types/property-investment";
import { PROPERTY_INVESTMENT_STRATEGY_IDS } from "@/features/property-investment/types/property-investment";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { createTranslator, type MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";
import { formatPercentage } from "@/utils/format-percentage";

type FieldErrorMap = Partial<
  Record<keyof PropertyInvestmentFormValues, string>
>;

const STORAGE_KEY = "property-investment:form:v1";

const defaultValues: PropertyInvestmentFormValues = {
  purchasePrice: 450000,
  inputMode: "down-payment",
  downPayment: 45000,
  loanPrincipal: 405000,
  annualFinancingRate: 4,
  financingTenureYears: 35,
  holdingPeriodYears: 10,
  monthlyRent: 1800,
  occupancyRatePercent: 90,
  monthlyMaintenanceAllowance: 250,
  monthlySinkingFund: 50,
  annualCukaiTaksiran: 500,
  annualCukaiTanahOrPetak: 200,
  annualIndahWaterCost: 120,
  annualRepairAllowance: 400,
  annualFireInsurance: 100,
  annualOtherCosts: 0,
  insuranceType: "mrtt",
  mrttPaymentTreatment: "upfront",
  mrttCost: 15000,
  annualMlttCost: 0,
  oneOffCostsEnabled: false,
  motStampDuty: undefined,
  renovationAndFurnishingCost: 0,
  otherOneOffCosts: 0,
  exitValueMode: "appreciation-rate",
  annualAppreciationRate: 3,
  expectedExitPrice: 550000,
  reitInitialCapital: 90000,
  reitAnnualReturnRate: 6,
};

const formSchema = createPropertyInvestmentFormSchema(createTranslator("en"));

function validatePropertyInvestmentForm(
  value: unknown,
): PropertyInvestmentFormValues | null {
  const parsed = formSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const strategyLabelKeys: Record<PropertyInvestmentStrategyId, MessageKey> = {
  property: "property.strategy.property.label",
  "instalment-matched": "property.strategy.instalmentMatched.label",
  "instalment-and-costs-matched":
    "property.strategy.instalmentAndCostsMatched.label",
};

const REIT_STRATEGY_ORDER: readonly Exclude<
  PropertyInvestmentStrategyId,
  "property"
>[] = ["instalment-matched", "instalment-and-costs-matched"];

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "property.metric.equityAtSale.term",
    definitionKey: "property.metric.equityAtSale.definition",
  },
  {
    termKey: "property.metric.netRentalCashFlow.term",
    definitionKey: "property.metric.netRentalCashFlow.definition",
  },
  {
    termKey: "property.metric.cumulativeUserCashOutflow.term",
    definitionKey: "property.metric.cumulativeUserCashOutflow.definition",
  },
  {
    termKey: "property.metric.netReturn.term",
    definitionKey: "property.metric.netReturn.definition",
  },
  {
    termKey: "property.metric.totalLoan.term",
    definitionKey: "property.metric.totalLoan.definition",
  },
  {
    termKey: "property.metric.reitMonthlyContribution.term",
    definitionKey: "property.metric.reitMonthlyContribution.definition",
  },
  {
    termKey: "property.metric.mrtt.term",
    definitionKey: "property.metric.mrtt.definition",
  },
  {
    termKey: "property.metric.mltt.term",
    definitionKey: "property.metric.mltt.definition",
  },
  {
    termKey: "property.metric.oneOffUpfrontCosts.term",
    definitionKey: "property.metric.oneOffUpfrontCosts.definition",
  },
];

function getRankedStrategies(comparison: PropertyInvestmentComparisonResult) {
  return PROPERTY_INVESTMENT_STRATEGY_IDS.map((strategyId) => ({
    strategyId,
    netReturn:
      strategyId === "property"
        ? comparison.property.netReturn
        : comparison.reitStrategies[strategyId].netReturn,
  })).sort((a, b) => b.netReturn - a.netReturn);
}

export function PropertyInvestmentCalculator() {
  const t = useTranslations();
  const [values, setValues, { reset }] = usePersistedState(
    STORAGE_KEY,
    defaultValues,
    validatePropertyInvestmentForm,
  );
  const [isTableOpen, setIsTableOpen] = useState(false);

  function handleValueChange<K extends keyof PropertyInvestmentFormValues>(
    key: K,
    nextValue: PropertyInvestmentFormValues[K],
  ) {
    setValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  const parsed = createPropertyInvestmentFormSchema(t).safeParse(values);
  const errors: FieldErrorMap = {};
  if (!parsed.success) {
    parsed.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as
        | keyof PropertyInvestmentFormValues
        | undefined;
      if (fieldName && !errors[fieldName]) {
        errors[fieldName] = issue.message;
      }
    });
  }

  const comparison: PropertyInvestmentComparisonResult | null = parsed.success
    ? projectPropertyInvestment(parsed.data)
    : null;

  const isCustomised =
    JSON.stringify(values) !== JSON.stringify(defaultValues);

  const monthlyExpensesSubtotal =
    values.monthlyMaintenanceAllowance +
    values.monthlySinkingFund +
    (values.annualCukaiTaksiran +
      values.annualCukaiTanahOrPetak +
      values.annualIndahWaterCost +
      values.annualRepairAllowance +
      values.annualFireInsurance +
      values.annualOtherCosts) /
      12;

  const hasExpenseErrors = Boolean(
    errors.monthlyMaintenanceAllowance ||
      errors.monthlySinkingFund ||
      errors.annualCukaiTaksiran ||
      errors.annualCukaiTanahOrPetak ||
      errors.annualIndahWaterCost ||
      errors.annualRepairAllowance ||
      errors.annualFireInsurance ||
      errors.annualOtherCosts,
  );

  const downPaymentHint =
    values.purchasePrice > 0
      ? t("property.hint.downPayment")
          .replace(
            "{pct}",
            formatPercentage(
              (values.downPayment / values.purchasePrice) * 100,
            ),
          )
          .replace(
            "{loan}",
            formatCurrency(Math.max(values.purchasePrice - values.downPayment, 0)),
          )
      : undefined;

  const effectiveMonthlyRent =
    (values.monthlyRent * Math.min(Math.max(values.occupancyRatePercent, 0), 100)) /
    100;
  const effectiveRentHint = t("property.hint.effectiveRent").replace(
    "{amount}",
    formatCurrency(effectiveMonthlyRent),
  );

  const downPaymentPresets =
    values.purchasePrice > 0
      ? [
          { label: "10%", value: Math.round(values.purchasePrice * 0.1) },
          { label: "20%", value: Math.round(values.purchasePrice * 0.2) },
        ]
      : undefined;

  const autoMotCost = calculateMalaysiaMotStampDuty(values.purchasePrice);
  const resolvedMotCost =
    values.motStampDuty !== undefined ? values.motStampDuty : autoMotCost;
  const oneOffPreviewTotal =
    Math.max(resolvedMotCost, 0) +
    Math.max(values.renovationAndFurnishingCost ?? 0, 0) +
    Math.max(values.otherOneOffCosts ?? 0, 0);

  const ranked = comparison ? getRankedStrategies(comparison) : [];
  const leader = ranked[0];
  const runnerUp = ranked[1];
  const leadGap = leader && runnerUp ? leader.netReturn - runnerUp.netReturn : 0;

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-start">
      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6"
      >
        <FormHeaderBar isCustomised={isCustomised} onReset={reset} />

        <FormSection title={t("property.section.financing")}>
          <CalculatorField
            errorMessage={errors.purchasePrice}
            helperText={t("property.field.purchasePrice.helper")}
            inputId="purchasePrice"
            label={t("property.field.purchasePrice.label")}
          >
            <NumericInput
              id="purchasePrice"
              name="purchasePrice"
              prefix={t("common.unit.rm")}
              formatThousands
              min="0"
              step="1000"
              hasError={Boolean(errors.purchasePrice)}
              value={values.purchasePrice}
              onValueChange={(next) => handleValueChange("purchasePrice", next)}
              presets={[
                { label: "RM 350k", value: 350000 },
                { label: "RM 450k", value: 450000 },
                { label: "RM 650k", value: 650000 },
              ]}
            />
          </CalculatorField>

          <SegmentedControl
            label={t("property.field.inputMethod")}
            onValueChange={(next) =>
              handleValueChange("inputMode", next as typeof values.inputMode)
            }
            options={[
              { label: t("property.mode.downPayment"), value: "down-payment" },
              {
                label: t("property.mode.loanPrincipal"),
                value: "loan-principal",
              },
            ]}
            value={values.inputMode}
          />

          {values.inputMode === "down-payment" ? (
            <CalculatorField
              derivedHint={downPaymentHint}
              errorMessage={errors.downPayment}
              helperText={t("property.field.downPayment.helper")}
              inputId="downPayment"
              label={t("property.field.downPayment.label")}
            >
              <NumericInput
                id="downPayment"
                name="downPayment"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="1000"
                hasError={Boolean(errors.downPayment)}
                value={values.downPayment}
                onValueChange={(next) => handleValueChange("downPayment", next)}
                presets={downPaymentPresets}
              />
            </CalculatorField>
          ) : (
            <CalculatorField
              errorMessage={errors.loanPrincipal}
              helperText={t("property.field.loanPrincipal.helper")}
              inputId="loanPrincipal"
              label={t("property.field.loanPrincipal.label")}
            >
              <NumericInput
                id="loanPrincipal"
                name="loanPrincipal"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="1000"
                hasError={Boolean(errors.loanPrincipal)}
                value={values.loanPrincipal}
                onValueChange={(next) =>
                  handleValueChange("loanPrincipal", next)
                }
              />
            </CalculatorField>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <CalculatorField
              errorMessage={errors.annualFinancingRate}
              helperText={t("property.field.annualFinancingRate.helper")}
              inputId="annualFinancingRate"
              label={t("property.field.annualFinancingRate.label")}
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
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.financingTenureYears}
              helperText={t("property.field.financingTenureYears.helper")}
              inputId="financingTenureYears"
              label={t("property.field.financingTenureYears.label")}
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
                  { label: `30 ${t("common.unit.years")}`, value: 30 },
                  { label: `35 ${t("common.unit.years")}`, value: 35 },
                ]}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.holdingPeriodYears}
              helperText={t("property.field.holdingPeriodYears.helper")}
              inputId="holdingPeriodYears"
              label={t("property.field.holdingPeriodYears.label")}
            >
              <NumericInput
                id="holdingPeriodYears"
                name="holdingPeriodYears"
                suffix={t("common.unit.years")}
                min="1"
                step="1"
                hasError={Boolean(errors.holdingPeriodYears)}
                value={values.holdingPeriodYears}
                onValueChange={(next) =>
                  handleValueChange("holdingPeriodYears", next)
                }
                presets={[
                  { label: `5 ${t("common.unit.years")}`, value: 5 },
                  { label: `10 ${t("common.unit.years")}`, value: 10 },
                  { label: `15 ${t("common.unit.years")}`, value: 15 },
                ]}
              />
            </CalculatorField>
          </div>

          <div className="rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3 text-sm">
            <label className="flex cursor-pointer items-start gap-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background">
              <input
                type="checkbox"
                checked={Boolean(values.oneOffCostsEnabled)}
                onChange={(event) =>
                  handleValueChange("oneOffCostsEnabled", event.target.checked)
                }
                className="mt-0.5 size-4 accent-primary"
              />
              <div>
                <span className="font-semibold text-foreground">
                  {t("property.oneOff.label")}
                </span>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                  {t("property.oneOff.helper")}
                </p>
              </div>
            </label>

            {values.oneOffCostsEnabled ? (
              <div className="mt-3 space-y-3.5 border-t border-border/70 pt-3.5">
                <CalculatorField
                  errorMessage={errors.motStampDuty}
                  helperText={t("property.oneOff.mot.helper")}
                  inputId="motStampDuty"
                  label={t("property.oneOff.mot.label")}
                >
                  <OptionalNumericInput
                    id="motStampDuty"
                    name="motStampDuty"
                    prefix={t("common.unit.rm")}
                    formatThousands
                    min="0"
                    step="500"
                    hasError={Boolean(errors.motStampDuty)}
                    value={values.motStampDuty}
                    onValueChange={(next) =>
                      handleValueChange("motStampDuty", next)
                    }
                    placeholder={t("property.oneOff.mot.autoPlaceholder").replace(
                      "{amount}",
                      formatCurrency(autoMotCost),
                    )}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleValueChange("motStampDuty", undefined)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        values.motStampDuty === undefined
                          ? "border-primary/40 bg-accent text-accent-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      {t("property.oneOff.mot.autoPreset").replace(
                        "{amount}",
                        formatCurrency(autoMotCost),
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleValueChange("motStampDuty", 0)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        values.motStampDuty === 0
                          ? "border-primary/40 bg-accent text-accent-foreground"
                          : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      {t("property.oneOff.mot.freePreset")}
                    </button>
                  </div>
                </CalculatorField>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <CalculatorField
                    errorMessage={errors.renovationAndFurnishingCost}
                    helperText={t("property.oneOff.renovation.helper")}
                    inputId="renovationAndFurnishingCost"
                    label={t("property.oneOff.renovation.label")}
                  >
                    <NumericInput
                      id="renovationAndFurnishingCost"
                      name="renovationAndFurnishingCost"
                      prefix={t("common.unit.rm")}
                      formatThousands
                      min="0"
                      step="1000"
                      hasError={Boolean(errors.renovationAndFurnishingCost)}
                      value={values.renovationAndFurnishingCost ?? 0}
                      onValueChange={(next) =>
                        handleValueChange("renovationAndFurnishingCost", next)
                      }
                    />
                  </CalculatorField>

                  <CalculatorField
                    errorMessage={errors.otherOneOffCosts}
                    helperText={t("property.oneOff.other.helper")}
                    inputId="otherOneOffCosts"
                    label={t("property.oneOff.other.label")}
                  >
                    <NumericInput
                      id="otherOneOffCosts"
                      name="otherOneOffCosts"
                      prefix={t("common.unit.rm")}
                      formatThousands
                      min="0"
                      step="500"
                      hasError={Boolean(errors.otherOneOffCosts)}
                      value={values.otherOneOffCosts ?? 0}
                      onValueChange={(next) =>
                        handleValueChange("otherOneOffCosts", next)
                      }
                    />
                  </CalculatorField>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border/80 bg-card px-3 py-2.5 text-xs">
                  <div>
                    <p className="text-muted-foreground">
                      {t("property.oneOff.summary.mot")}
                    </p>
                    <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                      {formatCurrency(Math.max(resolvedMotCost, 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">
                      {t("property.oneOff.summary.total")}
                    </p>
                    <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                      {formatCurrency(oneOffPreviewTotal)}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </FormSection>

        <FormSection title={t("property.section.rental")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              derivedHint={effectiveRentHint}
              errorMessage={errors.monthlyRent}
              helperText={t("property.field.monthlyRent.helper")}
              inputId="monthlyRent"
              label={t("property.field.monthlyRent.label")}
            >
              <NumericInput
                id="monthlyRent"
                name="monthlyRent"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="50"
                hasError={Boolean(errors.monthlyRent)}
                value={values.monthlyRent}
                onValueChange={(next) => handleValueChange("monthlyRent", next)}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.occupancyRatePercent}
              helperText={t("property.field.occupancyRatePercent.helper")}
              inputId="occupancyRatePercent"
              label={t("property.field.occupancyRatePercent.label")}
            >
              <NumericInput
                id="occupancyRatePercent"
                name="occupancyRatePercent"
                suffix={t("common.unit.percent")}
                min="0"
                max="100"
                step="1"
                hasError={Boolean(errors.occupancyRatePercent)}
                value={values.occupancyRatePercent}
                onValueChange={(next) =>
                  handleValueChange("occupancyRatePercent", next)
                }
                presets={[
                  { label: "80%", value: 80 },
                  { label: "90%", value: 90 },
                  { label: "100%", value: 100 },
                ]}
              />
            </CalculatorField>
          </div>

          <FormCollapsibleSection
            title={t("property.field.expenses")}
            description={t("common.optionalCostsHint")}
            summaryBadge={`${formatCurrency(monthlyExpensesSubtotal)}${t("common.perMonth")}`}
            hasErrors={hasExpenseErrors}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <CalculatorField
                errorMessage={errors.monthlyMaintenanceAllowance}
                helperText={t(
                  "property.field.monthlyMaintenanceAllowance.helper",
                )}
                inputId="monthlyMaintenanceAllowance"
                label={t("property.field.monthlyMaintenanceAllowance.label")}
              >
                <NumericInput
                  id="monthlyMaintenanceAllowance"
                  name="monthlyMaintenanceAllowance"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="50"
                  hasError={Boolean(errors.monthlyMaintenanceAllowance)}
                  value={values.monthlyMaintenanceAllowance}
                  onValueChange={(next) =>
                    handleValueChange("monthlyMaintenanceAllowance", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.monthlySinkingFund}
                helperText={t("property.field.monthlySinkingFund.helper")}
                inputId="monthlySinkingFund"
                label={t("property.field.monthlySinkingFund.label")}
              >
                <NumericInput
                  id="monthlySinkingFund"
                  name="monthlySinkingFund"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="10"
                  hasError={Boolean(errors.monthlySinkingFund)}
                  value={values.monthlySinkingFund}
                  onValueChange={(next) =>
                    handleValueChange("monthlySinkingFund", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.annualCukaiTaksiran}
                helperText={t("property.field.annualCukaiTaksiran.helper")}
                inputId="annualCukaiTaksiran"
                label={t("property.field.annualCukaiTaksiran.label")}
              >
                <NumericInput
                  id="annualCukaiTaksiran"
                  name="annualCukaiTaksiran"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="10"
                  hasError={Boolean(errors.annualCukaiTaksiran)}
                  value={values.annualCukaiTaksiran}
                  onValueChange={(next) =>
                    handleValueChange("annualCukaiTaksiran", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.annualCukaiTanahOrPetak}
                helperText={t("property.field.annualCukaiTanahOrPetak.helper")}
                inputId="annualCukaiTanahOrPetak"
                label={t("property.field.annualCukaiTanahOrPetak.label")}
              >
                <NumericInput
                  id="annualCukaiTanahOrPetak"
                  name="annualCukaiTanahOrPetak"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="10"
                  hasError={Boolean(errors.annualCukaiTanahOrPetak)}
                  value={values.annualCukaiTanahOrPetak}
                  onValueChange={(next) =>
                    handleValueChange("annualCukaiTanahOrPetak", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.annualIndahWaterCost}
                helperText={t("property.field.annualIndahWaterCost.helper")}
                inputId="annualIndahWaterCost"
                label={t("property.field.annualIndahWaterCost.label")}
              >
                <NumericInput
                  id="annualIndahWaterCost"
                  name="annualIndahWaterCost"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="10"
                  hasError={Boolean(errors.annualIndahWaterCost)}
                  value={values.annualIndahWaterCost}
                  onValueChange={(next) =>
                    handleValueChange("annualIndahWaterCost", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.annualRepairAllowance}
                helperText={t("property.field.annualRepairAllowance.helper")}
                inputId="annualRepairAllowance"
                label={t("property.field.annualRepairAllowance.label")}
              >
                <NumericInput
                  id="annualRepairAllowance"
                  name="annualRepairAllowance"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="50"
                  hasError={Boolean(errors.annualRepairAllowance)}
                  value={values.annualRepairAllowance}
                  onValueChange={(next) =>
                    handleValueChange("annualRepairAllowance", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.annualFireInsurance}
                helperText={t("property.field.annualFireInsurance.helper")}
                inputId="annualFireInsurance"
                label={t("property.field.annualFireInsurance.label")}
              >
                <NumericInput
                  id="annualFireInsurance"
                  name="annualFireInsurance"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="10"
                  hasError={Boolean(errors.annualFireInsurance)}
                  value={values.annualFireInsurance}
                  onValueChange={(next) =>
                    handleValueChange("annualFireInsurance", next)
                  }
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.annualOtherCosts}
                helperText={t("property.field.annualOtherCosts.helper")}
                inputId="annualOtherCosts"
                label={t("property.field.annualOtherCosts.label")}
              >
                <NumericInput
                  id="annualOtherCosts"
                  name="annualOtherCosts"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="10"
                  hasError={Boolean(errors.annualOtherCosts)}
                  value={values.annualOtherCosts}
                  onValueChange={(next) =>
                    handleValueChange("annualOtherCosts", next)
                  }
                />
              </CalculatorField>
            </div>
          </FormCollapsibleSection>
        </FormSection>

        <FormSection title={t("property.section.insurance")}>
          <SegmentedControl
            label={t("property.field.insurance")}
            onValueChange={(next) =>
              handleValueChange(
                "insuranceType",
                next as typeof values.insuranceType,
              )
            }
            options={[
              { label: t("property.mode.mrtt"), value: "mrtt" },
              { label: t("property.mode.mltt"), value: "mltt" },
            ]}
            value={values.insuranceType}
          />

          {values.insuranceType === "mrtt" ? (
            <>
              <SegmentedControl
                label={t("property.field.mrttPaymentTreatment")}
                onValueChange={(next) =>
                  handleValueChange(
                    "mrttPaymentTreatment",
                    next as typeof values.mrttPaymentTreatment,
                  )
                }
                options={[
                  { label: t("property.mode.mrttUpfront"), value: "upfront" },
                  { label: t("property.mode.mrttFinanced"), value: "financed" },
                ]}
                value={values.mrttPaymentTreatment}
              />
              <CalculatorField
                errorMessage={errors.mrttCost}
                helperText={t("property.field.mrttCost.helper")}
                inputId="mrttCost"
                label={t("property.field.mrttCost.label")}
              >
                <NumericInput
                  id="mrttCost"
                  name="mrttCost"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="100"
                  hasError={Boolean(errors.mrttCost)}
                  value={values.mrttCost}
                  onValueChange={(next) => handleValueChange("mrttCost", next)}
                />
              </CalculatorField>
            </>
          ) : (
            <CalculatorField
              errorMessage={errors.annualMlttCost}
              helperText={t("property.field.annualMlttCost.helper")}
              inputId="annualMlttCost"
              label={t("property.field.annualMlttCost.label")}
            >
              <NumericInput
                id="annualMlttCost"
                name="annualMlttCost"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="50"
                hasError={Boolean(errors.annualMlttCost)}
                value={values.annualMlttCost}
                onValueChange={(next) =>
                  handleValueChange("annualMlttCost", next)
                }
              />
            </CalculatorField>
          )}
        </FormSection>

        <FormSection title={t("property.section.exitAndReit")}>
          <SegmentedControl
            label={t("property.field.exitValue")}
            onValueChange={(next) =>
              handleValueChange(
                "exitValueMode",
                next as typeof values.exitValueMode,
              )
            }
            options={[
              {
                label: t("property.mode.appreciationRate"),
                value: "appreciation-rate",
              },
              { label: t("property.mode.exitPrice"), value: "exit-price" },
            ]}
            value={values.exitValueMode}
          />

          {values.exitValueMode === "appreciation-rate" ? (
            <CalculatorField
              errorMessage={errors.annualAppreciationRate}
              helperText={t("property.field.annualAppreciationRate.helper")}
              inputId="annualAppreciationRate"
              label={t("property.field.annualAppreciationRate.label")}
            >
              <NumericInput
                id="annualAppreciationRate"
                name="annualAppreciationRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(errors.annualAppreciationRate)}
                value={values.annualAppreciationRate}
                onValueChange={(next) =>
                  handleValueChange("annualAppreciationRate", next)
                }
              />
            </CalculatorField>
          ) : (
            <CalculatorField
              errorMessage={errors.expectedExitPrice}
              helperText={t("property.field.expectedExitPrice.helper")}
              inputId="expectedExitPrice"
              label={t("property.field.expectedExitPrice.label")}
            >
              <NumericInput
                id="expectedExitPrice"
                name="expectedExitPrice"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="1000"
                hasError={Boolean(errors.expectedExitPrice)}
                value={values.expectedExitPrice}
                onValueChange={(next) =>
                  handleValueChange("expectedExitPrice", next)
                }
              />
            </CalculatorField>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={errors.reitInitialCapital}
              helperText={t("property.field.reitInitialCapital.helper")}
              inputId="reitInitialCapital"
              label={t("property.field.reitInitialCapital.label")}
            >
              <NumericInput
                id="reitInitialCapital"
                name="reitInitialCapital"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="1000"
                hasError={Boolean(errors.reitInitialCapital)}
                value={values.reitInitialCapital}
                onValueChange={(next) =>
                  handleValueChange("reitInitialCapital", next)
                }
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.reitAnnualReturnRate}
              helperText={t("property.field.reitAnnualReturnRate.helper")}
              inputId="reitAnnualReturnRate"
              label={t("property.field.reitAnnualReturnRate.label")}
            >
              <NumericInput
                id="reitAnnualReturnRate"
                name="reitAnnualReturnRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(errors.reitAnnualReturnRate)}
                value={values.reitAnnualReturnRate}
                onValueChange={(next) =>
                  handleValueChange("reitAnnualReturnRate", next)
                }
                presets={[
                  { label: "5%", value: 5 },
                  { label: "6%", value: 6 },
                  { label: "7%", value: 7 },
                ]}
              />
            </CalculatorField>
          </div>
        </FormSection>
      </form>

      <div className="grid min-w-0 gap-5">
        {comparison && leader ? (
          <>
            <HeroMetricCard
              tone="positive"
              eyebrow={t("property.hero.winnerTitle").replace(
                "{years}",
                String(values.holdingPeriodYears),
              )}
              label={t(strategyLabelKeys[leader.strategyId])}
              value={formatCurrency(leader.netReturn)}
              badge="#1"
              subtitle={
                leadGap > 0
                  ? t("property.hero.aheadBy").replace(
                      "{amount}",
                      formatCurrency(leadGap),
                    )
                  : undefined
              }
              highlights={[
                {
                  label: t("property.overview.monthlyInstalment"),
                  value: formatCurrency(comparison.property.monthlyInstalment),
                },
                {
                  label: t("property.metric.equityAtSale.term"),
                  value: formatCurrency(comparison.property.equityAtSale),
                },
              ]}
            />

            <section className="min-w-0 space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {t("property.ranking.heading")}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {t("property.ranking.description")}
                </p>
              </div>

              <ComparisonBarChart
                title={t("property.chart.comparisonTitle")}
                items={ranked.map((item, index) => ({
                  id: item.strategyId,
                  label: t(strategyLabelKeys[item.strategyId]),
                  value: item.netReturn,
                  formattedValue: formatCurrency(item.netReturn),
                  rank: index + 1,
                  isLeader: index === 0,
                }))}
              />

              {comparison.property.yearlyProjection.length >= 2 ? (
                <div className="border-t border-border/70 pt-5">
                  <TrendLineChart
                    title={t("property.chart.trajectoryTitle")}
                    labels={comparison.property.yearlyProjection.map((row) =>
                      t("period.year").replace("{n}", String(row.year)),
                    )}
                    series={[
                      {
                        id: "reit-instalment",
                        label: t(strategyLabelKeys["instalment-matched"]),
                        color: "chart-1",
                        values: comparison.reitStrategies[
                          "instalment-matched"
                        ].yearlyProjection.map((row) => row.reitValue),
                      },
                      {
                        id: "reit-costs",
                        label: t(
                          strategyLabelKeys["instalment-and-costs-matched"],
                        ),
                        color: "chart-3",
                        values: comparison.reitStrategies[
                          "instalment-and-costs-matched"
                        ].yearlyProjection.map((row) => row.reitValue),
                      },
                      {
                        id: "loan-balance",
                        label: t("property.chart.loanBalance"),
                        color: "chart-4",
                        values: comparison.property.yearlyProjection.map(
                          (row) => row.loanBalance,
                        ),
                        dashed: true,
                      },
                    ]}
                  />
                </div>
              ) : null}
            </section>

            <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {t("property.overview.heading")}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <MetricCard
                  label={t("property.metric.totalLoan.term")}
                  value={formatCurrency(comparison.property.loanPrincipal)}
                />
                <MetricCard
                  label={t("property.overview.monthlyInstalment")}
                  value={formatCurrency(comparison.property.monthlyInstalment)}
                />
                <MetricCard
                  label={t("property.overview.projectedExitValue")}
                  value={formatCurrency(comparison.property.exitValue)}
                />
                <MetricCard
                  label={t("property.overview.remainingLoanBalance")}
                  value={formatCurrency(
                    comparison.property.remainingLoanBalance,
                  )}
                />
                <MetricCard
                  label={t("property.metric.equityAtSale.term")}
                  value={formatCurrency(comparison.property.equityAtSale)}
                  tone="accent"
                />
                <MetricCard
                  label={t("property.overview.cumulativeNetRentalCashFlow")}
                  value={formatCurrency(
                    comparison.property.cumulativeNetRentalCashFlow,
                  )}
                  tone={
                    comparison.property.cumulativeNetRentalCashFlow < 0
                      ? "negative"
                      : "positive"
                  }
                />
                <MetricCard
                  label={t("property.metric.cumulativeUserCashOutflow.term")}
                  value={formatCurrency(
                    comparison.property.cumulativeUserCashOutflow,
                  )}
                />
                {comparison.property.oneOffUpfrontCosts > 0 ? (
                  <MetricCard
                    label={t("property.metric.oneOffUpfrontCosts.term")}
                    value={formatCurrency(
                      comparison.property.oneOffUpfrontCosts,
                    )}
                  />
                ) : null}
                <MetricCard
                  label={t("property.metric.netReturn.term")}
                  value={formatCurrency(comparison.property.netReturn)}
                  tone={
                    comparison.property.netReturn < 0 ? "negative" : "positive"
                  }
                />
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                {t("property.overview.basis")
                  .replace(
                    "{rate}",
                    formatPercentage(values.annualFinancingRate),
                  )
                  .replace("{holding}", String(values.holdingPeriodYears))
                  .replace("{tenure}", String(values.financingTenureYears))}
              </p>
            </section>

            <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {t("property.reit.heading")}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {t("property.reit.intro")}
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {REIT_STRATEGY_ORDER.map((strategyId) => {
                  const strategySummary =
                    comparison.reitStrategies[strategyId];

                  return (
                    <div
                      key={strategyId}
                      className="rounded-2xl border border-border/80 bg-surface-subtle/60 p-4"
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {t(strategyLabelKeys[strategyId])}
                      </p>
                      <dl className="mt-3 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted-foreground">
                            {t("property.reit.monthlyContribution")}
                          </dt>
                          <dd className="font-semibold tabular-nums text-foreground">
                            {formatCurrency(
                              strategySummary.monthlyContribution,
                            )}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted-foreground">
                            {t("property.reit.finalValue")}
                          </dt>
                          <dd className="font-semibold tabular-nums text-foreground">
                            {formatCurrency(strategySummary.finalValue)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2">
                          <dt className="font-medium text-foreground">
                            {t("property.metric.netReturn.term")}
                          </dt>
                          <dd className="text-sm font-semibold tabular-nums text-success-foreground">
                            {formatCurrency(strategySummary.netReturn)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                {t("property.reit.basis")
                  .replace("{capital}", formatCurrency(values.reitInitialCapital))
                  .replace(
                    "{rate}",
                    formatPercentage(values.reitAnnualReturnRate),
                  )}
              </p>
            </section>

            <ProjectionTableSection
              eyebrow={t("property.projection.heading")}
              heading={t("property.projection.range").replace(
                "{n}",
                String(comparison.property.yearlyProjection.length),
              )}
              isOpen={isTableOpen}
              onToggle={() => setIsTableOpen((prev) => !prev)}
              toggleAriaLabel={
                isTableOpen
                  ? t("common.hideYearlyProjection")
                  : t("common.showYearlyProjection")
              }
            >
              <table className="min-w-full border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm">
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <th className="px-4 py-3">{t("property.table.year")}</th>
                    <th className="px-4 py-3 text-right">
                      {t("property.table.loanBalance")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("property.table.netRentalCashFlow")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("property.table.cumulativeNetCashFlow")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("property.table.reitInstalment")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("property.table.reitInstalmentAndCosts")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {comparison.property.yearlyProjection.map((row) => (
                    <tr
                      key={row.year}
                      className="bg-card/80 transition-colors hover:bg-surface-subtle/60"
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                        {t("period.year").replace("{n}", String(row.year))}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                        {formatCurrency(row.loanBalance)}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right tabular-nums ${
                          row.netRentalCashFlow < 0
                            ? "text-destructive-soft-foreground"
                            : "text-success-foreground"
                        }`}
                      >
                        {formatCurrency(row.netRentalCashFlow)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                        {formatCurrency(row.cumulativeNetRentalCashFlow)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                        {formatCurrency(
                          comparison.reitStrategies["instalment-matched"]
                            .yearlyProjection[row.year - 1]?.reitValue ?? 0,
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                        {formatCurrency(
                          comparison.reitStrategies[
                            "instalment-and-costs-matched"
                          ].yearlyProjection[row.year - 1]?.reitValue ?? 0,
                        )}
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
