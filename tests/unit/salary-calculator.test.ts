import { describe, expect, it } from "vitest";

import { calculateSalaryBreakdown } from "@/features/salary-calculator/services/calculate-salary";
import type { SalaryCalculatorFormValues } from "@/features/salary-calculator/types/salary-calculator";

function makeValues(
  overrides: Partial<SalaryCalculatorFormValues> = {},
): SalaryCalculatorFormValues {
  return {
    grossMonthlySalary: 5000,
    workerCategory: "malaysian",
    foreignWorkerEpfOptIn: false,
    lindung24OptIn: false,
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

    it("applies flat 30% PCB rate", () => {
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
  });

  describe("Lindung24", () => {
    it("adds Lindung24 deduction when opted in", () => {
      const result = calculateSalaryBreakdown(
        makeValues({ lindung24OptIn: true, grossMonthlySalary: 3000 }),
      );

      const lindung = result.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.lindung24",
      );
      expect(lindung).toBeDefined();
      expect(lindung!.employeeAmount).toBe(15);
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

    it("does not affect other statutory deductions", () => {
      const without = calculateSalaryBreakdown(
        makeValues({ lindung24OptIn: false }),
      );
      const withLindung = calculateSalaryBreakdown(
        makeValues({ lindung24OptIn: true }),
      );

      const withoutPcb = without.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      const withPcb = withLindung.employeeDeductions.find(
        (d) => d.labelKey === "salary.deduction.pcb",
      );
      expect(withoutPcb?.employeeAmount).toBe(withPcb?.employeeAmount);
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
