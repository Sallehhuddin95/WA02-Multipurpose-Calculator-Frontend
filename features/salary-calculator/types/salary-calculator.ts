import type { MessageKey } from "@/lib/i18n/messages";

export const WORKER_CATEGORIES = [
  "malaysian",
  "permanent-resident",
  "foreign-worker",
] as const;

export type WorkerCategory = (typeof WORKER_CATEGORIES)[number];

export const LINDUNG24_PHASES = ["phase-1", "phase-2", "phase-3"] as const;

export type Lindung24Phase = (typeof LINDUNG24_PHASES)[number];

export interface Lindung24PhaseInfo {
  phase: Lindung24Phase;
  rate: number;
  effectiveStartYear: number;
  effectiveStartMonth: number;
  effectiveEndYear: number | null;
  effectiveEndMonth: number | null;
  maxMonthlyContribution: number;
}

// PERKESO Skim Kemalangan Bukan Bencana Kerja (SKBBK / LINDUNG 24 Jam).
// Act A1788 & Pekeliling Majikan Bil. 2 Tahun 2026 (effective 1 June 2026).
// 100% employee-borne across three statutory phases, capped at RM 6,000 wage ceiling.
export const LINDUNG24_PHASE_SCHEDULE: Record<
  Lindung24Phase,
  Lindung24PhaseInfo
> = {
  "phase-1": {
    phase: "phase-1",
    rate: 0.0075,
    effectiveStartYear: 2026,
    effectiveStartMonth: 6,
    effectiveEndYear: 2028,
    effectiveEndMonth: 5,
    maxMonthlyContribution: 44.65,
  },
  "phase-2": {
    phase: "phase-2",
    rate: 0.01,
    effectiveStartYear: 2028,
    effectiveStartMonth: 6,
    effectiveEndYear: 2031,
    effectiveEndMonth: 5,
    maxMonthlyContribution: 59.5,
  },
  "phase-3": {
    phase: "phase-3",
    rate: 0.0125,
    effectiveStartYear: 2031,
    effectiveStartMonth: 6,
    effectiveEndYear: null,
    effectiveEndMonth: null,
    maxMonthlyContribution: 74.4,
  },
};

export interface SalaryCalculatorFormValues {
  grossMonthlySalary: number;
  workerCategory: WorkerCategory;
  foreignWorkerEpfOptIn: boolean;
  foreignWorkerPcbRate?: number;
  lindung24OptIn: boolean;
  lindung24Phase: Lindung24Phase;
  allowancesEnabled?: boolean;
  travelAllowance?: number;
  childcareAllowance?: number;
  parkingAllowance?: number;
  mealAllowance?: number;
  phoneBillAllowance?: number;
  taxableAllowance?: number;
  employeeEpfRate?: number;
  employerEpfRate?: number;
}

export interface SalaryDeductionLine {
  labelKey: MessageKey;
  employeeAmount: number;
  employerAmount: number;
}

export interface SalaryBreakdownResult {
  grossMonthlySalary: number;
  totalAllowances: number;
  taxExemptAllowances: number;
  taxableAllowances: number;
  totalMonthlyGross: number;
  employeeDeductions: SalaryDeductionLine[];
  totalEmployeeDeductions: number;
  netMonthlySalary: number;
  employerContributions: SalaryDeductionLine[];
  totalEmployerCost: number;
}

export interface SalaryAnnualProjection {
  grossAnnualSalary: number;
  totalAnnualAllowances: number;
  taxExemptAnnualAllowances: number;
  taxableAnnualAllowances: number;
  totalAnnualGross: number;
  employeeDeductions: SalaryDeductionLine[];
  totalEmployeeDeductions: number;
  netAnnualSalary: number;
  employerContributions: SalaryDeductionLine[];
  totalEmployerCost: number;
}

export const SALARY_INCREMENT_MODES = [
  "percentage",
  "fixed-amount",
  "none",
] as const;

export type SalaryIncrementMode = (typeof SALARY_INCREMENT_MODES)[number];

export const ONE_OFF_INCREMENT_TYPES = ["amount", "percentage"] as const;

export type OneOffIncrementType = (typeof ONE_OFF_INCREMENT_TYPES)[number];

export interface OneOffIncrement {
  year: number;
  type: OneOffIncrementType;
  value: number;
}

