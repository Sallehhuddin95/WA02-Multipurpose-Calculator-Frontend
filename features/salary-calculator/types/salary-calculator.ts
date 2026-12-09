import type { MessageKey } from "@/lib/i18n/messages";

export const WORKER_CATEGORIES = [
  "malaysian",
  "permanent-resident",
  "foreign-worker",
] as const;

export type WorkerCategory = (typeof WORKER_CATEGORIES)[number];

export interface SalaryCalculatorFormValues {
  grossMonthlySalary: number;
  workerCategory: WorkerCategory;
  foreignWorkerEpfOptIn: boolean;
  lindung24OptIn: boolean;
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
  employeeDeductions: SalaryDeductionLine[];
  totalEmployeeDeductions: number;
  netMonthlySalary: number;
  employerContributions: SalaryDeductionLine[];
  totalEmployerCost: number;
}

export interface SalaryAnnualProjection {
  grossAnnualSalary: number;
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
  premium: number;
}

// Lindung24 (Skim Lindung Pekerja) - Voluntary PERKESO scheme
// Coverage up to RM6,000 monthly salary (maximum insurable wage)
export const LINDUNG24_PREMIUM_SCHEDULE: Lindung24Bracket[] = [
  { salaryMin: 0, salaryMax: 1000, premium: 5 },
  { salaryMin: 1000.01, salaryMax: 2000, premium: 10 },
  { salaryMin: 2000.01, salaryMax: 3000, premium: 15 },
  { salaryMin: 3000.01, salaryMax: 4000, premium: 20 },
  { salaryMin: 4000.01, salaryMax: 5000, premium: 25 },
  { salaryMin: 5000.01, salaryMax: 6000, premium: 30 },
  { salaryMin: 6000.01, salaryMax: Infinity, premium: 30 },
];
