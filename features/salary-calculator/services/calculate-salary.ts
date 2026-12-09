import {
  EIS_AGE_CUTOFF,
  EIS_CEILING,
  EIS_RATE,
  EPF_FOREIGN_WORKER_EMPLOYER_FLAT,
  EPF_STATUTORY_EMPLOYEE_RATE,
  LHDN_CHILDCARE_ALLOWANCE_MONTHLY_EXEMPT_CAP,
  LHDN_TRAVEL_ALLOWANCE_MONTHLY_EXEMPT_CAP,
  LINDUNG24_CONTRIBUTION_SCHEDULE,
  LINDUNG24_PHASE_SCHEDULE,
  PCB_ANNUAL_EPF_RELIEF_CAP,
  PCB_ANNUAL_INDIVIDUAL_RELIEF,
  PCB_ANNUAL_SCHEDULE,
  PCB_FOREIGN_WORKER_FLAT_RATE,
  PCB_INDIVIDUAL_REBATE,
  PCB_INDIVIDUAL_REBATE_THRESHOLD,
  SOCSO_CEILING,
  SOCSO_EIS_ONLY_SCHEDULE,
  SOCSO_FIRST_CATEGORY_SCHEDULE,
  SOCSO_INVALIDITY_AGE_CUTOFF,
  type Lindung24Phase,
  type SalaryAnnualProjection,
  type SalaryBreakdownResult,
  type SalaryCalculatorFormValues,
  type SalaryDeductionLine,
} from "@/features/salary-calculator/types/salary-calculator";
import { roundToCents } from "@/utils/round-to-cents";

const DEFAULT_AGE = 30;
// PERKESO effective dates follow Malaysia Time (MYT, UTC+8, no DST).
const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;

export function getActiveLindung24Phase(
  date: Date = new Date(),
): Lindung24Phase {
  const myt = new Date(date.getTime() + MYT_OFFSET_MS);
  const yearMonth = myt.getUTCFullYear() * 100 + (myt.getUTCMonth() + 1);

  const phase3Start =
    LINDUNG24_PHASE_SCHEDULE["phase-3"].effectiveStartYear * 100 +
    LINDUNG24_PHASE_SCHEDULE["phase-3"].effectiveStartMonth;
  if (yearMonth >= phase3Start) {
    return "phase-3";
  }

  const phase2Start =
    LINDUNG24_PHASE_SCHEDULE["phase-2"].effectiveStartYear * 100 +
    LINDUNG24_PHASE_SCHEDULE["phase-2"].effectiveStartMonth;
  if (yearMonth >= phase2Start) {
    return "phase-2";
  }

  return "phase-1";
}

interface AllowanceSummary {
  totalAllowances: number;
  taxExemptAllowances: number;
  taxableAllowances: number;
  epfLiableAllowances: number;
  perkesoLiableAllowances: number;
}

function calculateAllowanceSummary(
  values: SalaryCalculatorFormValues,
): AllowanceSummary {
  if (!values.allowancesEnabled) {
    return {
      totalAllowances: 0,
      taxExemptAllowances: 0,
      taxableAllowances: 0,
      epfLiableAllowances: 0,
      perkesoLiableAllowances: 0,
    };
  }

  const travel = Math.max(values.travelAllowance ?? 0, 0);
  const childcare = Math.max(values.childcareAllowance ?? 0, 0);
  const parking = Math.max(values.parkingAllowance ?? 0, 0);
  const meal = Math.max(values.mealAllowance ?? 0, 0);
  const phoneBill = Math.max(values.phoneBillAllowance ?? 0, 0);
  const taxable = Math.max(values.taxableAllowance ?? 0, 0);

  const totalAllowances = roundToCents(
    travel + childcare + parking + meal + phoneBill + taxable,
  );
  const exemptTravel = Math.min(
    travel,
    LHDN_TRAVEL_ALLOWANCE_MONTHLY_EXEMPT_CAP,
  );
  const exemptChildcare = Math.min(
    childcare,
    LHDN_CHILDCARE_ALLOWANCE_MONTHLY_EXEMPT_CAP,
  );

  const taxExemptAllowances = roundToCents(
    exemptTravel + exemptChildcare + parking + meal + phoneBill,
  );
  const taxableAllowances = roundToCents(totalAllowances - taxExemptAllowances);

  // EPF Act 1991 s.2 and PERKESO Act 4 s.2(24) / Act 800 exclude travelling
  // allowances and verified bill reimbursements from statutory wages.
  const statutoryLiableAllowances = roundToCents(
    childcare + parking + meal + taxable,
  );

  return {
    totalAllowances,
    taxExemptAllowances,
    taxableAllowances,
    epfLiableAllowances: statutoryLiableAllowances,
    perkesoLiableAllowances: statutoryLiableAllowances,
  };
}