export interface SalaryProjectionFormValues {
  projectionYears: number;
  incrementMode: SalaryIncrementMode;
  annualIncrementRate: number;
  fixedAnnualIncrement: number;
  oneOffIncrements: OneOffIncrement[];
}

export interface SalaryProjectionYearRow {
  year: number;
  grossMonthlySalary: number;
  netMonthlySalary: number;
  totalEmployeeDeductions: number;
  totalEmployerCost: number;
}

export interface SalaryProjectionResult {
  finalGrossMonthlySalary: number;
  finalNetMonthlySalary: number;
  cumulativeNetSalary: number;
  cumulativeEmployerCost: number;
  yearlyProjection: SalaryProjectionYearRow[];
}

export const EPF_STATUTORY_EMPLOYEE_RATE = 0.11;
export const EPF_SENIOR_EMPLOYEE_RATE = 0.055;
export const EPF_FOREIGN_WORKER_EMPLOYER_FLAT = 5;

// PERKESO Act 4 & Act 800 maximum insured wage ceiling raised to RM 6,000
// effective 1 October 2024.
export const SOCSO_CEILING = 6000;
export const EIS_CEILING = 6000;
export const EIS_RATE = 0.002;

// LHDN YA 2023-2026 single-resident individual tax relief, EPF relief cap,
// and low-income tax rebate.
export const PCB_ANNUAL_INDIVIDUAL_RELIEF = 9000;
export const PCB_ANNUAL_EPF_RELIEF_CAP = 4000;
export const PCB_MONTHLY_EPF_RELIEF_CAP = PCB_ANNUAL_EPF_RELIEF_CAP / 12;
export const PCB_INDIVIDUAL_REBATE_THRESHOLD = 35000;
export const PCB_INDIVIDUAL_REBATE = 400;
export const PCB_FOREIGN_WORKER_FLAT_RATE = 0.3;

// LHDN Public Ruling No. 5/2019 + Budget 2024/2025 allowance tax-exemption caps.
export const LHDN_TRAVEL_ALLOWANCE_ANNUAL_EXEMPT_CAP = 6000;
export const LHDN_TRAVEL_ALLOWANCE_MONTHLY_EXEMPT_CAP =
  LHDN_TRAVEL_ALLOWANCE_ANNUAL_EXEMPT_CAP / 12;
export const LHDN_CHILDCARE_ALLOWANCE_ANNUAL_EXEMPT_CAP = 3000;
export const LHDN_CHILDCARE_ALLOWANCE_MONTHLY_EXEMPT_CAP =
  LHDN_CHILDCARE_ALLOWANCE_ANNUAL_EXEMPT_CAP / 12;

export const MINIMUM_WORKING_AGE = 16;
export const SOCSO_INVALIDITY_AGE_CUTOFF = 60;
export const EIS_AGE_CUTOFF = 60;

interface EpfRateRow {
  ageMin: number;
  ageMax: number;
  salaryCeiling: number;
  employeeRate: number;
  employerRate: number;
}

export const EPF_RATE_SCHEDULE: EpfRateRow[] = [
  {
    ageMin: 0,
    ageMax: 59,
    salaryCeiling: 5000,
    employeeRate: 0.11,
    employerRate: 0.13,
  },
  {
    ageMin: 0,
    ageMax: 59,
    salaryCeiling: Infinity,
    employeeRate: 0.11,
    employerRate: 0.12,
  },
  {
    ageMin: 60,
    ageMax: Infinity,
    salaryCeiling: 5000,
    employeeRate: 0.055,
    employerRate: 0.065,
  },
  {
    ageMin: 60,
    ageMax: Infinity,
    salaryCeiling: Infinity,
    employeeRate: 0.055,
    employerRate: 0.06,
  },
];

interface SocsoBracket {
  salaryMin: number;
  salaryMax: number;
  employeeShare: number;
  employerShare: number;
}

