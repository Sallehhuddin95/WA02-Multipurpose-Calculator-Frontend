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
import { VisualBreakdownBar } from "@/components/calculator/VisualBreakdownBar";
import { NumericInput, OptionalNumericInput } from "@/components/NumericInput";
import { createRentVsBuyFormSchema } from "@/features/rent-vs-buy/schemas/rent-vs-buy-form";
import { projectRentVsBuy } from "@/features/rent-vs-buy/services/project-rent-vs-buy";
import type {
  ComparisonLeader,
  RentVsBuyComparisonResult,
  RentVsBuyFormValues,
} from "@/features/rent-vs-buy/types/rent-vs-buy";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { calculateMalaysiaMotStampDuty } from "@/lib/financial-math/stamp-duty/calculate-malaysia-mot-stamp-duty";
import { createTranslator, type MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";
import { formatPercentage } from "@/utils/format-percentage";

type FieldErrorMap = Partial<Record<keyof RentVsBuyFormValues, string>>;

const STORAGE_KEY = "rent-vs-buy:form:v1";

const defaultValues: RentVsBuyFormValues = {
  homePrice: 500000,
  downPaymentPercent: 10,
  annualFinancingRate: 4,
  financingTenureYears: 35,
  comparisonHorizonYears: 5,
  monthlyMaintenance: 250,
  annualCukaiTaksiran: 500,
  annualCukaiTanahOrPetak: 200,
  annualIndahWaterCost: 120,
  otherMonthlyCosts: 0,
  oneOffCostsEnabled: false,
  motStampDuty: undefined,
  renovationAndFurnishingCost: 0,
  otherOneOffCosts: 0,
  monthlyRent: 1800,
  annualAppreciationRate: 3,
  renterAnnualReturnRate: 5,
};

const formSchema = createRentVsBuyFormSchema(createTranslator("en"));

function validateRentVsBuyForm(value: unknown): RentVsBuyFormValues | null {
  const parsed = formSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const verdictLabelKeys: Record<ComparisonLeader, MessageKey> = {
  buy: "rentBuy.verdict.buy",
  rent: "rentBuy.verdict.rent",
  tied: "rentBuy.verdict.tied",
};

const leaderLabelKeys: Record<ComparisonLeader, MessageKey> = {
  buy: "rentBuy.table.leaderBuy",
  rent: "rentBuy.table.leaderRent",
  tied: "rentBuy.table.leaderTied",
};

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "rentBuy.metric.loanPrincipal.term",
    definitionKey: "rentBuy.metric.loanPrincipal.definition",
  },
  {
    termKey: "rentBuy.metric.monthlyInstalment.term",
    definitionKey: "rentBuy.metric.monthlyInstalment.definition",
  },
  {
    termKey: "rentBuy.metric.monthlyOwnershipCosts.term",
    definitionKey: "rentBuy.metric.monthlyOwnershipCosts.definition",
  },
  {
    termKey: "rentBuy.metric.buyMonthlyBudget.term",
    definitionKey: "rentBuy.metric.buyMonthlyBudget.definition",
  },
  {
    termKey: "rentBuy.metric.renterMonthlyInvestment.term",
    definitionKey: "rentBuy.metric.renterMonthlyInvestment.definition",
  },
  {
    termKey: "rentBuy.metric.buyerEquity.term",
    definitionKey: "rentBuy.metric.buyerEquity.definition",
  },
  {
    termKey: "rentBuy.metric.renterPortfolioValue.term",
    definitionKey: "rentBuy.metric.renterPortfolioValue.definition",
  },
  {
    termKey: "rentBuy.metric.oneOffUpfrontCosts.term",
    definitionKey: "rentBuy.metric.oneOffUpfrontCosts.definition",
  },
];

