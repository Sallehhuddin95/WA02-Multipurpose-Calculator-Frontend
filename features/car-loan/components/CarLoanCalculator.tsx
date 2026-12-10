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
import { VisualBreakdownBar } from "@/components/calculator/VisualBreakdownBar";
import { NumericInput } from "@/components/NumericInput";
import { SegmentedControl } from "@/components/SegmentedControl";
import { createCarLoanFormSchema } from "@/features/car-loan/schemas/car-loan-form";
import { projectCarLoan } from "@/features/car-loan/services/project-car-loan";
import type {
  CarLoanFormValues,
  CarLoanProjectionResult,
} from "@/features/car-loan/types/car-loan";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { createTranslator } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";
import { formatPercentage } from "@/utils/format-percentage";

type FieldErrorMap = Partial<Record<keyof CarLoanFormValues, string>>;

const STORAGE_KEY = "car-loan:form:v1";

const defaultValues: CarLoanFormValues = {
  inputMode: "vehicle-price",
  vehiclePrice: 90000,
  insuranceAndRoadTaxCost: 0,
  downPayment: 10000,
  financedPrincipal: 80000,
  rateMode: "variable-rate",
  fixedAnnualInterestRate: 3,
  variableAnnualInterestRate: 3.5,
  tenureYears: 7,
  earlySettlementEnabled: false,
  earlySettlementMonth: 24,
};

const formSchema = createCarLoanFormSchema(createTranslator("en"));

function validateCarLoanForm(value: unknown): CarLoanFormValues | null {
  const parsed = formSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "carLoan.metric.otrPrice.term",
    definitionKey: "carLoan.metric.otrPrice.definition",
  },
  {
    termKey: "carLoan.metric.financedPrincipal.term",
    definitionKey: "carLoan.metric.financedPrincipal.definition",
  },
  {
    termKey: "carLoan.metric.totalInterest.term",
    definitionKey: "carLoan.metric.totalInterest.definition",
  },
  {
    termKey: "carLoan.metric.totalRepayable.term",
    definitionKey: "carLoan.metric.totalRepayable.definition",
  },
  {
    termKey: "carLoan.metric.monthlyInstalment.term",
    definitionKey: "carLoan.metric.monthlyInstalment.definition",
  },
  {
    termKey: "carLoan.metric.paidToDate.term",
    definitionKey: "carLoan.metric.paidToDate.definition",
  },
  {
    termKey: "carLoan.metric.earnedInterest.term",
    definitionKey: "carLoan.metric.earnedInterest.definition",
  },
  {
    termKey: "carLoan.metric.interestRebate.term",
    definitionKey: "carLoan.metric.interestRebate.definition",
  },
  {
    termKey: "carLoan.metric.settlementAmount.term",
    definitionKey: "carLoan.metric.settlementAmount.definition",
  },
];