// PERKESO First Category (Employment Injury + Invalidity Scheme, under age 60).
// Effective 1 October 2024 (insured wage ceiling RM 6,000).
export const SOCSO_FIRST_CATEGORY_SCHEDULE: SocsoBracket[] = [
  { salaryMin: 0, salaryMax: 30, employeeShare: 0.1, employerShare: 0.4 },
  { salaryMin: 30.01, salaryMax: 50, employeeShare: 0.2, employerShare: 0.7 },
  { salaryMin: 50.01, salaryMax: 70, employeeShare: 0.3, employerShare: 1.1 },
  { salaryMin: 70.01, salaryMax: 100, employeeShare: 0.4, employerShare: 1.5 },
  { salaryMin: 100.01, salaryMax: 140, employeeShare: 0.6, employerShare: 2.1 },
  { salaryMin: 140.01, salaryMax: 200, employeeShare: 0.85, employerShare: 2.95 },
  { salaryMin: 200.01, salaryMax: 300, employeeShare: 1.25, employerShare: 4.35 },
  { salaryMin: 300.01, salaryMax: 400, employeeShare: 1.75, employerShare: 6.15 },
  { salaryMin: 400.01, salaryMax: 500, employeeShare: 2.25, employerShare: 7.85 },
  { salaryMin: 500.01, salaryMax: 600, employeeShare: 2.75, employerShare: 9.65 },
  { salaryMin: 600.01, salaryMax: 700, employeeShare: 3.25, employerShare: 11.35 },
  { salaryMin: 700.01, salaryMax: 800, employeeShare: 3.75, employerShare: 13.15 },
  { salaryMin: 800.01, salaryMax: 900, employeeShare: 4.25, employerShare: 14.85 },
  { salaryMin: 900.01, salaryMax: 1000, employeeShare: 4.75, employerShare: 16.65 },
  { salaryMin: 1000.01, salaryMax: 1100, employeeShare: 5.25, employerShare: 18.35 },
  { salaryMin: 1100.01, salaryMax: 1200, employeeShare: 5.75, employerShare: 20.15 },
  { salaryMin: 1200.01, salaryMax: 1300, employeeShare: 6.25, employerShare: 21.85 },
  { salaryMin: 1300.01, salaryMax: 1400, employeeShare: 6.75, employerShare: 23.65 },
  { salaryMin: 1400.01, salaryMax: 1500, employeeShare: 7.25, employerShare: 25.35 },
  { salaryMin: 1500.01, salaryMax: 1600, employeeShare: 7.75, employerShare: 27.15 },
  { salaryMin: 1600.01, salaryMax: 1700, employeeShare: 8.25, employerShare: 28.85 },
  { salaryMin: 1700.01, salaryMax: 1800, employeeShare: 8.75, employerShare: 30.65 },
  { salaryMin: 1800.01, salaryMax: 1900, employeeShare: 9.25, employerShare: 32.35 },
  { salaryMin: 1900.01, salaryMax: 2000, employeeShare: 9.75, employerShare: 34.15 },
  { salaryMin: 2000.01, salaryMax: 2100, employeeShare: 10.25, employerShare: 35.85 },
  { salaryMin: 2100.01, salaryMax: 2200, employeeShare: 10.75, employerShare: 37.65 },
  { salaryMin: 2200.01, salaryMax: 2300, employeeShare: 11.25, employerShare: 39.35 },
  { salaryMin: 2300.01, salaryMax: 2400, employeeShare: 11.75, employerShare: 41.15 },
  { salaryMin: 2400.01, salaryMax: 2500, employeeShare: 12.25, employerShare: 42.85 },
  { salaryMin: 2500.01, salaryMax: 2600, employeeShare: 12.75, employerShare: 44.65 },
  { salaryMin: 2600.01, salaryMax: 2700, employeeShare: 13.25, employerShare: 46.35 },
  { salaryMin: 2700.01, salaryMax: 2800, employeeShare: 13.75, employerShare: 48.15 },
  { salaryMin: 2800.01, salaryMax: 2900, employeeShare: 14.25, employerShare: 49.85 },
  { salaryMin: 2900.01, salaryMax: 3000, employeeShare: 14.75, employerShare: 51.65 },
  { salaryMin: 3000.01, salaryMax: 3100, employeeShare: 15.25, employerShare: 53.35 },
  { salaryMin: 3100.01, salaryMax: 3200, employeeShare: 15.75, employerShare: 55.15 },
  { salaryMin: 3200.01, salaryMax: 3300, employeeShare: 16.25, employerShare: 56.85 },
  { salaryMin: 3300.01, salaryMax: 3400, employeeShare: 16.75, employerShare: 58.65 },
  { salaryMin: 3400.01, salaryMax: 3500, employeeShare: 17.25, employerShare: 60.35 },
  { salaryMin: 3500.01, salaryMax: 3600, employeeShare: 17.75, employerShare: 62.15 },
  { salaryMin: 3600.01, salaryMax: 3700, employeeShare: 18.25, employerShare: 63.85 },
  { salaryMin: 3700.01, salaryMax: 3800, employeeShare: 18.75, employerShare: 65.65 },
  { salaryMin: 3800.01, salaryMax: 3900, employeeShare: 19.25, employerShare: 67.35 },
  { salaryMin: 3900.01, salaryMax: 4000, employeeShare: 19.75, employerShare: 69.15 },
  { salaryMin: 4000.01, salaryMax: 4100, employeeShare: 20.25, employerShare: 70.85 },
  { salaryMin: 4100.01, salaryMax: 4200, employeeShare: 20.75, employerShare: 72.65 },
  { salaryMin: 4200.01, salaryMax: 4300, employeeShare: 21.25, employerShare: 74.35 },
  { salaryMin: 4300.01, salaryMax: 4400, employeeShare: 21.75, employerShare: 76.15 },
  { salaryMin: 4400.01, salaryMax: 4500, employeeShare: 22.25, employerShare: 77.85 },
  { salaryMin: 4500.01, salaryMax: 4600, employeeShare: 22.75, employerShare: 79.65 },
  { salaryMin: 4600.01, salaryMax: 4700, employeeShare: 23.25, employerShare: 81.35 },
  { salaryMin: 4700.01, salaryMax: 4800, employeeShare: 23.75, employerShare: 83.15 },
  { salaryMin: 4800.01, salaryMax: 4900, employeeShare: 24.25, employerShare: 84.85 },
  { salaryMin: 4900.01, salaryMax: 5000, employeeShare: 24.75, employerShare: 86.65 },
  { salaryMin: 5000.01, salaryMax: 5100, employeeShare: 25.25, employerShare: 88.35 },
  { salaryMin: 5100.01, salaryMax: 5200, employeeShare: 25.75, employerShare: 90.15 },
  { salaryMin: 5200.01, salaryMax: 5300, employeeShare: 26.25, employerShare: 91.85 },
  { salaryMin: 5300.01, salaryMax: 5400, employeeShare: 26.75, employerShare: 93.65 },
  { salaryMin: 5400.01, salaryMax: 5500, employeeShare: 27.25, employerShare: 95.35 },
  { salaryMin: 5500.01, salaryMax: 5600, employeeShare: 27.75, employerShare: 97.15 },
  { salaryMin: 5600.01, salaryMax: 5700, employeeShare: 28.25, employerShare: 98.85 },
  { salaryMin: 5700.01, salaryMax: 5800, employeeShare: 28.75, employerShare: 100.65 },
  { salaryMin: 5800.01, salaryMax: 5900, employeeShare: 29.25, employerShare: 102.35 },
  { salaryMin: 5900.01, salaryMax: 6000, employeeShare: 29.75, employerShare: 104.15 },
  { salaryMin: 6000.01, salaryMax: Infinity, employeeShare: 29.75, employerShare: 104.15 },
];