interface EpfContribution {
  employeeAmount: number;
  employerAmount: number;
}

// Form inputs are always entered as percentages (e.g. 11 for 11%, 0.5 for 0.5%).
function normalizeEpfRate(
  rate: number | undefined,
  statutoryRate: number,
): number {
  if (rate === undefined) return statutoryRate;
  return rate / 100;
}

function calculateEpf(
  values: SalaryCalculatorFormValues,
  epfWageBase: number,
): EpfContribution {
  const {
    workerCategory,
    foreignWorkerEpfOptIn,
    employeeEpfRate,
    employerEpfRate,
  } = values;
  const isForeign = workerCategory === "foreign-worker";

  if (isForeign && !foreignWorkerEpfOptIn) {
    return { employeeAmount: 0, employerAmount: 0 };
  }

  if (isForeign) {
    const empRate = normalizeEpfRate(
      employeeEpfRate,
      EPF_STATUTORY_EMPLOYEE_RATE,
    );
    const employerFlat =
      employerEpfRate !== undefined
        ? epfWageBase * normalizeEpfRate(employerEpfRate, 0.12)
        : EPF_FOREIGN_WORKER_EMPLOYER_FLAT;
    return {
      employeeAmount: epfWageBase * empRate,
      employerAmount: employerFlat,
    };
  }

  const empRate = normalizeEpfRate(
    employeeEpfRate,
    EPF_STATUTORY_EMPLOYEE_RATE,
  );
  const empRateEmployer = normalizeEpfRate(
    employerEpfRate,
    epfWageBase <= 5000 ? 0.13 : 0.12,
  );

  return {
    employeeAmount: epfWageBase * empRate,
    employerAmount: epfWageBase * empRateEmployer,
  };
}

interface SocsoEntry {
  employeeEmploymentInjury: number;
  employerEmploymentInjury: number;
  employeeInvalidity: number;
  employerInvalidity: number;
}

function calculateSocso(
  values: SalaryCalculatorFormValues,
  perkesoWageBase: number,
): SocsoEntry {
  const { workerCategory } = values;
  const isForeign = workerCategory === "foreign-worker";
  const cappedSalary = Math.min(perkesoWageBase, SOCSO_CEILING);
  const isEmploymentInjuryOnly =
    isForeign || DEFAULT_AGE >= SOCSO_INVALIDITY_AGE_CUTOFF;
  const schedule = isEmploymentInjuryOnly
    ? SOCSO_EIS_ONLY_SCHEDULE
    : SOCSO_FIRST_CATEGORY_SCHEDULE;

  // Gap-free upper-bound match so decimal salaries (e.g. RM 30.005) always resolve.
  const bracket = schedule.find((b) => cappedSalary <= b.salaryMax);

  if (!bracket) {
    return {
      employeeEmploymentInjury: 0,
      employerEmploymentInjury: 0,
      employeeInvalidity: 0,
      employerInvalidity: 0,
    };
  }

  if (isEmploymentInjuryOnly) {
    return {
      employeeEmploymentInjury: bracket.employeeShare,
      employerEmploymentInjury: bracket.employerShare,
      employeeInvalidity: 0,
      employerInvalidity: 0,
    };
  }

  return {
    employeeEmploymentInjury: 0,
    employerEmploymentInjury: 0,
    employeeInvalidity: bracket.employeeShare,
    employerInvalidity: bracket.employerShare,
  };
}