export function RentVsBuyCalculator() {
  const t = useTranslations();
  const [values, setValues, { reset }] = usePersistedState(
    STORAGE_KEY,
    defaultValues,
    validateRentVsBuyForm,
  );
  const [isTableOpen, setIsTableOpen] = useState(false);

  function handleValueChange<K extends keyof RentVsBuyFormValues>(
    key: K,
    nextValue: RentVsBuyFormValues[K],
  ) {
    setValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  const parsed = createRentVsBuyFormSchema(t).safeParse(values);
  const errors: FieldErrorMap = {};
  if (!parsed.success) {
    parsed.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof RentVsBuyFormValues | undefined;
      if (fieldName && !errors[fieldName]) {
        errors[fieldName] = issue.message;
      }
    });
  }

  const comparison: RentVsBuyComparisonResult | null = parsed.success
    ? projectRentVsBuy(parsed.data)
    : null;

  const isCustomised =
    JSON.stringify(values) !== JSON.stringify(defaultValues);

  const downPaymentAmount =
    (values.homePrice * Math.min(Math.max(values.downPaymentPercent, 0), 100)) /
    100;
  const loanAmount = Math.max(values.homePrice - downPaymentAmount, 0);
  const downPaymentHint =
    values.homePrice > 0
      ? t("rentBuy.hint.downPayment")
          .replace("{down}", formatCurrency(downPaymentAmount))
          .replace("{loan}", formatCurrency(loanAmount))
      : undefined;

  const autoMotCost = calculateMalaysiaMotStampDuty(values.homePrice);
  const resolvedMotCost =
    values.motStampDuty !== undefined ? values.motStampDuty : autoMotCost;
  const oneOffPreviewTotal =
    Math.max(resolvedMotCost, 0) +
    Math.max(values.renovationAndFurnishingCost ?? 0, 0) +
    Math.max(values.otherOneOffCosts ?? 0, 0);

  const monthlyOwnershipSubtotal =
    values.monthlyMaintenance +
    values.otherMonthlyCosts +
    (values.annualCukaiTaksiran +
      values.annualCukaiTanahOrPetak +
      values.annualIndahWaterCost) /
      12;

  const hasOwnershipErrors = Boolean(
    errors.monthlyMaintenance ||
      errors.annualCukaiTaksiran ||
      errors.annualCukaiTanahOrPetak ||
      errors.annualIndahWaterCost ||
      errors.otherMonthlyCosts,
  );

  const wealthGap = comparison
    ? Math.abs(comparison.finalBuyerEquity - comparison.finalRenterPortfolioValue)
    : 0;

  const breakEvenIndex =
    comparison && comparison.breakEvenYear !== null
      ? comparison.yearlyComparison.findIndex(
          (row) => row.year === comparison.breakEvenYear,
        )
      : -1;

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-start">
      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
      >
        <FormHeaderBar isCustomised={isCustomised} onReset={reset} />

        <FormSection title={t("rentBuy.field.buyPath")}>
          <CalculatorField
            errorMessage={errors.homePrice}
            helperText={t("rentBuy.field.homePrice.helper")}
            inputId="homePrice"
            label={t("rentBuy.field.homePrice.label")}
          >
            <NumericInput
              id="homePrice"
              name="homePrice"
              prefix={t("common.unit.rm")}
              formatThousands
              min="0"
              step="1000"
              hasError={Boolean(errors.homePrice)}
              value={values.homePrice}
              onValueChange={(next) => handleValueChange("homePrice", next)}
              presets={[
                { label: "RM 350k", value: 350000 },
                { label: "RM 500k", value: 500000 },
                { label: "RM 750k", value: 750000 },
              ]}
            />
          </CalculatorField>

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              derivedHint={downPaymentHint}
              errorMessage={errors.downPaymentPercent}
              helperText={t("rentBuy.field.downPaymentPercent.helper")}
              inputId="downPaymentPercent"
              label={t("rentBuy.field.downPaymentPercent.label")}
            >
              <NumericInput
                id="downPaymentPercent"
                name="downPaymentPercent"
                suffix={t("common.unit.percent")}
                min="0"
                max="100"
                step="1"
                hasError={Boolean(errors.downPaymentPercent)}
                value={values.downPaymentPercent}
                onValueChange={(next) =>
                  handleValueChange("downPaymentPercent", next)
                }
                presets={[
                  { label: "10%", value: 10 },
                  { label: "20%", value: 20 },
                ]}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.annualFinancingRate}
              helperText={t("rentBuy.field.annualFinancingRate.helper")}
              inputId="annualFinancingRate"
              label={t("rentBuy.field.annualFinancingRate.label")}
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
                  { label: "3.8%", value: 3.8 },
                  { label: "4.0%", value: 4 },
                  { label: "4.5%", value: 4.5 },
                ]}
              />
            </CalculatorField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={errors.financingTenureYears}
              helperText={t("rentBuy.field.financingTenureYears.helper")}
              inputId="financingTenureYears"
              label={t("rentBuy.field.financingTenureYears.label")}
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
              errorMessage={errors.comparisonHorizonYears}
              helperText={t("rentBuy.field.comparisonHorizonYears.helper")}
              inputId="comparisonHorizonYears"
              label={t("rentBuy.field.comparisonHorizonYears.label")}
            >
              <NumericInput
                id="comparisonHorizonYears"
                name="comparisonHorizonYears"
                suffix={t("common.unit.years")}
                min="1"
                step="1"
                hasError={Boolean(errors.comparisonHorizonYears)}
                value={values.comparisonHorizonYears}
                onValueChange={(next) =>
                  handleValueChange("comparisonHorizonYears", next)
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
                  {t("rentBuy.oneOff.label")}
                </span>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                  {t("rentBuy.oneOff.helper")}
                </p>
              </div>
            </label>

            {values.oneOffCostsEnabled ? (
              <div className="mt-3 space-y-3.5 border-t border-border/70 pt-3.5">
                <CalculatorField
                  errorMessage={errors.motStampDuty}
                  helperText={t("rentBuy.oneOff.mot.helper")}
                  inputId="motStampDuty"
                  label={t("rentBuy.oneOff.mot.label")}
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
                    placeholder={t("rentBuy.oneOff.mot.autoPlaceholder").replace(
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
                      {t("rentBuy.oneOff.mot.autoPreset").replace(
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
                      {t("rentBuy.oneOff.mot.freePreset")}
                    </button>
                  </div>
                </CalculatorField>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <CalculatorField
                    errorMessage={errors.renovationAndFurnishingCost}
                    helperText={t("rentBuy.oneOff.renovation.helper")}
                    inputId="renovationAndFurnishingCost"
                    label={t("rentBuy.oneOff.renovation.label")}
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
                    helperText={t("rentBuy.oneOff.other.helper")}
                    inputId="otherOneOffCosts"
                    label={t("rentBuy.oneOff.other.label")}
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
                      {t("rentBuy.oneOff.summary.mot")}
                    </p>
                    <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                      {formatCurrency(Math.max(resolvedMotCost, 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">
                      {t("rentBuy.oneOff.summary.total")}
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

        <FormSection
          title={`${t("rentBuy.field.rentPath")} & ${t("rentBuy.field.assumptions")}`}
        >
          <CalculatorField
            errorMessage={errors.monthlyRent}
            helperText={t("rentBuy.field.monthlyRent.helper")}
            inputId="monthlyRent"
            label={t("rentBuy.field.monthlyRent.label")}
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
              presets={[
                { label: "RM 1,500", value: 1500 },
                { label: "RM 1,800", value: 1800 },
                { label: "RM 2,500", value: 2500 },
              ]}
            />
          </CalculatorField>

          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={errors.annualAppreciationRate}
              helperText={t("rentBuy.field.annualAppreciationRate.helper")}
              inputId="annualAppreciationRate"
              label={t("rentBuy.field.annualAppreciationRate.label")}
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
                presets={[
                  { label: "2%", value: 2 },
                  { label: "3%", value: 3 },
                  { label: "4%", value: 4 },
                ]}
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.renterAnnualReturnRate}
              helperText={t("rentBuy.field.renterAnnualReturnRate.helper")}
              inputId="renterAnnualReturnRate"
              label={t("rentBuy.field.renterAnnualReturnRate.label")}
            >
              <NumericInput
                id="renterAnnualReturnRate"
                name="renterAnnualReturnRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(errors.renterAnnualReturnRate)}
                value={values.renterAnnualReturnRate}
                onValueChange={(next) =>
                  handleValueChange("renterAnnualReturnRate", next)
                }
                presets={[
                  { label: "4%", value: 4 },
                  { label: "5%", value: 5 },
                  { label: "7%", value: 7 },
                ]}
              />
            </CalculatorField>
          </div>
        </FormSection>

        <FormCollapsibleSection
          title={t("rentBuy.field.ownershipCosts")}
          description={t("common.optionalCostsHint")}
          summaryBadge={`${formatCurrency(monthlyOwnershipSubtotal)}${t("common.perMonth")}`}
          hasErrors={hasOwnershipErrors}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <CalculatorField
              errorMessage={errors.monthlyMaintenance}
              helperText={t("rentBuy.field.monthlyMaintenance.helper")}
              inputId="monthlyMaintenance"
              label={t("rentBuy.field.monthlyMaintenance.label")}
            >
              <NumericInput
                id="monthlyMaintenance"
                name="monthlyMaintenance"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="50"
                hasError={Boolean(errors.monthlyMaintenance)}
                value={values.monthlyMaintenance}
                onValueChange={(next) =>
                  handleValueChange("monthlyMaintenance", next)
                }
              />
            </CalculatorField>

            <CalculatorField
              errorMessage={errors.annualCukaiTaksiran}
              helperText={t("rentBuy.field.annualCukaiTaksiran.helper")}
              inputId="annualCukaiTaksiran"
              label={t("rentBuy.field.annualCukaiTaksiran.label")}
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
              helperText={t("rentBuy.field.annualCukaiTanahOrPetak.helper")}
              inputId="annualCukaiTanahOrPetak"
              label={t("rentBuy.field.annualCukaiTanahOrPetak.label")}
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
              helperText={t("rentBuy.field.annualIndahWaterCost.helper")}
              inputId="annualIndahWaterCost"
              label={t("rentBuy.field.annualIndahWaterCost.label")}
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
              errorMessage={errors.otherMonthlyCosts}
              helperText={t("rentBuy.field.otherMonthlyCosts.helper")}
              inputId="otherMonthlyCosts"
              label={t("rentBuy.field.otherMonthlyCosts.label")}
            >
              <NumericInput
                id="otherMonthlyCosts"
                name="otherMonthlyCosts"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="50"
                hasError={Boolean(errors.otherMonthlyCosts)}
                value={values.otherMonthlyCosts}
                onValueChange={(next) =>
                  handleValueChange("otherMonthlyCosts", next)
                }
              />
            </CalculatorField>
          </div>
        </FormCollapsibleSection>
      </form>

      <div className="grid min-w-0 gap-5">
        {comparison ? (
          <>
            <HeroMetricCard
              tone={comparison.verdict === "tied" ? "tint" : "positive"}
              eyebrow={t("rentBuy.verdict.heading")}
              label={
                comparison.breakEvenYear !== null
                  ? t("rentBuy.verdict.breakEvenYear").replace(
                      "{year}",
                      String(comparison.breakEvenYear),
                    )
                  : t("rentBuy.verdict.noBreakEven")
              }
              value={t(verdictLabelKeys[comparison.verdict])}
              subtitle={
                wealthGap > 0
                  ? t("rentBuy.hero.aheadBy")
                      .replace("{amount}", formatCurrency(wealthGap))
                      .replace("{year}", String(values.comparisonHorizonYears))
                  : undefined
              }
              highlights={[
                {
                  label: t("rentBuy.metric.buyerEquity.term"),
                  value: formatCurrency(comparison.finalBuyerEquity),
                },
                {
                  label: t("rentBuy.metric.renterPortfolioValue.term"),
                  value: formatCurrency(comparison.finalRenterPortfolioValue),
                },
              ]}
            />

            <section className="min-w-0 space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              {comparison.yearlyComparison.length >= 2 ? (
                <TrendLineChart
                  title={t("rentBuy.chart.trajectoryTitle")}
                  labels={comparison.yearlyComparison.map((row) =>
                    t("period.year").replace("{n}", String(row.year)),
                  )}
                  highlightIndex={breakEvenIndex >= 0 ? breakEvenIndex : null}
                  highlightLabel={
                    comparison.breakEvenYear !== null
                      ? t("period.year").replace(
                          "{n}",
                          String(comparison.breakEvenYear),
                        )
                      : undefined
                  }
                  series={[
                    {
                      id: "buyer",
                      label: t("rentBuy.table.buyerEquity"),
                      color: "chart-2",
                      values: comparison.yearlyComparison.map(
                        (row) => row.buyerEquity,
                      ),
                      fillArea: true,
                    },
                    {
                      id: "renter",
                      label: t("rentBuy.table.renterPortfolioValue"),
                      color: "chart-3",
                      values: comparison.yearlyComparison.map(
                        (row) => row.renterPortfolioValue,
                      ),
                    },
                  ]}
                />
              ) : null}

              <div className="border-t border-border/70 pt-5">
                <VisualBreakdownBar
                  title={t("rentBuy.chart.monthlyTitle")}
                  segments={[
                    {
                      label: t("rentBuy.chart.rent"),
                      value: values.monthlyRent,
                      formattedValue: formatCurrency(values.monthlyRent),
                      color: "chart-1",
                    },
                    ...(comparison.renterMonthlyInvestment > 0
                      ? [
                          {
                            label: t("rentBuy.chart.investedDiff"),
                            value: comparison.renterMonthlyInvestment,
                            formattedValue: formatCurrency(
                              comparison.renterMonthlyInvestment,
                            ),
                            color: "chart-3" as const,
                          },
                        ]
                      : []),
                  ]}
                />
              </div>
            </section>

            <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {t("rentBuy.overview.heading")}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <MetricCard
                  label={t("rentBuy.metric.loanPrincipal.term")}
                  value={formatCurrency(comparison.loanPrincipal)}
                />
                <MetricCard
                  label={t("rentBuy.overview.monthlyInstalment")}
                  value={formatCurrency(comparison.monthlyInstalment)}
                />
                <MetricCard
                  label={t("rentBuy.metric.monthlyOwnershipCosts.term")}
                  value={formatCurrency(
                    comparison.monthlyEquivalentOwnershipCosts,
                  )}
                />
                <MetricCard
                  label={t("rentBuy.metric.buyMonthlyBudget.term")}
                  value={formatCurrency(comparison.buyMonthlyBudget)}
                  tone="accent"
                />
                <MetricCard
                  label={t("rentBuy.metric.renterMonthlyInvestment.term")}
                  value={formatCurrency(comparison.renterMonthlyInvestment)}
                />
                {comparison.totalOneOffUpfrontCosts > 0 ? (
                  <MetricCard
                    label={t("rentBuy.metric.oneOffUpfrontCosts.term")}
                    value={formatCurrency(comparison.totalOneOffUpfrontCosts)}
                    subtitle={t("rentBuy.overview.renterInitialCapital").replace(
                      "{amount}",
                      formatCurrency(comparison.renterInitialCapital),
                    )}
                  />
                ) : null}
              </div>

              {comparison.renterMonthlyInvestment === 0 ? (
                <p className="mt-4 rounded-2xl bg-warning-soft/75 px-3.5 py-2.5 text-xs font-medium leading-5 text-warning-foreground">
                  {t("rentBuy.verdict.renterInvestsNothing")}
                </p>
              ) : null}

              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                {t("rentBuy.overview.basis")
                  .replace("{rate}", formatPercentage(values.annualFinancingRate))
                  .replace("{horizon}", String(values.comparisonHorizonYears))
                  .replace("{tenure}", String(values.financingTenureYears))}
              </p>
            </section>

            <ProjectionTableSection
              eyebrow={t("rentBuy.projection.heading")}
              heading={t("rentBuy.projection.range").replace(
                "{n}",
                String(comparison.yearlyComparison.length),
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
                    <th className="px-4 py-3">{t("rentBuy.table.year")}</th>
                    <th className="px-4 py-3 text-right">
                      {t("rentBuy.table.remainingLoanBalance")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("rentBuy.table.buyerEquity")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("rentBuy.table.renterPortfolioValue")}
                    </th>
                    <th className="px-4 py-3 text-right">
                      {t("rentBuy.table.leader")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {comparison.yearlyComparison.map((row) => (
                    <tr
                      key={row.year}
                      className="bg-card/80 transition-colors hover:bg-surface-subtle/60"
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                        {t("period.year").replace("{n}", String(row.year))}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                        {formatCurrency(row.remainingLoanBalance)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                        {formatCurrency(row.buyerEquity)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                        {formatCurrency(row.renterPortfolioValue)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-primary">
                        {t(leaderLabelKeys[row.leader])}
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
