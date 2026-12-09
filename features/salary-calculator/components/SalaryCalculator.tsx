"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { CalculatorField } from "@/components/calculator/CalculatorField";
import {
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
import {
  NumericInput,
  OptionalNumericInput,
} from "@/components/NumericInput";
import { SegmentedControl } from "@/components/SegmentedControl";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createSalaryCalculatorFormSchema } from "@/features/salary-calculator/schemas/salary-calculator-form";
import { createSalaryProjectionFormSchema } from "@/features/salary-calculator/schemas/salary-projection-form";
import {
  calculateAnnualProjection,
  calculateSalaryBreakdown,
  getActiveLindung24Phase,
} from "@/features/salary-calculator/services/calculate-salary";
import { projectSalary } from "@/features/salary-calculator/services/project-salary";
import {
  LINDUNG24_PHASES,
  ONE_OFF_INCREMENT_TYPES,
  SALARY_INCREMENT_MODES,
  WORKER_CATEGORIES,
  type Lindung24Phase,
  type OneOffIncrement,
  type OneOffIncrementType,
  type SalaryAnnualProjection,
  type SalaryBreakdownResult,
  type SalaryCalculatorFormValues,
  type SalaryIncrementMode,
  type SalaryProjectionFormValues,
  type SalaryProjectionResult,
  type WorkerCategory,
} from "@/features/salary-calculator/types/salary-calculator";
import { usePersistedState } from "@/hooks/use-persisted-state";
import { createTranslator, type MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";
import { formatCurrency } from "@/utils/format-currency";
import { formatPercentage } from "@/utils/format-percentage";

type FieldErrorMap = Partial<Record<keyof SalaryCalculatorFormValues, string>>;

type ProjectionScalarField =
  | "projectionYears"
  | "incrementMode"
  | "annualIncrementRate"
  | "fixedAnnualIncrement";

type OneOffErrorMap = Partial<Record<"year" | "type" | "value", string>>;

type ProjectionErrorMap = Partial<Record<ProjectionScalarField, string>> & {
  oneOffIncrements?: Record<number, OneOffErrorMap>;
};

const workerCategoryLabelKeys: Record<WorkerCategory, MessageKey> = {
  malaysian: "salary.category.malaysian",
  "permanent-resident": "salary.category.permanentResident",
  "foreign-worker": "salary.category.foreignWorker",
};

const lindung24PhaseLabelKeys: Record<Lindung24Phase, MessageKey> = {
  "phase-1": "salary.lindung24.phase.phase1",
  "phase-2": "salary.lindung24.phase.phase2",
  "phase-3": "salary.lindung24.phase.phase3",
};

const lindung24PhaseHelperKeys: Record<Lindung24Phase, MessageKey> = {
  "phase-1": "salary.lindung24.phase.phase1Helper",
  "phase-2": "salary.lindung24.phase.phase2Helper",
  "phase-3": "salary.lindung24.phase.phase3Helper",
};

const incrementModeLabelKeys: Record<SalaryIncrementMode, MessageKey> = {
  percentage: "salary.mode.percentage",
  "fixed-amount": "salary.mode.fixedAmount",
  none: "salary.mode.none",
};

const oneOffTypeLabelKeys: Record<OneOffIncrementType, MessageKey> = {
  amount: "salary.oneOffType.amount",
  percentage: "salary.oneOffType.percentage",
};

function createDefaultValues(): SalaryCalculatorFormValues {
  return {
    grossMonthlySalary: 5000,
    workerCategory: "malaysian",
    foreignWorkerEpfOptIn: false,
    foreignWorkerPcbRate: 30,
    lindung24OptIn: false,
    lindung24Phase: getActiveLindung24Phase(),
    allowancesEnabled: false,
    travelAllowance: 0,
    childcareAllowance: 0,
    parkingAllowance: 0,
    mealAllowance: 0,
    phoneBillAllowance: 0,
    taxableAllowance: 0,
    employeeEpfRate: 11,
    employerEpfRate: 13,
  };
}

const defaultProjectionValues: SalaryProjectionFormValues = {
  projectionYears: 10,
  incrementMode: "none",
  annualIncrementRate: 3,
  fixedAnnualIncrement: 200,
  oneOffIncrements: [],
};

const BREAKDOWN_STORAGE_KEY = "salary-calculator:breakdown:form:v1";
const PROJECTION_STORAGE_KEY = "salary-calculator:projection:form:v1";

interface SalaryProjectionPersistedState {
  values: SalaryProjectionFormValues;
  computed: boolean;
}

const defaultProjectionPersistedState: SalaryProjectionPersistedState = {
  values: defaultProjectionValues,
  computed: true,
};

const salaryCalculatorFormSchema = createSalaryCalculatorFormSchema(
  createTranslator("en"),
);
const salaryProjectionFormSchema = createSalaryProjectionFormSchema(
  createTranslator("en"),
);

function validateSalaryCalculatorForm(
  value: unknown,
): SalaryCalculatorFormValues | null {
  const parsed = salaryCalculatorFormSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

function validateSalaryProjectionPersisted(
  value: unknown,
): SalaryProjectionPersistedState | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const raw = value as { values?: unknown; computed?: unknown };

  if (typeof raw.computed !== "boolean") {
    return null;
  }

  const parsed = salaryProjectionFormSchema.safeParse(raw.values);
  if (!parsed.success) {
    return null;
  }

  return { values: parsed.data, computed: raw.computed };
}

const metricDefinitionKeys: readonly GlossaryEntry[] = [
  {
    termKey: "salary.metric.grossMonthlySalary.term",
    definitionKey: "salary.metric.grossMonthlySalary.definition",
  },
  {
    termKey: "salary.metric.epfEmployee.term",
    definitionKey: "salary.metric.epfEmployee.definition",
  },
  {
    termKey: "salary.metric.epfEmployer.term",
    definitionKey: "salary.metric.epfEmployer.definition",
  },
  {
    termKey: "salary.metric.socso.term",
    definitionKey: "salary.metric.socso.definition",
  },
  {
    termKey: "salary.metric.eis.term",
    definitionKey: "salary.metric.eis.definition",
  },
  {
    termKey: "salary.metric.pcb.term",
    definitionKey: "salary.metric.pcb.definition",
  },
  {
    termKey: "salary.metric.lindung24.term",
    definitionKey: "salary.metric.lindung24.definition",
  },
  {
    termKey: "salary.metric.allowances.term",
    definitionKey: "salary.metric.allowances.definition",
  },
  {
    termKey: "salary.metric.netTakeHome.term",
    definitionKey: "salary.metric.netTakeHome.definition",
  },
  {
    termKey: "salary.metric.totalEmployerCost.term",
    definitionKey: "salary.metric.totalEmployerCost.definition",
  },
];

export function SalaryCalculator() {
  const t = useTranslations();
  const [defaultValues] = useState(createDefaultValues);
  const activeLindung24Phase = defaultValues.lindung24Phase;
  const [values, setValues, { reset: resetMain }] = usePersistedState(
    BREAKDOWN_STORAGE_KEY,
    defaultValues,
    validateSalaryCalculatorForm,
  );
  const [projectionState, setProjectionState, { reset: resetProjection }] =
    usePersistedState(
      PROJECTION_STORAGE_KEY,
      defaultProjectionPersistedState,
      validateSalaryProjectionPersisted,
    );
  const [isProjectionTableOpen, setIsProjectionTableOpen] = useState(false);

  const projectionValues = projectionState.values;

  const epfApplies =
    values.workerCategory !== "foreign-worker" || values.foreignWorkerEpfOptIn;

  function handleValueChange<K extends keyof SalaryCalculatorFormValues>(
    key: K,
    nextValue: SalaryCalculatorFormValues[K],
  ) {
    setValues((currentValues) => ({
      ...currentValues,
      [key]: nextValue,
    }));
  }

  function handleProjectionChange<K extends keyof SalaryProjectionFormValues>(
    key: K,
    nextValue: SalaryProjectionFormValues[K],
  ) {
    setProjectionState((currentState) => ({
      computed: true,
      values: { ...currentState.values, [key]: nextValue },
    }));
  }

  function handleOneOffChange(
    index: number,
    key: keyof OneOffIncrement,
    nextValue: OneOffIncrement[keyof OneOffIncrement],
  ) {
    setProjectionState((currentState) => ({
      computed: true,
      values: {
        ...currentState.values,
        oneOffIncrements: currentState.values.oneOffIncrements.map(
          (oneOff, i) =>
            i === index ? { ...oneOff, [key]: nextValue } : oneOff,
        ),
      },
    }));
  }

  function handleAddOneOff() {
    setProjectionState((currentState) => ({
      computed: true,
      values: {
        ...currentState.values,
        oneOffIncrements: [
          ...currentState.values.oneOffIncrements,
          { year: 1, type: "amount", value: 1000 },
        ],
      },
    }));
  }

  function handleRemoveOneOff(index: number) {
    setProjectionState((currentState) => ({
      computed: true,
      values: {
        ...currentState.values,
        oneOffIncrements: currentState.values.oneOffIncrements.filter(
          (_, i) => i !== index,
        ),
      },
    }));
  }

  // Live synchronous validation and breakdown computation
  const parsedMain = createSalaryCalculatorFormSchema(t).safeParse(values);
  const errors: FieldErrorMap = {};
  if (!parsedMain.success) {
    parsedMain.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as
        | keyof SalaryCalculatorFormValues
        | undefined;
      if (fieldName && !errors[fieldName]) {
        errors[fieldName] = issue.message;
      }
    });
  }

  const breakdown: SalaryBreakdownResult | null = parsedMain.success
    ? calculateSalaryBreakdown(parsedMain.data)
    : null;
  const annualProjection: SalaryAnnualProjection | null = breakdown
    ? calculateAnnualProjection(breakdown)
    : null;

  // Live synchronous validation and multi-year projection computation
  const parsedProjection =
    createSalaryProjectionFormSchema(t).safeParse(projectionValues);
  const projectionErrors: ProjectionErrorMap = {};
  if (!parsedProjection.success) {
    parsedProjection.error.issues.forEach((issue) => {
      const path = issue.path;

      if (path[0] === "oneOffIncrements" && typeof path[1] === "number") {
        const index = path[1];
        const field = path[2];

        if (field === "year" || field === "type" || field === "value") {
          if (!projectionErrors.oneOffIncrements) {
            projectionErrors.oneOffIncrements = {};
          }
          const rowErrors = projectionErrors.oneOffIncrements[index] ?? {};
          rowErrors[field] = issue.message;
          projectionErrors.oneOffIncrements[index] = rowErrors;
        }
        return;
      }

      const fieldName = path[0] as ProjectionScalarField | undefined;
      if (fieldName && !projectionErrors[fieldName]) {
        projectionErrors[fieldName] = issue.message;
      }
    });
  }

  const projectionResult: SalaryProjectionResult | null =
    parsedMain.success && parsedProjection.success
      ? projectSalary(parsedMain.data, parsedProjection.data)
      : null;

  const isMainCustomised =
    JSON.stringify(values) !== JSON.stringify(defaultValues);
  const isProjectionCustomised =
    JSON.stringify(projectionValues) !==
    JSON.stringify(defaultProjectionValues);

  // Split deductions into visual bar buckets
  const epfEmployeeAmount =
    breakdown?.employeeDeductions.find(
      (d) => d.labelKey === "salary.deduction.epfEmployee",
    )?.employeeAmount ?? 0;
  const pcbAmount =
    breakdown?.employeeDeductions.find(
      (d) => d.labelKey === "salary.deduction.pcb",
    )?.employeeAmount ?? 0;
  const otherDeductionsAmount = breakdown
    ? breakdown.employeeDeductions
        .filter(
          (d) =>
            d.labelKey !== "salary.deduction.epfEmployee" &&
            d.labelKey !== "salary.deduction.pcb",
        )
        .reduce((sum, d) => sum + d.employeeAmount, 0)
    : 0;

  const takeHomeShare =
    breakdown && breakdown.totalMonthlyGross > 0
      ? formatPercentage(
          (breakdown.netMonthlySalary / breakdown.totalMonthlyGross) * 100,
        )
      : "0.0%";

  return (
    <div className="grid gap-10">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        <form
          noValidate
          onSubmit={(event) => event.preventDefault()}
          className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
        >
          <FormHeaderBar isCustomised={isMainCustomised} onReset={resetMain} />

          <FormSection title={t("salary.section.basics")}>
            <CalculatorField
              errorMessage={errors.grossMonthlySalary}
              helperText={t("salary.field.grossMonthlySalary.helper")}
              inputId="grossMonthlySalary"
              label={t("salary.field.grossMonthlySalary.label")}
            >
              <NumericInput
                id="grossMonthlySalary"
                name="grossMonthlySalary"
                prefix={t("common.unit.rm")}
                formatThousands
                min="1"
                step="100"
                hasError={Boolean(errors.grossMonthlySalary)}
                value={values.grossMonthlySalary}
                onValueChange={(next) =>
                  handleValueChange("grossMonthlySalary", next)
                }
                presets={[
                  { label: "RM 3,500", value: 3500 },
                  { label: "RM 5,000", value: 5000 },
                  { label: "RM 8,000", value: 8000 },
                  { label: "RM 12,000", value: 12000 },
                ]}
              />
            </CalculatorField>

            <div>
              <SegmentedControl
                label={t("salary.field.workerCategory.label")}
                onValueChange={(next) =>
                  handleValueChange("workerCategory", next as WorkerCategory)
                }
                options={WORKER_CATEGORIES.map((category) => ({
                  label: t(workerCategoryLabelKeys[category]),
                  value: category,
                }))}
                value={values.workerCategory}
              />
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {t("salary.field.workerCategory.helper")}
              </p>
            </div>

            {values.workerCategory === "foreign-worker" ? (
              <>
                <CalculatorField
                  errorMessage={errors.foreignWorkerPcbRate}
                  helperText={t("salary.field.foreignWorkerPcbRate.helper")}
                  inputId="foreignWorkerPcbRate"
                  label={t("salary.field.foreignWorkerPcbRate.label")}
                >
                  <OptionalNumericInput
                    id="foreignWorkerPcbRate"
                    name="foreignWorkerPcbRate"
                    suffix={t("common.unit.percent")}
                    min="0"
                    max="100"
                    step="0.5"
                    hasError={Boolean(errors.foreignWorkerPcbRate)}
                    value={values.foreignWorkerPcbRate}
                    onValueChange={(next) =>
                      handleValueChange("foreignWorkerPcbRate", next)
                    }
                    placeholder={t("salary.placeholder.defaultForeignPcb")}
                    presets={[
                      { label: "0%", value: 0 },
                      { label: "10%", value: 10 },
                      { label: "15%", value: 15 },
                      { label: "30%", value: 30 },
                    ]}
                  />
                </CalculatorField>

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background">
                  <input
                    type="checkbox"
                    checked={values.foreignWorkerEpfOptIn}
                    onChange={(event) =>
                      handleValueChange(
                        "foreignWorkerEpfOptIn",
                        event.target.checked,
                      )
                    }
                    className="size-4 accent-primary"
                  />
                  <span className="font-semibold text-foreground">
                    {t("salary.epfOptIn")}
                  </span>
                </label>
              </>
            ) : null}

            <div className="rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3 text-sm">
              <label className="flex cursor-pointer items-start gap-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background">
                <input
                  type="checkbox"
                  checked={values.lindung24OptIn}
                  onChange={(event) =>
                    handleValueChange("lindung24OptIn", event.target.checked)
                  }
                  className="mt-0.5 size-4 accent-primary"
                />
                <div>
                  <span className="font-semibold text-foreground">
                    {t("salary.lindung24.label")}
                  </span>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {t("salary.lindung24.helper")}
                  </p>
                </div>
              </label>

              {values.lindung24OptIn ? (
                <div className="mt-3 border-t border-border/70 pt-3">
                  <SegmentedControl
                    label={t("salary.lindung24.phase.label")}
                    name="lindung24Phase"
                    onValueChange={(next) =>
                      handleValueChange(
                        "lindung24Phase",
                        next as Lindung24Phase,
                      )
                    }
                    options={LINDUNG24_PHASES.map((phase) => ({
                      label: t(lindung24PhaseLabelKeys[phase]),
                      value: phase,
                    }))}
                    value={values.lindung24Phase}
                  />
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs leading-5 text-muted-foreground">
                    <span>{t(lindung24PhaseHelperKeys[values.lindung24Phase])}</span>
                    {values.lindung24Phase === activeLindung24Phase ? (
                      <span className="inline-flex items-center rounded-full bg-surface-tint px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                        {t("salary.lindung24.phase.currentTag")}
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-border bg-surface-subtle/60 px-4 py-3 text-sm">
              <label className="flex cursor-pointer items-start gap-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background">
                <input
                  type="checkbox"
                  checked={Boolean(values.allowancesEnabled)}
                  onChange={(event) =>
                    handleValueChange("allowancesEnabled", event.target.checked)
                  }
                  className="mt-0.5 size-4 accent-primary"
                />
                <div>
                  <span className="font-semibold text-foreground">
                    {t("salary.allowances.label")}
                  </span>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {t("salary.allowances.helper")}
                  </p>
                </div>
              </label>

              {values.allowancesEnabled ? (
                <div className="mt-3 space-y-3.5 border-t border-border/70 pt-3.5">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <CalculatorField
                      errorMessage={errors.travelAllowance}
                      helperText={t("salary.allowances.travel.helper")}
                      inputId="travelAllowance"
                      label={t("salary.allowances.travel.label")}
                    >
                      <NumericInput
                        id="travelAllowance"
                        name="travelAllowance"
                        prefix={t("common.unit.rm")}
                        formatThousands
                        min="0"
                        step="50"
                        hasError={Boolean(errors.travelAllowance)}
                        value={values.travelAllowance ?? 0}
                        onValueChange={(next) =>
                          handleValueChange("travelAllowance", next)
                        }
                      />
                    </CalculatorField>

                    <CalculatorField
                      errorMessage={errors.childcareAllowance}
                      helperText={t("salary.allowances.childcare.helper")}
                      inputId="childcareAllowance"
                      label={t("salary.allowances.childcare.label")}
                    >
                      <NumericInput
                        id="childcareAllowance"
                        name="childcareAllowance"
                        prefix={t("common.unit.rm")}
                        formatThousands
                        min="0"
                        step="50"
                        hasError={Boolean(errors.childcareAllowance)}
                        value={values.childcareAllowance ?? 0}
                        onValueChange={(next) =>
                          handleValueChange("childcareAllowance", next)
                        }
                      />
                    </CalculatorField>

                    <CalculatorField
                      errorMessage={errors.parkingAllowance}
                      helperText={t("salary.allowances.parking.helper")}
                      inputId="parkingAllowance"
                      label={t("salary.allowances.parking.label")}
                    >
                      <NumericInput
                        id="parkingAllowance"
                        name="parkingAllowance"
                        prefix={t("common.unit.rm")}
                        formatThousands
                        min="0"
                        step="50"
                        hasError={Boolean(errors.parkingAllowance)}
                        value={values.parkingAllowance ?? 0}
                        onValueChange={(next) =>
                          handleValueChange("parkingAllowance", next)
                        }
                      />
                    </CalculatorField>

                    <CalculatorField
                      errorMessage={errors.mealAllowance}
                      helperText={t("salary.allowances.meal.helper")}
                      inputId="mealAllowance"
                      label={t("salary.allowances.meal.label")}
                    >
                      <NumericInput
                        id="mealAllowance"
                        name="mealAllowance"
                        prefix={t("common.unit.rm")}
                        formatThousands
                        min="0"
                        step="50"
                        hasError={Boolean(errors.mealAllowance)}
                        value={values.mealAllowance ?? 0}
                        onValueChange={(next) =>
                          handleValueChange("mealAllowance", next)
                        }
                      />
                    </CalculatorField>

                    <CalculatorField
                      errorMessage={errors.phoneBillAllowance}
                      helperText={t("salary.allowances.phoneBill.helper")}
                      inputId="phoneBillAllowance"
                      label={t("salary.allowances.phoneBill.label")}
                    >
                      <NumericInput
                        id="phoneBillAllowance"
                        name="phoneBillAllowance"
                        prefix={t("common.unit.rm")}
                        formatThousands
                        min="0"
                        step="25"
                        hasError={Boolean(errors.phoneBillAllowance)}
                        value={values.phoneBillAllowance ?? 0}
                        onValueChange={(next) =>
                          handleValueChange("phoneBillAllowance", next)
                        }
                      />
                    </CalculatorField>

                    <CalculatorField
                      errorMessage={errors.taxableAllowance}
                      helperText={t("salary.allowances.taxable.helper")}
                      inputId="taxableAllowance"
                      label={t("salary.allowances.taxable.label")}
                    >
                      <NumericInput
                        id="taxableAllowance"
                        name="taxableAllowance"
                        prefix={t("common.unit.rm")}
                        formatThousands
                        min="0"
                        step="50"
                        hasError={Boolean(errors.taxableAllowance)}
                        value={values.taxableAllowance ?? 0}
                        onValueChange={(next) =>
                          handleValueChange("taxableAllowance", next)
                        }
                      />
                    </CalculatorField>
                  </div>

                  {breakdown && breakdown.totalAllowances > 0 ? (
                    <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border/80 bg-card px-3 py-2.5 text-xs">
                      <div>
                        <p className="text-muted-foreground">
                          {t("salary.allowances.summary.total")}
                        </p>
                        <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                          {formatCurrency(breakdown.totalAllowances)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">
                          {t("salary.allowances.summary.exempt")}
                        </p>
                        <p className="mt-0.5 font-semibold tabular-nums text-success-foreground">
                          {formatCurrency(breakdown.taxExemptAllowances)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">
                          {t("salary.allowances.summary.taxable")}
                        </p>
                        <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                          {formatCurrency(breakdown.taxableAllowances)}
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </FormSection>

          {epfApplies ? (
            <FormSection title={t("salary.section.epfOverrides")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <CalculatorField
                  errorMessage={errors.employeeEpfRate}
                  helperText={t("salary.field.employeeEpfRate.helper")}
                  inputId="employeeEpfRate"
                  label={t("salary.field.employeeEpfRate.label")}
                >
                  <OptionalNumericInput
                    id="employeeEpfRate"
                    name="employeeEpfRate"
                    suffix={t("common.unit.percent")}
                    min="0"
                    max="100"
                    step="0.5"
                    hasError={Boolean(errors.employeeEpfRate)}
                    value={values.employeeEpfRate}
                    onValueChange={(next) =>
                      handleValueChange("employeeEpfRate", next)
                    }
                    placeholder={t("salary.placeholder.statutory")}
                    presets={[
                      { label: "9%", value: 9 },
                      { label: "11%", value: 11 },
                    ]}
                  />
                </CalculatorField>

                <CalculatorField
                  errorMessage={errors.employerEpfRate}
                  helperText={t("salary.field.employerEpfRate.helper")}
                  inputId="employerEpfRate"
                  label={t("salary.field.employerEpfRate.label")}
                >
                  <OptionalNumericInput
                    id="employerEpfRate"
                    name="employerEpfRate"
                    suffix={t("common.unit.percent")}
                    min="0"
                    max="100"
                    step="0.5"
                    hasError={Boolean(errors.employerEpfRate)}
                    value={values.employerEpfRate}
                    onValueChange={(next) =>
                      handleValueChange("employerEpfRate", next)
                    }
                    placeholder={t("salary.placeholder.statutory")}
                    presets={[
                      { label: "12%", value: 12 },
                      { label: "13%", value: 13 },
                    ]}
                  />
                </CalculatorField>
              </div>
            </FormSection>
          ) : null}
        </form>

        <div className="grid min-w-0 gap-5">
          {breakdown && annualProjection ? (
            <>
              <HeroMetricCard
                tone="positive"
                eyebrow={t("salary.breakdown.heading")}
                label={t("salary.metric.netTakeHome.term")}
                value={formatCurrency(breakdown.netMonthlySalary)}
                badge={t("salary.hero.takeHomeShare").replace(
                  "{pct}",
                  takeHomeShare,
                )}
                subtitle={`${t("salary.breakdown.basisPrefix")} ${formatCurrency(values.grossMonthlySalary)} ${t("salary.breakdown.basisAs")} ${t(workerCategoryLabelKeys[values.workerCategory]).toLowerCase()}${breakdown.totalAllowances > 0 ? t("salary.breakdown.withAllowances").replace("{amount}", formatCurrency(breakdown.totalAllowances)) : ""}${values.workerCategory === "foreign-worker" && values.foreignWorkerEpfOptIn ? t("salary.breakdown.epfOptedIn") : ""}${values.lindung24OptIn ? t("salary.breakdown.withLindung24").replace("{phase}", t(lindung24PhaseLabelKeys[values.lindung24Phase])) : ""}.`}
                highlights={[
                  {
                    label:
                      breakdown.totalAllowances > 0
                        ? t("salary.metric.totalMonthlyGross.term")
                        : t("salary.metric.grossMonthlySalary.term"),
                    value: formatCurrency(breakdown.totalMonthlyGross),
                  },
                  {
                    label: t("salary.annualised.netTakeHome"),
                    value: formatCurrency(annualProjection.netAnnualSalary),
                  },
                ]}
              />

              <section className="min-w-0 space-y-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                <VisualBreakdownBar
                  title={t("salary.chart.breakdownTitle")}
                  segments={[
                    {
                      label: t("salary.chart.netPay"),
                      value: breakdown.netMonthlySalary,
                      formattedValue: formatCurrency(
                        breakdown.netMonthlySalary,
                      ),
                      color: "chart-2",
                    },
                    ...(epfEmployeeAmount > 0
                      ? [
                          {
                            label: t("salary.chart.epf"),
                            value: epfEmployeeAmount,
                            formattedValue: formatCurrency(epfEmployeeAmount),
                            color: "chart-1" as const,
                          },
                        ]
                      : []),
                    ...(pcbAmount > 0
                      ? [
                          {
                            label: t("salary.chart.pcb"),
                            value: pcbAmount,
                            formattedValue: formatCurrency(pcbAmount),
                            color: "chart-4" as const,
                          },
                        ]
                      : []),
                    ...(otherDeductionsAmount > 0
                      ? [
                          {
                            label: t("salary.chart.otherDeductions"),
                            value: otherDeductionsAmount,
                            formattedValue: formatCurrency(
                              otherDeductionsAmount,
                            ),
                            color: "chart-3" as const,
                          },
                        ]
                      : []),
                  ]}
                />

                {breakdown.totalAllowances > 0 ? (
                  <div className="border-t border-border/70 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {t("salary.allowances.summary.heading")}
                    </p>
                    <div className="mt-2.5 divide-y divide-border/70">
                      <div className="flex items-center justify-between py-2.5 text-sm">
                        <span className="font-medium text-foreground">
                          {t("salary.allowances.summary.total")}
                        </span>
                        <span className="font-semibold tabular-nums text-success-foreground">
                          +{formatCurrency(breakdown.totalAllowances)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 text-xs text-muted-foreground">
                        <span>{t("salary.allowances.summary.exempt")}</span>
                        <span className="font-medium tabular-nums">
                          {formatCurrency(breakdown.taxExemptAllowances)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 text-xs text-muted-foreground">
                        <span>{t("salary.allowances.summary.taxable")}</span>
                        <span className="font-medium tabular-nums">
                          {formatCurrency(breakdown.taxableAllowances)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="border-t border-border/70 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {t("salary.breakdown.monthlyDeductions")}
                  </p>
                  <div className="mt-2.5 divide-y divide-border/70">
                    {breakdown.employeeDeductions.map((deduction) => (
                      <div
                        key={deduction.labelKey}
                        className="flex items-center justify-between py-2.5 text-sm"
                      >
                        <span className="font-medium text-foreground">
                          {t(deduction.labelKey)}
                        </span>
                        <span className="font-semibold tabular-nums text-destructive-soft-foreground">
                          -{formatCurrency(deduction.employeeAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="min-w-0 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {t("salary.employerCost.heading")}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <MetricCard
                    label={
                      breakdown.totalAllowances > 0
                        ? t("salary.metric.totalMonthlyGross.term")
                        : t("salary.employerCost.grossSalary")
                    }
                    value={formatCurrency(breakdown.totalMonthlyGross)}
                  />
                  <MetricCard
                    label={t("salary.metric.totalEmployerCost.term")}
                    value={formatCurrency(breakdown.totalEmployerCost)}
                    tone="accent"
                  />
                </div>

                <div className="mt-4 border-t border-border/70 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {t("salary.employerCost.contributions")}
                  </p>
                  <div className="mt-2.5 divide-y divide-border/70">
                    {breakdown.employerContributions.map((contribution) => (
                      <div
                        key={contribution.labelKey}
                        className="flex items-center justify-between py-2.5 text-sm"
                      >
                        <span className="font-medium text-foreground">
                          {t(contribution.labelKey)}
                        </span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {formatCurrency(contribution.employerAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="min-w-0 rounded-3xl border border-border bg-card px-5 py-1 shadow-card sm:px-6">
                <Accordion type="single" collapsible>
                  <AccordionItem value="annualised" className="border-b-0">
                    <AccordionTrigger className="rounded-xl py-4 text-sm font-semibold text-foreground hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                      {t("salary.annualised.heading")}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 pt-1">
                      <div className="grid gap-3 border-t border-border/70 pt-4 sm:grid-cols-2">
                        <MetricCard
                          label={t("salary.annualised.netTakeHome")}
                          value={formatCurrency(
                            annualProjection.netAnnualSalary,
                          )}
                          tone="positive"
                        />
                        <MetricCard
                          label={t("salary.annualised.employerCost")}
                          value={formatCurrency(
                            annualProjection.totalEmployerCost,
                          )}
                          tone="accent"
                        />
                      </div>

                      <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {t("salary.annualised.deductions")}
                          </p>
                          <div className="mt-2.5 divide-y divide-border/70">
                            {annualProjection.employeeDeductions.map((d) => (
                              <div
                                key={d.labelKey}
                                className="flex items-center justify-between py-2 text-sm"
                              >
                                <span className="font-medium text-foreground">
                                  {t(d.labelKey)}
                                </span>
                                <span className="tabular-nums text-destructive-soft-foreground">
                                  -{formatCurrency(d.employeeAmount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {t("salary.annualised.employerContributions")}
                          </p>
                          <div className="mt-2.5 divide-y divide-border/70">
                            {annualProjection.employerContributions.map((c) => (
                              <div
                                key={c.labelKey}
                                className="flex items-center justify-between py-2 text-sm"
                              >
                                <span className="font-medium text-foreground">
                                  {t(c.labelKey)}
                                </span>
                                <span className="tabular-nums text-foreground">
                                  {formatCurrency(c.employerAmount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </section>

              <p className="px-1 text-xs leading-5 text-muted-foreground">
                {t("salary.disclaimer")}
              </p>

              <MetricGlossary entries={metricDefinitionKeys} />
            </>
          ) : (
            <ResultsInvalidState />
          )}
        </div>
      </div>

      <section className="grid gap-7 border-t border-border pt-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        <form
          noValidate
          onSubmit={(event) => event.preventDefault()}
          className="grid min-w-0 content-start gap-5 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6 lg:sticky lg:top-24"
        >
          <FormHeaderBar
            title={t("salary.projection.heading")}
            isCustomised={isProjectionCustomised}
            onReset={resetProjection}
            resetLabel={t("salary.projection.reset")}
          />

          <CalculatorField
            errorMessage={projectionErrors.projectionYears}
            helperText={t("salary.projection.years.helper")}
            inputId="projectionYears"
            label={t("salary.projection.years.label")}
          >
            <NumericInput
              id="projectionYears"
              name="projectionYears"
              suffix={t("common.unit.years")}
              min="1"
              max="40"
              step="1"
              hasError={Boolean(projectionErrors.projectionYears)}
              value={projectionValues.projectionYears}
              onValueChange={(next) =>
                handleProjectionChange("projectionYears", next)
              }
              presets={[
                { label: `5 ${t("common.unit.years")}`, value: 5 },
                { label: `10 ${t("common.unit.years")}`, value: 10 },
                { label: `20 ${t("common.unit.years")}`, value: 20 },
              ]}
            />
          </CalculatorField>

          <div>
            <SegmentedControl
              label={t("salary.projection.incrementMode")}
              onValueChange={(next) =>
                handleProjectionChange(
                  "incrementMode",
                  next as typeof projectionValues.incrementMode,
                )
              }
              options={SALARY_INCREMENT_MODES.map((mode) => ({
                label: t(incrementModeLabelKeys[mode]),
                value: mode,
              }))}
              value={projectionValues.incrementMode}
            />
            {projectionErrors.incrementMode ? (
              <p
                role="alert"
                className="mt-1.5 text-xs font-medium text-destructive-soft-foreground"
              >
                {projectionErrors.incrementMode}
              </p>
            ) : null}
          </div>

          {projectionValues.incrementMode === "percentage" ? (
            <CalculatorField
              errorMessage={projectionErrors.annualIncrementRate}
              helperText={t("salary.projection.annualIncrementRate.helper")}
              inputId="annualIncrementRate"
              label={t("salary.projection.annualIncrementRate.label")}
            >
              <NumericInput
                id="annualIncrementRate"
                name="annualIncrementRate"
                suffix={t("common.unit.percent")}
                min="0"
                step="0.1"
                hasError={Boolean(projectionErrors.annualIncrementRate)}
                value={projectionValues.annualIncrementRate}
                onValueChange={(next) =>
                  handleProjectionChange("annualIncrementRate", next)
                }
                presets={[
                  { label: "3%", value: 3 },
                  { label: "5%", value: 5 },
                  { label: "8%", value: 8 },
                ]}
              />
            </CalculatorField>
          ) : null}

          {projectionValues.incrementMode === "fixed-amount" ? (
            <CalculatorField
              errorMessage={projectionErrors.fixedAnnualIncrement}
              helperText={t("salary.projection.fixedAnnualIncrement.helper")}
              inputId="fixedAnnualIncrement"
              label={t("salary.projection.fixedAnnualIncrement.label")}
            >
              <NumericInput
                id="fixedAnnualIncrement"
                name="fixedAnnualIncrement"
                prefix={t("common.unit.rm")}
                formatThousands
                min="0"
                step="100"
                hasError={Boolean(projectionErrors.fixedAnnualIncrement)}
                value={projectionValues.fixedAnnualIncrement}
                onValueChange={(next) =>
                  handleProjectionChange("fixedAnnualIncrement", next)
                }
              />
            </CalculatorField>
          ) : null}

          <div className="border-t border-border/70 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {t("salary.projection.oneOff")}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {t("salary.projection.oneOffHelper")}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAddOneOff}
                className="gap-1.5 rounded-full text-xs font-semibold"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                <span>{t("salary.projection.addOneOff")}</span>
              </Button>
            </div>

            {projectionValues.oneOffIncrements.length > 0 ? (
              <div className="mt-3.5 grid gap-3">
                {projectionValues.oneOffIncrements.map((oneOff, index) => (
                  <div
                    key={index}
                    className="grid gap-3 rounded-2xl border border-border bg-surface-subtle/60 p-3.5 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
                  >
                    <div>
                      <Label
                        htmlFor={`oneOff-${index}-year`}
                        className="text-xs font-semibold text-foreground"
                      >
                        {t("salary.projection.year")}
                      </Label>
                      <NumericInput
                        id={`oneOff-${index}-year`}
                        name={`oneOff-${index}-year`}
                        min="1"
                        step="1"
                        hasError={Boolean(
                          projectionErrors.oneOffIncrements?.[index]?.year,
                        )}
                        value={oneOff.year}
                        onValueChange={(next) =>
                          handleOneOffChange(index, "year", next)
                        }
                      />
                      {projectionErrors.oneOffIncrements?.[index]?.year ? (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-destructive-soft-foreground"
                        >
                          {projectionErrors.oneOffIncrements[index].year}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <Label
                        htmlFor={`oneOff-${index}-type`}
                        className="text-xs font-semibold text-foreground"
                      >
                        {t("salary.projection.type")}
                      </Label>
                      <div className="mt-1.5">
                        <Select
                          value={oneOff.type}
                          onValueChange={(next) =>
                            handleOneOffChange(
                              index,
                              "type",
                              next as OneOffIncrementType,
                            )
                          }
                        >
                          <SelectTrigger
                            id={`oneOff-${index}-type`}
                            className="h-[46px] w-full rounded-2xl border-input bg-card px-3.5 text-sm shadow-none"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ONE_OFF_INCREMENT_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {t(oneOffTypeLabelKeys[type])}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label
                        htmlFor={`oneOff-${index}-value`}
                        className="text-xs font-semibold text-foreground"
                      >
                        {t("salary.projection.value")}
                      </Label>
                      <NumericInput
                        id={`oneOff-${index}-value`}
                        name={`oneOff-${index}-value`}
                        prefix={
                          oneOff.type === "amount"
                            ? t("common.unit.rm")
                            : undefined
                        }
                        suffix={
                          oneOff.type === "percentage"
                            ? t("common.unit.percent")
                            : undefined
                        }
                        formatThousands={oneOff.type === "amount"}
                        min="0"
                        step={oneOff.type === "amount" ? "100" : "1"}
                        hasError={Boolean(
                          projectionErrors.oneOffIncrements?.[index]?.value,
                        )}
                        value={oneOff.value}
                        onValueChange={(next) =>
                          handleOneOffChange(index, "value", next)
                        }
                      />
                      {projectionErrors.oneOffIncrements?.[index]?.value ? (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-destructive-soft-foreground"
                        >
                          {projectionErrors.oneOffIncrements[index].value}
                        </p>
                      ) : null}
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveOneOff(index)}
                      aria-label={t(
                        "salary.projection.removeOneOffAria",
                      ).replace("{index}", String(index + 1))}
                      className="size-10 rounded-full text-muted-foreground hover:bg-destructive-soft hover:text-destructive-soft-foreground"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </form>

        <div className="grid min-w-0 gap-5">
          {projectionResult ? (
            <>
              <section className="min-w-0 space-y-6 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  <MetricCard
                    label={t("salary.projection.finalGross")}
                    value={formatCurrency(
                      projectionResult.finalGrossMonthlySalary,
                    )}
                  />
                  <MetricCard
                    label={t("salary.projection.finalNet")}
                    value={formatCurrency(
                      projectionResult.finalNetMonthlySalary,
                    )}
                    tone="positive"
                  />
                  <MetricCard
                    label={t("salary.projection.cumulativeNet")}
                    value={formatCurrency(projectionResult.cumulativeNetSalary)}
                    tone="accent"
                  />
                  <MetricCard
                    label={t("salary.projection.cumulativeEmployerCost")}
                    value={formatCurrency(
                      projectionResult.cumulativeEmployerCost,
                    )}
                  />
                </div>

                {projectionResult.yearlyProjection.length >= 2 ? (
                  <div className="border-t border-border/70 pt-5">
                    <TrendLineChart
                      title={t("salary.chart.projectionTitle")}
                      labels={projectionResult.yearlyProjection.map((row) =>
                        t("period.year").replace("{n}", String(row.year)),
                      )}
                      series={[
                        {
                          id: "gross",
                          label: t("salary.projection.table.grossMonthlySalary"),
                          color: "chart-1",
                          values: projectionResult.yearlyProjection.map(
                            (row) => row.grossMonthlySalary,
                          ),
                        },
                        {
                          id: "net",
                          label: t("salary.projection.table.netMonthlySalary"),
                          color: "chart-2",
                          values: projectionResult.yearlyProjection.map(
                            (row) => row.netMonthlySalary,
                          ),
                          fillArea: true,
                        },
                      ]}
                    />
                  </div>
                ) : null}
              </section>

              <ProjectionTableSection
                eyebrow={t("salary.projection.heading")}
                heading={t("salary.projection.yearlyHeading")}
                isOpen={isProjectionTableOpen}
                onToggle={() => setIsProjectionTableOpen((prev) => !prev)}
                toggleAriaLabel={
                  isProjectionTableOpen
                    ? t("common.hideYearlyProjection")
                    : t("common.showYearlyProjection")
                }
              >
                <table className="min-w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm">
                    <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      <th className="px-4 py-3">
                        {t("salary.projection.table.year")}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {t("salary.projection.table.grossMonthlySalary")}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {t("salary.projection.table.netMonthlySalary")}
                      </th>
                      <th className="px-4 py-3 text-right">
                        {t("salary.projection.table.totalEmployerCost")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {projectionResult.yearlyProjection.map((row) => (
                      <tr
                        key={row.year}
                        className="bg-card/80 transition-colors hover:bg-surface-subtle/60"
                      >
                        <td className="whitespace-nowrap px-4 py-2.5 font-medium text-foreground">
                          {row.year}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-foreground">
                          {formatCurrency(row.grossMonthlySalary)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-success-foreground">
                          {formatCurrency(row.netMonthlySalary)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                          {formatCurrency(row.totalEmployerCost)}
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
    </div>
  );
}