// PERKESO Second Category (Employment Injury Scheme only - employer-funded).
// Applies to foreign workers and workers aged 60+. Effective 1 October 2024.
export const SOCSO_EIS_ONLY_SCHEDULE: SocsoBracket[] = [
  { salaryMin: 0, salaryMax: 30, employeeShare: 0, employerShare: 0.3 },
  { salaryMin: 30.01, salaryMax: 50, employeeShare: 0, employerShare: 0.5 },
  { salaryMin: 50.01, salaryMax: 70, employeeShare: 0, employerShare: 0.8 },
  { salaryMin: 70.01, salaryMax: 100, employeeShare: 0, employerShare: 1.1 },
  { salaryMin: 100.01, salaryMax: 140, employeeShare: 0, employerShare: 1.5 },
  { salaryMin: 140.01, salaryMax: 200, employeeShare: 0, employerShare: 2.1 },
  { salaryMin: 200.01, salaryMax: 300, employeeShare: 0, employerShare: 3.1 },
  { salaryMin: 300.01, salaryMax: 400, employeeShare: 0, employerShare: 4.4 },
  { salaryMin: 400.01, salaryMax: 500, employeeShare: 0, employerShare: 5.6 },
  { salaryMin: 500.01, salaryMax: 600, employeeShare: 0, employerShare: 6.9 },
  { salaryMin: 600.01, salaryMax: 700, employeeShare: 0, employerShare: 8.1 },
  { salaryMin: 700.01, salaryMax: 800, employeeShare: 0, employerShare: 9.4 },
  { salaryMin: 800.01, salaryMax: 900, employeeShare: 0, employerShare: 10.6 },
  { salaryMin: 900.01, salaryMax: 1000, employeeShare: 0, employerShare: 11.9 },
  { salaryMin: 1000.01, salaryMax: 1100, employeeShare: 0, employerShare: 13.1 },
  { salaryMin: 1100.01, salaryMax: 1200, employeeShare: 0, employerShare: 14.4 },
  { salaryMin: 1200.01, salaryMax: 1300, employeeShare: 0, employerShare: 15.6 },
  { salaryMin: 1300.01, salaryMax: 1400, employeeShare: 0, employerShare: 16.9 },
  { salaryMin: 1400.01, salaryMax: 1500, employeeShare: 0, employerShare: 18.1 },
  { salaryMin: 1500.01, salaryMax: 1600, employeeShare: 0, employerShare: 19.4 },
  { salaryMin: 1600.01, salaryMax: 1700, employeeShare: 0, employerShare: 20.6 },
  { salaryMin: 1700.01, salaryMax: 1800, employeeShare: 0, employerShare: 21.9 },
  { salaryMin: 1800.01, salaryMax: 1900, employeeShare: 0, employerShare: 23.1 },
  { salaryMin: 1900.01, salaryMax: 2000, employeeShare: 0, employerShare: 24.4 },
  { salaryMin: 2000.01, salaryMax: 2100, employeeShare: 0, employerShare: 25.6 },
  { salaryMin: 2100.01, salaryMax: 2200, employeeShare: 0, employerShare: 26.9 },
  { salaryMin: 2200.01, salaryMax: 2300, employeeShare: 0, employerShare: 28.1 },
  { salaryMin: 2300.01, salaryMax: 2400, employeeShare: 0, employerShare: 29.4 },
  { salaryMin: 2400.01, salaryMax: 2500, employeeShare: 0, employerShare: 30.6 },
  { salaryMin: 2500.01, salaryMax: 2600, employeeShare: 0, employerShare: 31.9 },
  { salaryMin: 2600.01, salaryMax: 2700, employeeShare: 0, employerShare: 33.1 },
  { salaryMin: 2700.01, salaryMax: 2800, employeeShare: 0, employerShare: 34.4 },
  { salaryMin: 2800.01, salaryMax: 2900, employeeShare: 0, employerShare: 35.6 },
  { salaryMin: 2900.01, salaryMax: 3000, employeeShare: 0, employerShare: 36.9 },
  { salaryMin: 3000.01, salaryMax: 3100, employeeShare: 0, employerShare: 38.1 },
  { salaryMin: 3100.01, salaryMax: 3200, employeeShare: 0, employerShare: 39.4 },
  { salaryMin: 3200.01, salaryMax: 3300, employeeShare: 0, employerShare: 40.6 },
  { salaryMin: 3300.01, salaryMax: 3400, employeeShare: 0, employerShare: 41.9 },
  { salaryMin: 3400.01, salaryMax: 3500, employeeShare: 0, employerShare: 43.1 },
  { salaryMin: 3500.01, salaryMax: 3600, employeeShare: 0, employerShare: 44.4 },
  { salaryMin: 3600.01, salaryMax: 3700, employeeShare: 0, employerShare: 45.6 },
  { salaryMin: 3700.01, salaryMax: 3800, employeeShare: 0, employerShare: 46.9 },
  { salaryMin: 3800.01, salaryMax: 3900, employeeShare: 0, employerShare: 48.1 },
  { salaryMin: 3900.01, salaryMax: 4000, employeeShare: 0, employerShare: 49.4 },
  { salaryMin: 4000.01, salaryMax: 4100, employeeShare: 0, employerShare: 50.6 },
  { salaryMin: 4100.01, salaryMax: 4200, employeeShare: 0, employerShare: 51.9 },
  { salaryMin: 4200.01, salaryMax: 4300, employeeShare: 0, employerShare: 53.1 },
  { salaryMin: 4300.01, salaryMax: 4400, employeeShare: 0, employerShare: 54.4 },
  { salaryMin: 4400.01, salaryMax: 4500, employeeShare: 0, employerShare: 55.6 },
  { salaryMin: 4500.01, salaryMax: 4600, employeeShare: 0, employerShare: 56.9 },
  { salaryMin: 4600.01, salaryMax: 4700, employeeShare: 0, employerShare: 58.1 },
  { salaryMin: 4700.01, salaryMax: 4800, employeeShare: 0, employerShare: 59.4 },
  { salaryMin: 4800.01, salaryMax: 4900, employeeShare: 0, employerShare: 60.6 },
  { salaryMin: 4900.01, salaryMax: 5000, employeeShare: 0, employerShare: 61.9 },
  { salaryMin: 5000.01, salaryMax: 5100, employeeShare: 0, employerShare: 63.1 },
  { salaryMin: 5100.01, salaryMax: 5200, employeeShare: 0, employerShare: 64.4 },
  { salaryMin: 5200.01, salaryMax: 5300, employeeShare: 0, employerShare: 65.6 },
  { salaryMin: 5300.01, salaryMax: 5400, employeeShare: 0, employerShare: 66.9 },
  { salaryMin: 5400.01, salaryMax: 5500, employeeShare: 0, employerShare: 68.1 },
  { salaryMin: 5500.01, salaryMax: 5600, employeeShare: 0, employerShare: 69.4 },
  { salaryMin: 5600.01, salaryMax: 5700, employeeShare: 0, employerShare: 70.6 },
  { salaryMin: 5700.01, salaryMax: 5800, employeeShare: 0, employerShare: 71.9 },
  { salaryMin: 5800.01, salaryMax: 5900, employeeShare: 0, employerShare: 73.1 },
  { salaryMin: 5900.01, salaryMax: 6000, employeeShare: 0, employerShare: 74.4 },
  { salaryMin: 6000.01, salaryMax: Infinity, employeeShare: 0, employerShare: 74.4 },
];