export function CarLoanCalculator() {
  const t = useTranslations();
  const [values, setValues, { reset }] = usePersistedState(
    STORAGE_KEY,
    defaultValues,
    validateCarLoanForm,
  );

  function handleValueChange<K extends keyof CarLoanFormValues>(
    key: K,
    nextValue: CarLoanFormValues[K],
  ) {
    setValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  const parsed = createCarLoanFormSchema(t).safeParse(values);
  const errors: FieldErrorMap = {};
  if (!parsed.success) {
    parsed.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as keyof CarLoanFormValues | undefined;
      if (fieldName && !errors[fieldName]) {
        errors[fieldName] = issue.message;
      }
    });
  }

  const projection: CarLoanProjectionResult | null = parsed.success
    ? projectCarLoan(parsed.data)
    : null;

  const isCustomised =
    values.inputMode !== defaultValues.inputMode ||
    values.vehiclePrice !== defaultValues.vehiclePrice ||
    (values.insuranceAndRoadTaxCost ?? 0) !==
      (defaultValues.insuranceAndRoadTaxCost ?? 0) ||
    values.downPayment !== defaultValues.downPayment ||
    values.financedPrincipal !== defaultValues.financedPrincipal ||
    values.rateMode !== defaultValues.rateMode ||
    values.fixedAnnualInterestRate !== defaultValues.fixedAnnualInterestRate ||
    values.variableAnnualInterestRate !==
      defaultValues.variableAnnualInterestRate ||
    values.tenureYears !== defaultValues.tenureYears ||
    values.earlySettlementEnabled !== defaultValues.earlySettlementEnabled ||
    values.earlySettlementMonth !== defaultValues.earlySettlementMonth;

  const insuranceAndRoadTaxCost = Math.max(
    values.insuranceAndRoadTaxCost ?? 0,
    0,
  );
  const otrPrice = Math.max(values.vehiclePrice, 0) + insuranceAndRoadTaxCost;
  const computedFinanced = Math.max(
    otrPrice - Math.max(values.downPayment, 0),
    0,
  );
  const ltvHint =
    values.inputMode === "vehicle-price" && otrPrice > 0
      ? t("carLoan.hint.financed").replace(
          "{ltv}",
          formatPercentage((computedFinanced / otrPrice) * 100),
        )
      : undefined;

  const totalMonths = Math.max(Math.round(values.tenureYears * 12), 1);
  const settlementYear = Math.floor(values.earlySettlementMonth / 12);
  const settlementRemMonths = values.earlySettlementMonth % 12;
  const settlementHint = t("carLoan.hint.settlementTime")
    .replace("{year}", String(settlementYear))
    .replace("{month}", String(settlementRemMonths))
    .replace("{total}", String(totalMonths));

  const downPaymentPresets =
    otrPrice > 0
      ? [
          { label: "10%", value: Math.round(otrPrice * 0.1) },
          { label: "20%", value: Math.round(otrPrice * 0.2) },
          { label: "30%", value: Math.round(otrPrice * 0.3) },
        ]
      : undefined;

  const showOtrSummaryCard =
    values.inputMode === "vehicle-price" &&
    projection !== null &&
    projection.insuranceAndRoadTaxCost > 0;

  const settlementPresets = [12, 24, 36, 48]
    .filter((month) => month < totalMonths)
    .map((month) => ({
      label: `${month} ${t("common.unit.months")}`,
      value: month,
    }));

  return (
    <div className="grid gap-7 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-start">
      <form
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
      >
        <FormHeaderBar isCustomised={isCustomised} onReset={reset} />

        <SegmentedControl
          label={t("carLoan.field.inputMethod")}
          onValueChange={(next) =>
            handleValueChange("inputMode", next as typeof values.inputMode)
          }
          options={[
            { label: t("carLoan.mode.vehiclePrice"), value: "vehicle-price" },
            {
              label: t("carLoan.mode.financedPrincipal"),
              value: "financed-principal",
            },
          ]}
          value={values.inputMode}
        />

        <div>
          <SegmentedControl
            label={t("carLoan.field.rateType")}
            onValueChange={(next) =>
              handleValueChange("rateMode", next as typeof values.rateMode)
            }
            options={[
              {
                label: t("carLoan.mode.variableRate"),
                value: "variable-rate",
              },
              { label: t("carLoan.mode.fixedRate"), value: "fixed-rate" },
            ]}
            value={values.rateMode}
          />
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {t("carLoan.rateHelp")}
          </p>
        </div>

        {values.inputMode === "vehicle-price" ? (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <CalculatorField
                errorMessage={errors.vehiclePrice}
                helperText={t("carLoan.field.vehiclePrice.helper")}
                inputId="vehiclePrice"
                label={t("carLoan.field.vehiclePrice.label")}
              >
                <NumericInput
                  id="vehiclePrice"
                  name="vehiclePrice"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="1000"
                  hasError={Boolean(errors.vehiclePrice)}
                  value={values.vehiclePrice}
                  onValueChange={(next) =>
                    handleValueChange("vehiclePrice", next)
                  }
                  presets={[
                    { label: "RM 60k", value: 60000 },
                    { label: "RM 90k", value: 90000 },
                    { label: "RM 150k", value: 150000 },
                  ]}
                />
              </CalculatorField>

              <CalculatorField
                errorMessage={errors.insuranceAndRoadTaxCost}
                helperText={t("carLoan.field.insuranceAndRoadTaxCost.helper")}
                inputId="insuranceAndRoadTaxCost"
                label={t("carLoan.field.insuranceAndRoadTaxCost.label")}
              >
                <NumericInput
                  id="insuranceAndRoadTaxCost"
                  name="insuranceAndRoadTaxCost"
                  prefix={t("common.unit.rm")}
                  formatThousands
                  min="0"
                  step="100"
                  hasError={Boolean(errors.insuranceAndRoadTaxCost)}
                  value={values.insuranceAndRoadTaxCost ?? 0}
                  onValueChange={(next) =>
                    handleValueChange("insuranceAndRoadTaxCost", next)
                  }
                  presets={[
                    { label: "RM 0", value: 0 },
                    { label: "RM 2.5k", value: 2500 },
                    { label: "RM 4k", value: 4000 },
                  ]}
                />
              </CalculatorField>
            </div>

            <CalculatorField
              errorMessage={errors.downPayment}
              helperText={t("carLoan.field.downPayment.helper")}
              inputId="downPayment"
              label={t("carLoan.field.downPayment.label")}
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

            <div className="grid gap-3 rounded-2xl border border-border bg-surface-subtle/60 p-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="otrPrice"
                  className="block text-xs font-medium text-muted-foreground"
                >
                  {t("carLoan.derived.otrPrice.label")}
                </label>
                <output
                  id="otrPrice"
                  htmlFor="vehiclePrice insuranceAndRoadTaxCost"
                  className="mt-1 block text-lg font-semibold tabular-nums text-foreground"
                >
                  {formatCurrency(otrPrice)}
                </output>
                <p className="mt-0.5 text-xs leading-4 text-muted-foreground">
                  {t("carLoan.derived.otrPrice.helper")}
                </p>
              </div>

              <div className="min-w-0 border-t border-border/70 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                <label
                  htmlFor="totalFinancing"
                  className="block text-xs font-medium text-muted-foreground"
                >
                  {t("carLoan.derived.totalFinancing.label")}
                </label>
                <output
                  id="totalFinancing"
                  htmlFor="vehiclePrice insuranceAndRoadTaxCost downPayment"
                  className="mt-1 block text-lg font-semibold tabular-nums text-primary"
                >
                  {formatCurrency(computedFinanced)}
                </output>
                {ltvHint ? (
                  <p className="mt-0.5 text-xs leading-4 text-muted-foreground">
                    {ltvHint}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <CalculatorField
            errorMessage={errors.financedPrincipal}
            helperText={t("carLoan.field.financedPrincipal.helper")}
            inputId="financedPrincipal"
            label={t("carLoan.field.financedPrincipal.label")}
          >
            <NumericInput
              id="financedPrincipal"
              name="financedPrincipal"
              prefix={t("common.unit.rm")}
              formatThousands
              min="0"
              step="1000"
              hasError={Boolean(errors.financedPrincipal)}
              value={values.financedPrincipal}
              onValueChange={(next) =>
                handleValueChange("financedPrincipal", next)
              }
              presets={[
                { label: "RM 50k", value: 50000 },
                { label: "RM 80k", value: 80000 },
                { label: "RM 120k", value: 120000 },
              ]}
            />
          </CalculatorField>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {values.rateMode === "variable-rate" ? (
            <CalculatorField
              errorMessage={errors.variableAnnualInterestRate}
              helperText={t("carLoan.field.variableAnnualInterestRate.helper")}
              inputId="variableAnnualInterestRate"
              label={t("carLoan.field.variableAnnualInterestRate.label")}
            >
              <NumericInput
                id="variableAnnualInterestRate"
                name="variableAnnualInterestRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(errors.variableAnnualInterestRate)}
                value={values.variableAnnualInterestRate}
                onValueChange={(next) =>
                  handleValueChange("variableAnnualInterestRate", next)
                }
                presets={[
                  { label: "3.0%", value: 3 },
                  { label: "3.5%", value: 3.5 },
                  { label: "4.0%", value: 4 },
                ]}
              />
            </CalculatorField>
          ) : (
            <CalculatorField
              errorMessage={errors.fixedAnnualInterestRate}
              helperText={t("carLoan.field.fixedAnnualInterestRate.helper")}
              inputId="fixedAnnualInterestRate"
              label={t("carLoan.field.fixedAnnualInterestRate.label")}
            >
              <NumericInput
                id="fixedAnnualInterestRate"
                name="fixedAnnualInterestRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(errors.fixedAnnualInterestRate)}
                value={values.fixedAnnualInterestRate}
                onValueChange={(next) =>
                  handleValueChange("fixedAnnualInterestRate", next)
                }
                presets={[
                  { label: "2.5%", value: 2.5 },
                  { label: "3.0%", value: 3 },
                  { label: "3.5%", value: 3.5 },
                ]}
              />
            </CalculatorField>
          )}

          <CalculatorField
            errorMessage={errors.tenureYears}
            helperText={t("carLoan.field.tenureYears.helper")}
            inputId="tenureYears"
            label={t("carLoan.field.tenureYears.label")}
          >
            <NumericInput
              id="tenureYears"
              name="tenureYears"
              suffix={t("common.unit.years")}
              min="1"
              step="1"
              hasError={Boolean(errors.tenureYears)}
              value={values.tenureYears}
              onValueChange={(next) => handleValueChange("tenureYears", next)}
              presets={[
                { label: `5 ${t("common.unit.years")}`, value: 5 },
                { label: `7 ${t("common.unit.years")}`, value: 7 },
                { label: `9 ${t("common.unit.years")}`, value: 9 },
              ]}
            />
          </CalculatorField>
        </div>

        <div className="rounded-2xl border border-border bg-surface-subtle/60 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={values.earlySettlementEnabled}
              onChange={(event) =>
                handleValueChange(
                  "earlySettlementEnabled",
                  event.target.checked,
                )
              }
              className="mt-0.5 size-4 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
            <div>
              <span className="text-sm font-semibold text-foreground">
                {t("carLoan.earlySettlementCheckbox")}
              </span>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                {t("carLoan.earlySettlementHelper")}
              </p>
            </div>
          </label>

          {values.earlySettlementEnabled ? (
            <div className="mt-4 border-t border-border/70 pt-4">
              <CalculatorField
                derivedHint={settlementHint}
                errorMessage={errors.earlySettlementMonth}
                helperText={t("carLoan.field.earlySettlementMonth.helper")}
                inputId="earlySettlementMonth"
                label={t("carLoan.field.earlySettlementMonth.label")}
              >
                <NumericInput
                  id="earlySettlementMonth"
                  name="earlySettlementMonth"
                  suffix={t("common.unit.months")}
                  min="1"
                  step="1"
                  hasError={Boolean(errors.earlySettlementMonth)}
                  value={values.earlySettlementMonth}
                  onValueChange={(next) =>
                    handleValueChange("earlySettlementMonth", next)
                  }
                  presets={settlementPresets}
                />
              </CalculatorField>
            </div>
          ) : null}
        </div>
      </form>

      <div className="grid min-w-0 gap-5">
        {projection ? (
          <>
            <HeroMetricCard
              eyebrow={t("carLoan.summary.heading")}
              label={t("carLoan.metric.monthlyInstalment.term")}
              value={formatCurrency(projection.loanSummary.monthlyInstalment)}
              badge={
                values.rateMode === "variable-rate"
                  ? t("carLoan.settlement.variableBadge")
                  : t("carLoan.settlement.fixedBadge")
              }
              subtitle={
                values.rateMode === "variable-rate"
                  ? t("carLoan.summary.basis.variable")
                      .replace(
                        "{rate}",
                        formatPercentage(values.variableAnnualInterestRate),
                      )
                      .replace(
                        "{months}",
                        String(projection.loanSummary.totalMonths),
                      )
                  : t("carLoan.summary.basis.fixed")
                      .replace(
                        "{rate}",
                        formatPercentage(values.fixedAnnualInterestRate),
                      )
                      .replace(
                        "{months}",
                        String(projection.loanSummary.totalMonths),
                      )
              }
            />

            <section className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
              <div
                className={
                  showOtrSummaryCard
                    ? "grid gap-3.5 sm:grid-cols-2"
                    : "grid gap-3.5 sm:grid-cols-3"
                }
              >
                {showOtrSummaryCard ? (
                  <MetricCard
                    label={t("carLoan.metric.otrPrice.term")}
                    value={formatCurrency(projection.otrPrice)}
                  />
                ) : null}
                <MetricCard
                  label={t("carLoan.metric.financedPrincipal.term")}
                  value={formatCurrency(
                    projection.loanSummary.financedPrincipal,
                  )}
                />
                <MetricCard
                  label={t("carLoan.metric.totalInterest.term")}
                  value={formatCurrency(projection.loanSummary.totalInterest)}
                />
                <MetricCard
                  label={t("carLoan.metric.totalRepayable.term")}
                  value={formatCurrency(
                    projection.loanSummary.totalRepayableAmount,
                  )}
                  tone="accent"
                />
              </div>

              <VisualBreakdownBar
                title={t("carLoan.chart.title")}
                segments={[
                  {
                    label: t("carLoan.chart.principal"),
                    value: projection.loanSummary.financedPrincipal,
                    formattedValue: formatCurrency(
                      projection.loanSummary.financedPrincipal,
                    ),
                    color: "chart-1",
                  },
                  {
                    label: t("carLoan.chart.interest"),
                    value: projection.loanSummary.totalInterest,
                    formattedValue: formatCurrency(
                      projection.loanSummary.totalInterest,
                    ),
                    color: "chart-4",
                  },
                ]}
              />
            </section>

            {projection.settlement ? (
              <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                      {t("carLoan.settlement.heading")}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-foreground">
                      {t("carLoan.settlement.monthHeading").replace(
                        "{month}",
                        String(projection.settlement.summary.settlementMonth),
                      )}
                    </h2>
                  </div>
                  <span className="min-w-0 max-w-full rounded-2xl bg-surface-tint px-3 py-1 text-xs font-semibold leading-snug text-accent-foreground break-words">
                    {projection.settlement.rateMode === "variable-rate"
                      ? t("carLoan.settlement.variableBadge")
                      : t("carLoan.settlement.fixedBadge")}
                  </span>
                </div>

                {projection.settlement.rateMode === "variable-rate" ? (
                  <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                    <MetricCard
                      label={t("carLoan.metric.paidToDate.term")}
                      value={formatCurrency(
                        projection.settlement.summary.totalPaidToDate,
                      )}
                    />
                    <MetricCard
                      label={t("carLoan.metric.settlementAmount.term")}
                      value={formatCurrency(
                        projection.settlement.summary.projectedSettlementAmount,
                      )}
                      tone="accent"
                    />
                  </div>
                ) : (
                  <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                    <MetricCard
                      label={t("carLoan.metric.paidToDate.term")}
                      value={formatCurrency(
                        projection.settlement.summary.totalPaidToDate,
                      )}
                    />
                    <MetricCard
                      label={t("carLoan.metric.earnedInterest.term")}
                      value={formatCurrency(
                        projection.settlement.summary.earnedInterest,
                      )}
                    />
                    <MetricCard
                      label={t("carLoan.metric.interestRebate.term")}
                      value={formatCurrency(
                        projection.settlement.summary.unearnedInterestRebate,
                      )}
                      tone="positive"
                    />
                    <MetricCard
                      label={t("carLoan.metric.settlementAmount.term")}
                      value={formatCurrency(
                        projection.settlement.summary.projectedSettlementAmount,
                      )}
                      tone="accent"
                    />
                  </div>
                )}

                <p className="mt-4 text-xs leading-5 text-muted-foreground">
                  {projection.settlement.rateMode === "variable-rate"
                    ? t("carLoan.settlement.footer.variable")
                    : t("carLoan.settlement.footer.fixed")}
                </p>
              </section>
            ) : null}

            <MetricGlossary entries={metricDefinitionKeys} />
          </>
        ) : (
          <ResultsInvalidState />
        )}
      </div>
    </div>
  );
}
