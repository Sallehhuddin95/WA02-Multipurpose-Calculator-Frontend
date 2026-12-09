import type {
  AccumulationYearRow,
  RetirementAccumulationFormValues,
  RetirementAccumulationResult,
} from "@/features/retirement-fund/types/retirement-fund";
import { roundToCents } from "@/utils/round-to-cents";

export function projectRetirementAccumulation(
  values: RetirementAccumulationFormValues,
): RetirementAccumulationResult {
  let balance = values.initialBalance;
  let totalContributions = 0;
  const yearlyProjection: AccumulationYearRow[] = [];

  for (let year = 1; year <= values.yearsToRetirement; year += 1) {
    // Salary grows at the start of each new year; year 1 uses the entered salary.
    const monthlySalary =
      values.salaryGrowthMode === "percentage"
        ? values.currentMonthlySalary *
          (1 + values.annualSalaryIncrementRate / 100) ** (year - 1)
        : values.currentMonthlySalary +
          values.fixedAnnualSalaryIncrement * (year - 1);

    // Contribution is always a percentage of salary, split employee/employer.
    const monthlyContribution =
      monthlySalary *
      ((values.employeeContributionRate + values.employerContributionRate) /
        100);

    // Prorated annual EPF dividend for end-of-month contributions:
    // opening balance earns a full year's return while 12 monthly deposits
    // average 5.5 months invested in the year they are contributed.
    const annualContributions = monthlyContribution * 12;
    const dividendEarned =
      (balance + 5.5 * monthlyContribution) * (values.annualReturnRate / 100);
    balance += annualContributions + dividendEarned;
    totalContributions += annualContributions;

    yearlyProjection.push({
      year,
      monthlySalary: roundToCents(monthlySalary),
      monthlyContribution: roundToCents(monthlyContribution),
      endingBalance: roundToCents(balance),
    });
  }

  return {
    finalCapital: roundToCents(balance),
    totalContributions: roundToCents(totalContributions),
    totalGrowth: roundToCents(
      balance - values.initialBalance - totalContributions,
    ),
    yearlyProjection,
  };
}