interface AnnualTaxBracket {
  chargeableIncomeFloor: number;
  chargeableIncomeMax: number;
  baseTax: number;
  rateAboveFloor: number;
}

// LHDN YA 2023-2026 progressive resident individual income tax brackets (annual).
// Continuous thresholds ensure no decimal chargeable income falls between brackets.
export const PCB_ANNUAL_SCHEDULE: AnnualTaxBracket[] = [
  { chargeableIncomeFloor: 0, chargeableIncomeMax: 5000, baseTax: 0, rateAboveFloor: 0 },
  { chargeableIncomeFloor: 5000, chargeableIncomeMax: 20000, baseTax: 0, rateAboveFloor: 0.01 },
  { chargeableIncomeFloor: 20000, chargeableIncomeMax: 35000, baseTax: 150, rateAboveFloor: 0.03 },
  { chargeableIncomeFloor: 35000, chargeableIncomeMax: 50000, baseTax: 600, rateAboveFloor: 0.06 },
  { chargeableIncomeFloor: 50000, chargeableIncomeMax: 70000, baseTax: 1500, rateAboveFloor: 0.11 },
  { chargeableIncomeFloor: 70000, chargeableIncomeMax: 100000, baseTax: 3700, rateAboveFloor: 0.19 },
  { chargeableIncomeFloor: 100000, chargeableIncomeMax: 400000, baseTax: 9400, rateAboveFloor: 0.25 },
  { chargeableIncomeFloor: 400000, chargeableIncomeMax: 600000, baseTax: 84400, rateAboveFloor: 0.26 },
  { chargeableIncomeFloor: 600000, chargeableIncomeMax: 2000000, baseTax: 136400, rateAboveFloor: 0.28 },
  { chargeableIncomeFloor: 2000000, chargeableIncomeMax: Infinity, baseTax: 528400, rateAboveFloor: 0.30 },
];

