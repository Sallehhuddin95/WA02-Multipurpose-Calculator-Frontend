import { describe, expect, it } from "vitest";

import { projectRetirementAccumulation } from "@/features/retirement-fund/services/project-retirement-accumulation";

describe("projectRetirementAccumulation", () => {
  it("applies prorated monthly EPF dividends rather than full-year dividends on month-12 deposits", () => {
    // Year 1: opening RM 20,000 + RM 1,000/mo contribution at 6% annual return
    // Dividend = (20,000 + 5.5 * 1,000) * 0.06 = 25,500 * 0.06 = RM 1,530
    // Ending balance = 20,000 + 12,000 + 1,530 = RM 33,530
    const result = projectRetirementAccumulation({
      initialBalance: 20000,
      yearsToRetirement: 1,
      annualReturnRate: 6,
      salaryGrowthMode: "percentage",
      annualSalaryIncrementRate: 0,
      fixedAnnualSalaryIncrement: 0,
      currentMonthlySalary: 5000,
      employeeContributionRate: 10,
      employerContributionRate: 10,
    });

    expect(result.totalContributions).toBe(12000);
    expect(result.totalGrowth).toBeCloseTo(1530, 2);
    expect(result.finalCapital).toBeCloseTo(33530, 2);
  });

  it("matches exact default 25-year projection under prorated monthly EPF crediting", () => {
    const result = projectRetirementAccumulation({
      initialBalance: 20000,
      yearsToRetirement: 25,
      annualReturnRate: 5.5,
      salaryGrowthMode: "percentage",
      annualSalaryIncrementRate: 3,
      fixedAnnualSalaryIncrement: 200,
      currentMonthlySalary: 6000,
      employeeContributionRate: 11,
      employerContributionRate: 13,
    });

    expect(result.finalCapital).toBeCloseTo(1294827.89, 2);
  });
});