interface EisContribution {
  employeeAmount: number;
  employerAmount: number;
}

function calculateEis(
  values: SalaryCalculatorFormValues,
  perkesoWageBase: number,
): EisContribution {
  const { workerCategory } = values;
  const isForeign = workerCategory === "foreign-worker";

  if (isForeign || DEFAULT_AGE >= EIS_AGE_CUTOFF) {
    return { employeeAmount: 0, employerAmount: 0 };
  }

  const cappedSalary = Math.min(perkesoWageBase, EIS_CEILING);
  const amount = cappedSalary * EIS_RATE;

  return { employeeAmount: amount, employerAmount: amount };
}

function calculatePcb(
  values: SalaryCalculatorFormValues,
  pcbTaxableIncome: number,
  employeeEpf: number,
): number {
  const { workerCategory, foreignWorkerPcbRate } = values;

  if (workerCategory === "foreign-worker") {
    const rate =
      foreignWorkerPcbRate !== undefined
        ? foreignWorkerPcbRate / 100
        : PCB_FOREIGN_WORKER_FLAT_RATE;
    return roundToCents(pcbTaxableIncome * rate);
  }

  const annualGross = pcbTaxableIncome * 12;
  const allowableAnnualEpf = Math.min(
    employeeEpf * 12,
    PCB_ANNUAL_EPF_RELIEF_CAP,
  );
  const annualChargeable = Math.max(
    annualGross - PCB_ANNUAL_INDIVIDUAL_RELIEF - allowableAnnualEpf,
    0,
  );

  if (annualChargeable <= 0) {
    return 0;
  }

  const bracket = PCB_ANNUAL_SCHEDULE.find(
    (b) => annualChargeable <= b.chargeableIncomeMax,
  );

  if (!bracket) {
    return 0;
  }

  const grossAnnualTax =
    bracket.baseTax +
    (annualChargeable - bracket.chargeableIncomeFloor) *
      bracket.rateAboveFloor;

  const annualTaxAfterRebate =
    annualChargeable <= PCB_INDIVIDUAL_REBATE_THRESHOLD
      ? Math.max(grossAnnualTax - PCB_INDIVIDUAL_REBATE, 0)
      : grossAnnualTax;

  return roundToCents(annualTaxAfterRebate / 12);
}

function calculateLindung24(
  values: SalaryCalculatorFormValues,
  perkesoWageBase: number,
): number {
  const { lindung24OptIn, lindung24Phase } = values;

  if (!lindung24OptIn) {
    return 0;
  }

  const cappedSalary = Math.min(perkesoWageBase, SOCSO_CEILING);

  // Gap-free upper-bound match so decimal salaries never fall between brackets.
  const bracket = LINDUNG24_CONTRIBUTION_SCHEDULE.find(
    (b) => cappedSalary <= b.salaryMax,
  );

  if (!bracket) {
    return 0;
  }

  switch (lindung24Phase) {
    case "phase-1":
      return bracket.phase1;
    case "phase-2":
      return bracket.phase2;
    case "phase-3":
      return bracket.phase3;
  }
}