interface Lindung24Bracket {
  salaryMin: number;
  salaryMax: number;
  phase1: number;
  phase2: number;
  phase3: number;
}

// PERKESO LINDUNG 24 Jam / Skim Kemalangan Bukan Bencana Kerja (SKBBK).
// Third Schedule (Jadual Ketiga), Act 4 as amended by Act A1788 & Pekeliling
// Majikan Bil. 2 Tahun 2026 (effective 1 June 2026, RM 6,000 wage ceiling).
// 100% employee-borne: Phase 1 (0.75%, Jun 2026 - May 2028), Phase 2 (1.00%,
// Jun 2028 - May 2031), Phase 3 (1.25%, from Jun 2031 onwards).
export const LINDUNG24_CONTRIBUTION_SCHEDULE: Lindung24Bracket[] = [
  { salaryMin: 0, salaryMax: 30, phase1: 0.2, phase2: 0.2, phase3: 0.3 },
  { salaryMin: 30.01, salaryMax: 50, phase1: 0.3, phase2: 0.4, phase3: 0.5 },
  { salaryMin: 50.01, salaryMax: 70, phase1: 0.5, phase2: 0.6, phase3: 0.8 },
  { salaryMin: 70.01, salaryMax: 100, phase1: 0.65, phase2: 0.85, phase3: 1.1 },
  { salaryMin: 100.01, salaryMax: 140, phase1: 0.9, phase2: 1.2, phase3: 1.5 },
  { salaryMin: 140.01, salaryMax: 200, phase1: 1.25, phase2: 1.7, phase3: 2.1 },
  { salaryMin: 200.01, salaryMax: 300, phase1: 1.85, phase2: 2.5, phase3: 3.1 },
  { salaryMin: 300.01, salaryMax: 400, phase1: 2.65, phase2: 3.5, phase3: 4.4 },
  { salaryMin: 400.01, salaryMax: 500, phase1: 3.35, phase2: 4.5, phase3: 5.6 },
  { salaryMin: 500.01, salaryMax: 600, phase1: 4.15, phase2: 5.5, phase3: 6.9 },
  { salaryMin: 600.01, salaryMax: 700, phase1: 4.85, phase2: 6.5, phase3: 8.1 },
  { salaryMin: 700.01, salaryMax: 800, phase1: 5.65, phase2: 7.5, phase3: 9.4 },
  { salaryMin: 800.01, salaryMax: 900, phase1: 6.35, phase2: 8.5, phase3: 10.6 },
  { salaryMin: 900.01, salaryMax: 1000, phase1: 7.15, phase2: 9.5, phase3: 11.9 },
  { salaryMin: 1000.01, salaryMax: 1100, phase1: 7.85, phase2: 10.5, phase3: 13.1 },
  { salaryMin: 1100.01, salaryMax: 1200, phase1: 8.65, phase2: 11.5, phase3: 14.4 },
  { salaryMin: 1200.01, salaryMax: 1300, phase1: 9.35, phase2: 12.5, phase3: 15.6 },
  { salaryMin: 1300.01, salaryMax: 1400, phase1: 10.15, phase2: 13.5, phase3: 16.9 },
  { salaryMin: 1400.01, salaryMax: 1500, phase1: 10.85, phase2: 14.5, phase3: 18.1 },
  { salaryMin: 1500.01, salaryMax: 1600, phase1: 11.65, phase2: 15.5, phase3: 19.4 },
  { salaryMin: 1600.01, salaryMax: 1700, phase1: 12.35, phase2: 16.5, phase3: 20.6 },
  { salaryMin: 1700.01, salaryMax: 1800, phase1: 13.15, phase2: 17.5, phase3: 21.9 },
  { salaryMin: 1800.01, salaryMax: 1900, phase1: 13.85, phase2: 18.5, phase3: 23.1 },
  { salaryMin: 1900.01, salaryMax: 2000, phase1: 14.65, phase2: 19.5, phase3: 24.4 },
  { salaryMin: 2000.01, salaryMax: 2100, phase1: 15.35, phase2: 20.5, phase3: 25.6 },
  { salaryMin: 2100.01, salaryMax: 2200, phase1: 16.15, phase2: 21.5, phase3: 26.9 },
  { salaryMin: 2200.01, salaryMax: 2300, phase1: 16.85, phase2: 22.5, phase3: 28.1 },
  { salaryMin: 2300.01, salaryMax: 2400, phase1: 17.65, phase2: 23.5, phase3: 29.4 },
  { salaryMin: 2400.01, salaryMax: 2500, phase1: 18.35, phase2: 24.5, phase3: 30.6 },
  { salaryMin: 2500.01, salaryMax: 2600, phase1: 19.15, phase2: 25.5, phase3: 31.9 },
  { salaryMin: 2600.01, salaryMax: 2700, phase1: 19.85, phase2: 26.5, phase3: 33.1 },
  { salaryMin: 2700.01, salaryMax: 2800, phase1: 20.65, phase2: 27.5, phase3: 34.4 },
  { salaryMin: 2800.01, salaryMax: 2900, phase1: 21.35, phase2: 28.5, phase3: 35.6 },
  { salaryMin: 2900.01, salaryMax: 3000, phase1: 22.15, phase2: 29.5, phase3: 36.9 },
  { salaryMin: 3000.01, salaryMax: 3100, phase1: 22.85, phase2: 30.5, phase3: 38.1 },
  { salaryMin: 3100.01, salaryMax: 3200, phase1: 23.65, phase2: 31.5, phase3: 39.4 },
  { salaryMin: 3200.01, salaryMax: 3300, phase1: 24.35, phase2: 32.5, phase3: 40.6 },
  { salaryMin: 3300.01, salaryMax: 3400, phase1: 25.15, phase2: 33.5, phase3: 41.9 },
  { salaryMin: 3400.01, salaryMax: 3500, phase1: 25.85, phase2: 34.5, phase3: 43.1 },
  { salaryMin: 3500.01, salaryMax: 3600, phase1: 26.65, phase2: 35.5, phase3: 44.4 },
  { salaryMin: 3600.01, salaryMax: 3700, phase1: 27.35, phase2: 36.5, phase3: 45.6 },
  { salaryMin: 3700.01, salaryMax: 3800, phase1: 28.15, phase2: 37.5, phase3: 46.9 },
  { salaryMin: 3800.01, salaryMax: 3900, phase1: 28.85, phase2: 38.5, phase3: 48.1 },
  { salaryMin: 3900.01, salaryMax: 4000, phase1: 29.65, phase2: 39.5, phase3: 49.4 },
  { salaryMin: 4000.01, salaryMax: 4100, phase1: 30.35, phase2: 40.5, phase3: 50.6 },
  { salaryMin: 4100.01, salaryMax: 4200, phase1: 31.15, phase2: 41.5, phase3: 51.9 },
  { salaryMin: 4200.01, salaryMax: 4300, phase1: 31.85, phase2: 42.5, phase3: 53.1 },
  { salaryMin: 4300.01, salaryMax: 4400, phase1: 32.65, phase2: 43.5, phase3: 54.4 },
  { salaryMin: 4400.01, salaryMax: 4500, phase1: 33.35, phase2: 44.5, phase3: 55.6 },
  { salaryMin: 4500.01, salaryMax: 4600, phase1: 34.15, phase2: 45.5, phase3: 56.9 },
  { salaryMin: 4600.01, salaryMax: 4700, phase1: 34.85, phase2: 46.5, phase3: 58.1 },
  { salaryMin: 4700.01, salaryMax: 4800, phase1: 35.65, phase2: 47.5, phase3: 59.4 },
  { salaryMin: 4800.01, salaryMax: 4900, phase1: 36.35, phase2: 48.5, phase3: 60.6 },
  { salaryMin: 4900.01, salaryMax: 5000, phase1: 37.15, phase2: 49.5, phase3: 61.9 },
  { salaryMin: 5000.01, salaryMax: 5100, phase1: 37.85, phase2: 50.5, phase3: 63.1 },
  { salaryMin: 5100.01, salaryMax: 5200, phase1: 38.65, phase2: 51.5, phase3: 64.4 },
  { salaryMin: 5200.01, salaryMax: 5300, phase1: 39.35, phase2: 52.5, phase3: 65.6 },
  { salaryMin: 5300.01, salaryMax: 5400, phase1: 40.15, phase2: 53.5, phase3: 66.9 },
  { salaryMin: 5400.01, salaryMax: 5500, phase1: 40.85, phase2: 54.5, phase3: 68.1 },
  { salaryMin: 5500.01, salaryMax: 5600, phase1: 41.65, phase2: 55.5, phase3: 69.4 },
  { salaryMin: 5600.01, salaryMax: 5700, phase1: 42.35, phase2: 56.5, phase3: 70.6 },
  { salaryMin: 5700.01, salaryMax: 5800, phase1: 43.15, phase2: 57.5, phase3: 71.9 },
  { salaryMin: 5800.01, salaryMax: 5900, phase1: 43.85, phase2: 58.5, phase3: 73.1 },
  { salaryMin: 5900.01, salaryMax: 6000, phase1: 44.65, phase2: 59.5, phase3: 74.4 },
  { salaryMin: 6000.01, salaryMax: Infinity, phase1: 44.65, phase2: 59.5, phase3: 74.4 },
];
