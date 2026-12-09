import { describe, expect, it } from "vitest";

import {
  calculateSalaryBreakdown,
  getActiveLindung24Phase,
} from "@/features/salary-calculator/services/calculate-salary";
import {
  LINDUNG24_CONTRIBUTION_SCHEDULE,
  SOCSO_EIS_ONLY_SCHEDULE,
  SOCSO_FIRST_CATEGORY_SCHEDULE,
  type SalaryCalculatorFormValues,
} from "@/features/salary-calculator/types/salary-calculator";
import { roundToCents } from "@/utils/round-to-cents";

function makeValues(
  overrides: Partial<SalaryCalculatorFormValues> = {},
): SalaryCalculatorFormValues {
  return {
    grossMonthlySalary: 5000,
    workerCategory: "malaysian",
    foreignWorkerEpfOptIn: false,
    lindung24OptIn: false,
    lindung24Phase: "phase-1",
    ...overrides,
  };
}

describe("calculateSalaryBreakdown", () => {
  describe("malaysian citizen under 60", () => {
    it("calculates EPF employee 11% and employer 12% for salary > 5000", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 6000 }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      const epfEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      );

      expect(epfEmployee?.employeeAmount).toBeCloseTo(660, 2);
      expect(epfEmployer?.employerAmount).toBeCloseTo(720, 2);
    });

    it("calculates EPF employee 11% and employer 13% for salary <= 5000", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 4000 }),
      );

      const epfEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      );
      expect(epfEmployer?.employerAmount).toBeCloseTo(520, 2);
    });

    it("calculates SOCSO using First Category schedule up to Oct 2024 RM 6,000 ceiling", () => {
      const at3000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 3000 }),
      );
      const at6000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 6000 }),
      );
      const at9000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 9000 }),
      );

      const socso3000 = at3000.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.socso",
      );
      const socso6000 = at6000.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.socso",
      );
      const socso9000 = at9000.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.socso",
      );

      expect(socso3000?.employeeAmount).toBeCloseTo(14.75, 2);
      expect(socso6000?.employeeAmount).toBeCloseTo(29.75, 2);
      expect(socso9000?.employeeAmount).toBeCloseTo(29.75, 2);
    });

    it("calculates EIS at 0.2% capped at Oct 2024 RM 6,000 ceiling", () => {
      const at5000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000 }),
      );
      const at8000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 8000 }),
      );

      const eis5000 = at5000.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.eis",
      );
      const eis8000 = at8000.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.eis",
      );

      expect(eis5000?.employeeAmount).toBeCloseTo(10, 2);
      expect(eis8000?.employeeAmount).toBeCloseTo(12, 2);
    });

    it("calculates LHDN YA 2023-2026 PCB with RM 9,000 relief, RM 4,000 EPF relief cap, and RM 400 rebate", () => {
      // RM 3,000/mo -> RM 36k/yr - 9k - 3.96k = 23,040 -> tax 241.20 - 400 rebate = 0
      const at3000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 3000 }),
      );
      // RM 4,000/mo -> RM 48k/yr - 9k - 4k = 35,000 -> tax 600 - 400 rebate = 200/yr = 16.67/mo
      const at4000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 4000 }),
      );
      // RM 5,000/mo -> RM 60k/yr - 9k - 4k = 47,000 -> 600 + 12k*6% = 1,320/yr = 110.00/mo
      const at5000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000 }),
      );
      // RM 8,000/mo -> RM 96k/yr - 9k - 4k = 83,000 -> 3,700 + 13k*19% = 6,170/yr = 514.17/mo
      const at8000 = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 8000 }),
      );

      const getPcb = (r: ReturnType<typeof calculateSalaryBreakdown>) =>
        r.employeeDeductions.find((d) => d.labelKey === "salary.deduction.pcb")
          ?.employeeAmount;

      expect(getPcb(at3000)).toBe(0);
      expect(getPcb(at4000)).toBeCloseTo(16.67, 2);
      expect(getPcb(at5000)).toBeCloseTo(110.0, 2);
      expect(getPcb(at8000)).toBeCloseTo(514.17, 2);
    });

    it("never drops PCB or SOCSO to zero on decimal boundary salaries", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 4500.5 }),
      );

      const pcb = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      const socso = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.socso",
      );

      expect(pcb!.employeeAmount).toBeGreaterThan(0);
      expect(socso!.employeeAmount).toBeGreaterThan(0);
    });

    it("net salary equals gross minus all deductions", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000 }),
      );

      const totalDeductions = result.employeeDeductions.reduce(
        (sum, d) => sum + d.employeeAmount,
        0,
      );
      expect(result.netMonthlySalary).toBeCloseTo(5000 - totalDeductions, 2);
    });

    it("total employer cost equals gross plus all employer contributions", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000 }),
      );

      const totalEmp = result.employerContributions.reduce(
        (sum, c) => sum + c.employerAmount,
        0,
      );
      expect(result.totalEmployerCost).toBeCloseTo(5000 + totalEmp, 2);
    });
  });

  describe("custom EPF rates", () => {
    it("uses custom employee and employer EPF rates when provided", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 5000,
          employeeEpfRate: 9,
          employerEpfRate: 14,
        }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      const epfEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      );

      expect(epfEmployee?.employeeAmount).toBeCloseTo(450, 2);
      expect(epfEmployer?.employerAmount).toBeCloseTo(700, 2);
    });

    it("treats small percentage rates (<= 1%) as percentages rather than decimals", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 5000,
          employeeEpfRate: 1,
          employerEpfRate: 0.5,
        }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      const epfEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      );

      expect(epfEmployee?.employeeAmount).toBeCloseTo(50, 2);
      expect(epfEmployer?.employerAmount).toBeCloseTo(25, 2);
    });

    it("retains employer EPF even when custom employee EPF rate is 0%", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 5000,
          employeeEpfRate: 0,
          employerEpfRate: 13,
        }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      const epfEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      );

      expect(epfEmployee).toBeUndefined();
      expect(epfEmployer?.employerAmount).toBeCloseTo(650, 2);
    });

    it("falls back to statutory rates when custom rates are not provided", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000 }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      expect(epfEmployee?.employeeAmount).toBeCloseTo(550, 2);
    });
  });

  describe("foreign worker", () => {
    it("shows no EPF by default", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 4000,
        }),
      );

      const epf = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      expect(epf).toBeUndefined();
    });

    it("applies EPF employee 11% and employer flat RM5 when opted in", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 4000,
          foreignWorkerEpfOptIn: true,
        }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      );
      const epfEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      );

      expect(epfEmployee?.employeeAmount).toBeCloseTo(440, 2);
      expect(epfEmployer?.employerAmount).toBe(5);
    });

    it("applies employer-only SOCSO Employment Injury Scheme (RM 0 employee share)", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 3000,
        }),
      );

      const socsoEmployee = result.employeeDeductions.find(
        (d) =>
          d.labelKey === "salary.deduction.socso" ||
          d.labelKey === "salary.deduction.socsoEmploymentInjury",
      );
      const socsoEmployer = result.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.socsoEmployer",
      );

      expect(socsoEmployee).toBeUndefined();
      expect(socsoEmployer?.employerAmount).toBeCloseTo(36.9, 2);
    });

    it("does not charge EIS", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ workerCategory: "foreign-worker" }),
      );

      const eis = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.eis",
      );
      expect(eis).toBeUndefined();
    });

    it("applies flat 30% PCB rate by default", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 4000,
          foreignWorkerEpfOptIn: true,
        }),
      );

      const pcb = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      expect(pcb?.employeeAmount).toBeCloseTo(1200, 2);
    });

    it("applies custom foreign worker PCB rate when provided, including 0% and decimals", () => {
      const at10 = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 5000,
          foreignWorkerPcbRate: 10,
        }),
      );
      const atZero = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 5000,
          foreignWorkerPcbRate: 0,
        }),
      );
      const atDecimal = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 3333,
          foreignWorkerPcbRate: 7.5,
        }),
      );

      const getPcb = (r: ReturnType<typeof calculateSalaryBreakdown>) =>
        r.employeeDeductions.find((d) => d.labelKey === "salary.deduction.pcb")
          ?.employeeAmount;

      expect(getPcb(at10)).toBe(500);
      expect(getPcb(atZero)).toBe(0);
      expect(getPcb(atDecimal)).toBe(249.98);
    });

    it("ignores foreignWorkerPcbRate for Malaysian citizens", () => {
      const withOverride = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "malaysian",
          grossMonthlySalary: 5000,
          foreignWorkerPcbRate: 0,
        }),
      );
      const pcb = withOverride.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      expect(pcb?.employeeAmount).toBeCloseTo(110, 2);
    });
  });

  describe("Lindung24", () => {
    it("aligns all 65 wage brackets with PERKESO Third Schedule rates across all three phases", () => {
      expect(LINDUNG24_CONTRIBUTION_SCHEDULE).toHaveLength(65);
      expect(LINDUNG24_CONTRIBUTION_SCHEDULE).toHaveLength(
        SOCSO_FIRST_CATEGORY_SCHEDULE.length,
      );
      expect(LINDUNG24_CONTRIBUTION_SCHEDULE).toHaveLength(
        SOCSO_EIS_ONLY_SCHEDULE.length,
      );

      LINDUNG24_CONTRIBUTION_SCHEDULE.forEach((row, index) => {
        const firstCat = SOCSO_FIRST_CATEGORY_SCHEDULE[index];
        const eisOnly = SOCSO_EIS_ONLY_SCHEDULE[index];

        expect(row.salaryMin).toBe(firstCat.salaryMin);
        expect(row.salaryMax).toBe(firstCat.salaryMax);
        // Phase 3 (1.25%) matches PERKESO's 1.25% Second Category schedule.
        expect(row.phase3).toBe(eisOnly.employerShare);

        if (index === 3) {
          // RM 70.01 - RM 100.00 (assumed RM 85): Phase 1 is RM 0.65.
          expect(row.phase1).toBe(0.65);
        } else {
          expect(roundToCents(row.phase1 + firstCat.employeeShare)).toBe(
            row.phase3,
          );
        }

        if (index > 0) {
          const prev = LINDUNG24_CONTRIBUTION_SCHEDULE[index - 1];
          expect(row.phase1).toBeGreaterThanOrEqual(prev.phase1);
          expect(row.phase2).toBeGreaterThanOrEqual(prev.phase2);
          expect(row.phase3).toBeGreaterThanOrEqual(prev.phase3);
        }
      });
    });

    it.each([
      { salary: 30, phase1: 0.2, phase2: 0.2, phase3: 0.3 },
      { salary: 100, phase1: 0.65, phase2: 0.85, phase3: 1.1 },
      { salary: 200, phase1: 1.25, phase2: 1.7, phase3: 2.1 },
      { salary: 1500, phase1: 10.85, phase2: 14.5, phase3: 18.1 },
      { salary: 2000, phase1: 14.65, phase2: 19.5, phase3: 24.4 },
      { salary: 2500, phase1: 18.35, phase2: 24.5, phase3: 30.6 },
      { salary: 3000, phase1: 22.15, phase2: 29.5, phase3: 36.9 },
      { salary: 4000, phase1: 29.65, phase2: 39.5, phase3: 49.4 },
      { salary: 5000, phase1: 37.15, phase2: 49.5, phase3: 61.9 },
      { salary: 6000, phase1: 44.65, phase2: 59.5, phase3: 74.4 },
      { salary: 9000, phase1: 44.65, phase2: 59.5, phase3: 74.4 },
    ])(
      "calculates official PERKESO SKBBK deduction at RM $salary across phases 1, 2, and 3",
      ({ salary, phase1, phase2, phase3 }) => {
        const getLindung = (lindung24Phase: "phase-1" | "phase-2" | "phase-3") =>
          calculateSalaryBreakdown(
            makeValues({
              grossMonthlySalary: salary,
              lindung24OptIn: true,
              lindung24Phase,
            }),
          ).employeeDeductions.find(
            (d) => d.labelKey === "salary.deduction.lindung24",
          )?.employeeAmount;

        expect(getLindung("phase-1")).toBe(phase1);
        expect(getLindung("phase-2")).toBe(phase2);
        expect(getLindung("phase-3")).toBe(phase3);
      },
    );

    it("never drops Lindung24 to zero on decimal boundary salaries", () => {
      const atBoundary = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 3000.005,
          lindung24OptIn: true,
          lindung24Phase: "phase-1",
        }),
      );
      const lindung = atBoundary.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.lindung24",
      );

      expect(lindung?.employeeAmount).toBe(22.85);
    });

    it("does not add Lindung24 when opted out", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ lindung24OptIn: false }),
      );

      const lindung = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.lindung24",
      );
      expect(lindung).toBeUndefined();
    });

    it("does not affect other statutory deductions or employer cost", () => {
      const without = calculateSalaryBreakdown(
        makeValues({ lindung24OptIn: false }),
      );
      const withLindung = calculateSalaryBreakdown(
        makeValues({ lindung24OptIn: true, lindung24Phase: "phase-2" }),
      );

      const withoutPcb = without.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      const withPcb = withLindung.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      expect(withoutPcb?.employeeAmount).toBe(withPcb?.employeeAmount);
      expect(withLindung.totalEmployerCost).toBe(without.totalEmployerCost);
      expect(withLindung.netMonthlySalary).toBeCloseTo(
        without.netMonthlySalary - 49.5,
        2,
      );
    });

    it("applies the same employee-borne schedule to foreign workers when opted in", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 3000,
          lindung24OptIn: true,
          lindung24Phase: "phase-1",
        }),
      );
      const lindung = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.lindung24",
      );

      expect(lindung?.employeeAmount).toBe(22.15);
    });
  });

  describe("getActiveLindung24Phase", () => {
    it("defaults to phase-1 before June 2026 and throughout Jun 2026 - May 2028", () => {
      expect(
        getActiveLindung24Phase(new Date("2026-05-31T23:59:59+08:00")),
      ).toBe("phase-1");
      expect(
        getActiveLindung24Phase(new Date("2026-06-01T00:00:00+08:00")),
      ).toBe("phase-1");
      expect(
        getActiveLindung24Phase(new Date("2028-05-31T23:59:59+08:00")),
      ).toBe("phase-1");
    });

    it("switches to phase-2 from 1 June 2028 MYT through 31 May 2031 MYT", () => {
      // 2028-05-31T16:00:00Z is 2028-06-01T00:00:00+08:00 in Malaysia Time.
      expect(getActiveLindung24Phase(new Date("2028-05-31T16:00:00Z"))).toBe(
        "phase-2",
      );
      expect(
        getActiveLindung24Phase(new Date("2028-06-01T00:00:00+08:00")),
      ).toBe("phase-2");
      expect(
        getActiveLindung24Phase(new Date("2031-05-31T23:59:59+08:00")),
      ).toBe("phase-2");
    });

    it("switches to phase-3 from 1 June 2031 MYT onwards", () => {
      expect(getActiveLindung24Phase(new Date("2031-05-31T16:00:00Z"))).toBe(
        "phase-3",
      );
      expect(
        getActiveLindung24Phase(new Date("2031-06-01T00:00:00+08:00")),
      ).toBe("phase-3");
      expect(
        getActiveLindung24Phase(new Date("2035-01-15T00:00:00+08:00")),
      ).toBe("phase-3");
    });
  });

  describe("optional monthly allowances and statutory exemptions", () => {
    it("ignores allowance amounts when allowancesEnabled is false", () => {
      const base = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000 }),
      );
      const disabledWithValues = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 5000,
          allowancesEnabled: false,
          travelAllowance: 800,
          taxableAllowance: 1000,
        }),
      );

      expect(disabledWithValues.totalAllowances).toBe(0);
      expect(disabledWithValues.totalMonthlyGross).toBe(5000);
      expect(disabledWithValues.netMonthlySalary).toBe(base.netMonthlySalary);
    });

    it("exempts petrol/travel/toll up to RM 500/month from PCB and fully from EPF/PERKESO", () => {
      const base = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 5000, lindung24OptIn: true }),
      );
      const withinCap = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 5000,
          lindung24OptIn: true,
          allowancesEnabled: true,
          travelAllowance: 500,
        }),
      );
      const aboveCap = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 5000,
          lindung24OptIn: true,
          allowancesEnabled: true,
          travelAllowance: 800,
        }),
      );

      const getLine = (
        res: ReturnType<typeof calculateSalaryBreakdown>,
        key: string,
      ) =>
        res.employeeDeductions.find((d) => d.labelKey === key)?.employeeAmount;

      // Within RM 500/mo cap: 100% exempt from PCB, EPF, SOCSO, EIS, Lindung24.
      expect(withinCap.totalAllowances).toBe(500);
      expect(withinCap.taxExemptAllowances).toBe(500);
      expect(withinCap.taxableAllowances).toBe(0);
      expect(withinCap.totalMonthlyGross).toBe(5500);
      expect(getLine(withinCap, "salary.deduction.epfEmployee")).toBe(
        getLine(base, "salary.deduction.epfEmployee"),
      );
      expect(getLine(withinCap, "salary.deduction.socso")).toBe(
        getLine(base, "salary.deduction.socso"),
      );
      expect(getLine(withinCap, "salary.deduction.eis")).toBe(
        getLine(base, "salary.deduction.eis"),
      );
      expect(getLine(withinCap, "salary.deduction.lindung24")).toBe(
        getLine(base, "salary.deduction.lindung24"),
      );
      expect(getLine(withinCap, "salary.deduction.pcb")).toBe(
        getLine(base, "salary.deduction.pcb"),
      );
      expect(withinCap.netMonthlySalary).toBeCloseTo(
        base.netMonthlySalary + 500,
        2,
      );

      // Above RM 500/mo cap: RM 300 excess is taxed under PCB, still exempt from EPF/PERKESO.
      expect(aboveCap.taxExemptAllowances).toBe(500);
      expect(aboveCap.taxableAllowances).toBe(300);
      expect(getLine(aboveCap, "salary.deduction.epfEmployee")).toBe(
        getLine(base, "salary.deduction.epfEmployee"),
      );
      // Taxable annual = (5000 + 300) * 12 = 63,600 - 9,000 - 4,000 = 50,600
      // Tax = 1,500 + 600 * 11% = 1,566 / 12 = 130.50
      expect(getLine(aboveCap, "salary.deduction.pcb")).toBe(130.5);
    });

    it("caps childcare/elderly care tax exemption at RM 250/month while keeping it EPF and PERKESO liable", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 4000,
          allowancesEnabled: true,
          childcareAllowance: 400,
        }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      )?.employeeAmount;
      const socsoEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.socso",
      )?.employeeAmount;
      const pcb = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      )?.employeeAmount;

      expect(result.taxExemptAllowances).toBe(250);
      expect(result.taxableAllowances).toBe(150);
      // EPF & SOCSO use RM 4,400 wage base
      expect(epfEmployee).toBeCloseTo(4400 * 0.11, 2);
      expect(socsoEmployee).toBe(21.75);
      // PCB uses RM 4,150/mo -> 49,800 - 9,000 - 4,000 = 36,800 -> 600 + 1,800*6% = 708/yr = 59.00/mo
      expect(pcb).toBe(59);
    });

    it("exempts parking, meal, and broadband/phone bills from PCB and separates bill reimbursements from EPF/PERKESO", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 4000,
          allowancesEnabled: true,
          parkingAllowance: 150,
          mealAllowance: 250,
          phoneBillAllowance: 100,
        }),
      );

      const epfEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.epfEmployee",
      )?.employeeAmount;
      const eisEmployee = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.eis",
      )?.employeeAmount;
      const pcb = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      )?.employeeAmount;

      expect(result.totalAllowances).toBe(500);
      expect(result.taxExemptAllowances).toBe(500);
      expect(result.taxableAllowances).toBe(0);
      // EPF & EIS include parking (150) + meal (250) = 4,400, excluding phoneBill (100).
      expect(epfEmployee).toBeCloseTo(4400 * 0.11, 2);
      expect(eisEmployee).toBeCloseTo(4400 * 0.002, 2);
      // PCB taxable income stays RM 4,000/mo -> RM 16.67/mo
      expect(pcb).toBeCloseTo(16.67, 2);
    });

    it("treats other taxable allowances as 100% taxable and EPF/PERKESO-liable, affecting the RM 5,000 employer EPF tier", () => {
      const withTaxable = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 4800,
          allowancesEnabled: true,
          taxableAllowance: 300,
        }),
      );
      const withTravel = calculateSalaryBreakdown(
        makeValues({
          grossMonthlySalary: 4800,
          allowancesEnabled: true,
          travelAllowance: 400,
        }),
      );

      const employerEpfTaxable = withTaxable.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      )?.employerAmount;
      const employerEpfTravel = withTravel.employerContributions.find(
        (c) => c.labelKey === "salary.deduction.epfEmployer",
      )?.employerAmount;

      // RM 4,800 + RM 300 = RM 5,100 (> RM 5,000 -> 12% statutory employer EPF)
      expect(employerEpfTaxable).toBeCloseTo(5100 * 0.12, 2);
      // RM 4,800 + RM 400 travel (exempt from EPF -> RM 4,800 <= RM 5,000 -> 13%)
      expect(employerEpfTravel).toBeCloseTo(4800 * 0.13, 2);
    });

    it("excludes tax-exempt allowances from foreign worker PCB base", () => {
      const result = calculateSalaryBreakdown(
        makeValues({
          workerCategory: "foreign-worker",
          grossMonthlySalary: 5000,
          foreignWorkerPcbRate: 30,
          allowancesEnabled: true,
          travelAllowance: 500,
          taxableAllowance: 200,
        }),
      );

      const pcb = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      )?.employeeAmount;

      // Only RM 5,000 + RM 200 = RM 5,200 is taxable at 30% -> RM 1,560.
      expect(pcb).toBe(1560);
      expect(result.totalMonthlyGross).toBe(5700);
      expect(result.netMonthlySalary).toBe(4140);
    });
  });

  describe("edge cases", () => {
    it("returns zero PCB when chargeable income is zero", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 300 }),
      );

      const pcb = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      expect(pcb?.employeeAmount).toBe(0);
    });

    it("handles very high salary gracefully", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 100000 }),
      );

      expect(result.netMonthlySalary).toBeGreaterThan(0);
      expect(result.totalEmployerCost).toBeGreaterThan(100000);
    });

    it("handles minimum viable salary", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ grossMonthlySalary: 1500 }),
      );

      expect(result.employeeDeductions).toHaveLength(4);
    });
  });
});