export function calculateSalaryBreakdown(
  values: SalaryCalculatorFormValues,
): SalaryBreakdownResult {
  const { grossMonthlySalary } = values;
  const allowances = calculateAllowanceSummary(values);

  const epfWageBase = grossMonthlySalary + allowances.epfLiableAllowances;
  const perkesoWageBase =
    grossMonthlySalary + allowances.perkesoLiableAllowances;
  const pcbTaxableIncome = grossMonthlySalary + allowances.taxableAllowances;
  const totalMonthlyGross = roundToCents(
    grossMonthlySalary + allowances.totalAllowances,
  );

  const epf = calculateEpf(values, epfWageBase);
  const socso = calculateSocso(values, perkesoWageBase);
  const eis = calculateEis(values, perkesoWageBase);
  const pcbAmount = calculatePcb(values, pcbTaxableIncome, epf.employeeAmount);
  const lindung24Amount = calculateLindung24(values, perkesoWageBase);

  const employeeDeductions: SalaryDeductionLine[] = [];
  const employerContributions: SalaryDeductionLine[] = [];

  if (epf.employeeAmount > 0) {
    employeeDeductions.push({
      labelKey: "salary.deduction.epfEmployee",
      employeeAmount: epf.employeeAmount,
      employerAmount: 0,
    });
  }

  if (epf.employerAmount > 0) {
    employerContributions.push({
      labelKey: "salary.deduction.epfEmployer",
      employeeAmount: 0,
      employerAmount: epf.employerAmount,
    });
  }

  const socsoEmployeeTotal =
    socso.employeeEmploymentInjury + socso.employeeInvalidity;
  const socsoEmployerTotal =
    socso.employerEmploymentInjury + socso.employerInvalidity;

  if (socsoEmployeeTotal > 0) {
    const socsoLabelKey =
      socso.employeeInvalidity > 0
        ? "salary.deduction.socso"
        : "salary.deduction.socsoEmploymentInjury";
    employeeDeductions.push({
      labelKey: socsoLabelKey,
      employeeAmount: socsoEmployeeTotal,
      employerAmount: 0,
    });
  }

  if (socsoEmployerTotal > 0) {
    employerContributions.push({
      labelKey: "salary.deduction.socsoEmployer",
      employeeAmount: 0,
      employerAmount: socsoEmployerTotal,
    });
  }

  if (eis.employeeAmount > 0) {
    employeeDeductions.push({
      labelKey: "salary.deduction.eis",
      employeeAmount: eis.employeeAmount,
      employerAmount: 0,
    });
  }

  if (eis.employerAmount > 0) {
    employerContributions.push({
      labelKey: "salary.deduction.eisEmployer",
      employeeAmount: 0,
      employerAmount: eis.employerAmount,
    });
  }

  employeeDeductions.push({
    labelKey: "salary.deduction.pcb",
    employeeAmount: pcbAmount,
    employerAmount: 0,
  });

  if (lindung24Amount > 0) {
    employeeDeductions.push({
      labelKey: "salary.deduction.lindung24",
      employeeAmount: lindung24Amount,
      employerAmount: 0,
    });
  }

  const totalEmployeeDeductions = employeeDeductions.reduce(
    (sum, d) => sum + d.employeeAmount,
    0,
  );

  const totalEmployerContributions = employerContributions.reduce(
    (sum, c) => sum + c.employerAmount,
    0,
  );

  return {
    grossMonthlySalary,
    totalAllowances: allowances.totalAllowances,
    taxExemptAllowances: allowances.taxExemptAllowances,
    taxableAllowances: allowances.taxableAllowances,
    totalMonthlyGross,
    employeeDeductions,
    totalEmployeeDeductions,
    netMonthlySalary: totalMonthlyGross - totalEmployeeDeductions,
    employerContributions,
    totalEmployerCost: totalMonthlyGross + totalEmployerContributions,
  };
}

export function calculateAnnualProjection(
  result: SalaryBreakdownResult,
): SalaryAnnualProjection {
  const multiply = (line: SalaryDeductionLine): SalaryDeductionLine => ({
    ...line,
    employeeAmount: line.employeeAmount * 12,
    employerAmount: line.employerAmount * 12,
  });

  return {
    grossAnnualSalary: result.grossMonthlySalary * 12,
    totalAnnualAllowances: result.totalAllowances * 12,
    taxExemptAnnualAllowances: result.taxExemptAllowances * 12,
    taxableAnnualAllowances: result.taxableAllowances * 12,
    totalAnnualGross: result.totalMonthlyGross * 12,
    employeeDeductions: result.employeeDeductions.map(multiply),
    totalEmployeeDeductions: result.totalEmployeeDeductions * 12,
    netAnnualSalary: result.netMonthlySalary * 12,
    employerContributions: result.employerContributions.map(multiply),
    totalEmployerCost: result.totalEmployerCost * 12,
  };
}
